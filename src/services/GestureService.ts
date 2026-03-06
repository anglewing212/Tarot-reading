/**
 * GestureService.ts
 * 
 * This service is responsible for initializing the MediaPipe Hand Landmarker
 * and detecting gestures (Swipe Left, Swipe Right, Point/Select).
 * 
 * For this sample, we include the structural setup for MediaPipe. 
 * Real webcam integration requires user permission, a <video> element, 
 * and a canvas in the DOM. As a fallback, we expose a mock trigger for UI testing.
 */

import { FilesetResolver, HandLandmarker } from '@mediapipe/tasks-vision';

export type GestureType = 'SWIPE_LEFT' | 'SWIPE_RIGHT' | 'SELECT' | 'NONE';

class GestureService {
    private landmarker: HandLandmarker | null = null;
    private isInitialized = false;

    async initialize() {
        if (this.isInitialized) return;
        try {
            const vision = await FilesetResolver.forVisionTasks(
                "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm"
            );
            this.landmarker = await HandLandmarker.createFromOptions(vision, {
                baseOptions: {
                    modelAssetPath: "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task",
                    delegate: "GPU"
                },
                runningMode: "VIDEO",
                numHands: 1
            });
            this.isInitialized = true;
            console.log('Hand Landmarker initialized');
        } catch (e) {
            console.warn("Failed to initialize MediaPipe Hand Landmarker. Using fallback.", e);
        }
    }

    // Parses landmarks into generic gestures
    detectGesture(landmarks: any[]): GestureType {
        if (!landmarks || landmarks.length === 0) return 'NONE';

        const wrist = landmarks[0];

        // Helper to check if a finger is folded.
        // A finger is folded if its tip is closer to the wrist than its PIP joint (the middle joint).
        const isFolded = (tipIdx: number, pipIdx: number) => {
            const tipDist = Math.sqrt(Math.pow(landmarks[tipIdx].x - wrist.x, 2) + Math.pow(landmarks[tipIdx].y - wrist.y, 2));
            const pipDist = Math.sqrt(Math.pow(landmarks[pipIdx].x - wrist.x, 2) + Math.pow(landmarks[pipIdx].y - wrist.y, 2));
            return tipDist < pipDist;
        };

        const isIndexFolded = isFolded(8, 6);
        const isMiddleFolded = isFolded(12, 10);
        const isRingFolded = isFolded(16, 14);
        const isPinkyFolded = isFolded(20, 18);

        // Fist detection: main 4 fingers folded. Thumb ignored since it wraps variably on top.
        if (isIndexFolded && isMiddleFolded && isRingFolded && isPinkyFolded) {
            return 'SELECT';
        }

        // Wave/Position logic:
        // Left edge of image is x=0, Right edge is x=1
        // Zones (0.40/0.60) to provide a moderate deadzone in the center
        if (wrist.x > 0.60) {
            return 'SWIPE_RIGHT';
        }
        if (wrist.x < 0.40) {
            return 'SWIPE_LEFT';
        }

        return 'NONE';
    }

    private lastScrollTime = 0;
    private lastSelectTime = 0;
    private lastScrollDirection: GestureType = 'NONE';

    // In UI, you would call this in requestAnimationFrame loop
    processVideoFrame(videoElement: HTMLVideoElement, timestamp: number): void {
        if (!this.landmarker) return;

        const result = this.landmarker.detectForVideo(videoElement, timestamp);

        if (result.landmarks && result.landmarks.length > 0) {
            const gesture = this.detectGesture(result.landmarks[0]);

            if (gesture === 'SWIPE_LEFT' || gesture === 'SWIPE_RIGHT') {
                // Continuous scroll: emit every 150ms, OR immediately if we change direction
                if (this.lastScrollDirection !== gesture || timestamp - this.lastScrollTime > 150) {
                    this.lastScrollTime = timestamp;
                    this.lastScrollDirection = gesture;
                    window.dispatchEvent(new CustomEvent('tarot-gesture', { detail: { gesture } }));
                }
            } else if (gesture === 'SELECT') {
                // Debounce select
                if (timestamp - this.lastSelectTime > 1000) {
                    this.lastSelectTime = timestamp;
                    window.dispatchEvent(new CustomEvent('tarot-gesture', { detail: { gesture } }));
                }
            } else {
                // Instantly reset the scroll direction tracker when the hand hits the center zone
                // This ensures the next wave motion registers immediately with zero delay
                this.lastScrollDirection = 'NONE';
            }
        }
    }

    // For testing when webcam is unavailable
    mockGesture(gesture: GestureType) {
        const event = new CustomEvent('tarot-gesture', { detail: { gesture } });
        window.dispatchEvent(event);
    }
}

export const gestureService = new GestureService();

import { useEffect, useRef } from 'react';
import { useStore } from './store/useStore';
import { CardBelt } from './components/CardBelt';
import { ReadingMode } from './components/ReadingMode';
import { gestureService } from './services/GestureService';
import './App.css';

function App() {
  const { mode, setMode } = useStore();
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    // Initialize MediaPipe when the app loads
    gestureService.initialize();
  }, []);

  const enableCamera = async () => {
    try {
      if (videoRef.current) {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { width: 640, height: 480, facingMode: "user" }
        });
        videoRef.current.srcObject = stream;
        videoRef.current.addEventListener('loadeddata', predictWebcam);
      }
    } catch (err) {
      console.error("Error accessing webcam:", err);
      // Fallback: still go to checking mode even if camera fails
      setMode('shuffling');
      setTimeout(() => setMode('picking'), 1500); // end fade-in after 1.5s
    }
  };

  const handleBeginReading = () => {
    enableCamera();
    setMode('shuffling');
    setTimeout(() => setMode('picking'), 1500); // end fade-in after 1.5s
  };

  let lastVideoTime = -1;
  const predictWebcam = () => {
    const video = videoRef.current;
    if (video && video.readyState >= 2) {
      const startTimeMs = performance.now();
      if (video.currentTime !== lastVideoTime) {
        lastVideoTime = video.currentTime;
        gestureService.processVideoFrame(video, startTimeMs);
      }
    }
    // Call this function again to keep predicting
    if (video && !video.paused) {
      requestAnimationFrame(predictWebcam);
    }
  };

  return (
    <div className="app-container">
      {/* Hidden Video element for processing */}
      <video
        ref={videoRef}
        autoPlay
        playsInline
        style={{ display: 'none' }}
      ></video>

      {mode === 'intro' && (
        <header className="app-header">
          <h1>Arcana</h1>
          <p className="subtitle">Discover what the cards hold for you.</p>
        </header>
      )}

      <main className="app-main">
        {mode === 'intro' && (
          <div className="intro-screen glass-panel">
            <h2>Start Your Journey</h2>
            <p>Allow camera access to use hand gestures to control the cards.<br />
              (Make a fist to Select, wave hand to left/right edges to Swipe!)</p>
            <button className="primary-btn" onClick={handleBeginReading}>
              Begin Reading
            </button>
          </div>
        )}

        {(mode === 'picking' || mode === 'shuffling') && <CardBelt isShuffling={mode === 'shuffling'} />}

        {mode === 'reading' && <ReadingMode />}
      </main>
    </div>
  );
}

export default App;

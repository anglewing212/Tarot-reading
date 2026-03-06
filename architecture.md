# Tarot App Architecture Diagram

```mermaid
graph TD
    subgraph Frontend [React + Vite]
        App[App.tsx\nMain Router & State Switch]
        Store[(Zustand Store\nManage Selected Cards & Chat)]
        
        App --> Store
        App --> Belt[CardBelt.tsx\nLevitating 3D Carousel\nFramer Motion]
        App --> Read[ReadingMode.tsx\nFortune Display & Chat]
        Belt --> Card[TarotCard.tsx\n3D Flip Animation]
        
        subgraph Webcam/Input
            User[User Camera] --> MedPipe[MediaPipe\nGesture Tracking]
            MedPipe --> GestServ[GestureService.ts\nSwipe/Select Events]
            GestServ -- events --> Belt
        end
    end

    subgraph Backend [Node.js + Express]
        API[Express App]
        Route1([POST /api/reading\nInitial Spread Interpretation])
        Route2([POST /api/chat\nFollow-up Questions])
        
        API --> Route1
        API --> Route2
    end
    
    subgraph External [OpenAI]
        LLM[GPT-4o or GPT-3.5\nTarot Persona]
    end

    Read -- Send Spread / Chat --> API
    Route1 -- API Key Call --> LLM
    Route2 -- API Key Call --> LLM
```

## Key Technologies
- **React**: UI library for component architecture.
- **Framer Motion**: Smooth 3D animations and dragging.
- **Zustand**: Fast and lightweight global state for tracking selected cards and mode switching.
- **MediaPipe**: Handles webcam vision for robust hand landmarks.
- **Express**: Simplifies secure OpenAI API wrapping without exposing keys to client.
- **OpenAI**: Powers the "mystic reader" persona to analyze the user's specific cards.

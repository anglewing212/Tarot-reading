import React, { useRef, useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { TarotCard } from './TarotCard';
import { fullTarotDeck } from '../data/tarotDeck';
import { useStore } from '../store/useStore';
import './CardBelt.css';

export const CardBelt: React.FC<{ isShuffling?: boolean }> = ({ isShuffling }) => {
    const { deckType, selectedCards, selectCard } = useStore();
    const [deck, setDeck] = useState(fullTarotDeck);
    const containerRef = useRef<HTMLDivElement>(null);

    const [focusedIndex, setFocusedIndex] = useState(39);

    // Scramble deck on mount
    useEffect(() => {
        const shuffled = [...fullTarotDeck].sort(() => 0.5 - Math.random());
        setDeck(shuffled); // Use full 78 cards
    }, []);

    const handleCardClick = (cardId: string) => {
        if (selectedCards.length >= 3) return;

        const card = deck.find(c => c.id === cardId);
        if (card) {
            selectCard(card);
        }
    };

    const unselectedCards = deck.filter(c => !selectedCards.some(sc => sc.id === c.id));
    const safeFocusedIndex = Math.min(focusedIndex, Math.max(0, unselectedCards.length - 1));

    const stateRef = useRef({ unselectedCards, safeFocusedIndex });
    useEffect(() => {
        stateRef.current = { unselectedCards, safeFocusedIndex };
    }, [unselectedCards, safeFocusedIndex]);

    // Listen to gesture events
    useEffect(() => {
        const handleGesture = (e: Event) => {
            if (isShuffling) return; // Ignore gestures while the cards are gathering/fanning out

            const customEvent = e as CustomEvent;
            const gesture = customEvent.detail.gesture;
            const { unselectedCards, safeFocusedIndex } = stateRef.current;

            if (gesture === 'SWIPE_LEFT') {
                setFocusedIndex(prev => Math.min(prev + 1, unselectedCards.length - 1));
            } else if (gesture === 'SWIPE_RIGHT') {
                setFocusedIndex(prev => Math.max(prev - 1, 0));
            } else if (gesture === 'SELECT') {
                const card = unselectedCards[safeFocusedIndex];
                if (card) {
                    handleCardClick(card.id);
                }
            }
        };

        window.addEventListener('tarot-gesture', handleGesture);
        return () => window.removeEventListener('tarot-gesture', handleGesture);
    }, [isShuffling]); // Re-bind when shuffling changes



    const beltVariants = {
        hidden: { opacity: 0, y: 50 },
        visible: {
            opacity: 1,
            y: 0,
            transition: { duration: 1, staggerChildren: 0.1 }
        },
        exit: {
            opacity: 0,
            filter: 'blur(10px)',
            scale: 1.1,
            transition: { duration: 1.5 }
        }
    };

    // If 3 cards are selected, the belt fades out (handled by AnimatePresence in parent usually, or by local state)
    const isFadingOut = selectedCards.length === 3;

    return (
        <div className="belt-container-wrapper">
            {/* Selected Cards Table */}
            <div className="table-area" style={{ position: 'absolute', top: '2%', left: '50%', transform: 'translateX(-50%)', display: 'flex', gap: '40px', zIndex: 100 }}>
                {selectedCards.map((card, idx) => {
                    const shouldFlip = selectedCards.length === 3;
                    return (
                        <motion.div
                            layoutId={`card-${card.id}`}
                            key={`selected-${card.id}`}
                            animate={{
                                scale: 0.65,
                                rotateZ: (idx - 1) * 3
                            }}
                            transition={{ type: "spring", stiffness: 100, damping: 15 }}
                        >
                            <TarotCard card={card} deckType={deckType} isFlipped={shouldFlip} isSelected={true} onClick={() => { }} />
                        </motion.div>
                    )
                })}
            </div>

            <motion.div
                className="card-belt-viewport"
                ref={containerRef}
                variants={beltVariants}
                initial="hidden"
                animate={isFadingOut ? "exit" : "visible"}
            >
                <motion.div
                    className="card-belt"
                    animate={{ x: -(safeFocusedIndex * 240) }}
                    transition={{ type: "spring", stiffness: 90, damping: 20 }}
                >
                    {unselectedCards.map((card, index) => {
                        const isFocused = index === safeFocusedIndex;
                        const yOffset = Math.sin((index / Math.max(1, unselectedCards.length)) * Math.PI) * 40;

                        return (
                            <motion.div
                                layout
                                layoutId={`card-${card.id}`}
                                key={`belt-${card.id}`}
                                className={`belt-item ${isFocused && !isShuffling ? 'focused' : ''}`}
                                style={{
                                    zIndex: isFocused && !isShuffling ? 30 : 10
                                }}
                                initial={{ opacity: 0, scale: 0.9, y: yOffset + 20 }}
                                animate={{
                                    opacity: 1,
                                    scale: isFocused && !isShuffling ? 1.1 : 1,
                                    y: isFocused && !isShuffling ? yOffset - 20 : yOffset,
                                    x: 0,
                                    rotateZ: 0
                                }}
                                transition={{
                                    type: "spring",
                                    stiffness: 60,
                                    damping: 15,
                                    delay: index * 0.015
                                }}
                            >
                                <div className="floating-animation">
                                    <TarotCard
                                        card={card}
                                        deckType={deckType}
                                        isFlipped={false}
                                        isSelected={false}
                                        onClick={() => handleCardClick(card.id)}
                                    />
                                </div>
                            </motion.div>
                        );
                    })}
                </motion.div>
            </motion.div>

            <div className="belt-instructions glass-panel">
                <p>Drag to explore the deck. Tap to select.</p>
                <p className="hint">(Gesture control ready: swipe left/right in air)</p>
            </div>
        </div>
    );
};

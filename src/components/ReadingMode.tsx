import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useStore } from '../store/useStore';
import { TarotCard } from './TarotCard';
import { getInitialReading, sendChatMessage } from '../services/OpenAIService';
import './ReadingMode.css';

export const ReadingMode: React.FC = () => {
    const { selectedCards, deckType, resetSession, chatHistory, addChatMessage } = useStore();
    const [inputText, setInputText] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    // Auto scroll to bottom of chat
    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [chatHistory, isTyping]);

    const fetchInitiated = useRef(false);

    useEffect(() => {
        // Initial fetch for the reading
        const fetchInitialReading = async () => {
            if (chatHistory.length > 0 || fetchInitiated.current) return; // already fetched
            fetchInitiated.current = true;

            setIsTyping(true);
            try {
                const reply = await getInitialReading(selectedCards);
                addChatMessage({ role: 'assistant', content: reply });
            } catch (error) {
                console.error('API Error:', error);
                // Fallback mock data if backend not running
                setTimeout(() => {
                    addChatMessage({
                        role: 'assistant',
                        content: `The cards have spoken. You drew ${selectedCards.map(c => c.name).join(', ')}. This spread suggests a journey of transformation. What aspects of your life are currently shifting?`
                    });
                    setIsTyping(false);
                }, 2000);
            } finally {
                setIsTyping(false);
            }
        };

        fetchInitialReading();
    }, []);

    const handleSendMessage = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!inputText.trim()) return;

        const userMessage = inputText;
        addChatMessage({ role: 'user', content: userMessage });
        setInputText('');
        setIsTyping(true);

        try {
            const reply = await sendChatMessage(userMessage, chatHistory);
            addChatMessage({ role: 'assistant', content: reply });
        } catch (error) {
            // Mock response
            setTimeout(() => {
                addChatMessage({ role: 'assistant', content: "The spirits are contemplative... " + userMessage.split('').reverse().join('') });
            }, 1000);
        } finally {
            setIsTyping(false);
        }
    };

    return (
        <motion.div
            className="reading-mode-container"
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.2 }}
        >
            <div className="drawn-cards-section">
                {selectedCards.map((card, idx) => (
                    <motion.div
                        key={card.id}
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.8, ease: "easeOut" }}
                        className="spread-card-wrapper"
                    >
                        <div className="card-position-label">
                            {idx === 0 ? 'Past' : idx === 1 ? 'Present' : 'Future'}
                        </div>
                        <TarotCard card={card} deckType={deckType} isFlipped={true} />
                        <div className="card-mini-desc">
                            <strong>{card.name}</strong>
                            <p>{card.meaningUpright}</p>
                        </div>
                    </motion.div>
                ))}
            </div>

            <div className="reading-chat-section glass-panel">
                <div className="chat-messages">
                    <AnimatePresence>
                        {chatHistory.map((msg, i) => (
                            <motion.div
                                key={i}
                                className={`chat-bubble ${msg.role}`}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.4 }}
                            >
                                {msg.content}
                            </motion.div>
                        ))}
                        {isTyping && (
                            <motion.div
                                className="chat-bubble typing-indicator"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                            >
                                <span className="dot"></span><span className="dot"></span><span className="dot"></span>
                            </motion.div>
                        )}
                    </AnimatePresence>
                    <div ref={messagesEndRef} />
                </div>

                <form onSubmit={handleSendMessage} className="chat-input-form">
                    <input
                        type="text"
                        value={inputText}
                        onChange={(e) => setInputText(e.target.value)}
                        placeholder="Ask the cards a question..."
                        disabled={isTyping}
                        className="chat-input"
                    />
                    <button type="submit" disabled={isTyping || !inputText.trim()} className="send-btn">
                        ✧
                    </button>
                </form>
            </div>

            <button className="reset-btn" onClick={resetSession}>Start New Reading</button>
        </motion.div>
    );
};

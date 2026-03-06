import React from 'react';
import { motion } from 'framer-motion';
import type { TarotCardData, DeckType } from '../types';
import './TarotCard.css';

interface TarotCardProps {
    card: TarotCardData;
    deckType: DeckType;
    isFlipped: boolean;
    isSelected?: boolean;
    onClick?: () => void;
    style?: React.CSSProperties;
    className?: string;
}

export const TarotCard: React.FC<TarotCardProps> = ({
    card,
    deckType,
    isFlipped,
    isSelected = false,
    onClick,
    style,
    className = ''
}) => {
    // Generate a mystical background based on deck type and card ID
    const getCardFaceStyle = (): React.CSSProperties => {
        if (deckType === 'classic') {
            return {
                background: `linear-gradient(135deg, var(--bg-primary), var(--bg-secondary))`,
                border: '1px solid var(--accent-gold)',
                color: 'var(--text-primary)'
            };
        } else if (deckType === 'modern') {
            return {
                background: `linear-gradient(to bottom right, #f8f9fa, #e9ecef)`,
                color: '#212529',
                border: 'none',
                boxShadow: '0 4px 20px rgba(0,0,0,0.1)'
            };
        } else { // cyberpunk
            return {
                background: `linear-gradient(45deg, #0f0c29, #302b63, #24243e)`,
                border: `1px solid #0ff`,
                boxShadow: `0 0 15px rgba(0, 255, 255, 0.5)`
            };
        }
    };

    const getCardBackStyle = (): React.CSSProperties => {
        if (deckType === 'classic') {
            return {
                background: 'linear-gradient(135deg, var(--bg-secondary), var(--bg-primary))',
                border: '1px solid var(--accent-gold)'
            };
        } else if (deckType === 'modern') {
            return {
                background: '#212529',
                backgroundImage: 'repeating-linear-gradient(45deg, transparent, transparent 10px, rgba(255,255,255,0.05) 10px, rgba(255,255,255,0.05) 20px)'
            };
        } else { // cyberpunk
            return {
                background: '#0a0a0a',
                border: '1px solid #0ff',
                backgroundImage: 'linear-gradient(90deg, rgba(0,255,255,0.1) 1px, transparent 1px), linear-gradient(rgba(0,255,255,0.1) 1px, transparent 1px)',
                backgroundSize: '20px 20px'
            };
        }
    };

    return (
        <motion.div
            className={`tarot-card-container ${isSelected ? 'selected' : ''} ${className}`}
            style={style}
            onClick={onClick}
            whileHover={{ scale: 1.05, translateY: -10 }}
            whileTap={{ scale: 0.95 }}
            layout
        >
            <motion.div
                className="tarot-card-inner"
                initial={false}
                animate={{ rotateY: isFlipped ? 180 : 0 }}
                transition={{ duration: 0.8, type: 'spring', stiffness: 60, damping: 15 }}
            >
                {/* Back of Card */}
                <div className="tarot-card-face tarot-card-back" style={getCardBackStyle()}>
                    <div className="card-back-pattern">
                        {deckType === 'classic' && <span className="mystic-symbol">✧</span>}
                        {deckType === 'modern' && <span className="modern-symbol">///</span>}
                        {deckType === 'cyberpunk' && <span className="cyber-symbol">sys.err</span>}
                    </div>
                </div>

                {/* Front of Card */}
                <div className="tarot-card-face tarot-card-front" style={getCardFaceStyle()}>
                    <div className="card-content">
                        <span className="card-number">{card.id.replace('m', '')}</span>
                        <div className="card-image-placeholder">
                            {/* Symbolic icon based on ID */}
                            <span className="card-icon">
                                {['☀', '☽', '★', '⚡', '🗝', '👁', '✧', '✦', '🔮', '⚝', '⚕'][parseInt(card.id.replace('m', '')) % 11]}
                            </span>
                        </div>
                        <h3 className={`card-title ${deckType}`}>{card.name}</h3>
                    </div>
                </div>
            </motion.div>
        </motion.div>
    );
};

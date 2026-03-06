import { create } from 'zustand';
import type { TarotCardData, DeckType, SessionState } from '../types';

interface StoreState extends SessionState {
    setDeckType: (deckType: DeckType) => void;
    setMode: (mode: SessionState['mode']) => void;
    selectCard: (card: TarotCardData) => void;
    resetSession: () => void;
    chatHistory: { role: 'user' | 'assistant', content: string }[];
    addChatMessage: (msg: { role: 'user' | 'assistant', content: string }) => void;
}

export const useStore = create<StoreState>((set) => ({
    selectedCards: [],
    mode: 'intro',
    deckType: 'classic',
    chatHistory: [],

    setDeckType: (deckType) => set({ deckType }),

    setMode: (mode) => set({ mode }),

    selectCard: (card) => set((state) => {
        // Only allow selecting up to 3 cards
        if (state.selectedCards.length >= 3 || state.selectedCards.find(c => c.id === card.id)) {
            return state;
        }

        const newSelected = [...state.selectedCards, card];

        // Auto transition to reading if 3 cards selected
        if (newSelected.length === 3) {
            setTimeout(() => set({ mode: 'reading' }), 2000); // 2 second delay for animations
        }

        return { selectedCards: newSelected };
    }),

    resetSession: () => set({
        selectedCards: [],
        mode: 'intro',
        chatHistory: []
    }),

    addChatMessage: (msg) => set((state) => ({
        chatHistory: [...state.chatHistory, msg]
    }))
}));

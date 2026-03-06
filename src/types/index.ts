export type DeckType = 'modern' | 'classic' | 'cyberpunk';

export interface TarotCardData {
    id: string;
    name: string;
    arcana: 'Major' | 'Minor';
    suit?: 'Wands' | 'Cups' | 'Swords' | 'Pentacles';
    description: string;
    meaningUpright: string;
    meaningReversed: string;
}

export interface SessionState {
    selectedCards: TarotCardData[];
    mode: 'intro' | 'shuffling' | 'picking' | 'reading';
    deckType: DeckType;
}

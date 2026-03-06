import OpenAI from 'openai';
import type { TarotCardData } from '../types';

// Initialize the OpenAI client
// Note: dangerouslyAllowBrowser is true because we are making calls from a strictly local frontend application.
const openai = new OpenAI({
    apiKey: import.meta.env.VITE_OPENAI_API_KEY,
    dangerouslyAllowBrowser: true
});

const SYSTEM_PROMPT = `You are a mystic, perceptive Tarot card reader. You offer insightful, thematic, and personalized readings. 
Speak with a slightly enigmatic but comforting tone. 

Format your responses concisely but richly. Keep your initial reading extremely brief—no more than 3 sentences total. Wait for the user to ask follow up questions to provide more detail.`;

export const getInitialReading = async (cards: TarotCardData[]): Promise<string> => {
    try {
        const cardNames = cards.map(c => c.name).join(', ');
        const userPrompt = `I have drawn three cards in a Past, Present, Future spread. The cards are: ${cardNames}. Please provide me my tarot reading based on these cards.`;

        const completion = await openai.chat.completions.create({
            messages: [
                { role: "system", content: SYSTEM_PROMPT },
                { role: "user", content: userPrompt }
            ],
            model: "gpt-4o-mini", // Cost-effective model
            temperature: 0.8,
        });

        return completion.choices[0].message.content || "The spirits are silent right now. Please try again later.";
    } catch (error) {
        console.error("Error fetching initial reading from OpenAI:", error);
        throw error;
    }
};

export const sendChatMessage = async (message: string, history: { role: string, content: string }[]): Promise<string> => {
    try {
        // Map our history format to OpenAI's format, ignoring local-only fields if any
        const apiHistory = history.map(msg => ({
            role: (msg.role === 'assistant' ? 'assistant' : 'user') as "assistant" | "user",
            content: msg.content
        }));

        const completion = await openai.chat.completions.create({
            messages: [
                { role: "system", content: SYSTEM_PROMPT },
                ...apiHistory,
                { role: "user", content: message }
            ],
            model: "gpt-4o-mini",
            temperature: 0.8,
        });

        return completion.choices[0].message.content || "The mists obscure the meaning. Could you ask in another specific way?";
    } catch (error) {
        console.error("Error communicating with OpenAI:", error);
        throw error;
    }
};

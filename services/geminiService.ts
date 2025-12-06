import { ImageSize, AspectRatio } from "../types";

// This service now calls the Next.js Backend API
// This keeps the API KEY secure on the server

export const chatWithGemini = async (message: string, history: { role: string; parts: { text: string }[] }[], language: string = 'en') => {
  try {
    const response = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message, history, language })
    });
    
    if (!response.ok) throw new Error('AI request failed');
    const data = await response.json();
    return data.text;
  } catch (error) {
    console.error("Chat Service Error:", error);
    throw error;
  }
};

export const generateImage = async (prompt: string, size: ImageSize, aspectRatio: AspectRatio): Promise<string | undefined> => {
  try {
    const response = await fetch('/api/ai/image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt, size, aspectRatio })
    });

    if (!response.ok) throw new Error('Image generation failed');
    const data = await response.json();
    return data.imageUrl;
  } catch (error) {
    console.error("Image Service Error:", error);
    throw error;
  }
};

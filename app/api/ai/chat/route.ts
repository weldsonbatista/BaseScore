import { NextResponse } from 'next/server';
import { GoogleGenAI } from "@google/genai";

export async function POST(request: Request) {
  try {
    const { message, history, language } = await request.json();
    
    // Server-side environment variable access - SECURE
    const apiKey = process.env.API_KEY;
    if (!apiKey) {
        return NextResponse.json({ error: 'API Key missing' }, { status: 500 });
    }

    const ai = new GoogleGenAI({ apiKey });
    
    const systemInstruction = language === 'pt' 
      ? "Você é um especialista em futebol e assistente técnico. Ajude os atletas a entenderem suas estatísticas, melhore o jogo deles e forneça conselhos táticos. Responda sempre em Português."
      : language === 'es'
      ? "Eres un experto en fútbol y asistente de entrenador. Ayuda a los atletas a entender sus estadísticas, mejorar su juego y proporciona consejos tácticos. Responde siempre en Español."
      : "You are an expert football (soccer) analyst and coach assistant. You help athletes understand their statistics, improve their game, and provide tactical advice. Always respond in English.";
  
    const chat = ai.chats.create({
      model: 'gemini-3-pro-preview',
      history: history.map((h: any) => ({
          role: h.role,
          parts: h.parts
      })),
      config: { systemInstruction }
    });
  
    const response = await chat.sendMessage({ message });
    return NextResponse.json({ text: response.text });
  } catch (error) {
    console.error("AI Chat Error:", error);
    return NextResponse.json({ error: 'Failed to process AI request' }, { status: 500 });
  }
}

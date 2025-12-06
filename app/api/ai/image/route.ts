import { NextResponse } from 'next/server';
import { GoogleGenAI } from "@google/genai";

export async function POST(request: Request) {
  try {
    const { prompt, size, aspectRatio } = await request.json();
    
    const apiKey = process.env.API_KEY;
    if (!apiKey) {
        return NextResponse.json({ error: 'API Key missing' }, { status: 500 });
    }

    const ai = new GoogleGenAI({ apiKey });
    
    const response = await ai.models.generateContent({
        model: 'gemini-3-pro-image-preview',
        contents: {
            parts: [{ text: prompt }]
        },
        config: {
            imageConfig: {
                imageSize: size,
                aspectRatio: aspectRatio,
            }
        }
    });

    let imageUrl = undefined;
    if (response.candidates?.[0]?.content?.parts) {
        for (const part of response.candidates[0].content.parts) {
            if (part.inlineData && part.inlineData.data) {
                imageUrl = `data:image/png;base64,${part.inlineData.data}`;
                break;
            }
        }
    }

    return NextResponse.json({ imageUrl });
  } catch (error) {
    console.error("AI Image Error:", error);
    return NextResponse.json({ error: 'Failed to generate image' }, { status: 500 });
  }
}

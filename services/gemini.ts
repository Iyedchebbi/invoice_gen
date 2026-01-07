import { GoogleGenAI, Type } from "@google/genai";

// Access the API key safely using Vite's import.meta.env.
// We cast to any to avoid TypeScript errors if the types aren't strictly defined in the project.
const apiKey = (import.meta as any).env?.VITE_API_KEY || '';

const ai = new GoogleGenAI({ apiKey });

export const polishDescription = async (rawText: string): Promise<string> => {
  if (!apiKey) {
    console.warn("API Key is missing. Returning raw text.");
    return rawText;
  }
  if (!rawText || rawText.length < 3) return rawText;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Rewrite the following invoice item description to be professional, concise, and business-appropriate. 
      Do not add quotes. Keep it under 20 words.
      
      Input: "${rawText}"`,
    });
    
    return response.text?.trim() || rawText;
  } catch (error) {
    console.error("Error polishing text:", error);
    return rawText;
  }
};

export const generateInvoiceDetails = async () => {
  if (!apiKey) {
    console.warn("API Key is missing.");
    return null;
  }

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: "Generate realistic mock invoice details for a creative agency (sender) and a corporate client.",
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            senderName: { type: Type.STRING },
            senderEmail: { type: Type.STRING },
            senderAddress: { type: Type.STRING },
            clientName: { type: Type.STRING },
            clientEmail: { type: Type.STRING },
            clientAddress: { type: Type.STRING },
          },
        },
      },
    });

    let text = response.text || '{}';
    // Robustly strip markdown code blocks if present
    text = text.replace(/```json/g, '').replace(/```/g, '').trim();
    
    return JSON.parse(text);
  } catch (error) {
    console.error("Error generating details:", error);
    return null;
  }
};
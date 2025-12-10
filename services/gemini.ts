import { GoogleGenAI, HarmCategory, HarmBlockThreshold } from "@google/genai";
import { Theme, TextLength, PerformanceMetrics } from "../types";

// The API key is securely loaded from the environment variable.
const API_KEY = process.env.API_KEY;

const ai = new GoogleGenAI({ apiKey: API_KEY });

const TEXT_MODEL_NAME = 'gemini-2.5-flash';
const IMAGE_MODEL_NAME = 'gemini-2.5-flash-image';

// Safety settings configuration
const safetySettings = [
  {
    category: HarmCategory.HARM_CATEGORY_HARASSMENT,
    threshold: HarmBlockThreshold.BLOCK_LOW_AND_ABOVE,
  },
  {
    category: HarmCategory.HARM_CATEGORY_HATE_SPEECH,
    threshold: HarmBlockThreshold.BLOCK_LOW_AND_ABOVE,
  },
  {
    category: HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT,
    threshold: HarmBlockThreshold.BLOCK_LOW_AND_ABOVE,
  },
  {
    category: HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT,
    threshold: HarmBlockThreshold.BLOCK_LOW_AND_ABOVE,
  },
];

export const generateCreativeWriting = async (
  theme: Theme,
  length: TextLength,
  userContext: string
): Promise<{ text: string; metrics: PerformanceMetrics }> => {
  const startTime = performance.now();
  
  try {
    let wordCountInstruction = "";
    switch (length) {
      case 'Flash (Short)':
        wordCountInstruction = "Keep it concise, approximately 100-200 words.";
        break;
      case 'Standard (Medium)':
        wordCountInstruction = "Aim for a balanced length, approximately 400-600 words.";
        break;
      case 'Epic (Long)':
        wordCountInstruction = "Write a detailed and extensive piece, approximately 800-1200 words.";
        break;
    }

    const prompt = `
      Act as a world-class creative writer. 
      I need you to write a piece based on the following parameters:
      
      Theme: ${theme}
      Context/Prompt provided by user: "${userContext}"
      Length Instruction: ${wordCountInstruction}

      Style Guide:
      - Be evocative, showing rather than telling.
      - Use rich imagery suitable for the ${theme} genre.
      - If the theme is Poetry, format it accordingly.
      - Do not include a preamble like "Here is your story". Just begin the writing.
    `;

    const response = await ai.models.generateContent({
      model: TEXT_MODEL_NAME,
      contents: prompt,
      config: {
        temperature: 0.8, // Slightly higher for creativity
        topK: 40,
        topP: 0.95,
        safetySettings: safetySettings,
      }
    });

    const endTime = performance.now();
    const durationMs = Math.round(endTime - startTime);
    const usage = response.usageMetadata;

    // Check if the response was blocked
    if (!response.candidates || response.candidates.length === 0) {
      throw new Error("The AI could not generate content based on this prompt due to safety guidelines. Please try a different context.");
    }
    
    // Check finish reason if available
    const candidate = response.candidates[0];
    if (candidate.finishReason === 'SAFETY') {
        throw new Error("Content generation was blocked for safety reasons.");
    }

    return {
      text: response.text || "No content generated. Please try again.",
      metrics: {
        durationMs,
        inputTokens: usage?.promptTokenCount || 0,
        outputTokens: usage?.candidatesTokenCount || 0,
        totalTokens: usage?.totalTokenCount || 0
      }
    };

  } catch (error: any) {
    console.error("Gemini API Error (Text):", error);
    if (error.message.includes("SAFETY")) {
        throw new Error("The request was blocked by safety filters. Please revise your prompt to be more appropriate.");
    }
    throw new Error(error.message || "Failed to generate content.");
  }
};

export const generateIllustration = async (
  theme: Theme,
  userContext: string
): Promise<string | null> => {
  try {
    // Construct a visual prompt based on the theme and context
    const prompt = `
      Create a high-quality, atmospheric, digital art illustration suitable for a creative writing piece.
      Genre/Theme: ${theme}.
      Subject Context: ${userContext}.
      Style: Artistic, evocative, cinematic lighting, highly detailed, no text in the image.
    `;

    const response = await ai.models.generateContent({
      model: IMAGE_MODEL_NAME,
      contents: {
        parts: [{ text: prompt }]
      },
      config: {
        safetySettings: safetySettings,
      }
      // Note: gemini-2.5-flash-image does not support responseMimeType or specific aspect ratio config in the same way as Pro models yet,
      // but we request the image via the prompt and standard generateContent.
    });

    // Iterate through parts to find inlineData (the image)
    if (response.candidates && response.candidates[0].content && response.candidates[0].content.parts) {
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData) {
          const base64EncodeString = part.inlineData.data;
          return `data:${part.inlineData.mimeType};base64,${base64EncodeString}`;
        }
      }
    }
    
    return null;
  } catch (error: any) {
    console.error("Gemini API Error (Image):", error);
    // We return null rather than throwing so the text can still be displayed
    return null;
  }
};
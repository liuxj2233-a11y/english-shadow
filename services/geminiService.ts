
import { GoogleGenAI, Type } from "@google/genai";
import { SentenceSegment } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || "" });

/**
 * Converts a file to base64
 */
const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      const base64String = (reader.result as string).split(',')[1];
      resolve(base64String);
    };
    reader.onerror = (error) => reject(error);
  });
};

export const segmentVideo = async (videoFile: File): Promise<SentenceSegment[]> => {
  const base64Data = await fileToBase64(videoFile);

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: {
      parts: [
        {
          inlineData: {
            mimeType: videoFile.type,
            data: base64Data,
          },
        },
        {
          text: "Transcribe this English video and segment it into individual sentences. Provide a JSON list of objects. Each object MUST have: 'text' (the sentence text), 'startTime' (in seconds as a float), and 'endTime' (in seconds as a float). Ensure the timestamps are as precise as possible for language learning shadowing. Do not combine sentences into paragraphs.",
        },
      ],
    },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            text: { type: Type.STRING },
            startTime: { type: Type.NUMBER },
            endTime: { type: Type.NUMBER },
          },
          required: ["text", "startTime", "endTime"],
        },
      },
    },
  });

  const jsonStr = response.text;
  if (!jsonStr) throw new Error("No response from AI");
  
  const rawSegments = JSON.parse(jsonStr);
  return rawSegments.map((s: any, index: number) => ({
    ...s,
    id: `seg-${index}`,
  }));
};

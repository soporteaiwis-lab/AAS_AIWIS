import { GoogleGenAI, Type } from "@google/genai";
import { SunoAnalysisResult } from "../types";

// Helper to convert File to Base64
const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      const result = reader.result as string;
      // Remove the Data-URL declaration (e.g., "data:audio/mp3;base64,")
      const base64 = result.split(',')[1];
      resolve(base64);
    };
    reader.onerror = (error) => reject(error);
  });
};

export const analyzeAudioForSuno = async (audioFile: File): Promise<SunoAnalysisResult> => {
  if (!process.env.API_KEY) {
    throw new Error("API Key is missing. Please check your environment configuration.");
  }

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const base64Audio = await fileToBase64(audioFile);

  // Schema definition based on the user's "Prompt 1" requirements
  const responseSchema = {
    type: Type.OBJECT,
    properties: {
      style_prompt: {
        type: Type.STRING,
        description: "A specialized description optimized for Suno AI generation (e.g., 'Upbeat Synthwave, Female Vocals, lo-fi drums'). Focus on genre, vibe, and key instruments.",
      },
      gender_detection: {
        type: Type.STRING,
        enum: ["Male", "Female", "Instrumental", "Duet", "Choir", "Unknown"],
        description: "The predominant vocal type detected in the audio.",
      },
      lyrics_transcription: {
        type: Type.STRING,
        description: "Transcription of the lyrics if vocals are present. Return 'Instrumental' or empty string if no lyrics.",
      },
      bpm_estimate: {
        type: Type.INTEGER,
        description: "The estimated Beats Per Minute (BPM) of the track.",
      },
      mood_tags: {
        type: Type.ARRAY,
        items: { type: Type.STRING },
        description: "List of 3-5 mood descriptors (e.g., Melancholic, Energetic, Dark).",
      },
      instrumentation: {
        type: Type.ARRAY,
        items: { type: Type.STRING },
        description: "List of dominant instruments identified (e.g., Synthesizer, Electric Guitar, 808 Bass).",
      },
      technical_quality: {
        type: Type.STRING,
        description: "Brief comment on audio texture (e.g., Lo-fi, High Fidelity, Distorted, Reverb-heavy).",
      }
    },
    required: ["style_prompt", "gender_detection", "bpm_estimate", "mood_tags", "instrumentation"],
  };

  try {
    // USING THE BEST MODEL: gemini-3-pro-preview for complex multimodal reasoning
    const response = await ai.models.generateContent({
      model: "gemini-3-pro-preview", 
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: audioFile.type || "audio/mp3",
              data: base64Audio,
            },
          },
          {
            text: `Act as a world-class sound engineer and AI music producer.
            
            Analyze the attached audio file with high precision. Your goal is to create the PERFECT prompt for Suno AI to recreate this vibe.
            
            Pay attention to:
            1. Nuances in the instrumentation (e.g., 'distorted 808s' vs just 'bass').
            2. Exact vocal texture (e.g., 'breathy female vocals' vs 'female vocals').
            3. The groove and BPM.
            4. The mixing style (e.g., 'wall of sound', 'minimalist', 'lo-fi').
            
            Extract the data into the requested JSON format.`
          },
        ],
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: responseSchema,
        temperature: 0.2, // Low temperature for precision
      },
    });

    if (!response.text) {
      throw new Error("No response from Gemini.");
    }

    const result = JSON.parse(response.text) as SunoAnalysisResult;
    return result;

  } catch (error: any) {
    console.error("Gemini Analysis Error:", error);
    // Return a clearer error message
    throw new Error(error.message || "Unknown error occurred during Gemini analysis.");
  }
};
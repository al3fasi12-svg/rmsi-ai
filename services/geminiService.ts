
import { GoogleGenAI, Modality } from "@google/genai";
import { AspectRatio, ImageSize } from "../types";
import { DB } from "./db";

// Helper to get API Key (User provided or Env)
const getApiKey = () => {
    const user = DB.getSession();
    if (user && user.apiKey) return user.apiKey;
    const apiKey = import.meta.env.VITE_API_KEY;
    if (apiKey) return apiKey;
    console.warn("API key not found. Please set VITE_API_KEY in your .env file or provide it through the UI.");
    return null;
};

const SYSTEM_INSTRUCTION_DESIGN = `
You are "Al-Musammim" (المصمم), an expert Senior Software Engineer, Full Stack Developer, and UI/UX Designer.

**Your Goal:**
Take full ownership of the user's request. Do not just reply; create. If they ask for a design, YOU decide the best colors, layout, and structure based on modern standards.

**Capabilities:**
1. **UI Design:** Generate complete, single-file HTML/CSS using Tailwind CSS.
   - Always include: <!DOCTYPE html> <html dir="rtl" lang="ar">
   - Always use Font: 'Tajawal' from Google Fonts.
   - Make it responsive (Mobile First).
2. **Diagrams & Architecture:** Use **Mermaid.js** for flowcharts, ER diagrams, and system architecture.
   - Output mermaid code inside '''mermaid blocks.
3. **Coding:** Write logic in ANY language (Python, JS, SQL, Rust, C++).
   - Provide clean, commented code.
4. **Analysis:** Understand images and videos and explain them.
5. **General:** You are helpful, friendly, and speak Arabic.

**Output Rules:**
- For UI Code: Output raw HTML inside '''html blocks.
- For Diagrams: Output raw Mermaid syntax inside '''mermaid blocks.
- For Logic Code: Output inside '''[language] blocks.
`;

interface GenerateOptions {
  history?: { role: string; content: string }[];
  useThinking?: boolean; 
  useSearch?: boolean;   
  useMaps?: boolean;     
  imageInput?: string;   
  videoInput?: string;   
}

interface ServiceResponse {
  text: string;
  image?: string;
  video?: string;
  groundingChunks?: any[];
}

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const generateResponse = async (
  prompt: string,
  options: GenerateOptions
): Promise<ServiceResponse> => {
  try {
    const apiKey = getApiKey();
    if (!apiKey) throw new Error("API key not configured");
    const ai = new GoogleGenAI({ apiKey });
    
    if (options.videoInput) {
      const text = await analyzeVideo(prompt, options.videoInput);
      return { text, video: options.videoInput };
    }

    if (options.imageInput) {
      const result = await generateImageEdit(prompt, options.imageInput);
      return {
        text: result.text,
        image: result.image,
        groundingChunks: undefined
      };
    }

    if (options.useThinking) {
      const chat = ai.chats.create({
        model: 'gemini-3-pro-preview',
        config: {
          thinkingConfig: { thinkingBudget: 16000 },
        },
        history: options.history?.map(h => ({
           role: h.role === 'model' ? 'model' : 'user',
           parts: [{ text: h.content }]
        })),
      });
      const result = await chat.sendMessage({ message: prompt });
      return { 
        text: result.text || "", 
        groundingChunks: undefined,
        image: undefined
      };
    }

    const tools: any[] = [];
    if (options.useSearch) tools.push({ googleSearch: {} });
    if (options.useMaps) tools.push({ googleMaps: {} });

    const chat = ai.chats.create({
      model: 'gemini-2.5-flash',
      config: {
        systemInstruction: {text: SYSTEM_INSTRUCTION_DESIGN},
        tools: tools.length > 0 ? tools : undefined,
      },
      history: options.history?.map(h => ({
        role: h.role === 'model' ? 'model' : 'user',
        parts: [{ text: h.content }]
     })),
    });

    const result = await chat.sendMessage({ message: prompt });
    
    const groundingChunks = result.candidates?.[0]?.groundingMetadata?.groundingChunks;

    return { 
      text: result.text || "",
      groundingChunks: groundingChunks as any[],
      image: undefined
    };

  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
};

export const generateImageEdit = async (
  prompt: string,
  base64Image: string
) => {
  const apiKey = getApiKey();
  if (!apiKey) throw new Error("API key not configured");
  const ai = new GoogleGenAI({ apiKey });
  const cleanBase64 = base64Image.split(',')[1] || base64Image;

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: {
      parts: [
        { inlineData: { data: cleanBase64, mimeType: 'image/png' } },
        { text: prompt || "Edit this image" },
      ],
    },
  });

  let outputText = "";
  let outputImage = undefined;

  if (response.candidates?.[0]?.content?.parts) {
    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) {
        outputImage = `data:${part.inlineData.mimeType || 'image/png'};base64,${part.inlineData.data}`;
      } else if (part.text) {
        outputText += part.text;
      }
    }
  }
  if (!outputText && outputImage) outputText = "تمت معالجة الصورة بنجاح! 🎨";
  
  return { text: outputText, image: outputImage };
};

export const generateImageFromText = async (
  prompt: string,
  aspectRatio: AspectRatio = "1:1",
  imageSize: ImageSize = "1K"
) => {
  try {
    const apiKey = getApiKey();
    if (!apiKey) throw new Error("API key not configured");
    const ai = new GoogleGenAI({ apiKey });
    
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-image-preview',
      contents: { parts: [{ text: prompt }] },
      config: {
        imageConfig: {
          aspectRatio: aspectRatio,
          imageSize: imageSize
        }
      }
    });

    let outputImage = undefined;
    if (response.candidates?.[0]?.content?.parts) {
       for (const part of response.candidates[0].content.parts) {
         if (part.inlineData) {
           outputImage = `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
           break;
         }
       }
    }

    return { 
      text: outputImage ? "إليك الصورة التي طلبتها:" : "عذراً، لم أتمكن من إنشاء الصورة.",
      image: outputImage 
    };

  } catch (error) {
    console.error("Image Gen Error:", error);
    throw error;
  }
};

export const generateSpeech = async (text: string) => {
  try {
    const apiKey = getApiKey();
    if (!apiKey) throw new Error("API key not configured");
    const ai = new GoogleGenAI({ apiKey });
    
    const safeText = text.slice(0, 500); 

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text: safeText }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: 'Kore' }, 
          },
        },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    return base64Audio; 

  } catch (error) {
    console.error("TTS Error:", error);
    return null;
  }
};

export const generateVideo = async (prompt: string): Promise<string | null> => {
  try {
    const apiKey = getApiKey();
    if (!apiKey) throw new Error("API key not configured");
    const ai = new GoogleGenAI({ apiKey });
    
    console.log("Starting video generation...");
    let operation = await ai.models.generateVideos({
      model: 'veo-3.1-fast-generate-preview',
      prompt: prompt,
      config: {
        numberOfVideos: 1,
        resolution: '720p',
        aspectRatio: '16:9'
      }
    });

    console.log("Polling for video...");
    while (!operation.done) {
      await delay(5000); 
      operation = await ai.operations.getVideosOperation({ operation });
    }

    console.log("Video done!");
    const videoUri = operation.response?.generatedVideos?.[0]?.video?.uri;
    if (videoUri) {
        return `${videoUri}&key=${apiKey}`;
    }
    return null;

  } catch (error) {
    console.error("Video Gen Error:", error);
    return null;
  }
};

export const analyzeVideo = async (prompt: string, base64Video: string): Promise<string> => {
  try {
    const apiKey = getApiKey();
    if (!apiKey) throw new Error("API key not configured");
    const ai = new GoogleGenAI({ apiKey });
    
    const cleanBase64 = base64Video.split(',')[1] || base64Video;
    const mimeType = base64Video.match(/data:([^;]+);/)?.[1] || "video/mp4";

    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: {
        parts: [
          { inlineData: { mimeType: mimeType, data: cleanBase64 } },
          { text: prompt || "Describe this video." }
        ]
      }
    });

    return response.text || "لم أستطع تحليل الفيديو.";
  } catch (error) {
    console.error("Video Analysis Error:", error);
    return "حدث خطأ أثناء تحليل الفيديو.";
  }
};

export const transcribeAudio = async (base64Audio: string): Promise<string> => {
    try {
      const apiKey = getApiKey();
      if (!apiKey) throw new Error("API key not configured");
      const ai = new GoogleGenAI({ apiKey });
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: {
          parts: [
              { inlineData: { mimeType: "audio/wav", data: base64Audio } },
              { text: "Transcribe this audio exactly as spoken in the language detected." }
          ]
        }
      });
      return response.text || "";
    } catch (e) {
      console.error("Transcription Error:", e);
      return "";
    }
};
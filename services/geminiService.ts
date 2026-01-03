import { GoogleGenAI, Chat } from "@google/genai";

// Initialize Gemini Client
// We assume process.env.API_KEY is available as per instructions.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Encodes a File object to a base64 string.
 */
export const fileToGenerativePart = async (file: File): Promise<{ inlineData: { data: string; mimeType: string } }> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result as string;
      // Remove data url prefix (e.g. "data:image/jpeg;base64,")
      const base64Data = base64String.split(',')[1];
      resolve({
        inlineData: {
          data: base64Data,
          mimeType: file.type
        }
      });
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

/**
 * Feature: Nano Banana powered app (Image Editing)
 * Model: gemini-2.5-flash-image
 */
export const editImageWithGemini = async (
  base64Image: string,
  prompt: string,
  mimeType: string = 'image/jpeg'
): Promise<{ imageUrl?: string; text?: string }> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            inlineData: {
              data: base64Image,
              mimeType: mimeType,
            },
          },
          {
            text: prompt,
          },
        ],
      },
    });

    let resultImage: string | undefined;
    let resultText: string | undefined;

    // Iterate through parts to find image or text
    const parts = response.candidates?.[0]?.content?.parts;
    if (parts) {
      for (const part of parts) {
        if (part.inlineData) {
          resultImage = `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
        } else if (part.text) {
          resultText = part.text;
        }
      }
    }

    return { imageUrl: resultImage, text: resultText };

  } catch (error) {
    console.error("Error editing image:", error);
    throw error;
  }
};

/**
 * Feature: Analyze images
 * Model: gemini-3-pro-preview
 */
export const analyzeImageWithGemini = async (
  base64Image: string,
  prompt: string,
  mimeType: string = 'image/jpeg'
): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: {
        parts: [
          {
            inlineData: {
              data: base64Image,
              mimeType: mimeType,
            },
          },
          {
            text: prompt,
          },
        ],
      },
    });

    return response.text || "未生成分析结果。";
  } catch (error) {
    console.error("Error analyzing image:", error);
    throw error;
  }
};

/**
 * Feature: Chat Q&A about Regulations
 * Model: gemini-3-pro-preview (Upgraded for complex reasoning)
 * Tool: Google Search (Enabled for real-time citations)
 */
export const createRegulationChat = (): Chat => {
  return ai.chats.create({
    model: 'gemini-3-pro-preview',
    config: {
      systemInstruction: "你是一位汽车法规领域的专家顾问，特别专长于 UN ECE 法规（欧盟）、GB 标准（中国）以及 ISO 安全标准。你的回答必须基于准确的法规文本或实时搜索结果。在解释法规时，请保持专业、客观。如果使用了搜索工具，请确保你的回答中引用的信息是准确的。",
      tools: [{ googleSearch: {} }],
    }
  });
};

/**
 * Feature: Document Q&A
 * Model: gemini-1.5-pro (Best for large context/document reading)
 * Note: Gemini 1.5/2.5 series handles PDF/Images via inlineData excellently.
 */
export const queryDocument = async (
  file: File,
  question: string,
  chatHistory: { role: 'user' | 'model'; text: string }[]
): Promise<string> => {
  try {
    const filePart = await fileToGenerativePart(file);
    
    // Construct history for context
    // We send the file in the current turn to ensure it's fresh in context
    const parts: any[] = [filePart, { text: question }];

    // Use Gemini 2.5 Flash for fast, high-capacity document reading
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash', 
      contents: {
        parts: parts
      },
      config: {
        systemInstruction: "你是一个文档分析助手。用户上传了一个文件（可能是图片、PDF或文本）。请完全基于该文件的内容来回答用户的问题。如果文件中没有提到用户问的内容，请明确告知。保持回答简洁、准确。",
      }
    });

    return response.text || "无法从文档中获取答案。";
  } catch (error) {
    console.error("Error querying document:", error);
    throw error;
  }
};
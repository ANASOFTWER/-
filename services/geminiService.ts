import { GoogleGenAI } from "@google/genai";
import { DesignRequest } from "../types";

// Helper to strip the data URL prefix
const stripBase64Prefix = (base64Str: string) => {
  return base64Str.replace(/^data:image\/\w+;base64,/, "");
};

const getMimeType = (base64Str: string) => {
  const match = base64Str.match(/^data:(image\/\w+);base64,/);
  return match ? match[1] : "image/jpeg";
};

export const generateRoomDesign = async (request: DesignRequest): Promise<string> => {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    const basePrompt = `
      Act as a world-class interior designer. 
      Redesign the interior of the room shown in the first image.
      
      Target Room Type: ${request.roomType}
      Target Design Style: ${request.style}
    `;

    let specificInstructions = `
      Instructions:
      1. Keep the structural layout of the room (walls, windows, doors) mostly similar to the original to ensure it is recognizable.
      2. Completely overhaul the furniture, colors, textures, lighting, and decoration to match the '${request.style}' style perfectly.
      3. Ensure high photorealism, correct perspective, and beautiful lighting.
      4. ${request.additionalPrompt ? `Additional user requirements: ${request.additionalPrompt}` : ''}
    `;

    // Add instructions for furniture integration if provided
    if (request.furnitureImage) {
        specificInstructions += `
        5. IMPORTANT: The second image provided is a specific piece of furniture (e.g., sofa, bed, chair, cabinet) that the user OWNS and wants to see in the room. You MUST integrate this specific furniture item into the redesigned room. 
           - Place it in a logical and aesthetically pleasing position.
           - Adjust its perspective, lighting, and shadows to match the new room design seamlessly.
           - If it is a large item like a sofa or bed, it should be a primary element.
        `;
    }

    const promptText = `${basePrompt}\n${specificInstructions}\nReturn ONLY the generated image of the result.`;

    const base64Data = stripBase64Prefix(request.image);
    const mimeType = getMimeType(request.image);

    const parts: any[] = [
      { text: promptText },
      {
        inlineData: {
          data: base64Data,
          mimeType: mimeType,
        },
      },
    ];

    // Append furniture image if available
    if (request.furnitureImage) {
      const furnitureBase64 = stripBase64Prefix(request.furnitureImage);
      const furnitureMime = getMimeType(request.furnitureImage);
      parts.push({
        inlineData: {
          data: furnitureBase64,
          mimeType: furnitureMime,
        },
      });
    }

    // Using gemini-2.5-flash-image for efficient image-to-image editing tasks
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: parts,
      },
      config: {
        // No responseMimeType needed for image generation models generally
      }
    });

    // Parse the response to find the image
    const responseParts = response.candidates?.[0]?.content?.parts;
    
    if (!responseParts) {
      throw new Error("لم يتم استلام أي بيانات من النموذج.");
    }

    // Look for the inlineData (image) part
    for (const part of responseParts) {
      if (part.inlineData && part.inlineData.data) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }

    throw new Error("لم يتم إنشاء صورة في الاستجابة. حاول مرة أخرى.");

  } catch (error: any) {
    console.error("Gemini API Error:", error);
    throw new Error(error.message || "حدث خطأ أثناء الاتصال بخدمة الذكاء الاصطناعي.");
  }
};
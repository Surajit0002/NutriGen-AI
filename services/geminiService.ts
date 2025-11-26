import { GoogleGenAI, Type } from "@google/genai";
import { Recipe, DietPlan } from "../types";

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

// Helper to validate API key
export const checkApiKey = () => {
  if (!apiKey) {
    console.error("API Key is missing. Please set process.env.API_KEY.");
    return false;
  }
  return true;
};

// --- Recipe Generation ---

export const generateRecipe = async (
  ingredients: string,
  cuisine: string,
  dietary: string,
  mealType: string
): Promise<Recipe | null> => {
  if (!checkApiKey()) return null;

  const prompt = `Create a creative and delicious recipe.
  Ingredients to use: ${ingredients || 'Any'}.
  Cuisine style: ${cuisine || 'Any'}.
  Dietary restrictions: ${dietary || 'None'}.
  Meal type: ${mealType || 'Any'}.
  
  Also provide a detailed visual description of the final dish in the 'imagePrompt' field so I can generate an image of it later.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING },
            description: { type: Type.STRING },
            prepTime: { type: Type.STRING },
            cookTime: { type: Type.STRING },
            servings: { type: Type.NUMBER },
            calories: { type: Type.NUMBER },
            macros: {
              type: Type.OBJECT,
              properties: {
                protein: { type: Type.STRING },
                carbs: { type: Type.STRING },
                fats: { type: Type.STRING },
              },
            },
            ingredients: { type: Type.ARRAY, items: { type: Type.STRING } },
            instructions: { type: Type.ARRAY, items: { type: Type.STRING } },
            tags: { type: Type.ARRAY, items: { type: Type.STRING } },
            imagePrompt: { type: Type.STRING, description: "A detailed visual description of the plated dish for image generation" }
          },
        },
      },
    });

    if (response.text) {
      return JSON.parse(response.text) as Recipe;
    }
    return null;
  } catch (error) {
    console.error("Error generating recipe:", error);
    throw error;
  }
};

// --- Diet Plan Generation ---

export const generateDietPlan = async (
  goal: string,
  calories: string,
  dietary: string,
  days: number
): Promise<DietPlan | null> => {
  if (!checkApiKey()) return null;

  const prompt = `Create a ${days}-day diet plan.
  Goal: ${goal}.
  Target Calories: ${calories}.
  Dietary Restrictions: ${dietary}.
  
  For each day, provide breakfast, lunch, dinner, and a snack.
  Ensure variety and nutritional balance.
  `;

  // We need a complex schema for nested recipes within a diet plan
  // To keep it robust within token limits, we'll simplify the nested recipe structure slightly for the plan
  // or rely on the model's ability to handle deep nesting. gemini-2.5-flash handles this well.

  const recipeSchema = {
    type: Type.OBJECT,
    properties: {
      name: { type: Type.STRING },
      description: { type: Type.STRING },
      prepTime: { type: Type.STRING },
      cookTime: { type: Type.STRING },
      servings: { type: Type.NUMBER },
      calories: { type: Type.NUMBER },
      macros: {
        type: Type.OBJECT,
        properties: {
          protein: { type: Type.STRING },
          carbs: { type: Type.STRING },
          fats: { type: Type.STRING },
        },
      },
      ingredients: { type: Type.ARRAY, items: { type: Type.STRING } },
      instructions: { type: Type.ARRAY, items: { type: Type.STRING } },
      tags: { type: Type.ARRAY, items: { type: Type.STRING } },
    },
  };

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            description: { type: Type.STRING },
            weeklyPlan: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  day: { type: Type.STRING },
                  totalCalories: { type: Type.NUMBER },
                  breakfast: recipeSchema,
                  lunch: recipeSchema,
                  dinner: recipeSchema,
                  snack: recipeSchema,
                },
              },
            },
          },
        },
      },
    });

    if (response.text) {
      return JSON.parse(response.text) as DietPlan;
    }
    return null;
  } catch (error) {
    console.error("Error generating diet plan:", error);
    throw error;
  }
};

// --- Image Generation ---

export const generateFoodImage = async (imagePrompt: string): Promise<string | null> => {
  if (!checkApiKey()) return null;

  try {
    // Using gemini-2.5-flash-image (nano banana) for generation
    // We send a text prompt and expect an image in the response parts
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            text: `Professional food photography, 4k, high detail, studio lighting. ${imagePrompt}`,
          },
        ],
      },
      config: {
        imageConfig: {
          aspectRatio: "16:9", // Landscape for cards
        },
      },
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
      }
    }
    return null;
  } catch (error) {
    console.error("Error generating image:", error);
    return null;
  }
};

// --- Chat ---

export const sendChatMessage = async (history: {role: string, parts: {text: string}[]}[], message: string) => {
    if (!checkApiKey()) return "API Key missing";

    try {
        const chat = ai.chats.create({
            model: 'gemini-2.5-flash',
            history: history,
            config: {
                systemInstruction: "You are a world-class chef and nutritionist. You are helpful, encouraging, and knowledgeable about food science, cooking techniques, and dietary health. Keep answers concise."
            }
        });

        const result = await chat.sendMessage({ message });
        return result.text;
    } catch (error) {
        console.error("Chat error", error);
        throw error;
    }
}

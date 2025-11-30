import { GoogleGenAI } from "@google/genai";
import { Language } from "../types";

// Initialize Gemini
const apiKey = process.env.API_KEY || ''; 
const ai = new GoogleGenAI({ apiKey });

export const getClothingRecommendation = async (date: string, temp: number, condition: string, lang: Language): Promise<string> => {
  if (!apiKey) return lang === 'zh' ? "請穿著舒適的衣物。" : "Wear comfortable layers.";

  try {
    const prompt = `
      I am a male tourist visiting Taiwan on ${date}. 
      The weather is expected to be ${temp}°C and ${condition}.
      Give me a very short (max 20 words), stylish, Japanese-minimalist style clothing recommendation.
      Output language: ${lang === 'zh' ? 'Traditional Chinese (Taiwan)' : 'English'}.
      Do not include intro/outro text.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text || (lang === 'zh' ? "建議洋蔥式穿搭。" : "Light layers recommended.");
  } catch (error) {
    console.error("Gemini Error:", error);
    return lang === 'zh' ? "請攜帶薄外套與舒適鞋子。" : "Bring a light jacket and comfortable shoes.";
  }
};

export const getTaiwanCulturalTips = async (lang: Language): Promise<string[]> => {
  const fallback = lang === 'zh' 
    ? [
        "捷運上(包含博愛座)禁止飲食，違者重罰。",
        "手扶梯習慣靠右站立，左側通行。",
        "室內公共場所及大眾運輸全面禁菸。",
        "餐廳通常不收小費，部分加收10%服務費。",
        "請勿隨地丟棄垃圾，需分類回收。",
        "行人穿越馬路請遵守號誌，車輛需禮讓行人。",
        "部分寺廟入內需脫帽，禁止對神像拍照。"
      ]
    : [
        "Eating/Drinking is strictly prohibited on MRT (fines apply).",
        "Stand on the right side of escalators.",
        "Smoking is banned in all indoor public places.",
        "Tipping is not customary; 10% charge often added.",
        "Strict trash separation and recycling rules.",
        "Vehicles must yield to pedestrians; cross at crosswalks.",
        "Remove hats in temples; ask before photographing deities."
      ];

  if (!apiKey) return fallback;

  try {
    const prompt = `
      Provide 7 essential, highly practical tips for a tourist visiting Taiwan.
      Focus STRICTLY on **Local Laws (fines, bans)** and **Cultural Etiquette** that a tourist might accidentally violate.
      Output language: ${lang === 'zh' ? 'Traditional Chinese (Taiwan)' : 'English'}.
      Return a raw JSON array of strings only. No markdown formatting.
      Example: ["Tip 1", "Tip 2"]
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json"
      }
    });
    
    const text = response.text;
    if (!text) return fallback;
    return JSON.parse(text);
  } catch (error) {
    console.error("Gemini Tips Error:", error);
    return fallback;
  }
};
import { GoogleGenAI, Type } from "@google/genai";
import { LotteryDraw, Prediction } from "../types";

// Initialize Gemini Client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generatePredictions = async (history: LotteryDraw[]): Promise<Prediction[]> => {
  // Sort history by issue descending (newest first) to ensure we get the latest draws
  // Issues are strings like "24001", "12001".
  const sortedHistory = [...history].sort((a, b) => parseInt(b.issue) - parseInt(a.issue));

  // We only take the last 50 draws (which are now the first 50 in the sorted array) 
  // to fit well within context and focus on recent trends
  const recentHistory = sortedHistory.slice(0, 200);
  
  const historyString = recentHistory.map(draw => 
    `Issue ${draw.issue}: Red[${draw.red.join(',')}] Blue[${draw.blue}]`
  ).join('\n');

  const prompt = `
    作为一位资深的数据分析专家和概率论大师，请根据以下双色球（Double Color Ball）的历史开奖数据进行分析。
    
    双色球规则：
    - 红球：从1到33中选择6个不重复的号码。
    - 蓝球：从1到16中选择1个号码。
    
    历史数据（最近50期）：
    ${historyString}
    
    请根据历史数据的冷热号、遗漏值、奇偶比、区间分布等专业指标，预测下一期最可能出现的5组号码组合。
    
    重要：推荐理由 (reasoning) 必须使用**中文**撰写，简明扼要地解释为什么推荐这组号码（例如：基于热号防守、遗漏值回归等）。
    请确保输出严格符合JSON格式。
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          description: "List of 5 predicted lottery combinations",
          items: {
            type: Type.OBJECT,
            properties: {
              red: {
                type: Type.ARRAY,
                items: { type: Type.INTEGER },
                description: "Array of 6 unique red ball numbers (1-33)"
              },
              blue: {
                type: Type.INTEGER,
                description: "One blue ball number (1-16)"
              },
              reasoning: {
                type: Type.STRING,
                description: "Short explanation for this combination in Chinese (中文)"
              }
            },
            required: ["red", "blue", "reasoning"]
          }
        }
      }
    });

    const jsonText = response.text;
    if (!jsonText) {
      throw new Error("No data returned from Gemini");
    }

    const predictions = JSON.parse(jsonText) as Prediction[];
    
    // Sort red balls specifically just in case the model didn't
    return predictions.map(p => ({
      ...p,
      red: p.red.sort((a, b) => a - b)
    }));

  } catch (error) {
    console.error("Gemini Prediction Error:", error);
    throw new Error("AI 预测失败，请重试。");
  }
};
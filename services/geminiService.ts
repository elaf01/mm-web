
import { GoogleGenAI, Type } from "@google/genai";
import { ProductionEntry } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function getProductionInsights(history: ProductionEntry[]) {
  if (history.length === 0) return "لا توجد بيانات كافية للتحليل بعد. يرجى إضافة سجلات الإنتاج أولاً.";

  const prompt = `
    بصفتك خبيراً في تحسين عمليات إنتاج مصانع المياه، قم بتحليل بيانات الإنتاج التالية لمصنع "مياه النقاء":
    ${JSON.stringify(history.slice(-10))}
    
    التركيز المطلوب في التحليل:
    1. ملخص دقيق لأداء الفترة الأخيرة (الإنتاج مقابل الهالك).
    2. تحليل "الليبل التالف" و "الكاسات التالفة" ونسبتهم المئوية من إجمالي الاستهلاك.
    3. تقديم حلول عملية لتقليل الفاقد في (الليبل، الكاسات، الكراتين).
    4. تقييم كفاءة عملية إعادة التدوير للكاسات.
    
    أجب باللغة العربية بأسلوب مهني ومختصر، واستخدم أرقاماً توضيحية من البيانات المعطاة.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });
    return response.text;
  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    return "عذراً، حدث خطأ أثناء التواصل مع خبير الذكاء الاصطناعي. يرجى المحاولة لاحقاً.";
  }
}

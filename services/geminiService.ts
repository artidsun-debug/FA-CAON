import { GoogleGenAI } from "@google/genai";
import { Project, Issue, FinancialRecord } from "../types";

const apiKey = process.env.API_KEY || '';

// Initialize client properly with correct constructor
let ai: GoogleGenAI | null = null;
try {
  if (apiKey) {
    ai = new GoogleGenAI({ apiKey: apiKey });
  }
} catch (error) {
  console.error("Error initializing GoogleGenAI:", error);
}

export const analyzeProjectHealth = async (
  project: Project,
  issues: Issue[],
  finance: FinancialRecord[]
): Promise<string> => {
  if (!ai) return "กรุณาตั้งค่า API Key เพื่อใช้งานฟีเจอร์ AI";

  const prompt = `
    คุณเป็นที่ปรึกษาด้านการจัดการโครงการก่อสร้างสำหรับบริษัท FirstArthur
    โปรดวิเคราะห์สถานะโครงการต่อไปนี้เป็นภาษาไทย:
    
    ข้อมูลโครงการ:
    - ชื่อ: ${project.name}
    - สถานะ: ${project.status}
    - ความคืบหน้า: ${project.progress}%
    - งบประมาณ: ${project.budget.toLocaleString()} บาท
    - ใช้จ่ายจริง: ${project.expenses.toLocaleString()} บาท
    - วันเริ่ม: ${project.startDate}
    - วันสิ้นสุด: ${project.endDate}

    ปัญหาที่พบ:
    ${issues.map(i => `- ${i.description} (ความรุนแรง: ${i.severity})`).join('\n')}

    การเงินล่าสุด:
    ${finance.slice(0, 5).map(f => `- ${f.type}: ${f.amount} บาท (${f.category})`).join('\n')}

    โปรดให้คำแนะนำสั้นๆ 3 ข้อ เกี่ยวกับความเสี่ยงด้านเวลา งบประมาณ และคำแนะนำในการแก้ปัญหา
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });
    return response.text || "ไม่สามารถวิเคราะห์ข้อมูลได้";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "เกิดข้อผิดพลาดในการเชื่อมต่อกับ AI";
  }
};

export const generateMeetingSummary = async (notes: string): Promise<string> => {
  if (!ai) return "กรุณาตั้งค่า API Key";
  
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `สรุปรายงานการประชุมก่อสร้างนี้ให้เป็นข้อๆ และสิ่งที่ต้องทำต่อ (Action Items): ${notes}`,
    });
    return response.text || "";
  } catch (error) {
    return "Error generating summary";
  }
};

export const generateContractDraft = async (
  project: Project,
  employer: string,
  contractor: string,
  terms: string
): Promise<string> => {
  if (!ai) return "กรุณาตั้งค่า API Key เพื่อใช้งาน";

  const prompt = `
    ร่างสัญญาจ้างก่อสร้างอย่างเป็นทางการ (ภาษาไทย)
    
    คู่สัญญา:
    - ผู้ว่าจ้าง: ${employer}
    - ผู้รับจ้าง: ${contractor}
    
    โครงการ:
    - ชื่อโครงการ: ${project.name}
    - มูลค่าสัญญา: ${project.contractValue.toLocaleString()} บาท
    - ระยะเวลา: เริ่มต้น ${project.startDate} สิ้นสุด ${project.endDate}
    - สถานที่: ${project.location || 'ตามที่ระบุในแบบ'}
    
    ข้อกำหนดและเงื่อนไขเพิ่มเติม:
    ${terms}
    
    โครงสร้างสัญญา:
    1. รายละเอียดคู่สัญญา
    2. วัตถุประสงค์และขอบเขตงาน
    3. ราคาและการชำระเงิน (แบ่งงวดงาน)
    4. ระยะเวลาดำเนินการ
    5. สิทธิและหน้าที่ของคู่สัญญา
    6. ค่าปรับและการเลิกสัญญา
    7. การลงนาม
    
    ขอรูปแบบที่เป็นทางการ พร้อมจัดรูปแบบ Markdown ให้อ่านง่าย
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });
    return response.text || "ไม่สามารถสร้างสัญญาได้";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "เกิดข้อผิดพลาดในการเชื่อมต่อกับ AI";
  }
};

export const analyzeContractFile = async (contractText: string): Promise<string> => {
  if (!ai) return "กรุณาตั้งค่า API Key เพื่อใช้งาน";

  const prompt = `
    วิเคราะห์เอกสารสัญญา/ข้อตกลงก่อสร้างนี้ และสรุปข้อมูลสำคัญ:

    เนื้อหาสัญญา:
    ${contractText.substring(0, 15000)} (ตัดทอนถ้ามีขนาดยาวเกินไป)

    สิ่งที่ต้องการ:
    1. สรุปสาระสำคัญ (คู่สัญญา, มูลค่า, ระยะเวลา)
    2. วิเคราะห์ความเสี่ยงสำหรับ "ผู้รับจ้าง" (FirstArthur) 3 ข้อ
    3. ตรวจสอบเงื่อนไขการชำระเงินว่าเป็นธรรมหรือไม่
    4. สิ่งที่ควรระวังในค่าปรับหรือการรับประกัน

    ตอบเป็นภาษาไทย รูปแบบ Markdown
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });
    return response.text || "ไม่สามารถวิเคราะห์สัญญาได้";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "เกิดข้อผิดพลาดในการเชื่อมต่อกับ AI";
  }
};
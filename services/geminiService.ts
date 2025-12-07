import { GoogleGenAI, Type, Schema } from "@google/genai";
import { RoadmapNode, Difficulty, LessonContent, QuizQuestion } from "../types";

// Helper to get API Key safely
const getApiKey = (): string => {
  const key = process.env.API_KEY;
  if (!key) {
    console.error("API Key is missing!");
    return "";
  }
  return key;
};

// 1. Generate Roadmap Structure
export const generateRoadmapStructure = async (topic: string): Promise<RoadmapNode[]> => {
  const apiKey = getApiKey();
  if (!apiKey) throw new Error("API Key missing");

  const ai = new GoogleGenAI({ apiKey });

  const prompt = `
    Tạo một lộ trình học tập chi tiết cho chủ đề: "${topic}".
    Lộ trình nên đi từ Cơ bản đến Nâng cao.
    Chia thành 5-8 mô-đun (bước) chính.
    Mỗi bước phải có tiêu đề rõ ràng, mô tả ngắn gọn và độ khó.
  `;

  const schema: Schema = {
    type: Type.ARRAY,
    items: {
      type: Type.OBJECT,
      properties: {
        title: { type: Type.STRING },
        description: { type: Type.STRING },
        difficulty: { type: Type.STRING, enum: ["Cơ bản", "Trung cấp", "Nâng cao"] }
      },
      required: ["title", "description", "difficulty"]
    }
  };

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: schema,
        systemInstruction: "Bạn là một chuyên gia giáo dục IT cao cấp, chuyên xây dựng lộ trình học tập logic.",
      },
    });

    const rawData = JSON.parse(response.text || "[]");
    
    // Map to our internal type
    return rawData.map((item: any, index: number) => ({
      id: `node-${Date.now()}-${index}`,
      title: item.title,
      description: item.description,
      difficulty: item.difficulty as Difficulty,
      status: index === 0 ? 'unlocked' : 'locked', // Unlock first item
      isGenerating: false
    }));

  } catch (error) {
    console.error("Error generating roadmap:", error);
    throw error;
  }
};

// 1.5 Generate Single Node (Add Session)
export const generateSingleNode = async (topic: string, currentRoadmapTopic: string): Promise<RoadmapNode> => {
    const apiKey = getApiKey();
    if (!apiKey) throw new Error("API Key missing");
    const ai = new GoogleGenAI({ apiKey });
  
    const prompt = `
      Người dùng muốn bổ sung thêm một bài học mới vào lộ trình học "${currentRoadmapTopic}".
      Chủ đề bài học mới là: "${topic}".
      Hãy tạo thông tin cho bài học này (Tiêu đề, mô tả, độ khó).
    `;
  
    const schema: Schema = {
      type: Type.OBJECT,
      properties: {
        title: { type: Type.STRING },
        description: { type: Type.STRING },
        difficulty: { type: Type.STRING, enum: ["Cơ bản", "Trung cấp", "Nâng cao"] }
      },
      required: ["title", "description", "difficulty"]
    };
  
    try {
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: schema,
        },
      });
  
      const item = JSON.parse(response.text || "{}");
      
      return {
        id: `node-added-${Date.now()}`,
        title: item.title,
        description: item.description,
        difficulty: item.difficulty as Difficulty,
        status: 'locked', // Mặc định khóa, sẽ mở theo logic app
        isGenerating: false
      };
  
    } catch (error) {
      console.error("Error generating single node:", error);
      throw error;
    }
  };

// 2. Generate Detailed Lesson Content
export const generateLessonContent = async (topic: string, nodeTitle: string, nodeDescription: string): Promise<LessonContent> => {
  const apiKey = getApiKey();
  if (!apiKey) throw new Error("API Key missing");
  const ai = new GoogleGenAI({ apiKey });

  const prompt = `
    Soạn nội dung bài học chi tiết cho chủ đề: "${nodeTitle}" nằm trong lộ trình học "${topic}".
    Mô tả ngữ cảnh: ${nodeDescription}.
    
    Yêu cầu:
    1. Nội dung chính (markdownContent): Giải thích sâu sắc, dễ hiểu, dùng định dạng Markdown chuyên nghiệp (headers, bold, lists, tables).
    2. Điểm mấu chốt (keyTakeaways): 3-5 ý chính cần nhớ.
    3. Ví dụ minh họa (codeExamples): Ít nhất 1 ví dụ code (nếu là lập trình) hoặc ví dụ thực tế.
    4. Tóm tắt (summary): Một đoạn ngắn tổng kết.
    5. Từ khóa hình ảnh (imageKeyword): 1 từ khóa tiếng Anh ngắn gọn (2-3 từ) mô tả chính xác nhất bài học này để dùng làm prompt tìm ảnh (Ví dụ: "cpu processor", "python coding", "cloud server").
    
    Ngôn ngữ nội dung: Tiếng Việt.
  `;

  const schema: Schema = {
    type: Type.OBJECT,
    properties: {
      markdownContent: { type: Type.STRING },
      keyTakeaways: { type: Type.ARRAY, items: { type: Type.STRING } },
      codeExamples: { 
        type: Type.ARRAY, 
        items: { 
          type: Type.OBJECT,
          properties: {
            language: { type: Type.STRING },
            code: { type: Type.STRING },
            description: { type: Type.STRING }
          } 
        } 
      },
      summary: { type: Type.STRING },
      imageKeyword: { type: Type.STRING, description: "Keyword for fetching an image" }
    }
  };

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: schema,
      }
    });

    return JSON.parse(response.text || "{}") as LessonContent;
  } catch (error) {
    console.error("Error generating lesson:", error);
    throw error;
  }
};

// 3. Generate Quiz
export const generateQuiz = async (content: string): Promise<QuizQuestion[]> => {
    const apiKey = getApiKey();
    if (!apiKey) throw new Error("API Key missing");
    const ai = new GoogleGenAI({ apiKey });
  
    const prompt = `
      Dựa trên nội dung sau, hãy tạo **10 câu hỏi trắc nghiệm** (Quiz) để kiểm tra kiến thức người học.
      
      YÊU CẦU QUAN TRỌNG:
      1. Số lượng: Chính xác 10 câu.
      2. Độ khó: Đa dạng từ Trung cấp đến Nâng cao. Hạn chế câu hỏi định nghĩa đơn giản.
      3. Code Snippets: Ít nhất 4-5 câu hỏi phải có đoạn code (codeSnippet) đi kèm để người dùng phân tích (tìm lỗi, đoán output, tối ưu hóa).
      4. Kịch bản (Scenario): Sử dụng các tình huống thực tế (Ví dụ: "Server bị overload khi...", "Hàm này trả về lỗi gì khi input là...").
      
      Nội dung bài học để tạo câu hỏi:
      ${content.substring(0, 10000)}
    `;
  
    const schema: Schema = {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          question: { type: Type.STRING },
          codeSnippet: { type: Type.STRING, description: "Đoạn code minh họa (nếu có). Chỉ chứa code, không chứa backticks markdown." },
          options: { type: Type.ARRAY, items: { type: Type.STRING } },
          correctAnswerIndex: { type: Type.INTEGER, description: "Index of the correct option (0-based)" },
          explanation: { type: Type.STRING, description: "Giải thích chi tiết tại sao đáp án đó đúng và các đáp án khác sai." }
        },
        required: ["question", "options", "correctAnswerIndex", "explanation"]
      }
    };
  
    try {
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: schema,
        }
      });
  
      return JSON.parse(response.text || "[]") as QuizQuestion[];
    } catch (error) {
      console.error("Error generating quiz:", error);
      return [];
    }
  };

// 4. Chat Helper (Streaming)
export const createChatSession = (systemInstruction: string) => {
    const apiKey = getApiKey();
    if (!apiKey) throw new Error("API Key missing");
    const ai = new GoogleGenAI({ apiKey });
    
    return ai.chats.create({
        model: 'gemini-2.5-flash',
        config: {
            systemInstruction: systemInstruction,
        }
    });
};
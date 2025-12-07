
export enum Difficulty {
    BEGINNER = 'Cơ bản',
    INTERMEDIATE = 'Trung cấp',
    ADVANCED = 'Nâng cao'
  }
  
  export interface QuizQuestion {
    question: string;
    codeSnippet?: string; // Optional code snippet for the question
    options: string[];
    correctAnswerIndex: number;
    explanation: string;
  }
  
  export interface LessonContent {
    markdownContent: string;
    keyTakeaways: string[];
    codeExamples: { language: string; code: string; description: string }[];
    summary: string;
    imageKeyword?: string; // Từ khóa để sinh ảnh minh họa
  }

  export interface Highlight {
    id: string;
    text: string;
    note?: string; // Ghi chú thêm của người dùng
    createdAt: number;
  }
  
  export interface RoadmapNode {
    id: string;
    title: string;
    description: string;
    difficulty: Difficulty;
    status: 'locked' | 'unlocked' | 'completed';
    isGenerating: boolean;
    content?: LessonContent;
    quiz?: QuizQuestion[];
    highlights?: Highlight[]; // Danh sách các phần đã đánh dấu
  }
  
  export interface Roadmap {
    id: string; // Unique ID for storage
    topic: string;
    folderId?: string; // Thuộc về thư mục nào
    nodes: RoadmapNode[];
    isLocked?: boolean; // Trạng thái khóa lộ trình (không cho thêm sửa xóa node)
    createdAt: number;
    lastAccessed: number;
  }

  export interface Folder {
    id: string;
    name: string;
    createdAt: number;
  }
  
  export interface ChatMessage {
    id: string;
    role: 'user' | 'model';
    text: string;
    timestamp: number;
  }

  export interface AppData {
    roadmaps: Roadmap[];
    folders: Folder[];
    quizScores: { nodeId: string; score: number }[];
    completedNodes: string[];
  }
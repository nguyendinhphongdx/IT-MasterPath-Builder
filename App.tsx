import React, { useState, useEffect, useRef } from 'react';
import { 
  BookOpen, 
  MessageSquare, 
  CheckCircle, 
  Lock, 
  Play, 
  ChevronRight, 
  Brain, 
  RefreshCw, 
  Send, 
  Check, 
  X,
  Menu,
  Award,
  Terminal,
  FolderPlus,
  Folder as FolderIcon,
  Trash2,
  Highlighter,
  Save,
  Plus,
  ArrowLeft,
  Unlock,
  PlusCircle,
  FileText,
  AlertTriangle,
  Zap
} from 'lucide-react';
import { generateRoadmapStructure, generateLessonContent, generateQuiz, createChatSession, generateSingleNode } from './services/geminiService';
import { loadAppData, saveAppData, createId } from './services/storage';
import { Roadmap, RoadmapNode, QuizQuestion, ChatMessage, Folder, AppData, Highlight } from './types';
import SimpleMarkdown from './components/SimpleMarkdown';
import { GenerateContentResponse } from "@google/genai";
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';

// --- Components ---

// 1. Sidebar Component
const Sidebar = ({ 
  isOpen, 
  onClose, 
  activeTab, 
  setActiveTab,
  folders,
  roadmaps,
  onCreateFolder,
  onSelectRoadmap,
  activeRoadmapId,
  onDeleteRoadmap
}: { 
  isOpen: boolean; 
  onClose: () => void;
  activeTab: string;
  setActiveTab: (t: string) => void;
  folders: Folder[];
  roadmaps: Roadmap[];
  onCreateFolder: () => void;
  onSelectRoadmap: (r: Roadmap) => void;
  activeRoadmapId?: string;
  onDeleteRoadmap: (id: string) => void;
}) => {
    // Group roadmaps by folder
    const unorganizedRoadmaps = roadmaps.filter(r => !r.folderId);

    return (
        <div className={`fixed inset-y-0 left-0 z-50 w-72 bg-slate-950 border-r border-slate-800 flex flex-col transform transition-transform duration-300 ${isOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0 md:static`}>
            {/* Header */}
            <div className="p-5 flex items-center gap-3 border-b border-slate-800 bg-slate-950">
            <div className="w-8 h-8 bg-gradient-to-tr from-cyan-500 to-blue-600 rounded-lg flex items-center justify-center shadow-lg shadow-cyan-900/20">
                <Brain className="text-white w-5 h-5" />
            </div>
            <h1 className="text-lg font-bold bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 to-blue-500">
                IT MasterPath
            </h1>
            <button onClick={onClose} className="md:hidden ml-auto text-slate-400">
                <X size={20} />
            </button>
            </div>

            {/* Nav Tabs */}
            <div className="grid grid-cols-2 gap-1 p-2 bg-slate-900 mx-4 mt-4 rounded-xl border border-slate-800">
                <button 
                    onClick={() => setActiveTab('library')}
                    className={`flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-medium transition-all ${activeTab === 'library' ? 'bg-slate-800 text-cyan-400 shadow-sm' : 'text-slate-500 hover:text-slate-300'}`}
                >
                    <BookOpen size={16} /> Thư viện
                </button>
                <button 
                    onClick={() => setActiveTab('stats')}
                    className={`flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-medium transition-all ${activeTab === 'stats' ? 'bg-slate-800 text-purple-400 shadow-sm' : 'text-slate-500 hover:text-slate-300'}`}
                >
                    <Award size={16} /> Thành tích
                </button>
            </div>

            {/* Library Content */}
            <div className="flex-1 overflow-y-auto p-4 space-y-6 scrollbar-hide">
                {activeTab === 'library' && (
                    <>
                        {/* Folders Section */}
                        <div className="space-y-1">
                            <div className="flex items-center justify-between px-2 mb-2">
                                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Thư mục</span>
                                <button onClick={onCreateFolder} className="text-slate-500 hover:text-cyan-400 p-1 rounded hover:bg-slate-900 transition-colors">
                                    <FolderPlus size={16} />
                                </button>
                            </div>
                            {folders.map(folder => {
                                const folderRoadmaps = roadmaps.filter(r => r.folderId === folder.id);
                                return (
                                    <div key={folder.id} className="space-y-1">
                                        <div className="flex items-center gap-2 px-3 py-2 text-slate-300 hover:bg-slate-900 rounded-lg cursor-pointer group">
                                            <FolderIcon size={16} className="text-yellow-600" />
                                            <span className="text-sm font-medium flex-1 truncate">{folder.name}</span>
                                            <span className="text-xs text-slate-600 bg-slate-900 px-1.5 py-0.5 rounded">{folderRoadmaps.length}</span>
                                        </div>
                                        {/* Nested Roadmaps */}
                                        <div className="pl-4 border-l border-slate-800 ml-3 space-y-0.5">
                                            {folderRoadmaps.map(rmap => (
                                                <div 
                                                    key={rmap.id}
                                                    className={`group flex items-center justify-between px-3 py-2 text-sm rounded-lg cursor-pointer transition-colors ${activeRoadmapId === rmap.id ? 'bg-cyan-900/20 text-cyan-400' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'}`}
                                                    onClick={() => onSelectRoadmap(rmap)}
                                                >
                                                    <div className="flex items-center gap-2 min-w-0">
                                                        {rmap.isLocked ? <Lock size={12} className="text-orange-500 shrink-0"/> : <Unlock size={12} className="text-slate-600 shrink-0"/>}
                                                        <span className="truncate">{rmap.topic}</span>
                                                    </div>
                                                    {!rmap.isLocked && (
                                                        <button onClick={(e) => { e.stopPropagation(); onDeleteRoadmap(rmap.id); }} className="opacity-0 group-hover:opacity-100 p-1 hover:text-red-400">
                                                            <Trash2 size={12} />
                                                        </button>
                                                    )}
                                                </div>
                                            ))}
                                            {folderRoadmaps.length === 0 && (
                                                <div className="px-3 py-1 text-xs text-slate-600 italic">Trống</div>
                                            )}
                                        </div>
                                    </div>
                                )
                            })}
                        </div>

                        {/* Unorganized Roadmaps */}
                        <div className="space-y-1">
                            <div className="flex items-center justify-between px-2 mb-2 pt-4 border-t border-slate-800">
                                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Chưa phân loại</span>
                            </div>
                            {unorganizedRoadmaps.map(rmap => (
                                <div 
                                    key={rmap.id}
                                    className={`group flex items-center justify-between px-3 py-2 text-sm rounded-lg cursor-pointer transition-colors ${activeRoadmapId === rmap.id ? 'bg-cyan-900/20 text-cyan-400' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'}`}
                                    onClick={() => onSelectRoadmap(rmap)}
                                >
                                     <div className="flex items-center gap-2 min-w-0">
                                        {rmap.isLocked ? <Lock size={12} className="text-orange-500 shrink-0"/> : <Unlock size={12} className="text-slate-600 shrink-0"/>}
                                        <span className="truncate">{rmap.topic}</span>
                                    </div>
                                    {!rmap.isLocked && (
                                        <button onClick={(e) => { e.stopPropagation(); onDeleteRoadmap(rmap.id); }} className="opacity-0 group-hover:opacity-100 p-1 hover:text-red-400">
                                            <Trash2 size={12} />
                                        </button>
                                    )}
                                </div>
                            ))}
                            {unorganizedRoadmaps.length === 0 && (
                                <div className="px-3 py-2 text-sm text-slate-600 italic text-center border border-dashed border-slate-800 rounded-lg">
                                    Chưa có lộ trình nào
                                </div>
                            )}
                        </div>
                    </>
                )}
                 {activeTab === 'stats' && (
                     <div className="text-center text-slate-500 text-sm mt-10">
                        Chọn tab "Thành tích" trên thanh điều hướng để xem chi tiết.
                     </div>
                 )}
            </div>

            {/* Footer */}
            <div className="p-4 bg-slate-900 border-t border-slate-800">
                 <button onClick={() => onSelectRoadmap({} as any)} className="w-full py-2 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white rounded-xl flex items-center justify-center gap-2 font-medium shadow-lg shadow-cyan-900/20 transition-all">
                    <Plus size={18} /> Lộ trình mới
                 </button>
            </div>
        </div>
    );
};

// 2. Chat Component
const ChatWidget = ({ context }: { context: string }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: '1', role: 'model', text: 'Xin chào! Tôi là trợ lý AI. Bạn có thắc mắc gì về bài học này không?', timestamp: Date.now() }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const chatSessionRef = useRef<any>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    const systemPrompt = `
      Bạn là một trợ lý gia sư IT thân thiện. 
      Người dùng đang học bài học với nội dung sau:
      ---
      ${context.substring(0, 8000)}
      ---
      Hãy trả lời câu hỏi của người dùng dựa trên ngữ cảnh bài học này. Giải thích ngắn gọn, dễ hiểu. Nếu người dùng hỏi ngoài lề, hãy khéo léo đưa họ về bài học.
    `;
    chatSessionRef.current = createChatSession(systemPrompt);
    setMessages([{ id: 'init', role: 'model', text: 'Tôi đã đọc qua nội dung bài học. Bạn cần giải thích thêm phần nào không?', timestamp: Date.now() }]);
  }, [context]);

  const handleSend = async () => {
    if (!input.trim() || !chatSessionRef.current) return;
    const userMsg: ChatMessage = { id: Date.now().toString(), role: 'user', text: input, timestamp: Date.now() };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    try {
      const result = await chatSessionRef.current.sendMessageStream({ message: userMsg.text });
      let fullResponse = "";
      const botMsgId = (Date.now() + 1).toString();
      setMessages(prev => [...prev, { id: botMsgId, role: 'model', text: "", timestamp: Date.now() }]);
      for await (const chunk of result) {
        const c = chunk as GenerateContentResponse;
        fullResponse += c.text;
        setMessages(prev => prev.map(msg => msg.id === botMsgId ? { ...msg, text: fullResponse } : msg));
      }
    } catch (error) {
      console.error("Chat error", error);
      setMessages(prev => [...prev, { id: Date.now().toString(), role: 'model', text: "Xin lỗi, tôi gặp sự cố khi kết nối.", timestamp: Date.now() }]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-900 border-l border-slate-800">
      <div className="p-4 border-b border-slate-800 bg-slate-900 flex justify-between items-center shadow-sm">
        <h3 className="font-semibold text-slate-200 flex items-center gap-2">
          <MessageSquare size={18} className="text-cyan-400" />
          Trợ lý AI
        </h3>
        <span className="text-[10px] uppercase tracking-wide text-slate-500 font-bold">Chat</span>
      </div>
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg) => (
          <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] rounded-2xl p-3 text-sm ${
              msg.role === 'user' 
                ? 'bg-blue-600 text-white rounded-br-none shadow-md shadow-blue-900/20' 
                : 'bg-slate-800 text-slate-200 rounded-bl-none border border-slate-700'
            }`}>
              {msg.role === 'model' ? <SimpleMarkdown content={msg.text} /> : msg.text}
            </div>
          </div>
        ))}
        {isTyping && (
          <div className="flex justify-start">
             <div className="bg-slate-800 rounded-2xl rounded-bl-none p-3 border border-slate-700">
                <div className="flex space-x-1">
                    <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce"></div>
                    <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce delay-100"></div>
                    <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce delay-200"></div>
                </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>
      <div className="p-4 bg-slate-900 border-t border-slate-800">
        <div className="flex gap-2 relative">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Hỏi về bài học..."
            className="flex-1 bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-sm text-slate-200 focus:outline-none focus:border-cyan-500 transition-colors pr-12"
          />
          <button 
            onClick={handleSend}
            disabled={!input.trim() || isTyping}
            className="absolute right-2 top-2 p-1.5 bg-cyan-600 hover:bg-cyan-500 text-white rounded-lg disabled:opacity-50 transition-colors"
          >
            <Send size={16} />
          </button>
        </div>
      </div>
    </div>
  );
};

// 3. Quiz Modal
const QuizModal = ({ 
  questions, 
  onClose, 
  onComplete 
}: { 
  questions: QuizQuestion[]; 
  onClose: () => void; 
  onComplete: (score: number) => void 
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [score, setScore] = useState(0);

  const handleAnswer = (index: number) => {
    setSelectedOption(index);
    setShowResult(true);
    if (index === questions[currentIndex].correctAnswerIndex) {
      setScore(s => s + 1);
    }
  };

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(c => c + 1);
      setSelectedOption(null);
      setShowResult(false);
    } else {
      onComplete(score);
    }
  };

  const currentQ = questions[currentIndex];

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="w-full max-w-4xl bg-slate-900 border border-slate-700 rounded-2xl overflow-hidden shadow-2xl flex flex-col h-[90vh]">
        <div className="p-6 border-b border-slate-800 flex justify-between items-center bg-slate-800/50">
          <h2 className="text-xl font-bold text-white flex items-center gap-2"><CheckCircle className="text-cyan-400"/> Bài kiểm tra năng lực</h2>
          <div className="flex items-center gap-3">
            <span className="text-sm text-slate-400">Điểm hiện tại: <strong className="text-cyan-400">{score}</strong></span>
            <span className="text-sm font-bold bg-slate-800 px-3 py-1 rounded-full text-slate-300">Câu {currentIndex + 1}/{questions.length}</span>
          </div>
        </div>
        <div className="p-8 overflow-y-auto flex-1">
          <p className="text-lg text-slate-200 mb-6 font-medium leading-relaxed">{currentQ.question}</p>
          
          {currentQ.codeSnippet && (
            <div className="mb-8 rounded-lg overflow-hidden border border-slate-700 bg-[#0d1117] relative group shadow-xl">
                 <div className="flex items-center gap-1.5 px-4 py-2 bg-slate-800/50 border-b border-slate-700/50">
                    <div className="w-2.5 h-2.5 rounded-full bg-red-500/80"></div>
                    <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/80"></div>
                    <div className="w-2.5 h-2.5 rounded-full bg-green-500/80"></div>
                    <span className="ml-2 text-xs text-slate-500 font-mono uppercase">Code Analysis</span>
                 </div>
                 <SyntaxHighlighter 
                    language="javascript" 
                    style={vscDarkPlus}
                    customStyle={{ margin: 0, padding: '1.5rem', background: '#0f111a', fontSize: '0.9rem' }}
                    wrapLongLines={true}
                    showLineNumbers={true}
                 >
                     {currentQ.codeSnippet}
                 </SyntaxHighlighter>
            </div>
          )}

          <div className="grid grid-cols-1 gap-3">
            {currentQ.options.map((opt, idx) => {
              let btnClass = "w-full text-left p-5 rounded-xl border border-slate-700 transition-all hover:bg-slate-800 flex items-center justify-between group";
              if (showResult) {
                if (idx === currentQ.correctAnswerIndex) btnClass = "w-full text-left p-5 rounded-xl border border-green-500/50 bg-green-900/20 text-green-200 flex items-center justify-between shadow-[0_0_15px_rgba(34,197,94,0.2)]";
                else if (idx === selectedOption) btnClass = "w-full text-left p-5 rounded-xl border border-red-500/50 bg-red-900/20 text-red-200 flex items-center justify-between";
                else btnClass = "w-full text-left p-5 rounded-xl border border-slate-700 opacity-40 flex items-center justify-between";
              }
              return (
                <button key={idx} disabled={showResult} onClick={() => handleAnswer(idx)} className={btnClass}>
                  <span className="font-medium">{opt}</span>
                  {showResult && idx === currentQ.correctAnswerIndex && <Check size={24} className="text-green-400" />}
                  {showResult && idx === selectedOption && idx !== currentQ.correctAnswerIndex && <X size={24} className="text-red-400" />}
                </button>
              );
            })}
          </div>
          {showResult && (
            <div className="mt-8 p-5 bg-blue-900/20 border border-blue-800/50 rounded-xl animate-in slide-in-from-top-2 flex gap-4">
               <div className="p-2 bg-blue-500/10 rounded-lg h-fit">
                 <Brain className="text-blue-400" size={24} />
               </div>
               <div>
                  <h4 className="font-bold text-blue-300 mb-1">Giải thích chi tiết:</h4>
                  <p className="text-sm text-blue-100/80 leading-relaxed">{currentQ.explanation}</p>
               </div>
            </div>
          )}
        </div>
        <div className="p-6 border-t border-slate-800 bg-slate-800/50 flex justify-end gap-3">
            {!showResult && (
                <button onClick={onClose} className="px-6 py-2.5 text-slate-400 hover:text-white transition-colors">Thoát bài kiểm tra</button>
            )}
            {showResult && (
                <button onClick={handleNext} className="px-8 py-3 bg-cyan-600 hover:bg-cyan-500 text-white font-bold rounded-xl transition-all flex items-center gap-2 shadow-lg shadow-cyan-900/30 hover:shadow-cyan-900/50 hover:-translate-y-0.5">
                {currentIndex === questions.length - 1 ? 'Hoàn thành & Xem kết quả' : 'Câu hỏi tiếp theo'}
                <ChevronRight size={20} />
                </button>
            )}
        </div>
      </div>
    </div>
  );
};

// --- Main App Logic ---

const App: React.FC = () => {
  const [data, setData] = useState<AppData>({ roadmaps: [], folders: [], quizScores: [], completedNodes: [] });
  const [activeRoadmapId, setActiveRoadmapId] = useState<string | null>(null);
  const [activeNodeId, setActiveNodeId] = useState<string | null>(null);
  const [
    topicInput, 
    setTopicInput
  ] = useState('');
  const [loadingRoadmap, setLoadingRoadmap] = useState(false);
  const [loadingNode, setLoadingNode] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('library');
  const [quizMode, setQuizMode] = useState(false);
  const [showHighlightBtn, setShowHighlightBtn] = useState<{x: number, y: number, text: string} | null>(null);
  const [newSessionInput, setNewSessionInput] = useState('');
  const [isAddingSession, setIsAddingSession] = useState(false);
  const [notification, setNotification] = useState<string | null>(null);

  // Persistence Load
  useEffect(() => {
    const loaded = loadAppData();
    setData(loaded);
  }, []);

  // Persistence Save
  useEffect(() => {
    if (data.roadmaps.length > 0 || data.folders.length > 0) {
        saveAppData(data);
    }
  }, [data]);

  const activeRoadmap = data.roadmaps.find(r => r.id === activeRoadmapId) || null;
  const activeNode = activeRoadmap?.nodes.find(n => n.id === activeNodeId) || null;

  // Helper to show notification
  const showNotification = (msg: string) => {
      setNotification(msg);
      setTimeout(() => setNotification(null), 3000);
  };

  // --- Handlers ---

  const handleCreateRoadmap = async () => {
    if (!topicInput.trim()) return;
    setLoadingRoadmap(true);
    try {
      const nodes = await generateRoadmapStructure(topicInput);
      const newRoadmap: Roadmap = {
          id: createId(),
          topic: topicInput,
          nodes: nodes,
          isLocked: false,
          createdAt: Date.now(),
          lastAccessed: Date.now()
      };
      
      setData(prev => ({ ...prev, roadmaps: [...prev.roadmaps, newRoadmap] }));
      setActiveRoadmapId(newRoadmap.id);
      setActiveNodeId(null);
      setTopicInput('');
    } catch (e) {
      alert("Lỗi tạo lộ trình. Vui lòng kiểm tra API Key.");
    } finally {
      setLoadingRoadmap(false);
    }
  };

  const handleSelectNode = async (node: RoadmapNode) => {
    if (!activeRoadmap) return;
    setActiveNodeId(node.id);
    
    // Update last accessed
    setData(prev => ({
        ...prev,
        roadmaps: prev.roadmaps.map(r => r.id === activeRoadmap.id ? { ...r, lastAccessed: Date.now() } : r)
    }));

    // Generate content if missing
    if (!node.content) {
      setLoadingNode(true);
      try {
        const content = await generateLessonContent(activeRoadmap.topic, node.title, node.description);
        const quiz = await generateQuiz(content.markdownContent);
        
        const updatedNode: RoadmapNode = { ...node, content, quiz, highlights: [] };
        
        setData(prev => ({
            ...prev,
            roadmaps: prev.roadmaps.map(r => 
                r.id === activeRoadmap.id 
                ? { ...r, nodes: r.nodes.map(n => n.id === node.id ? updatedNode : n) }
                : r
            )
        }));
      } catch (e) {
        console.error(e);
      } finally {
        setLoadingNode(false);
      }
    }
  };

  const handleQuizComplete = (score: number) => {
    setQuizMode(false);
    if (!activeNode || !activeRoadmap) return;

    const total = activeNode.quiz?.length || 0;
    // Pass if score > 60%
    const passed = score >= (total * 0.6);

    setData(prev => {
        let newCompletedNodes = [...prev.completedNodes];
        let newRoadmaps = [...prev.roadmaps];
        let newScores = [...prev.quizScores, { nodeId: activeNode.id, score }];

        if (passed && !newCompletedNodes.includes(activeNode.id)) {
            newCompletedNodes.push(activeNode.id);
            // Update roadmap status
            newRoadmaps = newRoadmaps.map(r => {
                if (r.id !== activeRoadmap.id) return r;
                const nodeIdx = r.nodes.findIndex(n => n.id === activeNode.id);
                const nextNodes = [...r.nodes];
                nextNodes[nodeIdx] = { ...nextNodes[nodeIdx], status: 'completed' };
                if (nodeIdx + 1 < nextNodes.length) {
                     nextNodes[nodeIdx + 1] = { ...nextNodes[nodeIdx + 1], status: 'unlocked' };
                }
                return { ...r, nodes: nextNodes };
            });
        }
        return {
            ...prev,
            completedNodes: newCompletedNodes,
            roadmaps: newRoadmaps,
            quizScores: newScores
        };
    });
    alert(`Bạn đạt ${score}/${total} câu. ${passed ? 'Chúc mừng! Đã hoàn thành bài học.' : 'Hãy ôn tập kỹ hơn và thử lại nhé.'}`);
  };

  const handleCreateFolder = () => {
    const name = prompt("Nhập tên thư mục:");
    if (name) {
        setData(prev => ({
            ...prev,
            folders: [...prev.folders, { id: createId(), name, createdAt: Date.now() }]
        }));
    }
  };

  const handleDeleteRoadmap = (id: string) => {
      if(confirm("Bạn có chắc muốn xóa lộ trình này?")) {
          setData(prev => ({
              ...prev,
              roadmaps: prev.roadmaps.filter(r => r.id !== id)
          }));
          if (activeRoadmapId === id) {
              setActiveRoadmapId(null);
              setActiveNodeId(null);
          }
      }
  };

  const handleLockRoadmap = () => {
      if (!activeRoadmap) return;
      
      const confirmLock = confirm(
          "🔒 CHỐT LỘ TRÌNH?\n\n" +
          "- Hành động này sẽ khóa cấu trúc hiện tại.\n" +
          "- Bạn sẽ KHÔNG thể thêm hoặc xóa bài học nữa.\n" +
          "- Dữ liệu sẽ được lưu trữ an toàn và cố định."
      );

      if (confirmLock) {
          setData(prev => ({
              ...prev,
              roadmaps: prev.roadmaps.map(r => r.id === activeRoadmap.id ? { ...r, isLocked: true } : r)
          }));
          showNotification("Đã chốt lộ trình thành công!");
          // Force Save
          setTimeout(() => saveAppData(data), 100); 
      }
  };

  const handleAddSession = async () => {
      if (!activeRoadmap || !newSessionInput.trim()) return;
      setIsAddingSession(true);
      try {
          const newNode = await generateSingleNode(newSessionInput, activeRoadmap.topic);
          setData(prev => ({
              ...prev,
              roadmaps: prev.roadmaps.map(r => {
                  if (r.id !== activeRoadmap.id) return r;
                  return {
                      ...r,
                      nodes: [...r.nodes, newNode]
                  };
              })
          }));
          setNewSessionInput("");
          showNotification("Đã thêm bài học mới!");
      } catch (error) {
          alert("Không thể thêm bài học. Vui lòng thử lại.");
      } finally {
          setIsAddingSession(false);
      }
  };

  // --- Highlighting Logic ---
  const handleTextSelect = () => {
    const selection = window.getSelection();
    if (selection && selection.toString().length > 0) {
        const range = selection.getRangeAt(0);
        const rect = range.getBoundingClientRect();
        // Check if selection is inside markdown content
        const markdownEl = document.querySelector('.markdown-content');
        if (markdownEl && markdownEl.contains(selection.anchorNode)) {
            setShowHighlightBtn({
                x: rect.left + (rect.width / 2) - 50,
                y: rect.top - 50 + window.scrollY, 
                text: selection.toString()
            });
        }
    } else {
        setShowHighlightBtn(null);
    }
  };

  const saveHighlight = () => {
    if (!showHighlightBtn || !activeNode || !activeRoadmap) return;
    
    const newHighlight: Highlight = {
        id: createId(),
        text: showHighlightBtn.text,
        createdAt: Date.now()
    };

    setData(prev => ({
        ...prev,
        roadmaps: prev.roadmaps.map(r => {
            if (r.id !== activeRoadmap.id) return r;
            return {
                ...r,
                nodes: r.nodes.map(n => 
                    n.id === activeNode.id 
                    ? { ...n, highlights: [...(n.highlights || []), newHighlight] } 
                    : n
                )
            };
        })
    }));

    setShowHighlightBtn(null);
    window.getSelection()?.removeAllRanges();
    showNotification("Đã lưu ghi chú!");
  };

  // --- Render ---

  // Dashboard View (When no roadmap selected)
  const renderDashboard = () => (
      <div className="flex-1 flex flex-col items-center justify-center p-8 text-center bg-slate-950">
          <div className="max-w-xl w-full">
            <div className="w-20 h-20 bg-slate-900 rounded-2xl flex items-center justify-center mx-auto mb-8 border border-slate-800 shadow-xl">
                <Brain size={40} className="text-cyan-500" />
            </div>
            <h2 className="text-4xl font-bold text-white mb-4">Chào mừng trở lại</h2>
            <p className="text-slate-400 mb-10 text-lg">Bắt đầu một lộ trình mới hoặc chọn từ thư viện bên trái để tiếp tục học.</p>
            
            <div className="bg-slate-900/50 p-2 rounded-xl border border-slate-800 flex gap-2 shadow-lg">
                <input 
                    className="flex-1 bg-transparent border-none px-4 py-3 text-lg focus:outline-none text-white placeholder:text-slate-600"
                    placeholder="Bạn muốn học gì hôm nay? (VD: Docker, UX Design...)"
                    value={topicInput}
                    onChange={(e) => setTopicInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleCreateRoadmap()}
                />
                <button 
                    onClick={handleCreateRoadmap}
                    disabled={loadingRoadmap}
                    className="bg-cyan-600 hover:bg-cyan-500 text-white px-6 rounded-lg font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                >
                    {loadingRoadmap ? <RefreshCw className="animate-spin" /> : <Terminal />}
                    <span>Tạo</span>
                </button>
            </div>
          </div>
      </div>
  );

  return (
    <div className="flex h-screen bg-slate-950 overflow-hidden text-slate-200 font-sans selection:bg-cyan-900 selection:text-white">
      {/* Toast Notification */}
      {notification && (
        <div className="fixed top-4 right-4 z-[100] bg-cyan-600 text-white px-4 py-2 rounded-lg shadow-xl animate-in fade-in slide-in-from-top-4 flex items-center gap-2">
            <CheckCircle size={16} /> {notification}
        </div>
      )}

      <Sidebar 
        isOpen={sidebarOpen} 
        onClose={() => setSidebarOpen(false)} 
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        folders={data.folders}
        roadmaps={data.roadmaps}
        onCreateFolder={handleCreateFolder}
        onSelectRoadmap={(r) => {
            if (r.id) { // Ensure it's a valid roadmap
                setActiveRoadmapId(r.id);
                setActiveNodeId(null);
            } else {
                setActiveRoadmapId(null); // Reset to dashboard
            }
            setSidebarOpen(false);
        }}
        activeRoadmapId={activeRoadmapId || undefined}
        onDeleteRoadmap={handleDeleteRoadmap}
      />

      <div className="flex-1 flex flex-col h-full overflow-hidden relative">
        {/* Top Bar (Mobile) */}
        <div className="md:hidden flex items-center p-4 border-b border-slate-800 bg-slate-950">
          <button onClick={() => setSidebarOpen(true)} className="p-2 text-slate-400">
            <Menu size={24} />
          </button>
          <span className="font-bold ml-2">IT MasterPath AI</span>
        </div>

        {activeTab === 'stats' && !activeRoadmapId && (
             <div className="flex-1 p-8 overflow-y-auto bg-slate-950">
                <div className="max-w-5xl mx-auto">
                    <h2 className="text-3xl font-bold text-white mb-8">Thống kê học tập</h2>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="bg-slate-900 p-8 rounded-3xl border border-slate-800 relative overflow-hidden group">
                             <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                                <BookOpen size={100} />
                             </div>
                            <p className="text-slate-400 mb-2 font-medium">Bài học đã xong</p>
                            <p className="text-5xl font-bold text-cyan-400">{data.completedNodes.length}</p>
                        </div>
                        <div className="bg-slate-900 p-8 rounded-3xl border border-slate-800 relative overflow-hidden group">
                            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                                <Brain size={100} />
                             </div>
                            <p className="text-slate-400 mb-2 font-medium">Tổng điểm XP</p>
                            <p className="text-5xl font-bold text-purple-400">
                                {data.quizScores.reduce((acc, curr) => acc + curr.score * 10, 0)}
                            </p>
                        </div>
                        <div className="bg-slate-900 p-8 rounded-3xl border border-slate-800 relative overflow-hidden group">
                             <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                                <FolderIcon size={100} />
                             </div>
                            <p className="text-slate-400 mb-2 font-medium">Lộ trình đang học</p>
                            <p className="text-5xl font-bold text-yellow-400">{data.roadmaps.length}</p>
                        </div>
                    </div>
                </div>
             </div>
        )}

        {/* Main Content Area */}
        {activeTab === 'library' && (
            <>
            {!activeRoadmap ? renderDashboard() : (
              <div className="flex-1 flex overflow-hidden">
                {/* Roadmap Steps List */}
                <div className={`w-full md:w-96 bg-slate-950 border-r border-slate-800 flex flex-col ${activeNodeId ? 'hidden lg:flex' : 'flex'}`}>
                  {/* Sticky Header */}
                  <div className="p-5 border-b border-slate-800 bg-slate-950/90 backdrop-blur-sm sticky top-0 z-10">
                    <div className="flex items-center justify-between gap-2 mb-2">
                         <div className="flex items-center gap-2">
                            <button onClick={() => setActiveRoadmapId(null)} className="text-slate-500 hover:text-white transition-colors">
                                <ArrowLeft size={18} />
                            </button>
                            <h2 className="font-bold text-white truncate text-base max-w-[150px]">{activeRoadmap.topic}</h2>
                         </div>
                         {!activeRoadmap.isLocked ? (
                             <button onClick={handleLockRoadmap} className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-orange-400 bg-orange-950/30 border border-orange-900/50 rounded-lg hover:bg-orange-950/50 transition-colors">
                                 <Unlock size={12} /> Chốt
                             </button>
                         ) : (
                             <div className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-green-400 bg-green-900/20 border border-green-900/50 rounded-lg cursor-not-allowed">
                                 <Lock size={12} /> Đã khóa
                             </div>
                         )}
                    </div>
                    <div className="flex items-center gap-2 text-xs text-slate-500 mt-2">
                        <div className="flex-1 h-1.5 bg-slate-800 rounded-full overflow-hidden">
                            <div 
                                className="h-full bg-gradient-to-r from-cyan-500 to-blue-500 rounded-full transition-all duration-500" 
                                style={{ width: `${(data.completedNodes.filter(id => activeRoadmap.nodes.map(n => n.id).includes(id)).length / activeRoadmap.nodes.length) * 100}%` }}
                            ></div>
                        </div>
                        <span>{Math.round((data.completedNodes.filter(id => activeRoadmap.nodes.map(n => n.id).includes(id)).length / activeRoadmap.nodes.length) * 100)}%</span>
                    </div>
                  </div>
    
                  {/* List of Modules */}
                  <div className="flex-1 overflow-y-auto p-3 space-y-3 scrollbar-thin scrollbar-thumb-slate-800 pb-20">
                    {activeRoadmap.nodes.map((node, idx) => {
                        const isCompleted = data.completedNodes.includes(node.id);
                        const isActive = activeNodeId === node.id;
                        const isLocked = node.status === 'locked' && !isCompleted; 
    
                        return (
                            <div 
                                key={node.id}
                                onClick={() => handleSelectNode(node)}
                                className={`p-4 rounded-xl border cursor-pointer transition-all group relative overflow-hidden ${
                                    isActive 
                                    ? 'bg-slate-900 border-cyan-500/50 shadow-lg' 
                                    : isLocked 
                                        ? 'opacity-60 bg-slate-950 border-slate-900'
                                        : 'bg-slate-950 border-slate-800 hover:bg-slate-900 hover:border-slate-700'
                                }`}
                            >
                                {isActive && <div className="absolute left-0 top-0 bottom-0 w-1 bg-cyan-500" />}
                                <div className="flex justify-between items-start mb-2">
                                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest flex items-center gap-1">
                                        <FileText size={10} /> Session {idx + 1}
                                    </span>
                                    {isCompleted ? (
                                        <CheckCircle size={16} className="text-green-500" />
                                    ) : isLocked ? (
                                        <Lock size={16} className="text-slate-700" />
                                    ) : (
                                        <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${isActive ? 'border-cyan-500' : 'border-slate-600'}`}>
                                            {isActive && <div className="w-1.5 h-1.5 bg-cyan-500 rounded-full animate-pulse"></div>}
                                        </div>
                                    )}
                                </div>
                                <h3 className={`font-semibold text-sm leading-snug mb-1 ${isActive ? 'text-white' : 'text-slate-300 group-hover:text-white'}`}>{node.title}</h3>
                                <p className="text-xs text-slate-500 line-clamp-1">{node.description}</p>
                            </div>
                        )
                    })}

                    {/* Add New Session Input - Only show if UNLOCKED */}
                    {!activeRoadmap.isLocked ? (
                        <div className="mt-4 pt-4 border-t border-slate-800/50">
                             <div className="bg-slate-900/50 border border-slate-800 border-dashed rounded-xl p-3">
                                <label className="text-xs font-semibold text-slate-500 mb-2 block uppercase tracking-wide">Thêm bài học mới</label>
                                <div className="flex gap-2">
                                    <input 
                                        type="text" 
                                        className="flex-1 bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white placeholder:text-slate-600 focus:outline-none focus:border-cyan-500/50"
                                        placeholder="Ví dụ: Testing, Deployment..."
                                        value={newSessionInput}
                                        onChange={(e) => setNewSessionInput(e.target.value)}
                                        onKeyDown={(e) => e.key === 'Enter' && handleAddSession()}
                                    />
                                    <button 
                                        onClick={handleAddSession}
                                        disabled={isAddingSession || !newSessionInput.trim()}
                                        className="bg-cyan-600 hover:bg-cyan-500 text-white p-2 rounded-lg disabled:opacity-50 transition-colors"
                                    >
                                        {isAddingSession ? <RefreshCw size={14} className="animate-spin"/> : <Plus size={14} />}
                                    </button>
                                </div>
                             </div>
                        </div>
                    ) : (
                        <div className="mt-6 px-4 py-3 bg-slate-900 border border-slate-800 rounded-lg text-center">
                            <p className="text-xs text-slate-500 italic flex items-center justify-center gap-2">
                                <Lock size={12}/> Lộ trình đã khóa. Không thể thêm bài.
                            </p>
                        </div>
                    )}
                  </div>
                </div>
    
                {/* Learning Content - The "Page" View */}
                <div className={`flex-1 flex flex-col bg-slate-950 relative ${!activeNodeId ? 'hidden lg:flex' : 'flex'}`}>
                  {!activeNode ? (
                    <div className="flex-1 flex flex-col items-center justify-center text-slate-600 bg-slate-950">
                         <div className="w-24 h-24 border border-dashed border-slate-800 rounded-full flex items-center justify-center mb-4 bg-slate-900/20">
                            <Play size={32} className="ml-1 opacity-50" />
                         </div>
                        <p className="text-sm uppercase tracking-widest font-semibold text-slate-500">Chọn một bài học để bắt đầu</p>
                    </div>
                  ) : (
                    <>
                      {/* Detailed Page Header */}
                      <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-950/80 backdrop-blur z-20 sticky top-0">
                        <div className="flex items-center gap-4">
                            <button onClick={() => setActiveNodeId(null)} className="lg:hidden p-2 -ml-2 text-slate-400 hover:text-white"><ArrowLeft size={20}/></button>
                            <div>
                                <h2 className="text-xl font-bold text-white line-clamp-1">{activeNode.title}</h2>
                                <p className="text-xs text-slate-500 font-mono hidden md:block">ID: {activeNode.id}</p>
                            </div>
                        </div>
                        <button 
                            onClick={() => setQuizMode(true)}
                            disabled={loadingNode || !activeNode.content}
                            className="hidden md:flex items-center gap-2 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white px-5 py-2 rounded-lg font-bold text-sm transition-all disabled:opacity-50 shadow-lg shadow-cyan-900/20"
                        >
                            <CheckCircle size={16} />
                            <span>Kiểm tra</span>
                        </button>
                      </div>
    
                      {/* Split View: Content & Chat */}
                      <div className="flex-1 flex overflow-hidden relative">
                        {/* Content Area */}
                        <div className="flex-1 overflow-y-auto scroll-smooth bg-slate-950 relative">
                            {loadingNode ? (
                                <div className="p-8 space-y-8 max-w-4xl mx-auto animate-pulse">
                                    <div className="h-64 bg-slate-900 rounded-xl w-full"></div>
                                    <div className="h-8 bg-slate-900 rounded w-3/4"></div>
                                    <div className="space-y-3">
                                        <div className="h-4 bg-slate-900 rounded w-full"></div>
                                        <div className="h-4 bg-slate-900 rounded w-5/6"></div>
                                        <div className="h-4 bg-slate-900 rounded w-full"></div>
                                    </div>
                                </div>
                            ) : activeNode.content ? (
                                <div className="max-w-4xl mx-auto p-6 md:p-12 pb-32">
                                    {/* Highlights Button */}
                                    {showHighlightBtn && (
                                        <button 
                                            style={{ top: showHighlightBtn.y, left: showHighlightBtn.x }}
                                            className="fixed z-50 bg-slate-900 text-white px-3 py-2 rounded-lg shadow-xl border border-slate-700 flex items-center gap-2 animate-in zoom-in duration-200 hover:bg-slate-800 cursor-pointer"
                                            onClick={saveHighlight}
                                        >
                                            <Highlighter size={14} className="text-yellow-400" />
                                            <span className="text-xs font-bold">Lưu ghi chú</span>
                                        </button>
                                    )}

                                    {/* Feature Image */}
                                    {activeNode.content.imageKeyword && (
                                        <div className="mb-10 rounded-2xl overflow-hidden shadow-2xl border border-slate-800 relative group h-64 md:h-80 w-full">
                                            <img 
                                                src={`https://image.pollinations.ai/prompt/${encodeURIComponent(activeNode.content.imageKeyword + " technology minimalist high quality 4k dark mode")}`} 
                                                alt="Topic Cover"
                                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                                                loading="lazy"
                                            />
                                            <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent"></div>
                                            <div className="absolute bottom-6 left-6 right-6">
                                                <h1 className="text-3xl md:text-4xl font-extrabold text-white mb-2 shadow-sm">{activeNode.title}</h1>
                                                <p className="text-slate-300 line-clamp-1">{activeNode.description}</p>
                                            </div>
                                        </div>
                                    )}

                                    {/* Key Takeaways Card */}
                                    <div className="mb-12 p-6 bg-slate-900/50 border border-slate-800 rounded-2xl relative overflow-hidden">
                                        <div className="absolute top-0 right-0 w-24 h-24 bg-cyan-500/10 rounded-full blur-2xl -mr-12 -mt-12 pointer-events-none"></div>
                                        <h3 className="text-xs font-bold text-cyan-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                                            <Award size={14} /> Điểm mấu chốt
                                        </h3>
                                        <ul className="grid gap-3">
                                            {activeNode.content.keyTakeaways.map((point, i) => (
                                                <li key={i} className="flex gap-3 text-slate-300 text-sm md:text-base">
                                                    <Check size={18} className="text-cyan-500 shrink-0 mt-0.5" />
                                                    <span>{point}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
    
                                    <SimpleMarkdown content={activeNode.content.markdownContent} onTextSelect={handleTextSelect} />

                                    {/* Saved Highlights Display */}
                                    {activeNode.highlights && activeNode.highlights.length > 0 && (
                                        <div className="mt-12 pt-8 border-t border-slate-800">
                                            <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2"><Highlighter size={18} className="text-yellow-500"/> Ghi chú đã lưu</h3>
                                            <div className="grid gap-3">
                                                {activeNode.highlights.map(h => (
                                                    <div key={h.id} className="bg-yellow-900/10 border-l-2 border-yellow-500 p-3 text-slate-300 italic text-sm">
                                                        "{h.text}"
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    <div className="mt-12 p-6 bg-slate-900 rounded-xl border border-slate-800">
                                        <h3 className="text-lg font-bold text-white mb-2">Tóm tắt bài học</h3>
                                        <p className="text-slate-400 leading-relaxed">{activeNode.content.summary}</p>
                                    </div>
                                    
                                    <div className="md:hidden mt-8 pb-10">
                                        <button 
                                            onClick={() => setQuizMode(true)}
                                            className="w-full bg-cyan-600 text-white py-4 rounded-xl font-bold shadow-lg shadow-cyan-900/20"
                                        >
                                            Làm bài kiểm tra
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                <div className="text-center mt-20 text-red-400">Không tải được nội dung.</div>
                            )}
                        </div>
    
                        {/* Chat Sidebar (Desktop) */}
                        <div className="hidden xl:block w-[400px] border-l border-slate-800 bg-slate-950">
                            {loadingNode ? (
                                <div className="h-full bg-slate-900 animate-pulse"></div>
                            ) : (
                                <ChatWidget context={activeNode.content ? activeNode.content.markdownContent : ""} />
                            )}
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </div>
            )}
            </>
        )}
      </div>

      {quizMode && activeNode?.quiz && (
        <QuizModal 
            questions={activeNode.quiz} 
            onClose={() => setQuizMode(false)}
            onComplete={handleQuizComplete}
        />
      )}
    </div>
  );
};

export default App;
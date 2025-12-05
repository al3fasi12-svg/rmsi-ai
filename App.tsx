
import React, { useState, useRef, useEffect } from 'react';
import { Send, Menu, X, ArrowRight, Zap, Image as ImageIcon, MapPin, Search, Brain, Video, Mic, Paperclip } from 'lucide-react';
import { generateResponse, generateImageFromText, generateSpeech, generateVideo, transcribeAudio } from './services/geminiService';
import { DB } from './services/db';
import { Message, ViewMode, Project, AspectRatio, ImageSize, User } from './types';
import { ChatMessage } from './components/ChatMessage';
import { PreviewPane } from './components/PreviewPane';
import { Sidebar } from './components/Sidebar';
import { AuthPage } from './components/AuthPage';
import { CodeSnippetsModal } from './components/CodeSnippetsModal';
import { TemplatesModal } from './components/TemplatesModal';
import { FavoritesModal } from './components/FavoritesModal';
import { ChangelogModal } from './components/ChangelogModal';
import { SettingsModal } from './components/SettingsModal';
import { AdminDashboard } from './components/AdminDashboard';

const GREETING_MESSAGE: Message = {
  id: 'init-1',
  role: 'model',
  content: 'أهلاً بك في RMSI 🎨\n\nأنا مساعدك الذكي لتصميم الواجهات، كتابة الكود، وإنشاء المحتوى. كيف يمكنني مساعدتك اليوم؟',
  timestamp: Date.now(),
};

const SUGGESTIONS = [
  "صمم صفحة هبوط لتطبيق عقارات",
  "أنشئ مخطط قاعدة بيانات (ERD)",
  "حلل الفيديو المرفق",
  "اكتب كود بايثون لتحليل البيانات"
];

interface ExtractedCode {
  language: string;
  code: string;
}

interface MediaAttachment {
  type: 'image' | 'video';
  data: string; // Base64
  mimeType: string;
}

export default function App() {
  // --- Auth State ---
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  // --- App State ---
  const [projects, setProjects] = useState<Project[]>([]);
  const [activeProjectId, setActiveProjectId] = useState<string>('default');
  
  const [messages, setMessages] = useState<Message[]>([GREETING_MESSAGE]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [activeCode, setActiveCode] = useState<string>('');
  const [activeLanguage, setActiveLanguage] = useState<string>('html');
  
  // Media State
  const [selectedMedia, setSelectedMedia] = useState<MediaAttachment | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  
  // Tools State
  const [useThinking, setUseThinking] = useState(false);
  const [useMaps, setUseMaps] = useState(false);
  const [useSearch, setUseSearch] = useState(false);
  const [isImageGenMode, setIsImageGenMode] = useState(false);
  const [isVideoGenMode, setIsVideoGenMode] = useState(false);
  const [selectedRatio, setSelectedRatio] = useState<AspectRatio>("1:1");
  const [selectedImageSize, setSelectedImageSize] = useState<ImageSize>("1K");

  // Audio State
  const [playingAudioId, setPlayingAudioId] = useState<string | null>(null);

  // UI State
  const [viewMode, setViewMode] = useState<ViewMode>(ViewMode.PREVIEW);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [showSnippetsModal, setShowSnippetsModal] = useState(false);
  const [showTemplatesModal, setShowTemplatesModal] = useState(false);
  const [showFavoritesModal, setShowFavoritesModal] = useState(false);
  const [showChangelogModal, setShowChangelogModal] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  // --- Initialization Effects ---
  
  useEffect(() => {
    // Check for logged in user
    const user = DB.getSession();
    if (user) {
        setCurrentUser(user);
        loadUserProjects(user.id);
    }
  }, []);

  // Smooth scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // --- Helpers ---

  const loadUserProjects = (userId: string) => {
    const userProjects = DB.getProjects(userId);
    setProjects(userProjects);
    
    // Resume last project or start new
    if (userProjects.length > 0) {
        handleSelectProject(userProjects[0].id, userProjects);
    } else {
        // Init default state
        setMessages([GREETING_MESSAGE]);
        setActiveProjectId('default');
    }
  };

  const extractCode = (text: string): ExtractedCode | null => {
    const codeBlockRegex = /```(\w+)?\n([\s\S]*?)```/g;
    const matches = Array.from(text.matchAll(codeBlockRegex));
    
    if (matches.length === 0) return null;

    // Priority 1: HTML
    const htmlMatch = matches.find(m => m[1] && m[1].toLowerCase() === 'html');
    if (htmlMatch) return { language: 'html', code: htmlMatch[2].trim() };

    // Priority 2: Mermaid
    const mermaidMatch = matches.find(m => m[1] && m[1].toLowerCase() === 'mermaid');
    if (mermaidMatch) return { language: 'mermaid', code: mermaidMatch[2].trim() };

    const lastMatch = matches[matches.length - 1];
    return {
      language: lastMatch[1] ? lastMatch[1].toLowerCase() : 'plaintext',
      code: lastMatch[2].trim()
    };
  };

  const handleMediaUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const type = file.type.startsWith('video') ? 'video' : 'image';
        setSelectedMedia({
          type,
          data: reader.result as string,
          mimeType: file.type
        });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleStartRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;
      audioChunksRef.current = [];
      
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) audioChunksRef.current.push(e.data);
      };
      
      recorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/wav' });
        const reader = new FileReader();
        reader.onloadend = async () => {
          const base64 = (reader.result as string).split(',')[1];
          setIsLoading(true);
          try {
            const text = await transcribeAudio(base64);
            setInputValue(prev => prev ? prev + " " + text : text);
          } catch (err) {
            console.error(err);
          } finally {
            setIsLoading(false);
          }
        };
        reader.readAsDataURL(audioBlob);
        stream.getTracks().forEach(t => t.stop());
      };

      recorder.start();
      setIsRecording(true);
    } catch (err) {
      alert("Please allow microphone access.");
    }
  };

  const handleStopRecording = () => {
    mediaRecorderRef.current?.stop();
    setIsRecording(false);
  };

  const handlePlayAudio = async (text: string, msgId: string) => {
    if (playingAudioId === msgId) {
      setPlayingAudioId(null);
      return;
    }
    setPlayingAudioId(msgId);
    const base64Audio = await generateSpeech(text);
    if (base64Audio) {
      const audio = new Audio(`data:audio/wav;base64,${base64Audio}`);
      audio.onended = () => setPlayingAudioId(null);
      audio.play();
    } else {
      setPlayingAudioId(null);
    }
  };

  const handleToggleFavorite = (msgId: string) => {
     if (!currentUser || activeProjectId === 'default') return;

     setMessages(prev => prev.map(m => m.id === msgId ? { ...m, isFavorite: !m.isFavorite } : m));
     
     // Update in DB
     const currentProject = projects.find(p => p.id === activeProjectId);
     if(currentProject) {
        const updatedProject = {
            ...currentProject,
            messages: currentProject.messages.map(m => m.id === msgId ? { ...m, isFavorite: !m.isFavorite } : m)
        };
        DB.saveProject(updatedProject);
        setProjects(prev => prev.map(p => p.id === activeProjectId ? updatedProject : p));
     }
  };

  const handleClearData = () => {
    if(currentUser) {
        DB.clearUserData(currentUser.id);
        setProjects([]);
        setMessages([GREETING_MESSAGE]);
        setActiveProjectId('default');
    }
    setShowSettingsModal(false);
  };

  const resetModes = () => {
    setUseThinking(false);
    setUseMaps(false);
    setUseSearch(false);
    setIsImageGenMode(false);
    setIsVideoGenMode(false);
  };

  const handleSendMessage = async (text: string = inputValue) => {
    if ((!text.trim() && !selectedMedia) || !currentUser) return;

    // Handle Video Gen Mode
    if (isVideoGenMode && !selectedMedia) {
      const userMsg: Message = {
        id: Date.now().toString(),
        role: 'user',
        content: text,
        timestamp: Date.now(),
      };
      setMessages(prev => [...prev, userMsg]);
      setInputValue('');
      setIsLoading(true);
      try {
        const videoUrl = await generateVideo(text);
        const botMsg: Message = {
          id: (Date.now() + 1).toString(),
          role: 'model',
          content: videoUrl ? "فيديو RMSI جاهز:" : "فشل إنشاء الفيديو.",
          video: videoUrl || undefined,
          timestamp: Date.now(),
        };
        setMessages(prev => [...prev, botMsg]);
        updateProjectInDB(userMsg, botMsg);
      } catch (e) {
        console.error(e);
      } finally {
        setIsLoading(false);
        setIsVideoGenMode(false);
      }
      return;
    }

    // Normal Flow
    const userMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: text,
      image: selectedMedia?.type === 'image' ? selectedMedia.data : undefined,
      video: selectedMedia?.type === 'video' ? selectedMedia.data : undefined,
      timestamp: Date.now(),
    };

    setMessages(prev => [...prev, userMsg]);
    setInputValue('');
    setSelectedMedia(null);
    setIsLoading(true);

    try {
      let responseText = "";
      let responseImage = undefined;
      let groundingData = undefined;

      if (isImageGenMode && !selectedMedia) {
        const result = await generateImageFromText(userMsg.content, selectedRatio, selectedImageSize);
        responseText = result.text;
        responseImage = result.image;
      } else {
        const history = messages.map(m => ({ role: m.role, content: m.content }));
        
        const result = await generateResponse(userMsg.content, {
          history,
          useThinking,
          useSearch,
          useMaps,
          imageInput: userMsg.image,
          videoInput: userMsg.video
        });
        
        responseText = result.text;
        groundingData = result.groundingChunks;
        responseImage = result.image; 
      }

      const extracted = extractCode(responseText);
      
      const botMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        content: responseText,
        timestamp: Date.now(),
        hasCode: !!extracted,
        codeSnippet: extracted?.code || undefined,
        image: responseImage,
        groundingChunks: groundingData,
        isThinking: useThinking
      };

      setMessages(prev => [...prev, botMsg]);

      if (extracted) {
        setActiveCode(extracted.code);
        setActiveLanguage(extracted.language);
        if (['html', 'mermaid'].includes(extracted.language)) {
          setViewMode(ViewMode.PREVIEW);
        } else {
          setViewMode(ViewMode.CODE);
        }
        updateProjectInDB(userMsg, botMsg, extracted.code, extracted.language);
      } else {
        updateProjectInDB(userMsg, botMsg);
      }

    } catch (error) {
      console.error(error);
      const errorMsg: Message = { id: (Date.now() + 1).toString(), role: 'model', content: 'حدث خطأ. حاول مرة أخرى.', timestamp: Date.now() };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
      resetModes();
    }
  };

  const updateProjectInDB = (userMsg: Message, botMsg: Message, code?: string, lang?: string) => {
    if (!currentUser) return;

    setProjects(prev => {
      let updatedProjects;
      const existing = prev.find(p => p.id === activeProjectId);
      
      if (existing && activeProjectId !== 'default') {
        const updatedProject = { 
          ...existing, 
          messages: [...existing.messages, userMsg, botMsg],
          previewCode: code || existing.previewCode,
          previewLanguage: lang || existing.previewLanguage
        };
        DB.saveProject(updatedProject); // Persist
        updatedProjects = prev.map(p => p.id === activeProjectId ? updatedProject : p);
      } else {
        // Create new project
        const newProject: Project = {
          id: Date.now().toString(),
          userId: currentUser.id,
          title: userMsg.content.slice(0, 30) || "مشروع جديد",
          createdAt: Date.now(),
          messages: [GREETING_MESSAGE, userMsg, botMsg],
          previewCode: code,
          previewLanguage: lang
        };
        DB.saveProject(newProject); // Persist
        setActiveProjectId(newProject.id);
        updatedProjects = [newProject, ...prev];
      }
      return updatedProjects;
    });
  };

  const handleNewProject = () => {
    if (!currentUser) return;
    setMessages([GREETING_MESSAGE]);
    setActiveCode('');
    setActiveLanguage('html');
    setActiveProjectId('default');
    setIsSidebarOpen(false);
    setViewMode(ViewMode.PREVIEW); // Reset to preview/chat flow
  };

  const handleSelectProject = (id: string, currentList = projects) => {
    const project = currentList.find(p => p.id === id);
    if (project) {
        setActiveProjectId(id);
        setMessages(project.messages);
        setActiveCode(project.previewCode || '');
        setActiveLanguage(project.previewLanguage || 'html');
        // Auto open preview if code exists
        if(project.previewCode) {
             if (['html', 'mermaid'].includes(project.previewLanguage || '')) {
                setViewMode(ViewMode.PREVIEW);
             } else {
                setViewMode(ViewMode.CODE);
             }
        } else {
          setViewMode(ViewMode.CHAT); // Fallback
        }
    }
    setIsSidebarOpen(false);
  };

  const handleLogin = (user: User) => {
    setCurrentUser(user);
    loadUserProjects(user.id);
  };

  const handleLogout = () => {
    DB.logout();
    setCurrentUser(null);
    setProjects([]);
    setMessages([GREETING_MESSAGE]);
  };

  // --- Render ---

  if (!currentUser) {
    return <AuthPage onLogin={handleLogin} />;
  }

  // Admin View
  if (viewMode === ViewMode.ADMIN) {
      return (
          <div className="flex h-screen bg-gray-950 text-gray-100 overflow-hidden font-sans">
              <Sidebar 
                isOpen={isSidebarOpen}
                projects={projects}
                activeProjectId={activeProjectId}
                currentUser={currentUser}
                onNewProject={handleNewProject}
                onSelectProject={(id) => handleSelectProject(id)}
                onOpenSnippets={() => setShowSnippetsModal(true)}
                onOpenTemplates={() => setShowTemplatesModal(true)}
                onOpenFavorites={() => setShowFavoritesModal(true)}
                onOpenChangelog={() => setShowChangelogModal(true)}
                onOpenSettings={() => setShowSettingsModal(true)}
                onOpenAdmin={() => setViewMode(ViewMode.ADMIN)} // Already here, but consistent
                onLogout={handleLogout}
              />
              <div className="flex-1 h-full relative">
                  <div className="md:hidden h-14 bg-gray-900 border-b border-gray-800 flex items-center justify-between px-4 shrink-0">
                    <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="text-gray-400 p-2 hover:bg-gray-800 rounded-lg">
                        {isSidebarOpen ? <X size={20} /> : <Menu size={20} />}
                    </button>
                    <span className="font-bold text-sm">لوحة التحكم</span>
                    <button onClick={() => handleNewProject()} className="text-gray-400 p-2"><X size={20}/></button>
                  </div>
                  <AdminDashboard currentUser={currentUser} onUpdateUser={setCurrentUser} />
              </div>
          </div>
      );
  }

  // Main Chat/Design View
  return (
    <div className="flex h-screen bg-gray-950 text-gray-100 overflow-hidden font-sans">
      
      <Sidebar 
        isOpen={isSidebarOpen}
        projects={projects}
        activeProjectId={activeProjectId}
        currentUser={currentUser}
        onNewProject={handleNewProject}
        onSelectProject={(id) => handleSelectProject(id)}
        onOpenSnippets={() => setShowSnippetsModal(true)}
        onOpenTemplates={() => setShowTemplatesModal(true)}
        onOpenFavorites={() => setShowFavoritesModal(true)}
        onOpenChangelog={() => setShowChangelogModal(true)}
        onOpenSettings={() => setShowSettingsModal(true)}
        onOpenAdmin={() => setViewMode(ViewMode.ADMIN)}
        onLogout={handleLogout}
      />

      <CodeSnippetsModal 
        isOpen={showSnippetsModal} 
        onClose={() => setShowSnippetsModal(false)}
        onSelectSnippet={(prompt) => {
          setShowSnippetsModal(false);
          handleSendMessage(prompt);
        }}
      />

      <TemplatesModal 
        isOpen={showTemplatesModal}
        onClose={() => setShowTemplatesModal(false)}
        onSelectTemplate={(prompt) => {
          setShowTemplatesModal(false);
          handleSendMessage(prompt);
        }}
      />
      
      <FavoritesModal 
        isOpen={showFavoritesModal}
        onClose={() => setShowFavoritesModal(false)}
        projects={projects}
      />
      
      <ChangelogModal 
        isOpen={showChangelogModal}
        onClose={() => setShowChangelogModal(false)}
      />

      <SettingsModal
        isOpen={showSettingsModal}
        onClose={() => setShowSettingsModal(false)}
        onClearData={handleClearData}
      />

      <div className="flex-1 flex flex-col md:flex-row h-full relative">
        
        {/* Mobile Header */}
        <div className="md:hidden h-14 bg-gray-900 border-b border-gray-800 flex items-center justify-between px-4 shrink-0">
           <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="text-gray-400 p-2 hover:bg-gray-800 rounded-lg">
             {isSidebarOpen ? <X size={20} /> : <Menu size={20} />}
           </button>
           <span className="font-bold text-sm">RMSI</span>
           {activeCode && (
             <button onClick={() => setViewMode(ViewMode.CODE)} className="text-indigo-400 text-xs font-bold">
               الكود
             </button>
           )}
        </div>

        {/* Chat Column */}
        <div className={`flex flex-col w-full md:w-[450px] lg:w-[500px] border-l border-gray-800 bg-gray-950 transition-all duration-300 ${activeCode && (viewMode === ViewMode.PREVIEW || viewMode === ViewMode.CODE) ? 'hidden md:flex' : 'flex'}`}>
          
          {/* Chat Messages */}
          <div className="flex-1 overflow-y-auto p-4 custom-scrollbar scroll-smooth">
            {messages.length === 1 && (
               <div className="flex flex-col items-center justify-center pt-10 pb-6 opacity-0 animate-fadeIn" style={{animation: 'fadeIn 0.5s forwards'}}>
                 <div className="w-16 h-16 bg-gray-900 rounded-2xl flex items-center justify-center mb-6 border border-gray-800 shadow-xl shadow-indigo-900/20">
                    <Zap className="text-indigo-500" size={32} />
                 </div>
                 <h2 className="text-xl font-bold mb-2 text-white text-center">مرحباً {currentUser.name}</h2>
                 <p className="text-gray-500 mb-6 text-sm">ماذا سنبدع اليوم في RMSI؟</p>
                 <div className="grid grid-cols-1 gap-2 w-full max-w-xs">
                   {SUGGESTIONS.map((s, i) => (
                     <button key={i} onClick={() => handleSendMessage(s)} className="text-right text-xs p-3 bg-gray-900/50 border border-gray-800 hover:border-indigo-500/50 hover:bg-gray-800 rounded-xl transition-all text-gray-400 hover:text-white">
                       {s}
                     </button>
                   ))}
                 </div>
              </div>
            )}
            
            {messages.map((msg) => (
              <ChatMessage 
                key={msg.id} 
                message={msg} 
                onPreview={(code) => {
                  setActiveCode(code);
                  const lang = extractCode(msg.content)?.language || 'javascript';
                  setActiveLanguage(lang);
                  if (['html', 'mermaid'].includes(lang)) {
                      setViewMode(ViewMode.PREVIEW);
                  } else {
                      setViewMode(ViewMode.CODE);
                  }
                }}
                onPlayAudio={handlePlayAudio}
                onToggleFavorite={handleToggleFavorite}
                isPlaying={playingAudioId === msg.id}
              />
            ))}
            
            {isLoading && (
              <div className="flex items-center gap-2 text-gray-500 text-xs p-4 animate-pulse">
                <Brain size={14} className={useThinking ? "text-indigo-500" : "text-gray-500"} />
                <span>
                  {isVideoGenMode ? "جاري إنشاء الفيديو..." 
                   : useThinking ? "RMSI يفكر بعمق..." 
                   : "جاري المعالجة..."}
                </span>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <div className="p-3 border-t border-gray-800 bg-gray-900/95 backdrop-blur-md">
            
            {/* Feature Toolbar */}
            <div className="flex items-center gap-2 mb-2 overflow-x-auto pb-1 custom-scrollbar">
              <button 
                onClick={() => { resetModes(); setUseThinking(!useThinking); }}
                className={`flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-medium border transition-all whitespace-nowrap ${useThinking ? 'bg-indigo-600 border-indigo-500 text-white' : 'bg-gray-800 border-gray-700 text-gray-400 hover:text-gray-200'}`}
              >
                <Brain size={14} /> تفكير
              </button>

              <button 
                onClick={() => { resetModes(); setUseMaps(!useMaps); }}
                className={`flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-medium border transition-all whitespace-nowrap ${useMaps ? 'bg-green-600 border-green-500 text-white' : 'bg-gray-800 border-gray-700 text-gray-400 hover:text-gray-200'}`}
              >
                <MapPin size={14} /> خرائط
              </button>

              <button 
                onClick={() => { resetModes(); setUseSearch(!useSearch); }}
                className={`flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-medium border transition-all whitespace-nowrap ${useSearch ? 'bg-blue-600 border-blue-500 text-white' : 'bg-gray-800 border-gray-700 text-gray-400 hover:text-gray-200'}`}
              >
                <Search size={14} /> بحث
              </button>

              <button 
                onClick={() => { resetModes(); setIsImageGenMode(!isImageGenMode); }}
                className={`flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-medium border transition-all whitespace-nowrap ${isImageGenMode ? 'bg-purple-600 border-purple-500 text-white' : 'bg-gray-800 border-gray-700 text-gray-400 hover:text-gray-200'}`}
              >
                <ImageIcon size={14} /> صورة
              </button>

              <button 
                onClick={() => { resetModes(); setIsVideoGenMode(!isVideoGenMode); }}
                className={`flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-medium border transition-all whitespace-nowrap ${isVideoGenMode ? 'bg-orange-600 border-orange-500 text-white' : 'bg-gray-800 border-gray-700 text-gray-400 hover:text-gray-200'}`}
              >
                <Video size={14} /> فيديو
              </button>
            </div>

            {/* Sub-toolbars (Image/Video) */}
            {isImageGenMode && (
              <div className="flex flex-wrap items-center gap-2 mb-2 animate-fadeIn bg-gray-800/50 p-2 rounded-lg">
                <span className="text-[10px] text-gray-400 ml-2">الأبعاد:</span>
                {(["1:1", "16:9", "9:16", "4:3"] as AspectRatio[]).map(ratio => (
                  <button
                    key={ratio}
                    onClick={() => setSelectedRatio(ratio)}
                    className={`px-2 py-1 text-[10px] rounded border transition-colors ${selectedRatio === ratio ? 'bg-purple-500 border-purple-400 text-white' : 'bg-gray-800 border-gray-600 text-gray-400'}`}
                  >
                    {ratio}
                  </button>
                ))}
                <div className="w-px h-4 bg-gray-700 mx-2 hidden md:block"></div>
                <span className="text-[10px] text-gray-400 ml-2">الدقة:</span>
                {(["1K", "2K", "4K"] as ImageSize[]).map(size => (
                  <button
                    key={size}
                    onClick={() => setSelectedImageSize(size)}
                    className={`px-2 py-1 text-[10px] rounded border transition-colors ${selectedImageSize === size ? 'bg-purple-500 border-purple-400 text-white' : 'bg-gray-800 border-gray-600 text-gray-400'}`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            )}
            
            {isVideoGenMode && (
              <div className="flex items-center gap-2 mb-2 animate-fadeIn bg-orange-900/20 p-2 rounded-lg border border-orange-900/50">
                <p className="text-[10px] text-orange-300">💡 صف الفيديو لإنشائه باستخدام Veo 3.</p>
              </div>
            )}

            {/* Selected Media Preview */}
            {selectedMedia && (
              <div className="mb-2 relative inline-block animate-fadeIn">
                {selectedMedia.type === 'video' ? (
                   <div className="h-16 w-24 bg-black rounded-lg border border-indigo-500/50 flex items-center justify-center">
                     <Video size={20} className="text-white" />
                   </div>
                ) : (
                   <img src={selectedMedia.data} alt="Selected" className="h-16 w-16 object-cover rounded-lg border border-indigo-500/50" />
                )}
                <button onClick={() => setSelectedMedia(null)} className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-0.5 shadow-md"><X size={12} /></button>
              </div>
            )}

            {/* Input Bar */}
            <div className="relative flex items-end gap-2">
              <input type="file" ref={fileInputRef} onChange={handleMediaUpload} accept="image/*,video/*" className="hidden" />
              
              <button 
                onClick={() => fileInputRef.current?.click()}
                className="mb-2 text-gray-400 hover:text-indigo-400 p-2 rounded-full hover:bg-gray-800 transition-colors"
                title="إرفاق ملف"
              >
                <Paperclip size={20} />
              </button>

              <div className="relative flex-1">
                <textarea
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), handleSendMessage())}
                  placeholder={isRecording ? "جاري الاستماع..." : "اكتب طلبك هنا..."}
                  className={`w-full bg-gray-800 text-gray-100 rounded-2xl pl-10 pr-4 py-3 focus:outline-none focus:ring-1 focus:ring-indigo-500/50 resize-none h-[48px] custom-scrollbar leading-tight text-right placeholder-gray-500 transition-all border ${isRecording ? 'border-red-500 ring-1 ring-red-500' : 'border-gray-700'}`}
                  dir="rtl"
                />
                <button 
                  onMouseDown={handleStartRecording}
                  onMouseUp={handleStopRecording}
                  onMouseLeave={handleStopRecording}
                  onTouchStart={handleStartRecording}
                  onTouchEnd={handleStopRecording}
                  className={`absolute left-2 bottom-1.5 p-2 rounded-full transition-all ${isRecording ? 'bg-red-600 text-white animate-pulse' : 'text-gray-400 hover:text-white'}`}
                >
                  <Mic size={18} />
                </button>
              </div>
              
              <button 
                onClick={() => handleSendMessage()}
                disabled={isLoading || (!inputValue.trim() && !selectedMedia)}
                className="mb-1 p-3 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:bg-gray-700 text-white rounded-xl transition-all shadow-lg"
              >
                {isLoading ? <span className="animate-spin block w-5 h-5 border-2 border-white/30 border-t-white rounded-full"></span> : <ArrowRight size={20} className="transform rotate-180" />}
              </button>
            </div>
          </div>
        </div>

        {/* Preview Area */}
        <div className={`flex-1 bg-gray-900 h-full overflow-hidden ${activeCode && (viewMode === ViewMode.PREVIEW || viewMode === ViewMode.CODE) ? 'block' : 'hidden md:block'}`}>
          <div className="h-full flex flex-col">
            {activeCode && (viewMode === ViewMode.PREVIEW || viewMode === ViewMode.CODE) && (
              <div className="md:hidden flex items-center p-2 bg-gray-900 border-b border-gray-800">
                <button onClick={() => setViewMode(ViewMode.CHAT)} className="flex items-center gap-2 text-gray-400 hover:text-white px-2 py-1">
                  <ArrowRight size={18} /> العودة للمحادثة
                </button>
              </div>
            )}
            <PreviewPane code={activeCode} language={activeLanguage} mode={viewMode} setMode={setViewMode} />
          </div>
        </div>

      </div>
      <style>{`
        @keyframes fadeIn { from { opacity: 0; transform: translateY(5px); } to { opacity: 1; transform: translateY(0); } }
        .animate-fadeIn { animation: fadeIn 0.3s ease-out forwards; }
        .toggle-checkbox:checked {
            right: 0;
            border-color: #68D391;
        }
        .toggle-checkbox:checked + .toggle-label {
            background-color: #68D391;
        }
      `}</style>
    </div>
  );
}

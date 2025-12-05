import React from 'react';
import { X, Star, Copy, Check, MessageSquare } from 'lucide-react';
import { Project, Message } from '../types';

interface FavoritesModalProps {
  isOpen: boolean;
  onClose: () => void;
  projects: Project[];
}

export const FavoritesModal: React.FC<FavoritesModalProps> = ({ isOpen, onClose, projects }) => {
  const [copiedId, setCopiedId] = React.useState<string | null>(null);

  if (!isOpen) return null;

  // Flatten favorites from all projects
  const favoriteMessages: { msg: Message, projectTitle: string }[] = [];
  projects.forEach(p => {
    p.messages.forEach(m => {
      if (m.isFavorite) {
        favoriteMessages.push({ msg: m, projectTitle: p.title });
      }
    });
  });

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
      <div className="bg-gray-900 border border-gray-800 rounded-2xl w-full max-w-3xl h-[75vh] flex flex-col shadow-2xl overflow-hidden">
        
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-800 bg-gray-900">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-yellow-500/10 rounded-lg">
              <Star className="text-yellow-400" size={24} fill="currentColor" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">المفضلة</h2>
              <p className="text-sm text-gray-400">الرسائل والأكواد التي قمت بحفظها</p>
            </div>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-white">
            <X size={24} />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 custom-scrollbar bg-black/20">
          {favoriteMessages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-gray-500 gap-4">
              <Star size={48} className="opacity-20" />
              <p>لم تقم بإضافة أي شيء للمفضلة بعد.</p>
              <p className="text-sm">اضغط على النجمة بجانب أي رسالة لحفظها هنا.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {favoriteMessages.map(({ msg, projectTitle }) => (
                <div key={msg.id} className="bg-gray-800/50 border border-gray-700/50 rounded-xl p-4 hover:border-indigo-500/30 transition-all group">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2 text-xs text-gray-400 bg-gray-900 px-2 py-1 rounded">
                        <MessageSquare size={12} />
                        <span className="truncate max-w-[150px]">{projectTitle}</span>
                    </div>
                    <button 
                        onClick={() => handleCopy(msg.content, msg.id)}
                        className="text-gray-500 hover:text-white transition-colors"
                        title="نسخ المحتوى"
                    >
                        {copiedId === msg.id ? <Check size={16} className="text-green-500" /> : <Copy size={16} />}
                    </button>
                  </div>
                  
                  <p className="text-sm text-gray-200 line-clamp-3 whitespace-pre-wrap leading-relaxed font-mono bg-gray-900/50 p-3 rounded-lg border border-gray-800">
                    {msg.content}
                  </p>
                  
                  {msg.hasCode && (
                      <div className="mt-2 text-xs text-indigo-400 font-medium">
                          يحتوي على كود برمجي
                      </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
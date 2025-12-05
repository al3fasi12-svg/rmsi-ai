
import React, { useState } from 'react';
import { Message } from '../types';
import { Bot, User, Eye, MapPin, Globe, Play, Loader, Star } from 'lucide-react';

interface ChatMessageProps {
  message: Message;
  onPreview: (code: string) => void;
  onPlayAudio?: (text: string, msgId: string) => void;
  onToggleFavorite?: (msgId: string) => void;
  isPlaying?: boolean;
}

export const ChatMessage: React.FC<ChatMessageProps> = ({ message, onPreview, onPlayAudio, onToggleFavorite, isPlaying }) => {
  const isBot = message.role === 'model';
  const [imgLoaded, setImgLoaded] = useState(false);

  // Clean code blocks for display
  const displayContent = isBot && message.hasCode
    ? message.content.replace(/```html[\s\S]*?```/g, '*(تم إنشاء الكود. اضغط على معاينة لرؤية التصميم)*')
    : message.content;

  return (
    <div className={`flex w-full mb-6 ${isBot ? 'justify-start' : 'justify-end'} animate-fadeIn`}>
      <div className={`flex max-w-[90%] md:max-w-[80%] ${isBot ? 'flex-row' : 'flex-row-reverse'}`}>
        
        {/* Avatar */}
        <div className={`flex-shrink-0 h-10 w-10 rounded-full flex items-center justify-center ${isBot ? 'bg-indigo-600 mr-3' : 'bg-gray-600 ml-3'} shadow-lg`}>
          {isBot ? <Bot size={20} className="text-white" /> : <User size={20} className="text-white" />}
        </div>

        {/* Bubble */}
        <div className={`flex flex-col ${isBot ? 'items-start' : 'items-end'} w-full`}>
          
          {/* Images */}
          {message.image && (
            <div className={`mb-2 rounded-2xl overflow-hidden shadow-lg border-2 ${isBot ? 'border-gray-800' : 'border-indigo-900'} relative min-h-[100px]`}>
              {!imgLoaded && <div className="absolute inset-0 bg-gray-800 animate-pulse" />}
              <img 
                src={message.image} 
                alt="Content" 
                onLoad={() => setImgLoaded(true)}
                className="max-w-full max-h-[400px] object-contain bg-black/20" 
              />
            </div>
          )}

          {/* Video */}
          {message.video && (
             <div className={`mb-2 rounded-2xl overflow-hidden shadow-lg border-2 ${isBot ? 'border-gray-800' : 'border-indigo-900'} relative w-full max-w-[400px]`}>
               <video 
                 src={message.video} 
                 controls 
                 className="w-full h-auto bg-black"
               />
             </div>
          )}

          <div className={`p-4 rounded-2xl shadow-sm relative group ${isBot ? 'bg-gray-800 text-gray-100 rounded-tl-none' : 'bg-indigo-900 text-white rounded-tr-none'}`}>
            
            {/* Thinking Badge */}
            {message.isThinking && (
              <div className="flex items-center gap-1.5 text-xs text-indigo-300 mb-2 font-medium bg-indigo-900/30 px-2 py-1 rounded-md w-fit">
                <span className="animate-pulse">🧠</span> تفكير عميق
              </div>
            )}

            <p className="whitespace-pre-wrap text-sm leading-relaxed" dir="auto">
              {displayContent}
            </p>

            {/* Actions Bar (Bot Only) */}
            <div className="absolute -left-8 bottom-0 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                {/* TTS Button */}
                {isBot && onPlayAudio && (
                   <button 
                     onClick={() => onPlayAudio(message.content, message.id)}
                     className="p-1.5 text-gray-500 hover:text-indigo-400 transition-colors"
                     title="قراءة النص"
                   >
                     {isPlaying ? <span className="animate-pulse text-indigo-500"><Loader size={16} /></span> : <Play size={16} />}
                   </button>
                )}
                
                {/* Favorite Button */}
                {onToggleFavorite && (
                    <button 
                        onClick={() => onToggleFavorite(message.id)}
                        className={`p-1.5 transition-colors ${message.isFavorite ? 'text-yellow-400' : 'text-gray-500 hover:text-yellow-400'}`}
                        title={message.isFavorite ? "إزالة من المفضلة" : "إضافة للمفضلة"}
                    >
                        <Star size={16} fill={message.isFavorite ? "currentColor" : "none"} />
                    </button>
                )}
            </div>
          </div>

          {/* Action Chips */}
          <div className="mt-2 flex flex-wrap gap-2">
            {isBot && message.hasCode && (
              <button
                onClick={() => onPreview(message.codeSnippet || '')}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-500/20 text-indigo-300 text-xs font-medium rounded-full hover:bg-indigo-500/30 transition-colors border border-indigo-500/30"
              >
                <Eye size={14} />
                معاينة التصميم
              </button>
            )}
          </div>

          {/* Grounding Results (Maps/Search) */}
          {message.groundingChunks && message.groundingChunks.length > 0 && (
            <div className="mt-3 w-full grid grid-cols-1 gap-2">
              {message.groundingChunks.map((chunk, idx) => {
                if (chunk.maps) {
                  return (
                    <a 
                      key={idx} 
                      href={chunk.maps.uri} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="flex items-start gap-3 p-3 bg-gray-800/50 hover:bg-gray-800 border border-gray-700 rounded-xl transition-all group"
                    >
                      <div className="bg-green-900/30 p-2 rounded-lg text-green-400 group-hover:bg-green-900/50">
                        <MapPin size={18} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="text-sm font-semibold text-gray-200 truncate">{chunk.maps.title}</h4>
                        <p className="text-xs text-gray-500 mt-0.5">اضغط للعرض على الخرائط</p>
                      </div>
                    </a>
                  );
                }
                if (chunk.web) {
                   return (
                    <a 
                      key={idx} 
                      href={chunk.web.uri} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 p-2 bg-gray-800/30 border border-gray-700/50 rounded-lg text-xs text-gray-400 hover:text-indigo-300 transition-colors"
                    >
                      <Globe size={12} />
                      <span className="truncate">{chunk.web.title}</span>
                    </a>
                   );
                }
                return null;
              })}
            </div>
          )}

        </div>
      </div>
    </div>
  );
};

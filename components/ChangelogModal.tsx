import React from 'react';
import { X, History, Sparkles, Video, Mic, Layout, Code } from 'lucide-react';

interface ChangelogModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const UPDATES = [
  {
    version: '2.5.0',
    date: 'اليوم',
    title: 'تحديث الوسائط المتكامل',
    items: [
      { icon: <Video size={14} />, text: 'إضافة مولد الفيديو (Veo Model) بدقة عالية.' },
      { icon: <Mic size={14} />, text: 'ميزة تحويل الصوت إلى نص (Voice Typing).' },
      { icon: <Video size={14} />, text: 'دعم تحليل محتوى الفيديو المرفق.' }
    ]
  },
  {
    version: '2.4.0',
    date: 'أمس',
    title: 'المكتبة الذكية',
    items: [
      { icon: <Layout size={14} />, text: 'إضافة مكتبة القوالب الجاهزة (Templates).' },
      { icon: <Code size={14} />, text: 'إضافة مكتبة المقتطفات البرمجية (Snippets).' },
      { icon: <Sparkles size={14} />, text: 'تحسين وضع التفكير العميق (Thinking Mode).' }
    ]
  },
  {
    version: '2.0.0',
    date: 'الاسبوع الماضي',
    title: 'إعادة التصميم الكلية',
    items: [
      { icon: <Sparkles size={14} />, text: 'واجهة مستخدم جديدة كلياً.' },
      { icon: <Code size={14} />, text: 'دعم مخططات Mermaid.js.' },
      { icon: <Layout size={14} />, text: 'تحسين لوحة المعاينة ودعم أجهزة متعددة.' }
    ]
  }
];

export const ChangelogModal: React.FC<ChangelogModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
      <div className="bg-gray-900 border border-gray-800 rounded-2xl w-full max-w-2xl h-[70vh] flex flex-col shadow-2xl overflow-hidden">
        
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-800 bg-gray-900">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-indigo-500/10 rounded-lg">
              <History className="text-indigo-400" size={24} />
            </div>
            <h2 className="text-xl font-bold text-white">سجل التغييرات</h2>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-white">
            <X size={24} />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 custom-scrollbar space-y-8">
          {UPDATES.map((update, idx) => (
            <div key={idx} className="relative pl-8 border-l-2 border-gray-800">
              <div className="absolute -left-[9px] top-0 w-4 h-4 rounded-full bg-gray-900 border-2 border-indigo-500 shadow-[0_0_10px_rgba(99,102,241,0.5)]"></div>
              
              <div className="mb-2 flex items-center gap-3">
                <span className="text-lg font-bold text-white">{update.version}</span>
                <span className="text-xs px-2 py-0.5 rounded-full bg-gray-800 text-gray-400">{update.date}</span>
              </div>
              
              <h3 className="text-indigo-300 font-medium mb-3">{update.title}</h3>
              
              <ul className="space-y-2">
                {update.items.map((item, i) => (
                  <li key={i} className="flex items-center gap-2 text-sm text-gray-400">
                    <span className="p-1 bg-gray-800 rounded text-gray-300">{item.icon}</span>
                    {item.text}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
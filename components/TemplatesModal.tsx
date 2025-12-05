import React, { useState } from 'react';
import { X, Layout, ShoppingBag, BarChart, Smartphone, Globe, Briefcase } from 'lucide-react';

interface Template {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  prompt: string;
}

const CATEGORIES = [
  { id: 'app', name: 'تطبيقات جوال', icon: <Smartphone size={18} /> },
  { id: 'landing', name: 'صفحات هبوط', icon: <Globe size={18} /> },
  { id: 'dashboard', name: 'لوحات تحكم', icon: <BarChart size={18} /> },
  { id: 'ecommerce', name: 'متاجر إلكترونية', icon: <ShoppingBag size={18} /> },
];

const TEMPLATES: Record<string, Template[]> = {
  app: [
    { 
      id: 'food-delivery', 
      title: 'تطبيق توصيل طعام', 
      description: 'واجهة تطبيق عصرية مع قائمة مطاعم وسلة شراء.', 
      icon: <Layout size={20} />,
      prompt: 'صمم واجهة تطبيق جوال (Mobile App UI) لخدمة توصيل طعام. استخدم Tailwind CSS. اجعل التصميم بحجم الجوال. يجب أن يحتوي على: شريط علوي (Header) مع عنوان وموقع المستخدم، قسم "تخفيضات" أفقي، قائمة تصنيفات (برجر، بيتزا)، وقائمة مطاعم ببطاقات جذابة تحتوي على صورة وتقييم. استخدم ألوان مشهية (برتقالي/أحمر).' 
    },
    { 
      id: 'social-profile', 
      title: 'ملف شخصي (Social)', 
      description: 'صفحة بروفايل مستخدم مع معرض صور.', 
      icon: <Layout size={20} />,
      prompt: 'صمم واجهة صفحة ملف شخصي (User Profile) لتطبيق تواصل اجتماعي. تتضمن صورة الغلاف، الصورة الرمزية دائرية، زر متابعة، إحصائيات (متابعين، منشورات)، وشبكة صور (Grid) للمنشورات في الأسفل. اجعل التصميم نظيفاً (Clean UI).' 
    },
  ],
  landing: [
    { 
      id: 'saas-hero', 
      title: 'صفحة منتج SaaS', 
      description: 'واجهة هيرو لمنتج تقني مع زر دعوة لاتخاذ إجراء.', 
      icon: <Globe size={20} />,
      prompt: 'صمم صفحة هبوط (Landing Page) لمنتج SaaS تقني. تتضمن: شريط تنقل علوي شفاف، قسم Hero كبير في الوسط مع عنوان رئيسي جريء ووصف وزر "ابدا مجاناً"، وصورة توضيحية أو مجسم (Placeholder) للوحة التحكم على اليسار. استخدم تدرجات لونية (Gradients) عصرية.' 
    },
    { 
      id: 'portfolio', 
      title: 'معرض أعمال شخصي', 
      description: 'موقع لعرض المشاريع والمهارات.', 
      icon: <Briefcase size={20} />,
      prompt: 'صمم موقع معرض أعمال شخصي (Portfolio) لمصمم جرافيك. استخدم نمطاً داكناً (Dark Mode). يتضمن: نبذة مختصرة، قسم "خدماتي" ببطاقات أنيقة، ومعرض للمشاريع السابقة، ونموذج تواصل في الأسفل.' 
    },
  ],
  dashboard: [
    { 
      id: 'analytics', 
      title: 'لوحة إحصائيات', 
      description: 'لوحة تحكم تعرض رسوم بيانية وأرقام.', 
      icon: <BarChart size={20} />,
      prompt: 'صمم لوحة تحكم (Dashboard) تحليلية. تحتوي على: قائمة جانبية (Sidebar) أيقونية، شريط علوي للبحث، و 4 بطاقات إحصائيات علوية (KPIs). في الوسط، صمم تخطيطاً لرسوم بيانية (استخدم عناصر HTML لتمثيلها بشكل تجريدي) وجدولاً لآخر العمليات.' 
    },
  ],
  ecommerce: [
    { 
      id: 'product-detail', 
      title: 'صفحة تفاصيل منتج', 
      description: 'صفحة شراء منتج مع الصور والمواصفات.', 
      icon: <ShoppingBag size={20} />,
      prompt: 'صمم صفحة تفاصيل منتج لمتجر إلكتروني لبيع الأحذية الرياضية. يجب أن يكون التصميم مقسماً: صورة المنتج الكبيرة على اليمين، والتفاصيل (الاسم، السعر، اختيار المقاس، زر إضافة للسلة) على اليسار. أضف قسم "منتجات مشابهة" في الأسفل.' 
    },
  ]
};

interface TemplatesModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectTemplate: (prompt: string) => void;
}

export const TemplatesModal: React.FC<TemplatesModalProps> = ({ isOpen, onClose, onSelectTemplate }) => {
  const [activeCategory, setActiveCategory] = useState('app');

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
      <div className="bg-gray-900 border border-gray-800 rounded-2xl w-full max-w-4xl h-[80vh] flex flex-col shadow-2xl overflow-hidden">
        
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-800 bg-gray-900">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-purple-500/10 rounded-lg">
              <Layout className="text-purple-400" size={24} />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">قوالب التصميم الذكية</h2>
              <p className="text-sm text-gray-400">اختر قالباً وسيقوم الذكاء الاصطناعي بتصميمه لك فوراً</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-white hover:bg-gray-800 rounded-lg transition-colors"
          >
            <X size={24} />
          </button>
        </div>

        <div className="flex flex-1 overflow-hidden">
          {/* Sidebar Categories */}
          <div className="w-64 border-l border-gray-800 bg-gray-900/50 p-4 flex flex-col gap-2 overflow-y-auto">
            {CATEGORIES.map(cat => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all text-right ${
                  activeCategory === cat.id 
                    ? 'bg-purple-600 text-white shadow-lg shadow-purple-900/20' 
                    : 'text-gray-400 hover:bg-gray-800 hover:text-white'
                }`}
              >
                {cat.icon}
                <span>{cat.name}</span>
              </button>
            ))}
          </div>

          {/* Content Grid */}
          <div className="flex-1 bg-black/20 p-6 overflow-y-auto custom-scrollbar">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {TEMPLATES[activeCategory]?.map((template) => (
                <button
                  key={template.id}
                  onClick={() => onSelectTemplate(template.prompt)}
                  className="group flex flex-col items-start text-right p-5 bg-gray-800/50 hover:bg-gray-800 border border-gray-700/50 hover:border-purple-500/50 rounded-2xl transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
                >
                  <div className="flex items-center justify-between w-full mb-3">
                    <span className="p-2 bg-gray-700/50 rounded-lg text-purple-300 group-hover:bg-purple-500/20 transition-colors">
                      {template.icon}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-white mb-1 group-hover:text-purple-200 transition-colors">
                    {template.title}
                  </h3>
                  <p className="text-sm text-gray-400 leading-relaxed">
                    {template.description}
                  </p>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
import React from 'react';
import { X, Settings, Trash2, Moon, Globe, Shield } from 'lucide-react';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onClearData: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({ isOpen, onClose, onClearData }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
      <div className="bg-gray-900 border border-gray-800 rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden">
        
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-800 bg-gray-900">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gray-800 rounded-lg">
              <Settings className="text-gray-300" size={24} />
            </div>
            <h2 className="text-xl font-bold text-white">الإعدادات العامة</h2>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-white">
            <X size={24} />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          
          {/* Appearance Section */}
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wider">المظهر</h3>
            <div className="flex items-center justify-between p-4 bg-gray-800/50 rounded-xl border border-gray-700">
              <div className="flex items-center gap-3">
                <Moon size={20} className="text-indigo-400" />
                <span className="text-gray-200">الوضع الداكن</span>
              </div>
              <span className="text-xs text-gray-500 bg-gray-900 px-2 py-1 rounded">مفعل دائماً</span>
            </div>
          </div>

          {/* Language Section */}
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wider">اللغة والمنطقة</h3>
            <div className="flex items-center justify-between p-4 bg-gray-800/50 rounded-xl border border-gray-700">
              <div className="flex items-center gap-3">
                <Globe size={20} className="text-green-400" />
                <span className="text-gray-200">لغة التطبيق</span>
              </div>
              <span className="text-xs text-gray-200">العربية (RTL)</span>
            </div>
          </div>

          {/* Data Section */}
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wider">إدارة البيانات</h3>
            <div className="p-4 bg-red-900/10 rounded-xl border border-red-900/30">
              <div className="flex items-start gap-3 mb-4">
                <Shield size={20} className="text-red-400 mt-1" />
                <div>
                  <h4 className="text-red-400 font-bold">مسح جميع البيانات</h4>
                  <p className="text-sm text-red-300/70 mt-1">
                    سيؤدي هذا الإجراء إلى حذف جميع المشاريع والرسائل والإعدادات المحفوظة في متصفحك. لا يمكن التراجع عن هذا الإجراء.
                  </p>
                </div>
              </div>
              <button 
                onClick={() => {
                    if(window.confirm('هل أنت متأكد من رغبتك في مسح جميع البيانات؟')) {
                        onClearData();
                    }
                }}
                className="w-full py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium transition-colors flex items-center justify-center gap-2"
              >
                <Trash2 size={18} />
                <span>حذف كل شيء وإعادة الضبط</span>
              </button>
            </div>
          </div>

          {/* About */}
          <div className="text-center pt-4 border-t border-gray-800">
            <p className="text-xs text-gray-500">Al-Musammim AI v2.5.0</p>
            <p className="text-[10px] text-gray-600 mt-1">Powered by Google Gemini Models</p>
          </div>

        </div>
      </div>
    </div>
  );
};
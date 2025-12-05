
import React from 'react';
import { Sparkles, Layout, History, Star, Settings, Plus, MessageSquare, ChevronRight, Code, LogOut, LayoutDashboard, Shield } from 'lucide-react';
import { Project, User } from '../types';

interface SidebarProps {
  isOpen: boolean;
  projects: Project[];
  activeProjectId: string | null;
  currentUser: User | null;
  onNewProject: () => void;
  onSelectProject: (id: string) => void;
  onOpenSnippets?: () => void;
  onOpenTemplates?: () => void;
  onOpenSettings?: () => void;
  onOpenChangelog?: () => void;
  onOpenFavorites?: () => void;
  onOpenAdmin?: () => void;
  onLogout?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ 
  isOpen, 
  projects, 
  activeProjectId, 
  currentUser,
  onNewProject, 
  onSelectProject,
  onOpenSnippets,
  onOpenTemplates,
  onOpenSettings,
  onOpenChangelog,
  onOpenFavorites,
  onOpenAdmin,
  onLogout
}) => {
  return (
    <div className={`fixed inset-y-0 right-0 md:right-auto md:left-0 z-50 w-72 bg-gray-900 border-r border-gray-800 transform transition-transform duration-300 md:relative md:translate-x-0 ${isOpen ? 'translate-x-0' : 'translate-x-full md:translate-x-0'}`}>
      <div className="h-full flex flex-col">
        {/* Header */}
        <div className="h-16 flex items-center px-6 border-b border-gray-800 bg-gray-900/50 backdrop-blur-sm">
          <div className="h-8 w-8 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg flex items-center justify-center ml-3 shadow-lg shadow-indigo-500/20">
            <Sparkles className="text-white" size={18} />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white tracking-tight">RMSI</h1>
            <p className="text-[10px] text-gray-500 font-medium tracking-wide">AI DESIGN STUDIO</p>
          </div>
        </div>
        
        {/* Main Actions */}
        <div className="p-4">
          <button 
            onClick={onNewProject}
            className="w-full group flex items-center justify-center gap-2 px-4 py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-medium transition-all shadow-lg shadow-indigo-900/20 hover:shadow-indigo-600/30"
          >
            <Plus size={20} className="group-hover:rotate-90 transition-transform duration-300" />
            <span>مشروع جديد</span>
          </button>
        </div>

        {/* Navigation Sections */}
        <div className="flex-1 overflow-y-auto px-3 py-2 custom-scrollbar">
          
          {/* Recent Projects */}
          <div className="mb-6">
            <div className="flex items-center justify-between px-3 mb-2">
              <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">مشاريعك</p>
            </div>
            <div className="space-y-1">
              {projects.length === 0 ? (
                <div className="px-3 py-4 text-center border-2 border-dashed border-gray-800 rounded-xl">
                  <p className="text-xs text-gray-500">لا توجد مشاريع سابقة</p>
                </div>
              ) : (
                projects.map(project => (
                  <button
                    key={project.id}
                    onClick={() => onSelectProject(project.id)}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors text-right group ${
                      activeProjectId === project.id 
                        ? 'bg-gray-800 text-white' 
                        : 'text-gray-400 hover:bg-gray-800/50 hover:text-gray-200'
                    }`}
                  >
                    <MessageSquare size={16} className={activeProjectId === project.id ? 'text-indigo-400' : 'text-gray-600 group-hover:text-gray-500'} />
                    <span className="truncate flex-1">{project.title}</span>
                    {activeProjectId === project.id && <ChevronRight size={14} className="text-gray-600" />}
                  </button>
                ))
              )}
            </div>
          </div>

          {/* Library */}
          <div className="mb-6">
            <p className="text-xs font-bold text-gray-500 uppercase tracking-wider px-3 mb-2">المكتبة</p>
            <button 
              onClick={onOpenTemplates}
              className="w-full flex items-center gap-3 px-3 py-2 text-gray-400 hover:text-white hover:bg-gray-800 rounded-lg transition-colors text-right"
            >
              <Layout size={18} />
              <span>قوالب جاهزة</span>
            </button>
             <button 
               onClick={onOpenSnippets}
               className="w-full flex items-center gap-3 px-3 py-2 text-gray-400 hover:text-white hover:bg-gray-800 rounded-lg transition-colors text-right"
             >
              <Code size={18} />
              <span>مقتطفات برمجية</span>
            </button>
            <button 
                onClick={onOpenFavorites}
                className="w-full flex items-center gap-3 px-3 py-2 text-gray-400 hover:text-white hover:bg-gray-800 rounded-lg transition-colors text-right"
            >
              <Star size={18} />
              <span>المفضلة</span>
            </button>
            <button 
                onClick={onOpenChangelog}
                className="w-full flex items-center gap-3 px-3 py-2 text-gray-400 hover:text-white hover:bg-gray-800 rounded-lg transition-colors text-right"
            >
              <History size={18} />
              <span>سجل التحديثات</span>
            </button>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-gray-800 bg-gray-900/50">
          <button 
            onClick={onOpenAdmin}
            className={`w-full flex items-center gap-3 px-3 py-2 mb-2 rounded-lg transition-colors text-right ${
              currentUser?.role === 'admin' 
                ? 'bg-indigo-900/30 text-indigo-300 hover:bg-indigo-900/50' 
                : 'text-gray-400 hover:text-white hover:bg-gray-800'
            }`}
          >
            {currentUser?.role === 'admin' ? <Shield size={18} /> : <LayoutDashboard size={18} />}
            <span>{currentUser?.role === 'admin' ? 'لوحة المالك' : 'حسابي'}</span>
          </button>

          <button 
            onClick={onOpenSettings}
            className="w-full flex items-center gap-3 px-3 py-2 text-gray-400 hover:text-white hover:bg-gray-800 rounded-lg transition-colors text-right"
          >
            <Settings size={18} />
            <span>الإعدادات</span>
          </button>
          
          <div className="mt-4 flex items-center gap-3 px-2 pt-2 border-t border-gray-800/50">
            {currentUser?.avatar ? (
                 <img src={currentUser.avatar} alt="User" className="w-8 h-8 rounded-full border border-gray-600" />
            ) : (
                <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center text-xs font-bold text-white border border-indigo-500">
                {currentUser?.name.charAt(0).toUpperCase() || 'U'}
                </div>
            )}
            
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1">
                  <p className="text-sm font-medium text-white truncate">{currentUser?.name || 'مستخدم'}</p>
                  {currentUser?.role === 'admin' && <Shield size={10} className="text-indigo-400" />}
              </div>
              <p className="text-xs text-gray-500 truncate">{currentUser?.plan} Plan</p>
            </div>

            <button onClick={onLogout} className="text-gray-500 hover:text-red-400 transition-colors" title="تسجيل الخروج">
                <LogOut size={18} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

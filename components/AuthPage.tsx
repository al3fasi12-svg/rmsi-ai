
import React, { useState } from 'react';
import { Sparkles, Mail, Lock, User as UserIcon, ArrowRight, Loader } from 'lucide-react';
import { DB } from '../services/db';
import { User } from '../types';

interface AuthPageProps {
  onLogin: (user: User) => void;
}

export const AuthPage: React.FC<AuthPageProps> = ({ onLogin }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      let user;
      if (isLogin) {
        user = await DB.login(formData.email, formData.password);
      } else {
        if (!formData.name) throw new Error('الاسم مطلوب');
        user = await DB.register(formData.name, formData.email, formData.password);
      }
      onLogin(user);
    } catch (err: any) {
      setError(err.message || 'حدث خطأ غير متوقع');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center p-4 relative overflow-hidden font-sans">
      {/* Background Ambience */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-indigo-900/20 rounded-full blur-[120px]" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-purple-900/20 rounded-full blur-[120px]" />

      <div className="w-full max-w-md bg-gray-900/50 backdrop-blur-xl border border-gray-800 rounded-2xl shadow-2xl p-8 relative z-10">
        
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-tr from-indigo-600 to-purple-600 rounded-2xl shadow-lg shadow-indigo-500/30 mb-4">
            <Sparkles className="text-white w-8 h-8" />
          </div>
          <h1 className="text-3xl font-bold text-white tracking-tight">RMSI</h1>
          <p className="text-gray-400 mt-2 text-sm">منصة التصميم والذكاء الاصطناعي المتكاملة</p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {!isLogin && (
            <div className="space-y-1">
              <label className="text-xs text-gray-400 font-medium mr-1">الاسم الكامل</label>
              <div className="relative">
                <UserIcon className="absolute right-3 top-3 text-gray-500 w-5 h-5" />
                <input 
                  type="text" 
                  required={!isLogin}
                  className="w-full bg-gray-800/50 border border-gray-700 rounded-xl px-10 py-3 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all placeholder-gray-600"
                  placeholder="محمد أحمد"
                  value={formData.name}
                  onChange={e => setFormData({...formData, name: e.target.value})}
                />
              </div>
            </div>
          )}

          <div className="space-y-1">
            <label className="text-xs text-gray-400 font-medium mr-1">البريد الإلكتروني</label>
            <div className="relative">
              <Mail className="absolute right-3 top-3 text-gray-500 w-5 h-5" />
              <input 
                type="email" 
                required
                className="w-full bg-gray-800/50 border border-gray-700 rounded-xl px-10 py-3 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all placeholder-gray-600"
                placeholder="name@example.com"
                value={formData.email}
                onChange={e => setFormData({...formData, email: e.target.value})}
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs text-gray-400 font-medium mr-1">كلمة المرور</label>
            <div className="relative">
              <Lock className="absolute right-3 top-3 text-gray-500 w-5 h-5" />
              <input 
                type="password" 
                required
                minLength={6}
                className="w-full bg-gray-800/50 border border-gray-700 rounded-xl px-10 py-3 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all placeholder-gray-600"
                placeholder="••••••••"
                value={formData.password}
                onChange={e => setFormData({...formData, password: e.target.value})}
              />
            </div>
          </div>

          {error && (
            <div className="p-3 bg-red-900/20 border border-red-900/50 rounded-lg text-red-400 text-xs text-center">
              {error}
            </div>
          )}

          <button 
            type="submit" 
            disabled={isLoading}
            className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-3 rounded-xl shadow-lg shadow-indigo-900/20 transition-all flex items-center justify-center gap-2 mt-6"
          >
            {isLoading ? <Loader className="animate-spin" size={20} /> : (
                <>
                    {isLogin ? 'تسجيل الدخول' : 'إنشاء حساب جديد'}
                    <ArrowRight size={20} className="rtl:rotate-180" />
                </>
            )}
          </button>
        </form>

        {/* Toggle */}
        <div className="mt-6 text-center">
          <button 
            onClick={() => { setIsLogin(!isLogin); setError(''); }}
            className="text-sm text-gray-400 hover:text-white transition-colors"
          >
            {isLogin ? 'ليس لديك حساب؟ أنشئ حساباً جديداً' : 'لديك حساب بالفعل؟ سجل دخولك'}
          </button>
        </div>

        <div className="mt-8 pt-6 border-t border-gray-800 text-center">
             <p className="text-[10px] text-gray-600">RMSI AI Studio © {new Date().getFullYear()}</p>
        </div>

      </div>
    </div>
  );
};

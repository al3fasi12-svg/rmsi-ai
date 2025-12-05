
import React, { useState, useEffect } from 'react';
import { CreditCard, Shield, Zap, Key, LayoutGrid, Check, Plus, Trash2, Smartphone, Globe, Code, DollarSign, Users, TrendingUp, Building2, Wallet, UserX } from 'lucide-react';
import { User, CreditCard as CardType, BankDetails } from '../types';
import { DB } from '../services/db';

interface AdminDashboardProps {
  currentUser: User;
  onUpdateUser: (user: User) => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ currentUser, onUpdateUser }) => {
  const isAdmin = currentUser.role === 'admin';
  const [activeTab, setActiveTab] = useState('overview');
  
  // -- User States --
  const [apiKeyInput, setApiKeyInput] = useState(currentUser.apiKey || '');
  const [cardName, setCardName] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvc, setCvc] = useState('');

  // -- Admin States --
  const [revenueStats, setRevenueStats] = useState<any>(null);
  const [allUsers, setAllUsers] = useState<User[]>([]);
  const [bankForm, setBankForm] = useState<BankDetails>({
      bankName: currentUser.bankDetails?.bankName || '',
      accountHolder: currentUser.bankDetails?.accountHolder || '',
      iban: currentUser.bankDetails?.iban || '',
      swift: currentUser.bankDetails?.swift || ''
  });

  useEffect(() => {
      if (isAdmin) {
          refreshAdminData();
      }
  }, [isAdmin, activeTab]);

  const refreshAdminData = () => {
      setRevenueStats(DB.getRevenueStats());
      setAllUsers(DB.getAllUsers());
  };

  const handleSaveApiKey = () => {
    DB.saveApiKey(currentUser.id, apiKeyInput);
    onUpdateUser({ ...currentUser, apiKey: apiKeyInput });
    alert('تم حفظ مفتاح API بنجاح');
  };

  const handleAddCard = (e: React.FormEvent) => {
    e.preventDefault();
    const newCard: CardType = {
        id: Date.now().toString(),
        brand: 'Visa',
        last4: cardNumber.slice(-4) || '1234',
        expMonth: parseInt(expiry.split('/')[0] || '12'),
        expYear: parseInt(expiry.split('/')[1] || '25')
    };
    DB.addCard(currentUser.id, newCard);
    const updatedUser = DB.getSession();
    if(updatedUser) onUpdateUser(updatedUser);
    setCardName(''); setCardNumber(''); setExpiry(''); setCvc('');
  };

  const handleUpgrade = (plan: 'Pro' | 'Enterprise') => {
      if (confirm(`هل أنت متأكد من الترقية إلى باقة ${plan}؟ سيتم خصم المبلغ من بطاقتك.`)) {
          DB.upgradePlan(currentUser.id, plan);
          const updatedUser = DB.getSession();
          if(updatedUser) onUpdateUser(updatedUser);
          if (isAdmin) refreshAdminData();
      }
  };

  const handleSaveBankDetails = (e: React.FormEvent) => {
      e.preventDefault();
      DB.saveBankDetails(currentUser.id, bankForm);
      const updatedUser = DB.getSession();
      if(updatedUser) onUpdateUser(updatedUser);
      alert('تم حفظ البيانات البنكية بنجاح. سيتم تحويل الأرباح شهرياً.');
  };

  const handleDeleteUser = (userId: string) => {
      if (confirm('هل أنت متأكد من حذف هذا المستخدم؟ سيتم حذف جميع مشاريعه.')) {
          DB.deleteUser(userId);
          refreshAdminData();
      }
  };

  // --- TABS CONFIG ---
  const ADMIN_TABS = [
      { id: 'overview', label: 'لوحة القيادة', icon: <LayoutGrid size={18} /> },
      { id: 'payouts', label: 'إعدادات الاستلام', icon: <Wallet size={18} /> },
      { id: 'users', label: 'المستخدمين', icon: <Users size={18} /> },
  ];

  const USER_TABS = [
      { id: 'overview', label: 'نظرة عامة', icon: <LayoutGrid size={18} /> },
      { id: 'subscription', label: 'الاشتراكات', icon: <Zap size={18} /> },
      { id: 'billing', label: 'المدفوعات', icon: <CreditCard size={18} /> },
      { id: 'integration', label: 'إعدادات API', icon: <Key size={18} /> },
  ];

  const tabs = isAdmin ? ADMIN_TABS : USER_TABS;

  return (
    <div className="h-full bg-gray-950 text-gray-100 overflow-y-auto custom-scrollbar p-8">
      <div className="max-w-6xl mx-auto">
        
        <div className="flex items-center justify-between mb-8">
            <div>
                <h1 className="text-3xl font-bold mb-2 flex items-center gap-2">
                    {isAdmin ? <Shield className="text-indigo-500" /> : null}
                    {isAdmin ? 'لوحة المالك' : 'حسابي'}
                </h1>
                <p className="text-gray-400">
                    {isAdmin ? 'إدارة الأرباح، الحساب البنكي، والمستخدمين.' : 'إدارة اشتراكك وفواتيرك.'}
                </p>
            </div>
            {isAdmin && <span className="bg-indigo-600 px-3 py-1 rounded-full text-xs font-bold text-white">OWNER ACCESS</span>}
        </div>

        {/* Tabs */}
        <div className="flex items-center gap-2 mb-8 border-b border-gray-800 pb-1 overflow-x-auto">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-3 rounded-t-lg font-medium transition-colors whitespace-nowrap ${
                activeTab === tab.id 
                  ? 'bg-gray-900 text-indigo-400 border-b-2 border-indigo-500' 
                  : 'text-gray-400 hover:text-white hover:bg-gray-900/50'
              }`}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </div>

        {/* --- OWNER VIEW --- */}
        {isAdmin && (
            <div className="space-y-6">
                
                {/* ADMIN OVERVIEW */}
                {activeTab === 'overview' && revenueStats && (
                    <div className="space-y-6">
                        {/* Stats Cards */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <div className="bg-gradient-to-br from-gray-900 to-gray-800 p-6 rounded-2xl border border-gray-700 shadow-xl">
                                <div className="flex items-center justify-between mb-4">
                                    <h3 className="text-gray-400 font-medium">إجمالي الأرباح</h3>
                                    <div className="p-2 bg-green-500/20 rounded-lg"><DollarSign className="text-green-500" /></div>
                                </div>
                                <p className="text-4xl font-bold text-white mb-1">${revenueStats.totalRevenue.toLocaleString()}</p>
                                <p className="text-xs text-green-400 flex items-center gap-1"><TrendingUp size={12}/> +{revenueStats.growth}% هذا الشهر</p>
                            </div>
                            
                            <div className="bg-gray-900 p-6 rounded-2xl border border-gray-800">
                                <div className="flex items-center justify-between mb-4">
                                    <h3 className="text-gray-400 font-medium">المشتركين النشطين</h3>
                                    <div className="p-2 bg-indigo-500/20 rounded-lg"><Users className="text-indigo-500" /></div>
                                </div>
                                <p className="text-4xl font-bold text-white mb-1">{revenueStats.activeUsers}</p>
                                <p className="text-xs text-gray-500">مشترك في مختلف الباقات</p>
                            </div>

                            <div className="bg-gray-900 p-6 rounded-2xl border border-gray-800">
                                <div className="flex items-center justify-between mb-4">
                                    <h3 className="text-gray-400 font-medium">حالة البنك</h3>
                                    <div className="p-2 bg-yellow-500/20 rounded-lg"><Building2 className="text-yellow-500" /></div>
                                </div>
                                <p className="text-lg font-bold text-white mb-2">{currentUser.bankDetails?.iban ? 'تم الربط بنجاح' : 'غير مرتبط'}</p>
                                <button onClick={() => setActiveTab('payouts')} className="text-xs bg-gray-800 hover:bg-gray-700 px-3 py-1 rounded-full transition-colors text-indigo-300">
                                    {currentUser.bankDetails?.iban ? 'تعديل البيانات' : 'إضافة حساب بنكي'}
                                </button>
                            </div>
                        </div>

                        {/* Recent Transactions Table */}
                        <div className="bg-gray-900 rounded-2xl border border-gray-800 overflow-hidden">
                            <div className="p-6 border-b border-gray-800 flex justify-between items-center">
                                <h3 className="font-bold text-lg">أحدث عمليات الدفع</h3>
                                <button className="text-xs text-indigo-400 hover:text-indigo-300">تصدير CSV</button>
                            </div>
                            <table className="w-full text-right text-sm">
                                <thead className="bg-gray-800/50 text-gray-400">
                                    <tr>
                                        <th className="p-4 font-medium">رقم العملية</th>
                                        <th className="p-4 font-medium">المستخدم</th>
                                        <th className="p-4 font-medium">الباقة</th>
                                        <th className="p-4 font-medium">التاريخ</th>
                                        <th className="p-4 font-medium">المبلغ</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-800">
                                    {revenueStats.recentTransactions.map((tx: any) => (
                                        <tr key={tx.id} className="hover:bg-gray-800/30 transition-colors">
                                            <td className="p-4 text-gray-500 font-mono">{tx.id}</td>
                                            <td className="p-4 text-gray-200">{tx.user}</td>
                                            <td className="p-4">
                                                <span className={`px-2 py-0.5 rounded text-xs ${tx.plan === 'Enterprise' ? 'bg-purple-900/30 text-purple-400' : 'bg-indigo-900/30 text-indigo-400'}`}>
                                                    {tx.plan}
                                                </span>
                                            </td>
                                            <td className="p-4 text-gray-500">{tx.date}</td>
                                            <td className="p-4 font-bold text-green-400">+${tx.amount}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {/* ADMIN PAYOUT SETTINGS */}
                {activeTab === 'payouts' && (
                    <div className="max-w-2xl">
                        <div className="bg-gray-900 p-8 rounded-2xl border border-gray-800">
                            <div className="flex items-center gap-4 mb-6">
                                <div className="p-3 bg-indigo-600 rounded-xl shadow-lg shadow-indigo-600/20">
                                    <Building2 className="text-white" size={24} />
                                </div>
                                <div>
                                    <h3 className="text-xl font-bold text-white">ربط الحساب البنكي</h3>
                                    <p className="text-sm text-gray-400">أدخل بيانات حسابك لاستلام أرباح الاشتراكات.</p>
                                </div>
                            </div>

                            <form onSubmit={handleSaveBankDetails} className="space-y-4">
                                <div>
                                    <label className="block text-sm text-gray-400 mb-1">اسم البنك</label>
                                    <input 
                                        type="text" 
                                        required
                                        value={bankForm.bankName}
                                        onChange={e => setBankForm({...bankForm, bankName: e.target.value})}
                                        className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                        placeholder="مثال: مصرف الراجحي"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm text-gray-400 mb-1">اسم صاحب الحساب</label>
                                    <input 
                                        type="text" 
                                        required
                                        value={bankForm.accountHolder}
                                        onChange={e => setBankForm({...bankForm, accountHolder: e.target.value})}
                                        className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                        placeholder="الاسم الثلاثي كما في البطاقة"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm text-gray-400 mb-1">رقم الآيبان (IBAN)</label>
                                    <input 
                                        type="text" 
                                        required
                                        value={bankForm.iban}
                                        onChange={e => setBankForm({...bankForm, iban: e.target.value})}
                                        className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                        placeholder="SA00 0000 0000 0000 0000 0000"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm text-gray-400 mb-1">رمز السويفت (اختياري)</label>
                                    <input 
                                        type="text" 
                                        value={bankForm.swift}
                                        onChange={e => setBankForm({...bankForm, swift: e.target.value})}
                                        className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                        placeholder="RJHI..."
                                    />
                                </div>
                                <div className="pt-4 border-t border-gray-800 mt-4">
                                    <button type="submit" className="w-full bg-green-600 hover:bg-green-500 text-white font-bold py-3 rounded-xl transition-all shadow-lg shadow-green-900/20">
                                        حفظ وتحديث البيانات
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
                 
                 {/* ADMIN USERS LIST */}
                 {activeTab === 'users' && (
                     <div className="bg-gray-900 rounded-2xl border border-gray-800 overflow-hidden">
                         <div className="p-6 border-b border-gray-800 flex justify-between items-center">
                            <div>
                                <h3 className="font-bold text-lg">إدارة المستخدمين</h3>
                                <p className="text-xs text-gray-400">إجمالي المستخدمين: {allUsers.length}</p>
                            </div>
                            <button className="text-xs bg-indigo-600 hover:bg-indigo-500 text-white px-3 py-2 rounded-lg flex items-center gap-1">
                                <Plus size={14} /> إضافة مستخدم
                            </button>
                         </div>
                         <div className="overflow-x-auto">
                            <table className="w-full text-right text-sm">
                                <thead className="bg-gray-800/50 text-gray-400">
                                    <tr>
                                        <th className="p-4 font-medium">المستخدم</th>
                                        <th className="p-4 font-medium">البريد الإلكتروني</th>
                                        <th className="p-4 font-medium">الباقة</th>
                                        <th className="p-4 font-medium">الدور</th>
                                        <th className="p-4 font-medium text-left">إجراءات</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-800">
                                    {allUsers.map((user) => (
                                        <tr key={user.id} className="hover:bg-gray-800/30 transition-colors">
                                            <td className="p-4">
                                                <div className="flex items-center gap-3">
                                                    <img src={user.avatar} alt={user.name} className="w-8 h-8 rounded-full bg-gray-700" />
                                                    <span className="font-medium text-white">{user.name}</span>
                                                </div>
                                            </td>
                                            <td className="p-4 text-gray-400">{user.email}</td>
                                            <td className="p-4">
                                                <span className={`px-2 py-0.5 rounded text-xs ${
                                                    user.plan === 'Enterprise' ? 'bg-purple-900/30 text-purple-400' : 
                                                    user.plan === 'Pro' ? 'bg-indigo-900/30 text-indigo-400' : 
                                                    'bg-gray-800 text-gray-400'
                                                }`}>
                                                    {user.plan || 'Free'}
                                                </span>
                                            </td>
                                            <td className="p-4">
                                                {user.role === 'admin' ? (
                                                    <span className="flex items-center gap-1 text-xs font-bold text-indigo-400">
                                                        <Shield size={12} /> Admin
                                                    </span>
                                                ) : (
                                                    <span className="text-xs text-gray-500">User</span>
                                                )}
                                            </td>
                                            <td className="p-4 text-left">
                                                {user.id !== currentUser.id && (
                                                    <button 
                                                        onClick={() => handleDeleteUser(user.id)}
                                                        className="p-2 text-gray-500 hover:text-red-500 hover:bg-red-900/20 rounded-lg transition-colors"
                                                        title="حذف المستخدم"
                                                    >
                                                        <UserX size={16} />
                                                    </button>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                         </div>
                     </div>
                 )}
            </div>
        )}

        {/* --- USER VIEW --- */}
        {!isAdmin && (
            <div className="space-y-6">
                {/* USER OVERVIEW */}
                {activeTab === 'overview' && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="bg-gray-900 p-6 rounded-2xl border border-gray-800">
                            <h3 className="text-gray-400 font-medium mb-4">باقتك الحالية</h3>
                            <div className="flex items-center justify-between">
                                <span className={`text-3xl font-bold ${currentUser.plan === 'Enterprise' ? 'text-purple-400' : currentUser.plan === 'Pro' ? 'text-indigo-400' : 'text-white'}`}>
                                    {currentUser.plan || 'Free'}
                                </span>
                                {currentUser.plan !== 'Enterprise' && (
                                    <button onClick={() => setActiveTab('subscription')} className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-sm">ترقية</button>
                                )}
                            </div>
                        </div>
                        <div className="bg-gray-900 p-6 rounded-2xl border border-gray-800">
                            <h3 className="text-gray-400 font-medium mb-4">حالة الحساب</h3>
                            <div className="flex items-center gap-2 text-green-400">
                                <Check size={20} />
                                <span className="font-bold">نشط</span>
                            </div>
                            <p className="text-sm text-gray-500 mt-2">تاريخ التجديد القادم: 01/06/2025</p>
                        </div>
                    </div>
                )}

                {/* USER SUBSCRIPTION */}
                {activeTab === 'subscription' && (
                     <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                     {/* Free */}
                     <div className={`p-6 rounded-2xl border ${currentUser.plan === 'Free' ? 'bg-gray-800 border-indigo-500 ring-1 ring-indigo-500' : 'bg-gray-900 border-gray-800'}`}>
                       <h3 className="text-xl font-bold mb-2">مجاني</h3>
                       <p className="text-3xl font-bold mb-4">$0 <span className="text-sm text-gray-500 font-normal">/ شهرياً</span></p>
                       <ul className="space-y-3 mb-6 text-sm text-gray-400">
                         <li className="flex gap-2"><Check size={16} className="text-green-500" /> 10 مشاريع شهرياً</li>
                         <li className="flex gap-2"><Check size={16} className="text-green-500" /> موديلات Flash فقط</li>
                       </ul>
                       <button disabled className="w-full py-2 rounded-lg bg-gray-700 text-gray-400 text-sm">باقتك الحالية</button>
                     </div>
       
                     {/* Pro */}
                     <div className={`p-6 rounded-2xl border ${currentUser.plan === 'Pro' ? 'bg-gray-800 border-indigo-500 ring-1 ring-indigo-500' : 'bg-gray-900 border-gray-800'}`}>
                       <h3 className="text-xl font-bold mb-2 text-indigo-400">محترف</h3>
                       <p className="text-3xl font-bold mb-4">$29 <span className="text-sm text-gray-500 font-normal">/ شهرياً</span></p>
                       <ul className="space-y-3 mb-6 text-sm text-gray-400">
                         <li className="flex gap-2"><Check size={16} className="text-green-500" /> مشاريع غير محدودة</li>
                         <li className="flex gap-2"><Check size={16} className="text-green-500" /> توليد الصور والفيديو (Veo)</li>
                       </ul>
                       {currentUser.plan === 'Pro' ? (
                           <button disabled className="w-full py-2 rounded-lg bg-indigo-900/50 text-indigo-300 text-sm">باقتك الحالية</button>
                       ) : (
                           <button onClick={() => handleUpgrade('Pro')} className="w-full py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-sm transition-colors">ترقية الآن</button>
                       )}
                     </div>
       
                     {/* Enterprise */}
                     <div className={`p-6 rounded-2xl border ${currentUser.plan === 'Enterprise' ? 'bg-gray-800 border-indigo-500 ring-1 ring-indigo-500' : 'bg-gray-900 border-gray-800'}`}>
                       <h3 className="text-xl font-bold mb-2 text-purple-400">شركات</h3>
                       <p className="text-3xl font-bold mb-4">$99 <span className="text-sm text-gray-500 font-normal">/ شهرياً</span></p>
                       <ul className="space-y-3 mb-6 text-sm text-gray-400">
                         <li className="flex gap-2"><Check size={16} className="text-green-500" /> كل مميزات Pro</li>
                         <li className="flex gap-2"><Check size={16} className="text-green-500" /> أولوية قصوى</li>
                       </ul>
                       {currentUser.plan === 'Enterprise' ? (
                           <button disabled className="w-full py-2 rounded-lg bg-indigo-900/50 text-indigo-300 text-sm">باقتك الحالية</button>
                       ) : (
                           <button onClick={() => handleUpgrade('Enterprise')} className="w-full py-2 rounded-lg bg-purple-600 hover:bg-purple-500 text-white text-sm transition-colors">ترقية الآن</button>
                       )}
                     </div>
                   </div>
                )}

                {/* USER BILLING */}
                {activeTab === 'billing' && (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* Cards List */}
                    <div className="space-y-4">
                      <h3 className="font-bold text-lg mb-4">طرق الدفع المحفوظة</h3>
                      {currentUser.billing?.cards.map(card => (
                        <div key={card.id} className="flex items-center justify-between p-4 bg-gray-900 border border-gray-800 rounded-xl">
                          <div className="flex items-center gap-4">
                            <div className="w-12 h-8 bg-gray-700 rounded flex items-center justify-center">
                              <CreditCard size={20} />
                            </div>
                            <div>
                              <p className="font-bold">•••• •••• •••• {card.last4}</p>
                              <p className="text-xs text-gray-500">ينتهي في {card.expMonth}/{card.expYear}</p>
                            </div>
                          </div>
                          <button className="text-red-500 hover:bg-red-900/20 p-2 rounded-lg"><Trash2 size={16} /></button>
                        </div>
                      ))}
                      
                      {/* Add Card Form */}
                      <form onSubmit={handleAddCard} className="bg-gray-900 p-6 rounded-2xl border border-gray-800 mt-6">
                        <h4 className="font-bold mb-4 text-sm uppercase text-gray-500">إضافة بطاقة جديدة</h4>
                        <div className="space-y-3">
                          <input 
                              type="text" 
                              placeholder="الاسم على البطاقة" 
                              value={cardName}
                              onChange={e => setCardName(e.target.value)}
                              required
                              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500" 
                          />
                          <input 
                              type="text" 
                              placeholder="رقم البطاقة" 
                              value={cardNumber}
                              onChange={e => setCardNumber(e.target.value)}
                              required
                              maxLength={16}
                              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500" 
                          />
                          <div className="flex gap-3">
                            <input 
                              type="text" 
                              placeholder="MM/YY" 
                              value={expiry}
                              onChange={e => setExpiry(e.target.value)}
                              required
                              className="w-1/2 bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500" 
                            />
                            <input 
                              type="text" 
                              placeholder="CVC" 
                              value={cvc}
                              onChange={e => setCvc(e.target.value)}
                              required
                              maxLength={3}
                              className="w-1/2 bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500" 
                            />
                          </div>
                          <button type="submit" className="w-full bg-green-600 hover:bg-green-500 text-white font-medium py-2 rounded-lg text-sm mt-2">
                              حفظ البطاقة
                          </button>
                        </div>
                      </form>
                    </div>
      
                    {/* Invoices */}
                    <div>
                      <h3 className="font-bold text-lg mb-4">سجل العمليات</h3>
                      <div className="bg-gray-900 rounded-2xl border border-gray-800 overflow-hidden">
                         {currentUser.billing?.invoices && currentUser.billing.invoices.length > 0 ? (
                             <table className="w-full text-right text-sm">
                                 <thead className="bg-gray-800/50 text-gray-400">
                                     <tr>
                                         <th className="p-4 font-medium">التاريخ</th>
                                         <th className="p-4 font-medium">الوصف</th>
                                         <th className="p-4 font-medium">المبلغ</th>
                                         <th className="p-4 font-medium">الحالة</th>
                                     </tr>
                                 </thead>
                                 <tbody className="divide-y divide-gray-800">
                                     {currentUser.billing.invoices.map(inv => (
                                         <tr key={inv.id}>
                                             <td className="p-4 text-gray-300">{new Date(inv.date).toLocaleDateString()}</td>
                                             <td className="p-4 text-gray-300">{inv.item}</td>
                                             <td className="p-4 font-bold text-white">${inv.amount}</td>
                                             <td className="p-4"><span className="px-2 py-1 bg-green-900/30 text-green-400 rounded text-xs">{inv.status}</span></td>
                                         </tr>
                                     ))}
                                 </tbody>
                             </table>
                         ) : (
                             <div className="p-8 text-center text-gray-500">لا توجد عمليات سابقة</div>
                         )}
                      </div>
                    </div>
                  </div>
                )}

                {/* USER INTEGRATION */}
                {activeTab === 'integration' && (
                    <div className="max-w-2xl">
                        <div className="bg-gray-900 p-6 rounded-2xl border border-gray-800 mb-6">
                            <h3 className="font-bold text-lg mb-2">إعدادات Gemini API</h3>
                            <div className="space-y-4">
                            <div>
                                <label className="block text-sm text-gray-300 mb-2">Custom API Key</label>
                                <div className="flex gap-2">
                                <input 
                                    type="password" 
                                    value={apiKeyInput}
                                    onChange={(e) => setApiKeyInput(e.target.value)}
                                    placeholder="AIzaSy..."
                                    className="flex-1 bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 text-white font-mono"
                                />
                                <button 
                                    onClick={handleSaveApiKey}
                                    className="bg-indigo-600 hover:bg-indigo-500 text-white px-6 py-2 rounded-lg text-sm font-medium"
                                >
                                    حفظ
                                </button>
                                </div>
                            </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        )}

      </div>
    </div>
  );
};

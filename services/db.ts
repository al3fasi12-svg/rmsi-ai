
import { Project, User, CreditCard, Invoice, BankDetails } from '../types';

// Mock Database Service

const KEYS = {
  USERS: 'rmsi_users',
  SESSION: 'rmsi_session',
  PROJECTS: 'rmsi_projects'
};

export const DB = {
  // --- Auth ---
  
  login: async (email: string, password: string): Promise<User> => {
    await new Promise(r => setTimeout(r, 800));
    
    if (!email.includes('@')) throw new Error('البريد الإلكتروني غير صحيح');
    if (password.length < 6) throw new Error('كلمة المرور يجب أن تكون 6 أحرف على الأقل');

    // Admin Backdoor for Demo
    if (email === 'admin@rmsi.com') {
       // Check if admin exists, if not create on the fly
       let users: User[] = JSON.parse(localStorage.getItem(KEYS.USERS) || '[]');
       let admin = users.find(u => u.email === email);
       if (!admin) {
           admin = {
               id: 'admin-1',
               name: 'المالك (Admin)',
               email: email,
               role: 'admin',
               plan: 'Enterprise',
               billing: { cards: [], invoices: [] },
               bankDetails: {
                   bankName: '',
                   accountHolder: '',
                   iban: ''
               }
           };
           users.push(admin);
           localStorage.setItem(KEYS.USERS, JSON.stringify(users));
       } else {
           // Ensure role is admin
           admin.role = 'admin';
           // Ensure bank details structure
           if(!admin.bankDetails) admin.bankDetails = { bankName: '', accountHolder: '', iban: '' };
           localStorage.setItem(KEYS.USERS, JSON.stringify(users));
       }
       localStorage.setItem(KEYS.SESSION, JSON.stringify(admin));
       return admin;
    }

    const users: User[] = JSON.parse(localStorage.getItem(KEYS.USERS) || '[]');
    let user = users.find(u => u.email === email);

    if (!user) {
        throw new Error('المستخدم غير موجود. الرجاء إنشاء حساب جديد.');
    }
    
    // Ensure regular users are 'user'
    user.role = 'user';

    localStorage.setItem(KEYS.SESSION, JSON.stringify(user));
    return user;
  },

  register: async (name: string, email: string, password: string): Promise<User> => {
    await new Promise(r => setTimeout(r, 800));

    const users: User[] = JSON.parse(localStorage.getItem(KEYS.USERS) || '[]');
    if (users.find(u => u.email === email)) {
        throw new Error('البريد الإلكتروني مسجل بالفعل');
    }

    const isOwner = email === 'admin@rmsi.com';

    const newUser: User = {
        id: Date.now().toString(),
        name,
        email,
        role: isOwner ? 'admin' : 'user',
        plan: isOwner ? 'Enterprise' : 'Free',
        avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=6366f1&color=fff`,
        config: {
            enabledModels: ['gemini-2.5-flash', 'gemini-3-pro-preview', 'veo-3.1'],
            features: ['templates', 'snippets', 'voice']
        },
        billing: { cards: [], invoices: [] },
        bankDetails: isOwner ? { bankName: '', accountHolder: '', iban: '' } : undefined
    };

    users.push(newUser);
    localStorage.setItem(KEYS.USERS, JSON.stringify(users));
    localStorage.setItem(KEYS.SESSION, JSON.stringify(newUser));
    return newUser;
  },

  logout: () => {
    localStorage.removeItem(KEYS.SESSION);
  },

  getSession: (): User | null => {
    const session = localStorage.getItem(KEYS.SESSION);
    return session ? JSON.parse(session) : null;
  },

  updateUser: (updatedUser: User) => {
    const users: User[] = JSON.parse(localStorage.getItem(KEYS.USERS) || '[]');
    const index = users.findIndex(u => u.id === updatedUser.id);
    if (index !== -1) {
        users[index] = updatedUser;
        localStorage.setItem(KEYS.USERS, JSON.stringify(users));
        localStorage.setItem(KEYS.SESSION, JSON.stringify(updatedUser));
    }
  },

  getAllUsers: (): User[] => {
      return JSON.parse(localStorage.getItem(KEYS.USERS) || '[]');
  },

  deleteUser: (userId: string) => {
      let users: User[] = JSON.parse(localStorage.getItem(KEYS.USERS) || '[]');
      users = users.filter(u => u.id !== userId);
      localStorage.setItem(KEYS.USERS, JSON.stringify(users));
      
      // Also delete their projects
      let allProjects: Project[] = JSON.parse(localStorage.getItem(KEYS.PROJECTS) || '[]');
      allProjects = allProjects.filter(p => p.userId !== userId);
      localStorage.setItem(KEYS.PROJECTS, JSON.stringify(allProjects));
  },

  // --- Admin Specific ---

  saveBankDetails: (userId: string, details: BankDetails) => {
      const users: User[] = JSON.parse(localStorage.getItem(KEYS.USERS) || '[]');
      const user = users.find(u => u.id === userId);
      if (user && user.role === 'admin') {
          user.bankDetails = details;
          DB.updateUser(user);
      }
  },

  getRevenueStats: () => {
      const users: User[] = JSON.parse(localStorage.getItem(KEYS.USERS) || '[]');
      
      let totalRevenue = 0;
      let allInvoices: any[] = [];

      users.forEach(user => {
          if (user.billing?.invoices) {
              user.billing.invoices.forEach(inv => {
                  if (inv.status === 'paid') {
                      totalRevenue += inv.amount;
                      allInvoices.push({
                          id: inv.id,
                          user: user.email,
                          amount: inv.amount,
                          date: new Date(inv.date).toLocaleDateString('en-GB'),
                          plan: inv.item.replace(' Plan Subscription', ''),
                          rawDate: inv.date
                      });
                  }
              });
          }
      });

      // Sort by date desc
      allInvoices.sort((a, b) => b.rawDate - a.rawDate);

      // Add dummy data if empty for demo purposes
      if (allInvoices.length === 0) {
           totalRevenue = 12500;
           allInvoices = [
              { id: 'TX-DEMO-1', user: 'demo@user.com', amount: 99, date: '2025-05-12', plan: 'Enterprise' },
              { id: 'TX-DEMO-2', user: 'test@client.sa', amount: 29, date: '2025-05-11', plan: 'Pro' }
           ];
      }
      
      return {
          totalRevenue,
          activeUsers: users.length,
          growth: 15.4, // Static growth for demo
          recentTransactions: allInvoices.slice(0, 10) // Show last 10
      };
  },

  // --- Billing & Config ---

  addCard: (userId: string, card: CreditCard) => {
    const users: User[] = JSON.parse(localStorage.getItem(KEYS.USERS) || '[]');
    const user = users.find(u => u.id === userId);
    if (user) {
        if (!user.billing) user.billing = { cards: [], invoices: [] };
        user.billing.cards.push(card);
        DB.updateUser(user);
    }
  },

  upgradePlan: (userId: string, plan: 'Pro' | 'Enterprise') => {
     const users: User[] = JSON.parse(localStorage.getItem(KEYS.USERS) || '[]');
     const user = users.find(u => u.id === userId);
     if (user) {
         user.plan = plan;
         if (!user.billing) user.billing = { cards: [], invoices: [] };
         user.billing.invoices.push({
             id: 'INV-' + Date.now(),
             date: Date.now(),
             amount: plan === 'Pro' ? 29 : 99,
             status: 'paid',
             item: `${plan} Plan Subscription`
         });
         DB.updateUser(user);
     }
  },

  saveApiKey: (userId: string, apiKey: string) => {
    const users: User[] = JSON.parse(localStorage.getItem(KEYS.USERS) || '[]');
    const user = users.find(u => u.id === userId);
    if (user) {
        user.apiKey = apiKey;
        DB.updateUser(user);
    }
  },

  // --- Projects ---

  getProjects: (userId: string): Project[] => {
    const allProjects: Project[] = JSON.parse(localStorage.getItem(KEYS.PROJECTS) || '[]');
    return allProjects.filter(p => p.userId === userId).sort((a, b) => b.createdAt - a.createdAt);
  },

  saveProject: (project: Project) => {
    const allProjects: Project[] = JSON.parse(localStorage.getItem(KEYS.PROJECTS) || '[]');
    const index = allProjects.findIndex(p => p.id === project.id);
    
    if (index >= 0) {
        allProjects[index] = project;
    } else {
        allProjects.push(project);
    }
    
    localStorage.setItem(KEYS.PROJECTS, JSON.stringify(allProjects));
  },

  deleteProject: (projectId: string) => {
     let allProjects: Project[] = JSON.parse(localStorage.getItem(KEYS.PROJECTS) || '[]');
     allProjects = allProjects.filter(p => p.id !== projectId);
     localStorage.setItem(KEYS.PROJECTS, JSON.stringify(allProjects));
  },
  
  clearUserData: (userId: string) => {
    let allProjects: Project[] = JSON.parse(localStorage.getItem(KEYS.PROJECTS) || '[]');
    allProjects = allProjects.filter(p => p.userId !== userId);
    localStorage.setItem(KEYS.PROJECTS, JSON.stringify(allProjects));
  }
};

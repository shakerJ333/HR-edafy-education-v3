
import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Region, Gender, NavItem, AppView } from './types';
import ActionButton from './components/ActionButton';
import AIAssistant from './components/AIAssistant';
import Login from './components/Login';
import SpecializationView from './components/SpecializationView';
import FinancialClaimsView from './components/FinancialClaimsView';

const STORAGE_KEYS = {
  WIDTHS: 'bawabat_column_widths_v1',
  SPEC_PREFIX: 'bawabat_qasr_faqqu_v2_',
  SHOW_GRID: 'bawabat_show_grid_v1',
  AUTH: 'bawabat_auth_session',
  SETTINGS: 'bawabat_app_settings_v1',
  USERS: 'bawabat_managed_users_v1'
};

const FONTS = [
  { id: 'Tajawal', name: 'خط تجول (الافتراضي)', family: "'Tajawal', sans-serif" },
  { id: 'Cairo', name: 'خط كايـرو (Cairo)', family: "'Cairo', sans-serif" },
  { id: 'Almarai', name: 'خط المراعي (Almarai)', family: "'Almarai', sans-serif" },
  { id: 'Vazirmatn', name: 'خط وزير (Vazirmatn)', family: "'Vazirmatn', sans-serif" },
];

const App: React.FC = () => {
  // Authentication & View State
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(() => {
    return localStorage.getItem(STORAGE_KEYS.AUTH) === 'true';
  });
  const [currentView, setCurrentView] = useState<AppView>(AppView.DASHBOARD);
  const [selectedItem, setSelectedItem] = useState<NavItem | null>(null);
  
  // Settings State
  const [settings, setSettings] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    return saved ? JSON.parse(saved) : { font: 'Tajawal', darkMode: false };
  });

  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [managedUsers, setManagedUsers] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.USERS);
    return saved ? JSON.parse(saved) : [];
  });

  // User Form State
  const [newUser, setNewUser] = useState({ username: '', password: '', role: 'مدخل بيانات' });

  const [showGrid, setShowGrid] = useState<boolean>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.SHOW_GRID);
    return saved ? JSON.parse(saved) : true;
  });
  
  const [columnWidths, setColumnWidths] = useState<Record<string, number>>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.WIDTHS);
    return saved ? JSON.parse(saved) : { "الرقم": 64, "الاسم": 200, "المدرسة": 200 };
  });

  const [stats, setStats] = useState({ vacant: 0, maternity: 0, committees: 0, reduction: 0, total: 0 });

  // Apply Settings Effect
  useEffect(() => {
    const selectedFont = FONTS.find(f => f.id === settings.font)?.family || FONTS[0].family;
    document.documentElement.style.setProperty('--app-font', selectedFont);
    
    if (settings.darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
  }, [settings]);

  const navItems: NavItem[] = useMemo(() => [
    { 
      id: 'qasr-males', 
      label: 'ذكور القصر', 
      region: Region.AL_QASR, 
      gender: Gender.MALE, 
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-10 h-10">
          <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z" />
        </svg>
      ), 
      color: 'from-blue-600 via-indigo-600 to-indigo-800' 
    },
    { 
      id: 'qasr-females', 
      label: 'إناث القصر', 
      region: Region.AL_QASR, 
      gender: Gender.FEMALE, 
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-10 h-10">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.354a4 4 0 1 1 0 5.292M15 21H3v-1a6 6 0 0 1 12 0v1Zm0 0h6v-1a6 6 0 0 0-9-5.197M13 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z" />
        </svg>
      ), 
      color: 'from-pink-500 via-rose-600 to-rose-800' 
    },
    { 
      id: 'faqqu-males', 
      label: 'ذكور فقوع', 
      region: Region.FAQQU, 
      gender: Gender.MALE, 
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-10 h-10">
          <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z" />
        </svg>
      ), 
      color: 'from-emerald-500 via-teal-600 to-teal-800' 
    },
    { 
      id: 'faqqu-females', 
      label: 'إناث فقوع', 
      region: Region.FAQQU, 
      gender: Gender.FEMALE, 
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-10 h-10">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.354a4 4 0 1 1 0 5.292M15 21H3v-1a6 6 0 0 1 12 0v1Zm0 0h6v-1a6 6 0 0 0-9-5.197M13 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z" />
        </svg>
      ), 
      color: 'from-amber-500 via-orange-600 to-orange-800' 
    },
    { 
      id: 'financial-claims', 
      label: 'المطالبات المالية', 
      region: Region.AL_QASR, 
      gender: Gender.MALE, 
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-10 h-10">
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 14.25l1.25 1.25L13.5 12m-9.75-3h15.5m-15.5 6h15.5m-15.5 3h15.5m-16.5-12h17.5a1 1 0 011 1V18a1 1 0 01-1 1H3.5a1 1 0 01-1-1V5a1 1 0 011-1z" />
        </svg>
      ), 
      color: 'from-slate-700 via-slate-800 to-slate-900' 
    }
  ], []);

  useEffect(() => {
    if (!isLoggedIn || currentView !== AppView.DASHBOARD) return;
    
    const calculateStats = () => {
      const newStats = { vacant: 0, maternity: 0, committees: 0, reduction: 0, total: 0 };
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key?.startsWith(STORAGE_KEYS.SPEC_PREFIX)) {
          try {
            const specData = JSON.parse(localStorage.getItem(key) || '{}');
            for (const rows of Object.values(specData)) {
              if (Array.isArray(rows)) {
                for (const row of rows) {
                  const hasStarted = row["تاريخ المباشرة"] && row["تاريخ المباشرة"].trim() !== "";
                  const hasNotEnded = !row["تاريخ الانفكاك"] || row["تاريخ الانفكاك"].trim() === "";
                  
                  if (hasStarted && hasNotEnded) {
                    newStats.total++;
                    const reason = row["سبب التكليف"]?.trim();
                    if (reason === "شاغر") newStats.vacant++;
                    else if (reason === "امومة") newStats.maternity++;
                    else if (reason === "لجان") newStats.committees++;
                    else if (reason === "تخفيف") newStats.reduction++;
                  }
                }
              }
            }
          } catch (e) {}
        }
      }
      setStats(newStats);
    };

    const timer = setTimeout(calculateStats, 100);
    return () => clearTimeout(timer);
  }, [currentView, isLoggedIn]);

  const handleLogin = useCallback(() => {
    setIsLoggedIn(true);
    localStorage.setItem(STORAGE_KEYS.AUTH, 'true');
  }, []);

  const handleLogout = useCallback(() => {
    setIsLoggedIn(false);
    localStorage.removeItem(STORAGE_KEYS.AUTH);
  }, []);

  const handleActionClick = useCallback((item: NavItem) => {
    setSelectedItem(item);
    setCurrentView(item.id === 'financial-claims' ? AppView.FINANCIAL_CLAIMS : AppView.SPECIALIZATION_DETAILS);
  }, []);

  const goToDashboard = useCallback(() => {
    setCurrentView(AppView.DASHBOARD);
  }, []);

  const handleAddUser = () => {
    if (!newUser.username || !newUser.password) return;
    const updated = [...managedUsers, { ...newUser, id: Date.now() }];
    setManagedUsers(updated);
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(updated));
    setNewUser({ username: '', password: '', role: 'مدخل بيانات' });
  };

  const deleteUser = (id: number) => {
    const updated = managedUsers.filter((u: any) => u.id !== id);
    setManagedUsers(updated);
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(updated));
  };

  if (!isLoggedIn) {
    return <Login onLogin={handleLogin} />;
  }

  const today = new Date().toLocaleDateString('ar-JO', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
  const maxStatValue = Math.max(stats.vacant, stats.maternity, stats.committees, stats.reduction, 1);
  const getBarHeight = (value: number) => `${(value / maxStatValue) * 100}%`;

  return (
    <div className={`min-h-screen flex flex-col font-sans selection:bg-indigo-100 selection:text-indigo-900 overflow-hidden relative transition-colors duration-500 ${settings.darkMode ? 'bg-[#0f172a] text-slate-100' : 'bg-[#f8fafc] text-slate-900'}`}>
      
      {/* Settings Side Panel */}
      {isSettingsOpen && (
        <div className="fixed inset-0 z-[100] flex justify-end animate-in fade-in duration-300">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setIsSettingsOpen(false)}></div>
          <div className={`relative w-full max-w-md h-full shadow-2xl p-8 overflow-y-auto custom-scrollbar border-r ${settings.darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-2xl font-black tracking-tighter">إعدادات المنصة</h2>
              <button onClick={() => setIsSettingsOpen(false)} className="p-2 hover:bg-rose-100 hover:text-rose-600 rounded-xl transition-all">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>

            {/* Appearance Section */}
            <section className="mb-10">
              <h3 className="text-xs font-black uppercase tracking-widest text-indigo-500 mb-4 flex items-center gap-2">
                <span className="w-2 h-2 bg-indigo-500 rounded-full"></span> المظهر العام
              </h3>
              <div className={`p-4 rounded-2xl border flex items-center justify-between ${settings.darkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-100'}`}>
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${settings.darkMode ? 'bg-indigo-500/20 text-indigo-400' : 'bg-indigo-100 text-indigo-600'}`}>
                    {settings.darkMode ? '🌙' : '☀️'}
                  </div>
                  <span className="font-bold">الوضع الليلي</span>
                </div>
                <button 
                  onClick={() => setSettings({...settings, darkMode: !settings.darkMode})}
                  className={`w-12 h-6 rounded-full relative transition-colors ${settings.darkMode ? 'bg-indigo-600' : 'bg-slate-300'}`}
                >
                  <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${settings.darkMode ? 'left-1' : 'left-7'}`}></div>
                </button>
              </div>
            </section>

            {/* Fonts Section */}
            <section className="mb-10">
              <h3 className="text-xs font-black uppercase tracking-widest text-indigo-500 mb-4 flex items-center gap-2">
                <span className="w-2 h-2 bg-indigo-500 rounded-full"></span> اختيار الخط
              </h3>
              <div className="grid grid-cols-1 gap-2">
                {FONTS.map(font => (
                  <button 
                    key={font.id}
                    onClick={() => setSettings({...settings, font: font.id})}
                    className={`w-full text-right p-4 rounded-2xl border transition-all flex items-center justify-between group ${settings.font === font.id ? 'bg-indigo-600 border-indigo-600 text-white shadow-lg' : settings.darkMode ? 'bg-slate-800 border-slate-700 hover:border-indigo-500' : 'bg-slate-50 border-slate-100 hover:border-indigo-400'}`}
                  >
                    <span style={{ fontFamily: font.family }} className="font-bold">{font.name}</span>
                    {settings.font === font.id && <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" /></svg>}
                  </button>
                ))}
              </div>
            </section>

            {/* User Management Section */}
            <section className="mb-10">
              <h3 className="text-xs font-black uppercase tracking-widest text-indigo-500 mb-4 flex items-center gap-2">
                <span className="w-2 h-2 bg-indigo-500 rounded-full"></span> إدارة المستخدمين
              </h3>
              <div className={`p-6 rounded-[2rem] border mb-4 space-y-4 ${settings.darkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-100'}`}>
                <input 
                  type="text" 
                  placeholder="اسم المستخدم" 
                  value={newUser.username}
                  onChange={(e) => setNewUser({...newUser, username: e.target.value})}
                  className={`w-full p-3 rounded-xl border text-sm outline-none focus:ring-2 focus:ring-indigo-500 ${settings.darkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-200'}`}
                />
                <input 
                  type="password" 
                  placeholder="كلمة المرور" 
                  value={newUser.password}
                  onChange={(e) => setNewUser({...newUser, password: e.target.value})}
                  className={`w-full p-3 rounded-xl border text-sm outline-none focus:ring-2 focus:ring-indigo-500 ${settings.darkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-200'}`}
                />
                <select 
                  value={newUser.role}
                  onChange={(e) => setNewUser({...newUser, role: e.target.value})}
                  className={`w-full p-3 rounded-xl border text-sm outline-none focus:ring-2 focus:ring-indigo-500 ${settings.darkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-200'}`}
                >
                  <option>مدير نظام</option>
                  <option>مدخل بيانات</option>
                  <option>مستعرض</option>
                </select>
                <button onClick={handleAddUser} className="w-full bg-indigo-600 hover:bg-indigo-500 text-white py-3 rounded-xl font-black text-xs transition-all active:scale-95 shadow-lg shadow-indigo-600/20">
                  إضافة مستخدم جديد
                </button>
              </div>

              {/* User List */}
              <div className="space-y-2">
                {managedUsers.map((user: any) => (
                  <div key={user.id} className={`p-3 rounded-xl border flex items-center justify-between ${settings.darkMode ? 'bg-slate-800/50 border-slate-700' : 'bg-white border-slate-100'}`}>
                    <div>
                      <div className="font-bold text-sm">{user.username}</div>
                      <div className="text-[10px] text-slate-400 font-black uppercase">{user.role}</div>
                    </div>
                    <button onClick={() => deleteUser(user.id)} className="p-2 hover:bg-rose-50 text-rose-400 hover:text-rose-600 rounded-lg transition-all">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                    </button>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>
      )}

      {/* Main UI */}
      <style>{`
        @keyframes growUp { from { height: 0; } to { height: var(--final-height); } }
        .chart-bar { animation: growUp 1.2s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards; }
      `}</style>

      {/* Background blobs */}
      <div className={`absolute top-[-20%] left-[-10%] w-[600px] h-[600px] rounded-full blur-[150px] animate-blob pointer-events-none z-0 ${settings.darkMode ? 'bg-indigo-900/20' : 'bg-blue-100/50'}`}></div>
      <div className={`absolute bottom-[-15%] right-[-10%] w-[700px] h-[700px] rounded-full blur-[150px] animate-blob animation-delay-2000 pointer-events-none z-0 ${settings.darkMode ? 'bg-blue-900/10' : 'bg-indigo-100/40'}`}></div>

      <header className={`sticky top-0 z-50 backdrop-blur-3xl border-b px-8 py-4 flex items-center justify-between shadow-sm gpu-layer ${settings.darkMode ? 'bg-slate-900/70 border-slate-800' : 'bg-white/70 border-slate-200/50'}`}>
        <div className="flex items-center gap-6">
          <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex flex-col items-center justify-center shadow-2xl shadow-indigo-600/30 leading-none">
            <span className="text-white text-[6px] font-black uppercase">لواء</span>
            <span className="text-white text-[10px] font-black tracking-tighter">القصر</span>
          </div>
          <div>
            <h1 className="text-2xl font-black tracking-tight leading-none">بوابة التعليم الإضافي</h1>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1.5">{today}</p>
          </div>
        </div>
        
        <div className="flex items-center gap-3">
           <button 
             onClick={() => setIsSettingsOpen(true)}
             className={`p-3 rounded-2xl transition-all border shadow-sm ${settings.darkMode ? 'bg-slate-800 border-slate-700 text-slate-300 hover:text-indigo-400' : 'bg-white border-slate-200 text-slate-500 hover:text-indigo-600'}`} 
             title="الإعدادات"
           >
             <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
           </button>
           <button onClick={goToDashboard} className={`p-3 rounded-2xl transition-all border shadow-sm ${settings.darkMode ? 'bg-slate-800 border-slate-700 text-slate-300 hover:text-indigo-400' : 'bg-white border-slate-200 text-slate-500 hover:text-indigo-600'}`} title="لوحة القيادة">
             <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" /></svg>
           </button>
           <button onClick={handleLogout} className="px-6 py-2.5 bg-rose-50 hover:bg-rose-600 text-rose-600 hover:text-white rounded-2xl font-black text-xs transition-all border border-rose-200 shadow-sm flex items-center gap-2">
             <span>تسجيل خروج</span>
             <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M17 16l4-4m0 0l-4-4m4 4H7" /></svg>
           </button>
        </div>
      </header>

      <div className="flex-1 overflow-auto bg-transparent relative z-10 custom-scrollbar">
        {currentView === AppView.DASHBOARD ? (
          <main className="max-w-7xl mx-auto px-8 py-12 animate-in fade-in slide-in-from-bottom-8 duration-1000">
            
            {/* Main Navigation Grid */}
            <section className="space-y-10 mb-20">
               <div className="flex items-center justify-between px-4">
                 <div className="flex items-center gap-4">
                   <div className="w-2.5 h-10 bg-indigo-600 rounded-full shadow-lg shadow-indigo-600/20"></div>
                   <h3 className="text-3xl font-black uppercase tracking-tighter">بوابات الوصول الذكي</h3>
                 </div>
                 <div className="flex gap-2">
                    <span className="px-5 py-2 bg-indigo-50 text-indigo-600 rounded-2xl text-[10px] font-black border border-indigo-100 uppercase tracking-widest">تحديث البيانات فوري</span>
                 </div>
               </div>
               
               <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-8">
                 {navItems.map((item) => (
                   <ActionButton key={item.id} item={item} onClick={handleActionClick} />
                 ))}
               </div>
            </section>

            {/* Executive Summary Section */}
            <section className={`rounded-[3.5rem] p-12 shadow-2xl border relative overflow-hidden ${settings.darkMode ? 'bg-slate-900 border-slate-800 shadow-indigo-900/10' : 'bg-white border-slate-100 shadow-slate-200/50'}`}>
               <div className={`absolute top-0 right-0 w-80 h-80 rounded-full blur-[120px] -z-10 translate-x-1/2 -translate-y-1/2 ${settings.darkMode ? 'bg-indigo-900/30' : 'bg-indigo-50/60'}`}></div>
               <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 items-center">
                  <div className="lg:col-span-5 space-y-8">
                    <div>
                      <h2 className="text-5xl font-black tracking-tighter leading-[1.1] mb-4">الملخص <br /><span className="text-indigo-600 underline decoration-indigo-200 underline-offset-[12px]">الإحصائي العام</span></h2>
                      <p className={`font-medium text-lg max-w-sm leading-relaxed ${settings.darkMode ? 'text-slate-400' : 'text-slate-500'}`}>رؤية شاملة لأعداد التكليفات والحالات الخاصة في كافة مدارس القصر وفقوع.</p>
                    </div>
                    
                    <div className="bg-slate-900 p-10 rounded-[2.5rem] text-white shadow-2xl shadow-slate-900/20 relative overflow-hidden group">
                      <div className="absolute top-[-20px] left-[-20px] w-24 h-24 bg-white/5 rounded-full blur-2xl group-hover:scale-150 transition-transform duration-1000"></div>
                      <div className="text-[11px] font-black uppercase tracking-[0.2em] text-slate-400 mb-4">إجمالي الكوادر النشطة</div>
                      <div className="text-7xl font-black tracking-tighter">{stats.total}</div>
                      <div className="mt-6 flex items-center gap-3">
                        <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full shadow-[0_0_12px_rgba(16,185,129,0.5)]"></span>
                        <span className="text-[11px] font-black text-slate-300">مباشرون على رأس عملهم حالياً</span>
                      </div>
                    </div>
                  </div>

                  {/* Professional Chart Area */}
                  <div className={`lg:col-span-7 rounded-[3rem] p-10 border ${settings.darkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-100'}`}>
                    <div className="flex flex-col h-[350px]">
                      <div className="flex-1 flex items-end justify-around gap-10 px-4">
                        {[
                          { label: 'شاغر', value: stats.vacant, color: 'from-blue-600 to-indigo-500' },
                          { label: 'لجان', value: stats.committees, color: 'from-emerald-600 to-teal-500' },
                          { label: 'تخفيف', value: stats.reduction, color: 'from-amber-600 to-orange-500' },
                          { label: 'أمومة', value: stats.maternity, color: 'from-rose-600 to-pink-500' }
                        ].map((bar, i) => (
                          <div key={bar.label} className="group flex flex-col items-center gap-4 w-full h-full justify-end">
                            <div className="relative w-full max-w-[50px] h-full flex items-end">
                               <div 
                                 className={`chart-bar w-full bg-gradient-to-t ${bar.color} rounded-2xl relative transition-all group-hover:scale-x-110 shadow-lg`}
                                 style={{ '--final-height': getBarHeight(bar.value) } as any}
                               >
                                 <div className="absolute -top-10 left-1/2 -translate-x-1/2 bg-slate-900 text-white text-[11px] font-black px-3 py-1 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap shadow-xl">
                                   {bar.value} معلم
                                 </div>
                               </div>
                            </div>
                            <span className="text-[11px] font-black text-slate-400 uppercase tracking-widest">{bar.label}</span>
                          </div>
                        ))}
                      </div>
                      
                      {/* Sub-stats Grid */}
                      <div className={`grid grid-cols-4 gap-4 mt-12 border-t pt-8 ${settings.darkMode ? 'border-slate-700' : 'border-slate-200/60'}`}>
                        {[
                          { label: 'شواغر', val: stats.vacant, color: 'text-blue-600' },
                          { label: 'لجان', val: stats.committees, color: 'text-emerald-600' },
                          { label: 'تخفيف', val: stats.reduction, color: 'text-amber-600' },
                          { label: 'أمومة', val: stats.maternity, color: 'text-rose-600' }
                        ].map(s => (
                          <div key={s.label} className="text-center">
                            <div className={`text-2xl font-black ${s.color}`}>{s.val}</div>
                            <div className="text-[9px] font-black text-slate-400 uppercase mt-1 tracking-tighter">{s.label}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
               </div>
            </section>
          </main>
        ) : (
          <div className="h-full relative z-10 gpu-layer">
            {currentView === AppView.SPECIALIZATION_DETAILS && selectedItem && (
              <SpecializationView 
                title={selectedItem.label} 
                color={selectedItem.color} 
                columnWidths={columnWidths} 
                onColumnWidthChange={setColumnWidths} 
                onBack={goToDashboard} 
                showGrid={showGrid}
                darkMode={settings.darkMode}
              />
            )}
            {currentView === AppView.FINANCIAL_CLAIMS && (
              <FinancialClaimsView 
                columnWidths={columnWidths} 
                onColumnWidthChange={setColumnWidths} 
                onBack={goToDashboard} 
                showGrid={showGrid}
                darkMode={settings.darkMode}
              />
            )}
          </div>
        )}
      </div>
      <AIAssistant />
    </div>
  );
};

export default App;


import React, { useState, useEffect, useMemo } from 'react';
import { ProductionEntry, InventoryStats } from './types';
import Dashboard from './components/Dashboard';
import EntryForm from './components/EntryForm';
import { getProductionInsights } from './services/geminiService';

const App: React.FC = () => {
  const STORAGE_KEY = 'MIAH_AL_NAQA_FINAL_V1';

  const [history, setHistory] = useState<ProductionEntry[]>([]);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'add' | 'history' | 'ai'>('dashboard');
  const [editingEntry, setEditingEntry] = useState<ProductionEntry | null>(null);
  const [aiInsight, setAiInsight] = useState<string>('');
  const [loadingAi, setLoadingAi] = useState(false);
  const [toast, setToast] = useState<{message: string, type: 'success' | 'error'} | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const LOGO_SRC = "https://i.postimg.cc/mD3mX6Yj/alnaqaa-logo.png"; 

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) setHistory(parsed);
      } catch (e) {
        console.error("Error loading data:", e);
      }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
  }, [history]);

  const showNotification = (msg: string, type: 'success' | 'error' = 'success') => {
    setToast({ message: msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handleSaveEntry = (data: Omit<ProductionEntry, 'id'>, id?: string) => {
    if (id) {
      setHistory(prev => prev.map(item => item.id === id ? { ...data, id } : item));
      showNotification("تم تحديث البيانات بنجاح ✅");
    } else {
      const newEntry: ProductionEntry = { ...data, id: `naqa_${Date.now()}` };
      setHistory(prev => [newEntry, ...prev]);
      showNotification("تم حفظ البيانات بنجاح ✅");
    }
    setEditingEntry(null);
    setActiveTab('history');
  };

  const confirmDelete = () => {
    if (deleteId) {
      setHistory(prev => prev.filter(item => item.id !== deleteId));
      showNotification("تم حذف السجل بنجاح 🗑️", 'error');
      setDeleteId(null);
    }
  };

  const startEdit = (entry: ProductionEntry) => {
    setEditingEntry(entry);
    setActiveTab('add');
  };

  const generateAiReport = async () => {
    if (history.length === 0) return;
    setLoadingAi(true);
    try {
      const insight = await getProductionInsights(history);
      setAiInsight(insight);
      showNotification("تم توليد التقرير بنجاح 🤖");
    } catch (error) {
      console.error("AI Report Error:", error);
      showNotification("عذراً، حدث خطأ في التواصل مع الذكاء الاصطناعي", "error");
    } finally {
      setLoadingAi(false);
    }
  };

  const exportToCSV = () => {
    if (history.length === 0) {
      showNotification("لا توجد بيانات لتصديرها", "error");
      return;
    }
    
    // الفاصلة المنقوطة هي الأفضل لإكسل في منطقتنا
    const separator = ";";
    
    // العناوين مرتبة بدقة
    const headers = [
      "التاريخ", 
      "الإنتاج السليم", 
      "التالف كلياً", 
      "إعادة تدوير", 
      "ليبل مستخدم", 
      "ليبل تالف", 
      "عدد الكراتين", 
      "لفات اللاصق", 
      "الملاحظات"
    ].join(separator);
    
    // تحويل كل سجل لسطر
    const rows = history.map(e => {
      // تنظيف الملاحظات من أي فواصل منقوطة تخرب الجدول
      const cleanNotes = (e.notes || '').replace(/;/g, ' - ').replace(/\n/g, ' ');
      return [
        e.date,
        e.goodCups,
        e.damagedCups,
        e.recycledCups,
        e.labelsUsed,
        e.damagedLabels,
        e.cartonsUsed,
        e.tapeUsed,
        `"${cleanNotes}"` // وضع الملاحظات بين علامات تنصيص للأمان
      ].join(separator);
    }).join("\r\n"); // استخدام r\n لضمان سطر جديد في ويندوز
    
    // الترتيب السحري: BOM ثم العناوين ثم البيانات
    // \uFEFF هي التي تخبر إكسل أن الملف "عربي UTF-8"
    const csvContent = "\uFEFF" + headers + "\r\n" + rows;
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    const dateStr = new Date().toLocaleDateString('en-CA');
    
    link.href = URL.createObjectURL(blob);
    link.setAttribute("download", `سجلات_مياه_النقاء_${dateStr}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showNotification("تم التصدير بنجاح.. افتح الملف الآن");
  };

  const stats: InventoryStats = useMemo(() => {
    return history.reduce((acc, curr) => ({
      totalGoodCups: acc.totalGoodCups + (Number(curr.goodCups) || 0),
      totalDamaged: acc.totalDamaged + (Number(curr.damagedCups) || 0),
      totalRecycled: acc.totalRecycled + (Number(curr.recycledCups) || 0),
      totalLabels: acc.totalLabels + (Number(curr.labelsUsed) || 0),
      totalDamagedLabels: acc.totalDamagedLabels + (Number(curr.damagedLabels) || 0),
      totalCartons: acc.totalCartons + (Number(curr.cartonsUsed) || 0),
      totalTape: acc.totalTape + (Number(curr.tapeUsed) || 0),
    }), {
      totalGoodCups: 0, totalDamaged: 0, totalRecycled: 0, totalLabels: 0, totalDamagedLabels: 0, totalCartons: 0, totalTape: 0,
    });
  }, [history]);

  return (
    <div className="min-h-screen bg-[#f8fafc] pb-24 md:pb-8 text-right font-['Tajawal'] select-none" dir="rtl">
      
      {/* نافذة التأكيد */}
      {deleteId && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-[#0c1a40]/60 backdrop-blur-md animate-fade-in">
          <div className="bg-white p-10 rounded-[3rem] shadow-2xl max-w-sm w-full text-center border-4 border-white">
            <div className="w-20 h-20 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-6 text-4xl">🗑</div>
            <h3 className="text-2xl font-black text-slate-800 mb-2">تأكيد الحذف</h3>
            <p className="text-slate-500 mb-8 font-bold">هل أنت متأكد من حذف هذا السجل من مياه النقاء؟</p>
            <div className="flex gap-4">
              <button onClick={confirmDelete} className="flex-1 bg-red-600 hover:bg-red-700 text-white font-black py-4 rounded-2xl shadow-lg transition-all active:scale-95">نعم، احذف</button>
              <button onClick={() => setDeleteId(null)} className="flex-1 bg-slate-100 text-slate-600 font-black py-4 rounded-2xl hover:bg-slate-200 transition-all">تراجع</button>
            </div>
          </div>
        </div>
      )}

      {/* التنبيهات */}
      {toast && (
        <div className={`fixed top-8 left-1/2 -translate-x-1/2 z-[150] px-10 py-5 rounded-3xl shadow-2xl text-white font-black transition-all animate-bounce ${toast.type === 'success' ? 'bg-[#1a4789]' : 'bg-red-600'}`}>
          {toast.message}
        </div>
      )}

      {/* الهيدر */}
      <header className="bg-white border-b sticky top-0 z-50 px-6 py-4 shadow-sm flex justify-between items-center">
        <div className="flex items-center gap-4 cursor-pointer group" onClick={() => setActiveTab('dashboard')}>
          <div className="bg-[#1a4789] p-1.5 rounded-2xl shadow-lg transform group-hover:rotate-6 transition-transform">
             <div className="bg-white p-1 rounded-xl w-14 h-11 flex items-center justify-center overflow-hidden">
                <img src={LOGO_SRC} alt="Logo" className="w-full h-full object-contain" />
             </div>
          </div>
          <div>
            <h1 className="text-2xl font-black text-[#1a4789] leading-none">مياه النقاء</h1>
            <p className="text-[10px] text-blue-400 font-bold uppercase tracking-widest mt-1">نظام إدارة الإنتاج الذكي</p>
          </div>
        </div>
        
        <nav className="hidden md:flex gap-3 bg-slate-50 p-1.5 rounded-2xl">
          <NavButton active={activeTab === 'dashboard'} onClick={() => setActiveTab('dashboard')} label="لوحة التحكم" />
          <NavButton active={activeTab === 'add'} onClick={() => {setEditingEntry(null); setActiveTab('add');}} label="إضافة سجل" />
          <NavButton active={activeTab === 'history'} onClick={() => setActiveTab('history')} label="السجلات" />
          <NavButton active={activeTab === 'ai'} onClick={() => setActiveTab('ai')} label="تحليل الخبير" />
        </nav>
      </header>

      <main className="max-w-7xl mx-auto p-4 md:p-8">
        {activeTab === 'dashboard' && (
           <div className="space-y-8 animate-fade-in">
              <div className="bg-[#1a4789] rounded-[3.5rem] p-12 text-white shadow-2xl relative overflow-hidden flex flex-col md:flex-row justify-between items-center gap-8">
                 <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
                    <img src={LOGO_SRC} alt="" className="w-full h-full object-cover grayscale invert scale-150" />
                 </div>
                 <div className="relative z-10 text-center md:text-right">
                    <h2 className="text-4xl font-black mb-3">أهلاً بك في مياه النقاء</h2>
                 </div>
                 <div className="relative z-10 flex gap-4">
                    <button onClick={() => setActiveTab('add')} className="bg-white text-[#1a4789] font-black py-4 px-10 rounded-2xl shadow-xl hover:scale-105 transition-all active:scale-95">سجل جديد</button>
                    <button onClick={exportToCSV} className="bg-blue-800/40 border border-white/20 text-white font-black py-4 px-6 rounded-2xl hover:bg-blue-800 transition-all">تصدير للإكسل</button>
                 </div>
              </div>
              <Dashboard history={history} stats={stats} />
           </div>
        )}
        
        {activeTab === 'add' && <EntryForm onSave={handleSaveEntry} editingEntry={editingEntry} onCancel={() => setActiveTab('history')} />}

        {activeTab === 'history' && (
          <div className="bg-white rounded-[3rem] shadow-2xl shadow-blue-900/5 border border-slate-100 overflow-hidden animate-fade-in">
            <div className="p-10 border-b flex flex-col sm:flex-row justify-between items-center gap-6 bg-slate-50/30">
              <div className="text-center sm:text-right">
                <h2 className="text-2xl font-black text-slate-800">الأرشيف</h2>
                <p className="text-slate-400 font-bold text-sm">مراجعة وتعديل بيانات الإنتاج السابقة</p>
              </div>
              <div className="flex gap-4">
                 <button onClick={exportToCSV} className="bg-emerald-50 text-emerald-700 font-black px-6 py-3.5 rounded-2xl border border-emerald-100 hover:bg-emerald-600 hover:text-white transition-all">تحميل إكسل</button>
                 <button onClick={() => {setEditingEntry(null); setActiveTab('add');}} className="bg-[#1a4789] text-white font-black px-8 py-3.5 rounded-2xl shadow-lg hover:bg-blue-800 transition-all">+ يوم جديد</button>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-right">
                <thead className="bg-[#f8fafc] text-[11px] font-black text-slate-400 uppercase border-b">
                  <tr>
                    <th className="p-6">التاريخ</th>
                    <th className="p-6 text-[#1a4789]">الإنتاج السليم</th>
                    <th className="p-6 text-red-500">التالف</th>
                    <th className="p-6 text-emerald-600">التدوير</th>
                    <th className="p-6 text-center">إدارة</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {history.length === 0 ? (
                    <tr><td colSpan={5} className="p-24 text-center text-slate-300 font-bold text-xl italic">لا توجد سجلات محفوظة حالياً..</td></tr>
                  ) : (
                    history.map(entry => (
                      <tr key={entry.id} className="hover:bg-blue-50/20 transition-all group">
                        <td className="p-6 font-black text-slate-600">{entry.date}</td>
                        <td className="p-6 text-[#1a4789] font-black text-xl">{entry.goodCups.toLocaleString()}</td>
                        <td className="p-6 text-red-500 font-bold">{entry.damagedCups.toLocaleString()}</td>
                        <td className="p-6 text-emerald-600 font-bold">{entry.recycledCups.toLocaleString()}</td>
                        <td className="p-6">
                          <div className="flex justify-center gap-3">
                            <button onClick={() => startEdit(entry)} className="p-3 bg-blue-50 text-[#1a4789] hover:bg-[#1a4789] hover:text-white rounded-2xl transition-all shadow-sm">✎</button>
                            <button onClick={() => setDeleteId(entry.id)} className="p-3 bg-red-50 text-red-500 hover:bg-red-600 hover:text-white rounded-2xl transition-all shadow-sm">🗑</button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'ai' && (
          <div className="max-w-3xl mx-auto space-y-8 animate-slide-up">
            <div className="bg-[#1a4789] p-16 rounded-[4rem] text-white text-center shadow-2xl relative overflow-hidden">
               <div className="absolute top-0 right-0 p-10 opacity-10 text-9xl">💧</div>
               <div className="flex justify-center mb-10">
                  <div className="w-28 h-28 bg-white p-4 rounded-[2rem] shadow-2xl transform hover:scale-110 transition-all">
                     <img src={LOGO_SRC} alt="Logo" className="w-full h-full object-contain" />
                  </div>
               </div>
               <h2 className="text-4xl font-black mb-4">ذكاء مياه النقاء</h2>
               <p className="opacity-80 mb-10 text-xl font-medium max-w-lg mx-auto leading-relaxed">تحليل بيانات المصنع لتقديم اقتراحات لتقليل التالف وزيادة الأرباح.</p>
               <button onClick={generateAiReport} disabled={loadingAi || history.length === 0} className="bg-white text-[#1a4789] font-black py-5 px-16 rounded-[2.5rem] shadow-2xl hover:scale-105 transition-all disabled:opacity-50 text-xl">
                 {loadingAi ? 'جاري التحليل الذكي...' : 'توليد التقرير الآن'}
               </button>
            </div>
            {aiInsight && (
              <div className="bg-white p-12 rounded-[3.5rem] border-2 border-blue-50 shadow-2xl leading-relaxed text-xl whitespace-pre-wrap text-slate-700 font-medium">
                <div className="flex items-center gap-4 mb-8 text-[#1a4789]">
                   <div className="p-3 bg-blue-50 rounded-2xl text-4xl">🤖</div>
                   <h3 className="font-black text-2xl">تقرير الخبير لمياه النقاء:</h3>
                </div>
                {aiInsight}
              </div>
            )}
          </div>
        )}
      </main>

      {/* الملاحة للجوال */}
      <nav className="md:hidden fixed bottom-6 left-6 right-6 bg-white/95 backdrop-blur-2xl border border-slate-200/50 flex justify-around p-5 z-[100] rounded-[3rem] shadow-[0_20px_60px_rgba(26,71,137,0.2)]">
        <MobileNavButton active={activeTab === 'dashboard'} onClick={() => setActiveTab('dashboard')} icon="📊" label="الرئيسية" />
        <MobileNavButton active={activeTab === 'add'} onClick={() => {setEditingEntry(null); setActiveTab('add');}} icon="➕" label="إضافة" />
        <MobileNavButton active={activeTab === 'history'} onClick={() => setActiveTab('history')} icon="📋" label="السجلات" />
        <MobileNavButton active={activeTab === 'ai'} onClick={() => setActiveTab('ai')} icon="🤖" label="تحليل" />
      </nav>

      <style>{`
        @keyframes fadeIn { from { opacity: 0; transform: scale(0.98); } to { opacity: 1; transform: scale(1); } }
        @keyframes slideUp { from { transform: translateY(40px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
        .animate-fade-in { animation: fadeIn 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
        .animate-slide-up { animation: slideUp 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
        * { -webkit-tap-highlight-color: transparent; scroll-behavior: smooth; }
      `}</style>
    </div>
  );
};

const NavButton: React.FC<{ active: boolean; onClick: () => void; label: string }> = ({ active, onClick, label }) => (
  <button onClick={onClick} className={`px-8 py-3 rounded-2xl font-black text-sm transition-all duration-300 ${active ? 'bg-[#1a4789] text-white shadow-xl shadow-blue-900/10 scale-105' : 'text-slate-500 hover:bg-white hover:text-[#1a4789]'}`}>{label}</button>
);

const MobileNavButton: React.FC<{ active: boolean; onClick: () => void; icon: string; label: string }> = ({ active, onClick, icon, label }) => (
  <button onClick={onClick} className={`flex flex-col items-center gap-2 p-2 transition-all duration-300 ${active ? 'text-[#1a4789] scale-125' : 'text-slate-400 opacity-60'}`}>
    <span className="text-2xl">{icon}</span>
    <span className="text-[10px] font-black uppercase tracking-wider">{label}</span>
  </button>
);

export default App;

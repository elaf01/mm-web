
import React from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, 
  PieChart, Pie, Cell 
} from 'recharts';
import { ProductionEntry, InventoryStats } from '../types';

interface DashboardProps {
  history: ProductionEntry[];
  stats: InventoryStats;
}

const COLORS = ['#1a4789', '#ef4444', '#10b981', '#f59e0b', '#dc2626'];

const Dashboard: React.FC<DashboardProps> = ({ history, stats }) => {
  const chartData = history.slice(-7).reverse().map(entry => ({
    name: new Date(entry.date).toLocaleDateString('ar-EG', { weekday: 'short' }),
    سليم: entry.goodCups,
    تالف: entry.damagedCups,
    تدوير: entry.recycledCups,
  }));

  const pieData = [
    { name: 'سليم', value: stats.totalGoodCups },
    { name: 'تالف (كاسات)', value: stats.totalDamaged },
    { name: 'تدوير (كاسات)', value: stats.totalRecycled },
    { name: 'تالف (ليبل)', value: stats.totalDamagedLabels },
  ];

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
        <StatCard title="إنتاج الكاسات السليم" value={stats.totalGoodCups} unit="كاسة" color="brand" />
        <StatCard title="تالف الكاسات (كب)" value={stats.totalDamaged} unit="كاسة" color="red" />
        <StatCard title="إعادة تدوير كاسات" value={stats.totalRecycled} unit="كاسة" color="green" />
        <StatCard title="تالف الليبل (كب)" value={stats.totalDamagedLabels} unit="ليبل" color="red-dark" />
        <StatCard title="إجمالي الكراتين" value={stats.totalCartons} unit="كرتونة" color="orange" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-10 rounded-[3rem] shadow-xl shadow-slate-100 border border-slate-50">
          <div className="flex justify-between items-center mb-10">
            <div>
              <h3 className="text-xl font-black text-slate-800">مؤشر الإنتاج الأسبوعي</h3>
              <p className="text-slate-400 text-sm font-bold">آخر 7 أيام ورديات</p>
            </div>
            <div className="flex gap-4">
              <span className="flex items-center gap-2 text-[10px] font-black text-slate-500 uppercase">
                <span className="w-3 h-3 rounded-full bg-[#1a4789]"></span> سليم
              </span>
              <span className="flex items-center gap-2 text-[10px] font-black text-slate-500 uppercase">
                <span className="w-3 h-3 rounded-full bg-red-500"></span> تالف
              </span>
            </div>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 12, fontWeight: 800, fill: '#94a3b8'}} />
                <YAxis axisLine={false} tickLine={false} tick={{fontSize: 12, fontWeight: 800, fill: '#94a3b8'}} />
                <Tooltip 
                  cursor={{fill: '#f8fafc'}}
                  contentStyle={{borderRadius: '20px', border: 'none', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)', padding: '15px'}}
                />
                <Bar dataKey="سليم" fill="#1a4789" radius={[6, 6, 0, 0]} barSize={35} />
                <Bar dataKey="تالف" fill="#ef4444" radius={[6, 6, 0, 0]} barSize={35} />
                <Bar dataKey="تدوير" fill="#10b981" radius={[6, 6, 0, 0]} barSize={35} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-10 rounded-[3rem] shadow-xl shadow-slate-100 border border-slate-50">
          <div className="mb-10">
            <h3 className="text-xl font-black text-slate-800">تحليل الفواقد والمواد</h3>
            <p className="text-slate-400 text-sm font-bold">توزيع الاستهلاك الكلي</p>
          </div>
          <div className="h-72 flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={80}
                  outerRadius={105}
                  paddingAngle={10}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend verticalAlign="bottom" height={36} wrapperStyle={{paddingTop: '20px', fontWeight: 'bold'}}/>
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

const StatCard: React.FC<{ title: string; value: number; unit: string; color: string }> = ({ title, value, unit, color }) => {
  const colorClasses: Record<string, string> = {
    brand: 'bg-blue-50 text-[#1a4789] border-blue-100 shadow-blue-900/5',
    red: 'bg-red-50 text-red-700 border-red-100 shadow-red-900/5',
    'red-dark': 'bg-rose-50 text-rose-800 border-rose-100 shadow-rose-900/5',
    green: 'bg-emerald-50 text-emerald-700 border-emerald-100 shadow-emerald-900/5',
    orange: 'bg-orange-50 text-orange-700 border-orange-100 shadow-orange-900/5',
  };

  return (
    <div className={`p-6 rounded-[2rem] border-2 ${colorClasses[color] || 'bg-white'} transition-all hover:scale-105 duration-300 shadow-lg`}>
      <p className="text-[11px] font-black opacity-60 mb-2 uppercase tracking-widest">{title}</p>
      <p className="text-3xl font-black">
        {value.toLocaleString()} <span className="text-xs font-bold opacity-50">{unit}</span>
      </p>
    </div>
  );
};

export default Dashboard;

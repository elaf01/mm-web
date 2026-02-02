
import React, { useState, useEffect } from 'react';
import { ProductionEntry } from '../types';

interface EntryFormProps {
  onSave: (entry: Omit<ProductionEntry, 'id'>, id?: string) => void;
  editingEntry?: ProductionEntry | null;
  onCancel: () => void;
}

const EntryForm: React.FC<EntryFormProps> = ({ onSave, editingEntry, onCancel }) => {
  const initialFormState = {
    date: new Date().toISOString().split('T')[0],
    goodCups: '',
    damagedCups: '',
    recycledCups: '',
    labelsUsed: '',
    damagedLabels: '',
    cartonsUsed: '',
    tapeUsed: '',
    notes: '',
  };

  const [formData, setFormData] = useState(initialFormState);

  useEffect(() => {
    if (editingEntry) {
      setFormData({
        date: editingEntry.date,
        goodCups: editingEntry.goodCups.toString(),
        damagedCups: editingEntry.damagedCups.toString(),
        recycledCups: editingEntry.recycledCups.toString(),
        labelsUsed: editingEntry.labelsUsed.toString(),
        damagedLabels: (editingEntry.damagedLabels || 0).toString(),
        cartonsUsed: editingEntry.cartonsUsed.toString(),
        tapeUsed: editingEntry.tapeUsed.toString(),
        notes: editingEntry.notes || '',
      });
    } else {
      setFormData(initialFormState);
    }
  }, [editingEntry]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // تحويل البيانات النصية إلى أرقام عند الحفظ النهائي
    const numericData: Omit<ProductionEntry, 'id'> = {
      date: formData.date,
      goodCups: Number(formData.goodCups) || 0,
      damagedCups: Number(formData.damagedCups) || 0,
      recycledCups: Number(formData.recycledCups) || 0,
      labelsUsed: Number(formData.labelsUsed) || 0,
      damagedLabels: Number(formData.damagedLabels) || 0,
      cartonsUsed: Number(formData.cartonsUsed) || 0,
      tapeUsed: Number(formData.tapeUsed) || 0,
      notes: formData.notes,
    };

    onSave(numericData, editingEntry?.id);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  return (
    <div className="max-w-3xl mx-auto animate-fade-in text-right" dir="rtl">
      <form onSubmit={handleSubmit} className="bg-white p-8 md:p-12 rounded-[2.5rem] shadow-2xl border-2 border-slate-50">
        <div className="flex justify-between items-center mb-10 border-b border-slate-100 pb-6">
          <div>
            <h2 className="text-3xl font-black text-slate-800">{editingEntry ? 'تعديل بيانات الإنتاج' : 'تسجيل إنتاج اليوم'}</h2>
            <p className="text-blue-500 mt-1 font-bold">مصنع مياه النقاء - قسم الرقابة والجودة</p>
          </div>
          {editingEntry && (
            <button type="button" onClick={onCancel} className="bg-red-50 text-red-500 px-4 py-2 rounded-xl font-bold hover:bg-red-500 hover:text-white transition-all">
              إلغاء التعديل
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="col-span-full bg-slate-50 p-6 rounded-3xl">
            <label className="block text-sm font-black text-slate-700 mb-2">تاريخ السجل اليومي</label>
            <input type="date" name="date" value={formData.date} onChange={handleChange} className="w-full p-4 bg-white border-2 border-slate-200 rounded-2xl focus:border-blue-500 outline-none font-black text-xl" required />
          </div>

          <Section title="إحصائيات الكاسات (الوحدات)" color="blue">
            <InputField label="سليم (جاهز للبيع)" name="goodCups" value={formData.goodCups} onChange={handleChange} placeholder="مثال: 15000" />
            <InputField label="تالف (كب نهائي)" name="damagedCups" value={formData.damagedCups} onChange={handleChange} placeholder="مثال: 45" />
            <InputField label="إعادة تدوير (للصهر)" name="recycledCups" value={formData.recycledCups} onChange={handleChange} placeholder="مثال: 80" />
          </Section>

          <Section title="المواد الأولية والتغليف" color="orange">
            <InputField label="ليبل مستهلك" name="labelsUsed" value={formData.labelsUsed} onChange={handleChange} placeholder="0" />
            <InputField label="ليبل تالف (خسارة)" name="damagedLabels" value={formData.damagedLabels} onChange={handleChange} placeholder="0" />
            <InputField label="عدد الكراتين" name="cartonsUsed" value={formData.cartonsUsed} onChange={handleChange} placeholder="0" />
          </Section>

          <div className="col-span-full space-y-8">
             <div>
              <label className="block text-sm font-black text-slate-700 mb-2">لفات اللاصق (شفاف)</label>
              <input type="number" step="0.1" name="tapeUsed" value={formData.tapeUsed} onChange={handleChange} className="w-full p-5 bg-slate-50 border-2 border-slate-100 rounded-2xl outline-none focus:border-blue-500 font-bold" placeholder="0" />
            </div>
            <div>
              <label className="block text-sm font-black text-slate-700 mb-2">ملاحظات وردية العمل</label>
              <textarea name="notes" value={formData.notes} onChange={handleChange} className="w-full p-5 bg-slate-50 border-2 border-slate-100 rounded-2xl outline-none focus:border-blue-500 h-28" placeholder="سجل أي أعطال أو ملاحظات مهمة هنا..." />
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 mt-12">
          <button type="submit" className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-black py-5 rounded-2xl transition-all shadow-xl shadow-blue-100 active:scale-95 text-xl">
            {editingEntry ? 'تحديث السجل وحفظ التغييرات' : 'حفظ البيانات في السجل الدائم'}
          </button>
          {!editingEntry && (
             <button type="button" onClick={onCancel} className="px-8 py-5 bg-slate-100 text-slate-500 font-black rounded-2xl hover:bg-slate-200 transition-all">
               رجوع
             </button>
          )}
        </div>
      </form>
    </div>
  );
};

const Section: React.FC<{title: string, color: string, children: React.ReactNode}> = ({title, color, children}) => (
  <div className="space-y-4">
    <h3 className={`text-${color}-600 font-black text-sm uppercase pr-3 border-r-4 border-${color}-600`}>{title}</h3>
    <div className="space-y-4">{children}</div>
  </div>
);

const InputField: React.FC<{label: string, name: string, value: string, onChange: any, placeholder: string}> = ({label, name, value, onChange, placeholder}) => (
  <div>
    <label className="block text-xs font-black text-slate-400 mb-1.5">{label}</label>
    <input type="number" name={name} value={value} onChange={onChange} placeholder={placeholder} className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl focus:border-blue-500 outline-none font-bold text-lg transition-all focus:bg-white focus:shadow-inner" />
  </div>
);

export default EntryForm;

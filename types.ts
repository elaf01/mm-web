
export interface ProductionEntry {
  id: string;
  date: string;
  goodCups: number;      // الكاسات السليمة (المنتجة)
  damagedCups: number;   // الكاسات التالفة (كب)
  recycledCups: number;  // الكاسات لإعادة التدوير
  labelsUsed: number;    // عدد الليبل المستخدم فعلياً
  damagedLabels: number; // عدد الليبل التالف (اللي انكب)
  cartonsUsed: number;   // عدد الكراتين
  tapeUsed: number;      // عدد لفات اللاصق (أو الأمتار)
  notes?: string;
}

export interface InventoryStats {
  totalGoodCups: number;
  totalDamaged: number;
  totalRecycled: number;
  totalLabels: number;
  totalDamagedLabels: number;
  totalCartons: number;
  totalTape: number;
}

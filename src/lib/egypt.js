// محافظات مصر الـ27 — القيمة ثابتة بالإنجليزي للتخزين، والعرض حسب اللغة
export const GOVERNORATES = [
  ["Cairo", "القاهرة"], ["Giza", "الجيزة"], ["Alexandria", "الإسكندرية"],
  ["Dakahlia", "الدقهلية"], ["Red Sea", "البحر الأحمر"], ["Beheira", "البحيرة"],
  ["Faiyum", "الفيوم"], ["Gharbia", "الغربية"], ["Ismailia", "الإسماعيلية"],
  ["Menofia", "المنوفية"], ["Minya", "المنيا"], ["Qalyubia", "القليوبية"],
  ["New Valley", "الوادي الجديد"], ["Suez", "السويس"], ["Aswan", "أسوان"],
  ["Assiut", "أسيوط"], ["Beni Suef", "بني سويف"], ["Port Said", "بورسعيد"],
  ["Damietta", "دمياط"], ["Sharkia", "الشرقية"], ["South Sinai", "جنوب سيناء"],
  ["Kafr El Sheikh", "كفر الشيخ"], ["Matrouh", "مطروح"], ["Luxor", "الأقصر"],
  ["Qena", "قنا"], ["North Sinai", "شمال سيناء"], ["Sohag", "سوهاج"],
].map(([en, ar]) => ({ value: en, en, ar }));

export const governorateLabel = (value, lang) => {
  const g = GOVERNORATES.find((x) => x.value === value);
  return g ? (lang === "ar" ? g.ar : g.en) : value || "";
};

// Arabic names for the specialties shown in the app (English is used as-is when a name is not listed here)
const AR = {
  Cardiology: 'القلب والأوعية الدموية',
  'Internal Medicine': 'الباطنة',
  Dermatology: 'الجلدية',
  Pediatrics: 'الأطفال',
  Orthopedics: 'العظام',
  'Gynecology & Obstetrics': 'النساء والتوليد',
  Neurology: 'المخ والأعصاب',
  Endocrinology: 'الغدد الصماء والسكر',
  Ophthalmology: 'العيون',
  'Ear, Nose & Throat': 'الأنف والأذن والحنجرة',
};

export const specialtyLabel = (name, isArabic) => (name ? (isArabic ? AR[name] || name : name) : isArabic ? 'طبيب' : 'Doctor');

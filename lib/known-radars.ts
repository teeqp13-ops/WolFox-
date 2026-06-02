// قاعدة بيانات بأكثر الرادارات والشبكات شيوعاً المرتبطة بتطبيقات إدارة الدوام
// تستخدم لمطابقة الشبكات المرصودة وعرض اسم التطبيق المرتبط

export type KnownRadar = {
  pattern: RegExp | string;
  app: string;
  description: string;
  type: "wifi" | "bluetooth" | "both";
};

export const KNOWN_RADARS: KnownRadar[] = [
  {
    pattern: /bayan|بيان/i,
    app: "بيان للحضور",
    description: "نظام إدارة الدوام بيان - شائع في المدارس السعودية",
    type: "both",
  },
  {
    pattern: /jisr|جسر/i,
    app: "جسر HR",
    description: "نظام جسر لإدارة الموارد البشرية والحضور",
    type: "wifi",
  },
  {
    pattern: /mudaris|مدرس/i,
    app: "مدرس",
    description: "نظام إدارة المدارس مدرس",
    type: "both",
  },
  {
    pattern: /madares|مدارس/i,
    app: "مدارس",
    description: "تطبيق مدارس للتعليم والحضور",
    type: "wifi",
  },
  {
    pattern: /zkteco|ZK[-_ ]?Time/i,
    app: "ZKTeco",
    description: "أجهزة بصمة ZKTeco - الأكثر استخداماً عالمياً",
    type: "both",
  },
  {
    pattern: /smart[-_ ]?attendance/i,
    app: "Smart Attendance",
    description: "تطبيقات الحضور الذكي بالـ Wi-Fi",
    type: "wifi",
  },
  {
    pattern: /iclock|i-clock/i,
    app: "iClock",
    description: "ساعة الحضور iClock",
    type: "wifi",
  },
  {
    pattern: /attendme|attend[-_ ]?me/i,
    app: "AttendMe",
    description: "نظام AttendMe للحضور",
    type: "both",
  },
  {
    pattern: /hikvision/i,
    app: "Hikvision",
    description: "أجهزة Hikvision للحضور والمراقبة",
    type: "wifi",
  },
  {
    pattern: /suprema/i,
    app: "Suprema BioStar",
    description: "أنظمة Suprema للبصمة والحضور",
    type: "both",
  },
  {
    pattern: /anviz/i,
    app: "Anviz",
    description: "أجهزة Anviz للحضور",
    type: "wifi",
  },
  {
    pattern: /timetec/i,
    app: "TimeTec",
    description: "TimeTec TA - نظام إدارة الحضور السحابي",
    type: "wifi",
  },
  {
    pattern: /fingertec/i,
    app: "FingerTec",
    description: "أجهزة FingerTec للبصمة",
    type: "both",
  },
  {
    pattern: /tawajud|تواجد/i,
    app: "تواجد",
    description: "تطبيق تواجد لإدارة الحضور",
    type: "wifi",
  },
  {
    pattern: /hudur|حضور/i,
    app: "حضور",
    description: "تطبيق حضور للموظفين",
    type: "wifi",
  },
  {
    pattern: /qiwa|قوى/i,
    app: "قوى",
    description: "منصة قوى - التحقق من الحضور",
    type: "wifi",
  },
];

export function matchKnownRadar(name: string): KnownRadar | null {
  if (!name) return null;
  for (const radar of KNOWN_RADARS) {
    const pattern = radar.pattern;
    if (typeof pattern === "string") {
      if (name.toLowerCase().includes(pattern.toLowerCase())) return radar;
    } else if (pattern.test(name)) {
      return radar;
    }
  }
  return null;
}

// قائمة عينة من الرادارات الشائعة لعرضها للمستخدم كمرجع
export const SAMPLE_RADARS = [
  { name: "Bayan-AP-01", app: "بيان للحضور", type: "wifi" as const },
  { name: "JISR_HR_NET", app: "جسر HR", type: "wifi" as const },
  { name: "ZKTeco-K40", app: "ZKTeco", type: "bluetooth" as const },
  { name: "Madares-WiFi", app: "مدارس", type: "wifi" as const },
  { name: "iClock-580", app: "iClock", type: "wifi" as const },
  { name: "Suprema-BS2", app: "Suprema BioStar", type: "bluetooth" as const },
  { name: "Tawajud-Net", app: "تواجد", type: "wifi" as const },
  { name: "Hikvision-DS", app: "Hikvision", type: "wifi" as const },
];

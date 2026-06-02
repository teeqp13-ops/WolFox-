import AsyncStorage from "@react-native-async-storage/async-storage";

// ============== مفاتيح التخزين ==============
const KEYS = {
  USER_CODE: "@user_code",
  USER_CODE_DATA: "@user_code_data",
  ADMIN_PASSWORD: "@admin_password",
  ADMIN_SESSION: "@admin_session",
  CODES_DB: "@codes_db",
  SCANNED_NETWORKS: "@scanned_networks",
  SAVED_RADARS: "@saved_radars",
  SCAN_COUNT: "@scan_count",
  LAST_SCAN: "@last_scan",
} as const;

// كلمة مرور المدير الافتراضية
export const DEFAULT_ADMIN_PASSWORD = "admin1234";

// ============== أنواع البيانات ==============
export type AccessCode = {
  code: string;
  status: "active" | "used" | "expired" | "disabled";
  createdAt: number;
  expiresAt: number | null; // null = دائم
  usedBy: string | null;
  usedAt: number | null;
  validity: "24h" | "7d" | "30d" | "permanent";
  type: "6digit" | "8alphanum" | "custom";
  note?: string;
};

export type ScannedNetwork = {
  id: string;
  name: string;
  type: "wifi" | "bluetooth" | "cellular" | "other";
  ipAddress?: string;
  signalStrength?: number;
  associatedApp?: string;
  scannedAt: number;
  isInternetReachable?: boolean;
};

export type SavedRadar = {
  id: string;
  name: string;
  type: "wifi" | "bluetooth" | "other";
  macAddress?: string;
  description?: string;
  associatedApp?: string;
  addedAt: number;
};

// ============== توليد الأكواد ==============
export function generateCode(type: AccessCode["type"]): string {
  switch (type) {
    case "6digit": {
      let code = "";
      for (let i = 0; i < 6; i++) code += Math.floor(Math.random() * 10);
      return code;
    }
    case "8alphanum": {
      const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // بدون أحرف متشابهة
      let code = "";
      for (let i = 0; i < 8; i++) {
        code += chars.charAt(Math.floor(Math.random() * chars.length));
      }
      return code;
    }
    case "custom": {
      // 10 خانات مزيج
      const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
      let code = "";
      for (let i = 0; i < 10; i++) {
        code += chars.charAt(Math.floor(Math.random() * chars.length));
      }
      return code;
    }
  }
}

export function getValidityDuration(validity: AccessCode["validity"]): number | null {
  switch (validity) {
    case "24h":
      return 24 * 60 * 60 * 1000;
    case "7d":
      return 7 * 24 * 60 * 60 * 1000;
    case "30d":
      return 30 * 24 * 60 * 60 * 1000;
    case "permanent":
      return null;
  }
}

// ============== إدارة الأكواد ==============
export async function getAllCodes(): Promise<AccessCode[]> {
  try {
    const data = await AsyncStorage.getItem(KEYS.CODES_DB);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

export async function saveAllCodes(codes: AccessCode[]): Promise<void> {
  await AsyncStorage.setItem(KEYS.CODES_DB, JSON.stringify(codes));
}

export async function addCodes(newCodes: AccessCode[]): Promise<void> {
  const existing = await getAllCodes();
  const combined = [...newCodes, ...existing];
  await saveAllCodes(combined);
}

export async function deleteCode(code: string): Promise<void> {
  const all = await getAllCodes();
  const filtered = all.filter((c) => c.code !== code);
  await saveAllCodes(filtered);
}

export async function toggleCodeStatus(code: string): Promise<void> {
  const all = await getAllCodes();
  const updated = all.map((c) => {
    if (c.code === code) {
      return {
        ...c,
        status: c.status === "disabled" ? "active" : "disabled",
      } as AccessCode;
    }
    return c;
  });
  await saveAllCodes(updated);
}

export async function validateAndUseCode(
  inputCode: string,
): Promise<{ valid: boolean; reason?: string; code?: AccessCode }> {
  const all = await getAllCodes();
  const found = all.find((c) => c.code === inputCode.trim().toUpperCase() || c.code === inputCode.trim());

  if (!found) {
    return { valid: false, reason: "الكود غير موجود" };
  }
  if (found.status === "disabled") {
    return { valid: false, reason: "تم إيقاف هذا الكود" };
  }
  if (found.status === "expired") {
    return { valid: false, reason: "انتهت صلاحية الكود" };
  }
  if (found.expiresAt && Date.now() > found.expiresAt) {
    found.status = "expired";
    await saveAllCodes(all);
    return { valid: false, reason: "انتهت صلاحية الكود" };
  }
  // قد يكون مستخدماً من قبل نفس الجهاز (نسمح) أو جهاز آخر (نسمح أيضاً)
  if (found.status === "active") {
    found.status = "used";
    found.usedAt = Date.now();
    found.usedBy = "device";
    await saveAllCodes(all);
  }
  return { valid: true, code: found };
}

// ============== جلسة المستخدم ==============
export async function setUserSession(code: string, codeData: AccessCode): Promise<void> {
  await AsyncStorage.setItem(KEYS.USER_CODE, code);
  await AsyncStorage.setItem(KEYS.USER_CODE_DATA, JSON.stringify(codeData));
}

export async function getUserSession(): Promise<{ code: string; data: AccessCode } | null> {
  try {
    const code = await AsyncStorage.getItem(KEYS.USER_CODE);
    const dataStr = await AsyncStorage.getItem(KEYS.USER_CODE_DATA);
    if (!code || !dataStr) return null;
    const data: AccessCode = JSON.parse(dataStr);
    // تحقق من الصلاحية
    if (data.expiresAt && Date.now() > data.expiresAt) {
      await clearUserSession();
      return null;
    }
    return { code, data };
  } catch {
    return null;
  }
}

export async function clearUserSession(): Promise<void> {
  await AsyncStorage.removeItem(KEYS.USER_CODE);
  await AsyncStorage.removeItem(KEYS.USER_CODE_DATA);
}

// ============== جلسة المدير ==============
export async function getAdminPassword(): Promise<string> {
  const pwd = await AsyncStorage.getItem(KEYS.ADMIN_PASSWORD);
  return pwd ?? DEFAULT_ADMIN_PASSWORD;
}

export async function setAdminPassword(pwd: string): Promise<void> {
  await AsyncStorage.setItem(KEYS.ADMIN_PASSWORD, pwd);
}

export async function setAdminSession(active: boolean): Promise<void> {
  if (active) {
    await AsyncStorage.setItem(KEYS.ADMIN_SESSION, String(Date.now()));
  } else {
    await AsyncStorage.removeItem(KEYS.ADMIN_SESSION);
  }
}

export async function isAdminLoggedIn(): Promise<boolean> {
  const session = await AsyncStorage.getItem(KEYS.ADMIN_SESSION);
  if (!session) return false;
  // تنتهي جلسة المدير بعد ساعة
  const time = parseInt(session, 10);
  if (Date.now() - time > 60 * 60 * 1000) {
    await AsyncStorage.removeItem(KEYS.ADMIN_SESSION);
    return false;
  }
  return true;
}

// ============== الشبكات المرصودة ==============
export async function getScannedNetworks(): Promise<ScannedNetwork[]> {
  try {
    const data = await AsyncStorage.getItem(KEYS.SCANNED_NETWORKS);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

export async function addScannedNetwork(network: ScannedNetwork): Promise<void> {
  const existing = await getScannedNetworks();
  // لا نضيف مكرر بنفس الـ id خلال آخر دقيقة
  const filtered = existing.filter((n) => n.id !== network.id);
  const updated = [network, ...filtered].slice(0, 100); // أحدث 100
  await AsyncStorage.setItem(KEYS.SCANNED_NETWORKS, JSON.stringify(updated));
}

export async function clearScannedNetworks(): Promise<void> {
  await AsyncStorage.removeItem(KEYS.SCANNED_NETWORKS);
}

// ============== الرادارات المحفوظة يدوياً ==============
export async function getSavedRadars(): Promise<SavedRadar[]> {
  try {
    const data = await AsyncStorage.getItem(KEYS.SAVED_RADARS);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

export async function addSavedRadar(radar: SavedRadar): Promise<void> {
  const existing = await getSavedRadars();
  await AsyncStorage.setItem(KEYS.SAVED_RADARS, JSON.stringify([radar, ...existing]));
}

export async function deleteSavedRadar(id: string): Promise<void> {
  const existing = await getSavedRadars();
  await AsyncStorage.setItem(
    KEYS.SAVED_RADARS,
    JSON.stringify(existing.filter((r) => r.id !== id)),
  );
}

// ============== عدّاد المسح ==============
export async function incrementScanCount(): Promise<number> {
  const current = await AsyncStorage.getItem(KEYS.SCAN_COUNT);
  const next = (current ? parseInt(current, 10) : 0) + 1;
  await AsyncStorage.setItem(KEYS.SCAN_COUNT, String(next));
  await AsyncStorage.setItem(KEYS.LAST_SCAN, String(Date.now()));
  return next;
}

export async function getScanStats(): Promise<{ count: number; lastScan: number | null }> {
  const count = await AsyncStorage.getItem(KEYS.SCAN_COUNT);
  const last = await AsyncStorage.getItem(KEYS.LAST_SCAN);
  return {
    count: count ? parseInt(count, 10) : 0,
    lastScan: last ? parseInt(last, 10) : null,
  };
}

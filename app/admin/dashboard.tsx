import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Platform,
  Pressable,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { router, useFocusEffect } from "expo-router";
import * as Haptics from "expo-haptics";

import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";
import {
  getAllCodes,
  isAdminLoggedIn,
  toggleCodeStatus,
  deleteCode,
  type AccessCode,
} from "@/lib/storage";

function formatDate(timestamp: number): string {
  const d = new Date(timestamp);
  return d.toLocaleString("ar", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function getStatusColor(status: AccessCode["status"], colors: any): string {
  switch (status) {
    case "active":
      return colors.success;
    case "used":
      return colors.warning;
    case "expired":
      return colors.error;
    case "disabled":
      return colors.muted;
  }
}

function getStatusLabel(status: AccessCode["status"]): string {
  switch (status) {
    case "active":
      return "نشط";
    case "used":
      return "مستخدم";
    case "expired":
      return "منتهي";
    case "disabled":
      return "معطّل";
  }
}

export default function AdminDashboard() {
  const colors = useColors();
  const [codes, setCodes] = useState<AccessCode[]>([]);
  const [loading, setLoading] = useState(true);
  const [checking, setChecking] = useState(true);

  const loadCodes = useCallback(async () => {
    const list = await getAllCodes();
    setCodes(list);
    setLoading(false);
  }, []);

  useEffect(() => {
    (async () => {
      const loggedIn = await isAdminLoggedIn();
      if (!loggedIn) {
        router.replace("/admin-login");
        return;
      }
      setChecking(false);
      loadCodes();
    })();
  }, [loadCodes]);

  useFocusEffect(
    useCallback(() => {
      if (!checking) {
        loadCodes();
      }
    }, [checking, loadCodes]),
  );

  const handleToggle = (code: AccessCode) => {
    Alert.alert(
      code.status === "disabled" ? "تفعيل الكود" : "إيقاف الكود",
      `هل تريد ${code.status === "disabled" ? "تفعيل" : "إيقاف"} الكود ${code.code}؟`,
      [
        { text: "إلغاء", style: "cancel" },
        {
          text: code.status === "disabled" ? "تفعيل" : "إيقاف",
          style: "default",
          onPress: async () => {
            await toggleCodeStatus(code.code);
            loadCodes();
          },
        },
      ],
    );
  };

  const handleDelete = (code: AccessCode) => {
    Alert.alert("حذف الكود", `هل تريد حذف الكود ${code.code}؟ لا يمكن التراجع عن هذا الإجراء.`, [
      { text: "إلغاء", style: "cancel" },
      {
        text: "حذف",
        style: "destructive",
        onPress: async () => {
          await deleteCode(code.code);
          loadCodes();
        },
      },
    ]);
  };

  if (checking) {
    return (
      <ScreenContainer edges={["top", "bottom", "left", "right"]}>
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      </ScreenContainer>
    );
  }

  const stats = {
    total: codes.length,
    active: codes.filter((c) => c.status === "active").length,
    used: codes.filter((c) => c.status === "used").length,
    expired: codes.filter((c) => c.status === "expired").length,
  };

  const renderCodeItem = ({ item }: { item: AccessCode }) => {
    const statusColor = getStatusColor(item.status, colors);
    return (
      <View
        style={{
          backgroundColor: colors.surface,
          borderRadius: 14,
          padding: 12,
          marginBottom: 10,
          borderWidth: 1,
          borderColor: colors.border,
        }}
      >
        <View
          style={{
            flexDirection: "row-reverse",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: 8,
          }}
        >
          <View
            style={{
              backgroundColor: `${statusColor}20`,
              paddingHorizontal: 10,
              paddingVertical: 4,
              borderRadius: 8,
            }}
          >
            <Text
              style={{
                color: statusColor,
                fontSize: 11,
                fontWeight: "700",
              }}
            >
              {getStatusLabel(item.status)}
            </Text>
          </View>
          <Text
            style={{
              color: colors.foreground,
              fontSize: 15,
              fontWeight: "800",
              letterSpacing: 1,
              fontFamily: "monospace",
            }}
          >
            {item.code}
          </Text>
        </View>

        <View
          style={{
            flexDirection: "row-reverse",
            gap: 12,
            marginBottom: 10,
            paddingBottom: 10,
            borderBottomWidth: 1,
            borderBottomColor: colors.border,
          }}
        >
          <View style={{ flex: 1 }}>
            <Text style={{ color: colors.muted, fontSize: 10 }}>الإنشاء</Text>
            <Text style={{ color: colors.foreground, fontSize: 12, fontWeight: "600", marginTop: 2 }}>
              {formatDate(item.createdAt)}
            </Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ color: colors.muted, fontSize: 10 }}>الانتهاء</Text>
            <Text style={{ color: colors.foreground, fontSize: 12, fontWeight: "600", marginTop: 2 }}>
              {item.expiresAt ? formatDate(item.expiresAt) : "دائم"}
            </Text>
          </View>
        </View>

        <View
          style={{
            flexDirection: "row-reverse",
            gap: 8,
          }}
        >
          <Pressable
            onPress={() => handleToggle(item)}
            style={({ pressed }) => [
              {
                flex: 1,
                paddingVertical: 8,
                borderRadius: 10,
                backgroundColor: `${statusColor}15`,
                borderWidth: 1,
                borderColor: statusColor,
                alignItems: "center",
                opacity: pressed ? 0.7 : 1,
              },
            ]}
          >
            <Text style={{ color: statusColor, fontWeight: "600", fontSize: 12 }}>
              {item.status === "disabled" ? "تفعيل" : "إيقاف"}
            </Text>
          </Pressable>
          <Pressable
            onPress={() => handleDelete(item)}
            style={({ pressed }) => [
              {
                paddingHorizontal: 12,
                paddingVertical: 8,
                borderRadius: 10,
                backgroundColor: `${colors.error}15`,
                borderWidth: 1,
                borderColor: colors.error,
                alignItems: "center",
                justifyContent: "center",
                opacity: pressed ? 0.7 : 1,
              },
            ]}
          >
            <IconSymbol name="trash.fill" size={16} color={colors.error} />
          </Pressable>
        </View>
      </View>
    );
  };

  return (
    <ScreenContainer className="px-4">
      {/* الرأس */}
      <View
        style={{
          flexDirection: "row-reverse",
          alignItems: "center",
          justifyContent: "space-between",
          paddingVertical: 12,
        }}
      >
        <View>
          <Text style={{ color: colors.muted, fontSize: 12 }}>الإدارة</Text>
          <Text style={{ color: colors.foreground, fontSize: 22, fontWeight: "800" }}>
            لوحة التحكم
          </Text>
        </View>
        <TouchableOpacity
          onPress={() => router.back()}
          style={{
            width: 40,
            height: 40,
            borderRadius: 20,
            backgroundColor: colors.surface,
            alignItems: "center",
            justifyContent: "center",
            borderWidth: 1,
            borderColor: colors.border,
          }}
        >
          <IconSymbol name="arrow.right" size={20} color={colors.foreground} />
        </TouchableOpacity>
      </View>

      {/* الإحصائيات السريعة */}
      <View style={{ flexDirection: "row-reverse", gap: 8, marginBottom: 16 }}>
        <View
          style={{
            flex: 1,
            backgroundColor: colors.surface,
            borderRadius: 12,
            padding: 12,
            borderWidth: 1,
            borderColor: colors.border,
            alignItems: "center",
          }}
        >
          <Text style={{ color: colors.muted, fontSize: 11 }}>الإجمالي</Text>
          <Text
            style={{
              color: colors.foreground,
              fontSize: 20,
              fontWeight: "800",
              marginTop: 4,
            }}
          >
            {stats.total}
          </Text>
        </View>
        <View
          style={{
            flex: 1,
            backgroundColor: colors.surface,
            borderRadius: 12,
            padding: 12,
            borderWidth: 1,
            borderColor: colors.border,
            alignItems: "center",
          }}
        >
          <Text style={{ color: colors.muted, fontSize: 11 }}>نشط</Text>
          <Text
            style={{
              color: colors.success,
              fontSize: 20,
              fontWeight: "800",
              marginTop: 4,
            }}
          >
            {stats.active}
          </Text>
        </View>
        <View
          style={{
            flex: 1,
            backgroundColor: colors.surface,
            borderRadius: 12,
            padding: 12,
            borderWidth: 1,
            borderColor: colors.border,
            alignItems: "center",
          }}
        >
          <Text style={{ color: colors.muted, fontSize: 11 }}>مستخدم</Text>
          <Text
            style={{
              color: colors.warning,
              fontSize: 20,
              fontWeight: "800",
              marginTop: 4,
            }}
          >
            {stats.used}
          </Text>
        </View>
      </View>

      {/* زر توليد أكواد جديدة */}
      <Pressable
        onPress={() => router.push("/admin/generate")}
        style={({ pressed }) => [
          {
            backgroundColor: colors.primary,
            paddingVertical: 14,
            borderRadius: 14,
            flexDirection: "row-reverse",
            alignItems: "center",
            justifyContent: "center",
            gap: 10,
            marginBottom: 16,
            opacity: pressed ? 0.85 : 1,
            transform: [{ scale: pressed ? 0.98 : 1 }],
          },
        ]}
      >
        <IconSymbol name="wand.and.stars" size={20} color="#ffffff" />
        <Text style={{ color: "#ffffff", fontWeight: "700", fontSize: 15 }}>
          توليد أكواد جديدة
        </Text>
      </Pressable>

      {/* قائمة الأكواد */}
      <View style={{ flex: 1 }}>
        <Text
          style={{
            color: colors.foreground,
            fontWeight: "700",
            fontSize: 15,
            marginBottom: 10,
            textAlign: "right",
          }}
        >
          الأكواد ({codes.length})
        </Text>
        {loading ? (
          <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
            <ActivityIndicator color={colors.primary} />
          </View>
        ) : codes.length === 0 ? (
          <View
            style={{
              flex: 1,
              justifyContent: "center",
              alignItems: "center",
              paddingHorizontal: 24,
            }}
          >
            <View
              style={{
                width: 60,
                height: 60,
                borderRadius: 30,
                backgroundColor: colors.surface,
                alignItems: "center",
                justifyContent: "center",
                marginBottom: 12,
              }}
            >
              <IconSymbol name="key.fill" size={28} color={colors.muted} />
            </View>
            <Text
              style={{
                color: colors.foreground,
                fontSize: 15,
                fontWeight: "700",
                textAlign: "center",
              }}
            >
              لا توجد أكواد بعد
            </Text>
            <Text
              style={{
                color: colors.muted,
                fontSize: 12,
                textAlign: "center",
                marginTop: 6,
              }}
            >
              اضغط على زر "توليد أكواد جديدة" لبدء الإنشاء
            </Text>
          </View>
        ) : (
          <FlatList
            data={codes}
            keyExtractor={(item) => item.code}
            renderItem={renderCodeItem}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: 20 }}
          />
        )}
      </View>
    </ScreenContainer>
  );
}

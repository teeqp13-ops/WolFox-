import React, { useCallback, useState } from "react";
import { Alert, Pressable, ScrollView, Text, View } from "react-native";
import { router, useFocusEffect } from "expo-router";

import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";
import { clearUserSession, getUserSession, type AccessCode } from "@/lib/storage";

function formatDate(timestamp: number | null): string {
  if (!timestamp) return "دائم";
  const d = new Date(timestamp);
  return d.toLocaleString("ar", {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function validityLabel(v: AccessCode["validity"]): string {
  switch (v) {
    case "24h":
      return "24 ساعة";
    case "7d":
      return "7 أيام";
    case "30d":
      return "30 يوم";
    case "permanent":
      return "دائم";
  }
}

export default function InfoScreen() {
  const colors = useColors();
  const [session, setSession] = useState<{ code: string; data: AccessCode } | null>(null);

  const load = useCallback(async () => {
    const s = await getUserSession();
    setSession(s);
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  const handleLogout = () => {
    Alert.alert("تسجيل الخروج", "هل أنت متأكد من تسجيل الخروج؟ ستحتاج لإعادة إدخال الكود.", [
      { text: "إلغاء", style: "cancel" },
      {
        text: "تسجيل الخروج",
        style: "destructive",
        onPress: async () => {
          await clearUserSession();
          router.replace("/");
        },
      },
    ]);
  };

  const InfoRow = ({
    icon,
    label,
    value,
    color,
  }: {
    icon: string;
    label: string;
    value: string;
    color?: string;
  }) => (
    <View
      style={{
        flexDirection: "row-reverse",
        alignItems: "center",
        paddingVertical: 12,
        gap: 12,
        borderBottomWidth: 1,
        borderBottomColor: colors.border,
      }}
    >
      <View
        style={{
          width: 36,
          height: 36,
          borderRadius: 10,
          backgroundColor: `${color ?? colors.primary}20`,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <IconSymbol name={icon as never} size={18} color={color ?? colors.primary} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={{ color: colors.muted, fontSize: 12, textAlign: "right" }}>{label}</Text>
        <Text
          style={{
            color: colors.foreground,
            fontSize: 14,
            fontWeight: "600",
            textAlign: "right",
            marginTop: 2,
          }}
        >
          {value}
        </Text>
      </View>
    </View>
  );

  return (
    <ScreenContainer className="px-4">
      <View
        style={{
          paddingVertical: 12,
        }}
      >
        <Text style={{ color: colors.muted, fontSize: 12, textAlign: "right" }}>
          الحساب والمعلومات
        </Text>
        <Text
          style={{
            color: colors.foreground,
            fontSize: 22,
            fontWeight: "800",
            textAlign: "right",
          }}
        >
          حسابي
        </Text>
      </View>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 24 }}>
        {/* بطاقة المستخدم */}
        <View
          style={{
            backgroundColor: colors.surface,
            borderRadius: 16,
            padding: 16,
            borderWidth: 1,
            borderColor: colors.border,
            alignItems: "center",
            marginBottom: 16,
          }}
        >
          <View
            style={{
              width: 80,
              height: 80,
              borderRadius: 40,
              backgroundColor: `${colors.primary}20`,
              alignItems: "center",
              justifyContent: "center",
              borderWidth: 2,
              borderColor: colors.primary,
            }}
          >
            <IconSymbol name="person.fill" size={40} color={colors.primary} />
          </View>
          <Text
            style={{
              color: colors.foreground,
              fontSize: 18,
              fontWeight: "800",
              marginTop: 12,
            }}
          >
            مستخدم مفعّل
          </Text>
          <View
            style={{
              flexDirection: "row-reverse",
              alignItems: "center",
              gap: 6,
              marginTop: 4,
            }}
          >
            <View
              style={{
                width: 6,
                height: 6,
                borderRadius: 3,
                backgroundColor: colors.success,
              }}
            />
            <Text style={{ color: colors.success, fontSize: 12, fontWeight: "600" }}>
              نشط
            </Text>
          </View>
        </View>

        {/* تفاصيل الكود */}
        {session && (
          <View
            style={{
              backgroundColor: colors.surface,
              borderRadius: 16,
              paddingHorizontal: 16,
              borderWidth: 1,
              borderColor: colors.border,
              marginBottom: 16,
            }}
          >
            <Text
              style={{
                color: colors.foreground,
                fontSize: 16,
                fontWeight: "700",
                textAlign: "right",
                paddingTop: 14,
                paddingBottom: 4,
              }}
            >
              تفاصيل التفعيل
            </Text>
            <InfoRow icon="key.fill" label="كود التفعيل" value={session.code} />
            <InfoRow
              icon="clock.fill"
              label="مدة الصلاحية"
              value={validityLabel(session.data.validity)}
              color={colors.warning}
            />
            <InfoRow
              icon="checkmark.circle.fill"
              label="تاريخ التفعيل"
              value={formatDate(session.data.usedAt)}
              color={colors.success}
            />
            <View style={{ borderBottomWidth: 0 }}>
              <InfoRow
                icon="exclamationmark.triangle.fill"
                label="تاريخ الانتهاء"
                value={session.data.expiresAt ? formatDate(session.data.expiresAt) : "دائم - لا ينتهي"}
                color={session.data.expiresAt ? colors.error : colors.success}
              />
            </View>
          </View>
        )}

        {/* معلومات التطبيق */}
        <View
          style={{
            backgroundColor: colors.surface,
            borderRadius: 16,
            paddingHorizontal: 16,
            borderWidth: 1,
            borderColor: colors.border,
            marginBottom: 16,
          }}
        >
          <Text
            style={{
              color: colors.foreground,
              fontSize: 16,
              fontWeight: "700",
              textAlign: "right",
              paddingTop: 14,
              paddingBottom: 4,
            }}
          >
            عن التطبيق
          </Text>
          <InfoRow icon="info.circle.fill" label="الإصدار" value="1.0.0" />
          <View style={{ borderBottomWidth: 0 }}>
            <InfoRow
              icon="shield.fill"
              label="حالة الحماية"
              value="مفعّلة"
              color={colors.success}
            />
          </View>
        </View>

        {/* زر تسجيل الخروج */}
        <Pressable
          onPress={handleLogout}
          style={({ pressed }) => [
            {
              backgroundColor: colors.surface,
              borderRadius: 16,
              padding: 16,
              borderWidth: 1.5,
              borderColor: colors.error,
              flexDirection: "row-reverse",
              alignItems: "center",
              justifyContent: "center",
              gap: 10,
              opacity: pressed ? 0.85 : 1,
            },
          ]}
        >
          <IconSymbol name="arrow.right.square.fill" size={20} color={colors.error} />
          <Text style={{ color: colors.error, fontWeight: "700", fontSize: 15 }}>
            تسجيل الخروج
          </Text>
        </Pressable>
      </ScrollView>
    </ScreenContainer>
  );
}

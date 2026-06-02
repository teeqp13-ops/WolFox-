import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  Easing,
} from "react-native-reanimated";

import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";
import { getUserSession, setUserSession, validateAndUseCode } from "@/lib/storage";

export default function LockScreen() {
  const colors = useColors();
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const pulse = useSharedValue(1);

  useEffect(() => {
    pulse.value = withRepeat(
      withTiming(1.15, { duration: 1200, easing: Easing.inOut(Easing.ease) }),
      -1,
      true,
    );
  }, [pulse]);

  const pulseStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulse.value }],
    opacity: 2 - pulse.value,
  }));

  // التحقق من جلسة سابقة
  useEffect(() => {
    (async () => {
      const session = await getUserSession();
      if (session) {
        router.replace("/(tabs)");
        return;
      }
      setCheckingSession(false);
    })();
  }, []);

  const handleSubmit = async () => {
    if (!code.trim()) {
      setError("يرجى إدخال كود التفعيل");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const result = await validateAndUseCode(code.trim());
      if (!result.valid) {
        setError(result.reason ?? "كود غير صالح");
        if (Platform.OS !== "web") {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        }
        setLoading(false);
        return;
      }
      if (result.code) {
        await setUserSession(code.trim(), result.code);
      }
      if (Platform.OS !== "web") {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
      router.replace("/(tabs)");
    } catch (e) {
      setError("حدث خطأ، حاول مرة أخرى");
      setLoading(false);
    }
  };

  if (checkingSession) {
    return (
      <ScreenContainer edges={["top", "bottom", "left", "right"]}>
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer
      edges={["top", "bottom", "left", "right"]}
      containerClassName="bg-background"
    >
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <View className="flex-1 px-6 justify-between py-8">
          {/* القسم العلوي - الشعار */}
          <View className="items-center mt-12">
            <View
              style={{
                width: 120,
                height: 120,
                borderRadius: 60,
                backgroundColor: colors.surface,
                alignItems: "center",
                justifyContent: "center",
                borderWidth: 2,
                borderColor: colors.primary,
                shadowColor: colors.primary,
                shadowOpacity: 0.6,
                shadowRadius: 20,
                elevation: 10,
              }}
            >
              <Animated.View
                style={[
                  {
                    position: "absolute",
                    width: 120,
                    height: 120,
                    borderRadius: 60,
                    borderWidth: 2,
                    borderColor: colors.primary,
                  },
                  pulseStyle,
                ]}
              />
              <IconSymbol
                name="antenna.radiowaves.left.and.right"
                size={56}
                color={colors.primary}
              />
            </View>
            <Text
              className="text-3xl font-bold mt-6 text-foreground"
              style={{ writingDirection: "rtl" }}
            >
              رادار كاشف الشبكات
            </Text>
            <Text
              className="text-sm text-muted mt-2 text-center"
              style={{ writingDirection: "rtl" }}
            >
              نظام محمي - يتطلب كود تفعيل للدخول
            </Text>
          </View>

          {/* الوسط - إدخال الكود */}
          <View className="gap-4">
            <Text
              className="text-base font-semibold text-foreground text-right"
              style={{ writingDirection: "rtl" }}
            >
              أدخل كود التفعيل
            </Text>
            <View
              style={{
                backgroundColor: colors.surface,
                borderRadius: 16,
                borderWidth: 1.5,
                borderColor: error ? colors.error : colors.border,
                paddingHorizontal: 16,
                flexDirection: "row",
                alignItems: "center",
                gap: 12,
              }}
            >
              <IconSymbol name="key.fill" size={22} color={colors.primary} />
              <TextInput
                value={code}
                onChangeText={(t) => {
                  setCode(t.toUpperCase());
                  if (error) setError(null);
                }}
                placeholder="مثال: 123456 أو ABCD1234"
                placeholderTextColor={colors.muted}
                autoCapitalize="characters"
                autoCorrect={false}
                returnKeyType="done"
                onSubmitEditing={handleSubmit}
                style={{
                  flex: 1,
                  paddingVertical: 18,
                  fontSize: 18,
                  fontWeight: "600",
                  letterSpacing: 2,
                  color: colors.foreground,
                  textAlign: "center",
                }}
              />
            </View>
            {error && (
              <View className="flex-row items-center gap-2 justify-end">
                <Text
                  className="text-sm text-right"
                  style={{ color: colors.error, writingDirection: "rtl" }}
                >
                  {error}
                </Text>
                <IconSymbol
                  name="exclamationmark.triangle.fill"
                  size={16}
                  color={colors.error}
                />
              </View>
            )}

            <Pressable
              onPress={handleSubmit}
              disabled={loading}
              style={({ pressed }) => [
                {
                  backgroundColor: colors.primary,
                  paddingVertical: 16,
                  borderRadius: 16,
                  alignItems: "center",
                  justifyContent: "center",
                  flexDirection: "row",
                  gap: 8,
                  opacity: pressed || loading ? 0.85 : 1,
                  transform: [{ scale: pressed ? 0.98 : 1 }],
                },
              ]}
            >
              {loading ? (
                <ActivityIndicator color="#ffffff" />
              ) : (
                <>
                  <Text style={{ color: "#ffffff", fontSize: 17, fontWeight: "700" }}>
                    دخول
                  </Text>
                  <IconSymbol name="arrow.left" size={20} color="#ffffff" />
                </>
              )}
            </Pressable>
          </View>

          {/* الأسفل - رابط المدير */}
          <View className="items-center gap-2">
            <TouchableOpacity
              onPress={() => router.push("/admin-login")}
              style={{ flexDirection: "row", alignItems: "center", gap: 6, padding: 8 }}
            >
              <IconSymbol name="shield.fill" size={16} color={colors.muted} />
              <Text
                style={{ color: colors.muted, fontSize: 14, fontWeight: "500" }}
              >
                هل أنت المدير؟ ادخل من هنا
              </Text>
            </TouchableOpacity>
            <Text style={{ color: colors.muted, fontSize: 11, opacity: 0.7 }}>
              v1.0.0 - جميع الحقوق محفوظة
            </Text>
          </View>
        </View>
      </KeyboardAvoidingView>
    </ScreenContainer>
  );
}

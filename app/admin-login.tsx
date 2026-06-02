import React, { useState } from "react";
import {
  ActivityIndicator,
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

import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";
import { getAdminPassword, setAdminSession } from "@/lib/storage";

export default function AdminLoginScreen() {
  const colors = useColors();
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async () => {
    if (!password.trim()) {
      setError("يرجى إدخال كلمة المرور");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const saved = await getAdminPassword();
      if (password !== saved) {
        setError("كلمة المرور غير صحيحة");
        if (Platform.OS !== "web") {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        }
        setLoading(false);
        return;
      }
      await setAdminSession(true);
      if (Platform.OS !== "web") {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
      router.replace("/admin/dashboard" as never);
    } catch {
      setError("حدث خطأ، حاول مجدداً");
      setLoading(false);
    }
  };

  return (
    <ScreenContainer
      edges={["top", "bottom", "left", "right"]}
      containerClassName="bg-background"
    >
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <View className="flex-1 px-6">
          {/* رأس الشاشة */}
          <View className="flex-row items-center justify-between py-4">
            <TouchableOpacity onPress={() => router.back()} style={{ padding: 8 }}>
              <IconSymbol name="arrow.right" size={24} color={colors.foreground} />
            </TouchableOpacity>
            <Text className="text-lg font-bold text-foreground">دخول المدير</Text>
            <View style={{ width: 40 }} />
          </View>

          {/* المحتوى */}
          <View className="flex-1 justify-center gap-8">
            <View className="items-center">
              <View
                style={{
                  width: 100,
                  height: 100,
                  borderRadius: 50,
                  backgroundColor: colors.surface,
                  alignItems: "center",
                  justifyContent: "center",
                  borderWidth: 2,
                  borderColor: colors.warning,
                }}
              >
                <IconSymbol name="shield.fill" size={48} color={colors.warning} />
              </View>
              <Text
                className="text-2xl font-bold mt-4 text-foreground"
                style={{ writingDirection: "rtl" }}
              >
                لوحة المدير
              </Text>
              <Text
                className="text-sm text-muted mt-1 text-center px-4"
                style={{ writingDirection: "rtl" }}
              >
                أدخل كلمة مرور المدير للوصول إلى لوحة التحكم وإدارة الأكواد
              </Text>
            </View>

            <View className="gap-3">
              <Text
                className="text-base font-semibold text-foreground text-right"
                style={{ writingDirection: "rtl" }}
              >
                كلمة المرور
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
                <IconSymbol name="lock.fill" size={22} color={colors.warning} />
                <TextInput
                  value={password}
                  onChangeText={(t) => {
                    setPassword(t);
                    if (error) setError(null);
                  }}
                  placeholder="••••••••"
                  placeholderTextColor={colors.muted}
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                  autoCorrect={false}
                  returnKeyType="done"
                  onSubmitEditing={handleSubmit}
                  style={{
                    flex: 1,
                    paddingVertical: 18,
                    fontSize: 17,
                    fontWeight: "600",
                    color: colors.foreground,
                    textAlign: "center",
                  }}
                />
                <TouchableOpacity onPress={() => setShowPassword((v) => !v)}>
                  <IconSymbol
                    name={showPassword ? "eye.slash.fill" : "eye.fill"}
                    size={20}
                    color={colors.muted}
                  />
                </TouchableOpacity>
              </View>
              {error && (
                <View className="flex-row items-center gap-2 justify-end">
                  <Text
                    style={{ color: colors.error, fontSize: 14, writingDirection: "rtl" }}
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
                    backgroundColor: colors.warning,
                    paddingVertical: 16,
                    borderRadius: 16,
                    alignItems: "center",
                    justifyContent: "center",
                    flexDirection: "row",
                    gap: 8,
                    marginTop: 12,
                    opacity: pressed || loading ? 0.85 : 1,
                    transform: [{ scale: pressed ? 0.98 : 1 }],
                  },
                ]}
              >
                {loading ? (
                  <ActivityIndicator color="#ffffff" />
                ) : (
                  <>
                    <IconSymbol name="lock.open.fill" size={20} color="#ffffff" />
                    <Text style={{ color: "#ffffff", fontSize: 17, fontWeight: "700" }}>
                      دخول لوحة التحكم
                    </Text>
                  </>
                )}
              </Pressable>

              <View
                style={{
                  backgroundColor: colors.surface,
                  padding: 12,
                  borderRadius: 12,
                  marginTop: 8,
                  borderLeftWidth: 3,
                  borderLeftColor: colors.warning,
                }}
              >
                <Text
                  style={{
                    color: colors.muted,
                    fontSize: 12,
                    writingDirection: "rtl",
                    textAlign: "right",
                    lineHeight: 18,
                  }}
                >
                  ملاحظة: كلمة المرور الافتراضية هي{" "}
                  <Text style={{ fontWeight: "700", color: colors.foreground }}>
                    admin1234
                  </Text>
                  {"\n"}يمكنك تغييرها من لوحة التحكم بعد الدخول.
                </Text>
              </View>
            </View>
          </View>
        </View>
      </KeyboardAvoidingView>
    </ScreenContainer>
  );
}

import React, { useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";
import * as Clipboard from "expo-clipboard";

import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";
import {
  addCodes,
  generateCode,
  getValidityDuration,
  type AccessCode,
} from "@/lib/storage";

type GenerateForm = {
  quantity: string;
  validity: AccessCode["validity"];
  type: AccessCode["type"];
};

export default function GenerateCodesScreen() {
  const colors = useColors();
  const [form, setForm] = useState<GenerateForm>({
    quantity: "10",
    validity: "7d",
    type: "6digit",
  });
  const [generated, setGenerated] = useState<AccessCode[]>([]);
  const [loading, setLoading] = useState(false);

  const handleGenerate = async () => {
    Keyboard.dismiss();
    const qty = parseInt(form.quantity, 10);
    if (!qty || qty < 1 || qty > 100) {
      alert("الكمية يجب أن تكون بين 1 و 100");
      return;
    }
    setLoading(true);
    try {
      const codes: AccessCode[] = [];
      const duration = getValidityDuration(form.validity);
      const now = Date.now();
      for (let i = 0; i < qty; i++) {
        const code = generateCode(form.type);
        codes.push({
          code,
          status: "active",
          createdAt: now,
          expiresAt: duration ? now + duration : null,
          usedBy: null,
          usedAt: null,
          validity: form.validity,
          type: form.type,
        });
      }
      await addCodes(codes);
      setGenerated(codes);
      if (Platform.OS !== "web") {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
    } catch (e) {
      alert("حدث خطأ أثناء التوليد");
    } finally {
      setLoading(false);
    }
  };

  const handleCopyCode = async (code: string) => {
    await Clipboard.setStringAsync(code);
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  };

  const handleCopyAll = async () => {
    const text = generated.map((c) => c.code).join("\n");
    await Clipboard.setStringAsync(text);
    if (Platform.OS !== "web") {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
  };

  const renderCodeItem = ({ item }: { item: AccessCode }) => (
    <View
      style={{
        backgroundColor: colors.surface,
        borderRadius: 12,
        padding: 12,
        marginBottom: 8,
        borderWidth: 1,
        borderColor: colors.border,
        flexDirection: "row-reverse",
        alignItems: "center",
        justifyContent: "space-between",
      }}
    >
      <Text
        style={{
          color: colors.foreground,
          fontSize: 16,
          fontWeight: "800",
          letterSpacing: 1,
          fontFamily: "monospace",
        }}
      >
        {item.code}
      </Text>
      <TouchableOpacity
        onPress={() => handleCopyCode(item.code)}
        style={{ padding: 8 }}
      >
        <IconSymbol name="doc.on.doc" size={18} color={colors.primary} />
      </TouchableOpacity>
    </View>
  );

  return (
    <ScreenContainer
      edges={["top", "bottom", "left", "right"]}
      containerClassName="bg-background"
    >
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        {/* الرأس */}
        <View
          style={{
            flexDirection: "row-reverse",
            alignItems: "center",
            justifyContent: "space-between",
            paddingVertical: 12,
            paddingHorizontal: 16,
          }}
        >
          <View>
            <Text style={{ color: colors.muted, fontSize: 12 }}>الإدارة</Text>
            <Text style={{ color: colors.foreground, fontSize: 22, fontWeight: "800" }}>
              توليد الأكواد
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

        {generated.length === 0 ? (
          <ScrollView
            style={{ flex: 1 }}
            contentContainerStyle={{ padding: 16, gap: 16 }}
            showsVerticalScrollIndicator={false}
          >
            {/* الكمية */}
            <View>
              <Text style={{ color: colors.foreground, fontSize: 14, fontWeight: "600", textAlign: "right", marginBottom: 8 }}>
                عدد الأكواد المطلوبة (1-100)
              </Text>
              <TextInput
                value={form.quantity}
                onChangeText={(t) => setForm({ ...form, quantity: t })}
                placeholder="10"
                placeholderTextColor={colors.muted}
                keyboardType="number-pad"
                style={{
                  backgroundColor: colors.surface,
                  borderWidth: 1,
                  borderColor: colors.border,
                  borderRadius: 12,
                  paddingHorizontal: 14,
                  paddingVertical: 12,
                  color: colors.foreground,
                  fontSize: 16,
                  textAlign: "center",
                  fontWeight: "700",
                }}
              />
            </View>

            {/* نوع الكود */}
            <View>
              <Text style={{ color: colors.foreground, fontSize: 14, fontWeight: "600", textAlign: "right", marginBottom: 8 }}>
                نوع الكود
              </Text>
              <View style={{ gap: 8 }}>
                {(["6digit", "8alphanum", "custom"] as const).map((t) => (
                  <Pressable
                    key={t}
                    onPress={() => setForm({ ...form, type: t })}
                    style={({ pressed }) => [
                      {
                        backgroundColor: form.type === t ? colors.primary : colors.surface,
                        borderWidth: 1,
                        borderColor: form.type === t ? colors.primary : colors.border,
                        borderRadius: 12,
                        paddingHorizontal: 14,
                        paddingVertical: 12,
                        flexDirection: "row-reverse",
                        alignItems: "center",
                        gap: 10,
                        opacity: pressed ? 0.85 : 1,
                      },
                    ]}
                  >
                    <View
                      style={{
                        width: 20,
                        height: 20,
                        borderRadius: 10,
                        borderWidth: 2,
                        borderColor: form.type === t ? "#ffffff" : colors.border,
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      {form.type === t && (
                        <View
                          style={{
                            width: 10,
                            height: 10,
                            borderRadius: 5,
                            backgroundColor: "#ffffff",
                          }}
                        />
                      )}
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text
                        style={{
                          color: form.type === t ? "#ffffff" : colors.foreground,
                          fontWeight: "700",
                          fontSize: 14,
                          textAlign: "right",
                        }}
                      >
                        {t === "6digit"
                          ? "6 أرقام (123456)"
                          : t === "8alphanum"
                            ? "8 حروف وأرقام (ABC12345)"
                            : "مخصص (10 خانات)"}
                      </Text>
                      <Text
                        style={{
                          color: form.type === t ? "rgba(255,255,255,0.7)" : colors.muted,
                          fontSize: 12,
                          marginTop: 2,
                          textAlign: "right",
                        }}
                      >
                        {t === "6digit"
                          ? "أسهل للتذكر"
                          : t === "8alphanum"
                            ? "أكثر أماناً"
                            : "الأكثر أماناً"}
                      </Text>
                    </View>
                  </Pressable>
                ))}
              </View>
            </View>

            {/* مدة الصلاحية */}
            <View>
              <Text style={{ color: colors.foreground, fontSize: 14, fontWeight: "600", textAlign: "right", marginBottom: 8 }}>
                مدة الصلاحية
              </Text>
              <View style={{ flexDirection: "row-reverse", gap: 8 }}>
                {(["24h", "7d", "30d", "permanent"] as const).map((v) => (
                  <Pressable
                    key={v}
                    onPress={() => setForm({ ...form, validity: v })}
                    style={({ pressed }) => [
                      {
                        flex: 1,
                        backgroundColor: form.validity === v ? colors.warning : colors.surface,
                        borderWidth: 1,
                        borderColor: form.validity === v ? colors.warning : colors.border,
                        borderRadius: 10,
                        paddingVertical: 10,
                        alignItems: "center",
                        opacity: pressed ? 0.85 : 1,
                      },
                    ]}
                  >
                    <Text
                      style={{
                        color: form.validity === v ? "#ffffff" : colors.foreground,
                        fontWeight: "600",
                        fontSize: 12,
                        textAlign: "center",
                      }}
                    >
                      {v === "24h"
                        ? "24 س"
                        : v === "7d"
                          ? "7 أيام"
                          : v === "30d"
                            ? "30 يوم"
                            : "دائم"}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </View>

            {/* زر التوليد */}
            <Pressable
              onPress={handleGenerate}
              disabled={loading}
              style={({ pressed }) => [
                {
                  backgroundColor: colors.primary,
                  paddingVertical: 16,
                  borderRadius: 14,
                  alignItems: "center",
                  justifyContent: "center",
                  flexDirection: "row",
                  gap: 10,
                  marginTop: 8,
                  opacity: pressed || loading ? 0.85 : 1,
                  transform: [{ scale: pressed ? 0.98 : 1 }],
                },
              ]}
            >
              {loading ? (
                <ActivityIndicator color="#ffffff" />
              ) : (
                <>
                  <IconSymbol name="wand.and.stars" size={20} color="#ffffff" />
                  <Text style={{ color: "#ffffff", fontWeight: "700", fontSize: 15 }}>
                    توليد {form.quantity} كود
                  </Text>
                </>
              )}
            </Pressable>
          </ScrollView>
        ) : (
          <View style={{ flex: 1, paddingHorizontal: 16 }}>
            <View
              style={{
                backgroundColor: colors.surface,
                borderRadius: 14,
                padding: 14,
                marginBottom: 12,
                borderWidth: 1,
                borderColor: colors.success,
                borderLeftWidth: 4,
                borderLeftColor: colors.success,
                flexDirection: "row-reverse",
                alignItems: "center",
                gap: 10,
              }}
            >
              <IconSymbol name="checkmark.circle.fill" size={24} color={colors.success} />
              <View style={{ flex: 1 }}>
                <Text
                  style={{
                    color: colors.success,
                    fontWeight: "700",
                    fontSize: 14,
                    textAlign: "right",
                  }}
                >
                  تم التوليد بنجاح!
                </Text>
                <Text
                  style={{
                    color: colors.muted,
                    fontSize: 12,
                    marginTop: 2,
                    textAlign: "right",
                  }}
                >
                  {generated.length} كود جاهز للاستخدام
                </Text>
              </View>
            </View>

            <View
              style={{
                flexDirection: "row-reverse",
                gap: 8,
                marginBottom: 12,
              }}
            >
              <Pressable
                onPress={handleCopyAll}
                style={({ pressed }) => [
                  {
                    flex: 1,
                    backgroundColor: colors.primary,
                    paddingVertical: 12,
                    borderRadius: 12,
                    alignItems: "center",
                    flexDirection: "row",
                    justifyContent: "center",
                    gap: 6,
                    opacity: pressed ? 0.85 : 1,
                  },
                ]}
              >
                <IconSymbol name="doc.on.doc" size={18} color="#ffffff" />
                <Text style={{ color: "#ffffff", fontWeight: "700", fontSize: 13 }}>
                  نسخ الكل
                </Text>
              </Pressable>
              <Pressable
                onPress={() => {
                  setGenerated([]);
                  setForm({ quantity: "10", validity: "7d", type: "6digit" });
                }}
                style={({ pressed }) => [
                  {
                    flex: 1,
                    backgroundColor: colors.surface,
                    paddingVertical: 12,
                    borderRadius: 12,
                    alignItems: "center",
                    borderWidth: 1,
                    borderColor: colors.border,
                    opacity: pressed ? 0.85 : 1,
                  },
                ]}
              >
                <Text style={{ color: colors.foreground, fontWeight: "700", fontSize: 13 }}>
                  توليد جديد
                </Text>
              </Pressable>
            </View>

            <FlatList
              data={generated}
              keyExtractor={(item) => item.code}
              renderItem={renderCodeItem}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{ paddingBottom: 20 }}
            />
          </View>
        )}
      </KeyboardAvoidingView>
    </ScreenContainer>
  );
}

import React, { useCallback, useEffect, useState } from "react";
import {
  Alert,
  FlatList,
  Modal,
  Platform,
  Pressable,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useFocusEffect } from "expo-router";
import * as Haptics from "expo-haptics";

import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";
import {
  addSavedRadar,
  deleteSavedRadar,
  getSavedRadars,
  type SavedRadar,
} from "@/lib/storage";

export default function SavedScreen() {
  const colors = useColors();
  const [radars, setRadars] = useState<SavedRadar[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState<{
    name: string;
    type: "wifi" | "bluetooth" | "other";
    mac: string;
    app: string;
    description: string;
  }>({ name: "", type: "wifi", mac: "", app: "", description: "" });

  const loadData = useCallback(async () => {
    const list = await getSavedRadars();
    setRadars(list);
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData]),
  );

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleAdd = async () => {
    if (!form.name.trim()) {
      Alert.alert("بيانات ناقصة", "يرجى إدخال اسم الرادار");
      return;
    }
    const newRadar: SavedRadar = {
      id: `radar_${Date.now()}`,
      name: form.name.trim(),
      type: form.type,
      macAddress: form.mac.trim() || undefined,
      associatedApp: form.app.trim() || undefined,
      description: form.description.trim() || undefined,
      addedAt: Date.now(),
    };
    await addSavedRadar(newRadar);
    if (Platform.OS !== "web") {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
    setForm({ name: "", type: "wifi", mac: "", app: "", description: "" });
    setModalOpen(false);
    loadData();
  };

  const handleDelete = (radar: SavedRadar) => {
    Alert.alert("حذف الرادار", `هل تريد حذف "${radar.name}"؟`, [
      { text: "إلغاء", style: "cancel" },
      {
        text: "حذف",
        style: "destructive",
        onPress: async () => {
          await deleteSavedRadar(radar.id);
          loadData();
        },
      },
    ]);
  };

  const renderItem = ({ item }: { item: SavedRadar }) => {
    const iconColor =
      item.type === "wifi" ? colors.primary : item.type === "bluetooth" ? "#42A5F5" : colors.warning;
    const iconName =
      item.type === "wifi"
        ? "wifi"
        : item.type === "bluetooth"
          ? "bluetooth"
          : "antenna.radiowaves.left.and.right";
    return (
      <View
        style={{
          backgroundColor: colors.surface,
          borderRadius: 14,
          padding: 14,
          marginBottom: 10,
          borderWidth: 1,
          borderColor: colors.border,
          flexDirection: "row-reverse",
          alignItems: "center",
          gap: 12,
        }}
      >
        <View
          style={{
            width: 44,
            height: 44,
            borderRadius: 22,
            backgroundColor: `${iconColor}20`,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <IconSymbol name={iconName as never} size={22} color={iconColor} />
        </View>
        <View style={{ flex: 1 }}>
          <Text
            style={{ color: colors.foreground, fontWeight: "700", fontSize: 15, textAlign: "right" }}
            numberOfLines={1}
          >
            {item.name}
          </Text>
          {item.associatedApp ? (
            <Text
              style={{ color: colors.primary, fontSize: 12, marginTop: 2, textAlign: "right", fontWeight: "600" }}
            >
              {item.associatedApp}
            </Text>
          ) : null}
          {item.macAddress ? (
            <Text style={{ color: colors.muted, fontSize: 11, marginTop: 2, textAlign: "right" }}>
              MAC: {item.macAddress}
            </Text>
          ) : null}
          {item.description ? (
            <Text style={{ color: colors.muted, fontSize: 11, marginTop: 2, textAlign: "right" }}>
              {item.description}
            </Text>
          ) : null}
        </View>
        <TouchableOpacity
          onPress={() => handleDelete(item)}
          style={{ padding: 8 }}
        >
          <IconSymbol name="trash.fill" size={18} color={colors.error} />
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <ScreenContainer className="px-4">
      <View
        style={{
          flexDirection: "row-reverse",
          alignItems: "center",
          justifyContent: "space-between",
          paddingVertical: 12,
        }}
      >
        <View>
          <Text style={{ color: colors.muted, fontSize: 12 }}>الرادارات</Text>
          <Text style={{ color: colors.foreground, fontSize: 22, fontWeight: "800" }}>
            الشبكات المحفوظة
          </Text>
        </View>
        <Pressable
          onPress={() => setModalOpen(true)}
          style={({ pressed }) => [
            {
              backgroundColor: colors.primary,
              width: 44,
              height: 44,
              borderRadius: 22,
              alignItems: "center",
              justifyContent: "center",
              opacity: pressed ? 0.85 : 1,
            },
          ]}
        >
          <IconSymbol name="plus" size={24} color="#ffffff" />
        </Pressable>
      </View>

      {radars.length === 0 ? (
        <View
          style={{
            flex: 1,
            justifyContent: "center",
            alignItems: "center",
            paddingHorizontal: 32,
          }}
        >
          <View
            style={{
              width: 80,
              height: 80,
              borderRadius: 40,
              backgroundColor: colors.surface,
              alignItems: "center",
              justifyContent: "center",
              borderWidth: 1,
              borderColor: colors.border,
            }}
          >
            <IconSymbol name="list.bullet.rectangle" size={36} color={colors.muted} />
          </View>
          <Text
            style={{
              color: colors.foreground,
              fontSize: 16,
              fontWeight: "700",
              marginTop: 16,
              textAlign: "center",
            }}
          >
            لا توجد رادارات محفوظة
          </Text>
          <Text
            style={{
              color: colors.muted,
              fontSize: 13,
              marginTop: 6,
              textAlign: "center",
              lineHeight: 20,
            }}
          >
            اضغط على زر + في الأعلى لإضافة رادار جديد يدوياً أو قم بمسح من الشاشة الرئيسية.
          </Text>
        </View>
      ) : (
        <FlatList
          data={radars}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 20, paddingTop: 8 }}
        />
      )}

      {/* Modal إضافة */}
      <Modal
        visible={modalOpen}
        animationType="slide"
        transparent
        onRequestClose={() => setModalOpen(false)}
      >
        <View
          style={{
            flex: 1,
            backgroundColor: "rgba(0,0,0,0.5)",
            justifyContent: "flex-end",
          }}
        >
          <View
            style={{
              backgroundColor: colors.background,
              borderTopLeftRadius: 24,
              borderTopRightRadius: 24,
              padding: 20,
              paddingBottom: 32,
            }}
          >
            <View style={{ alignItems: "center", marginBottom: 16 }}>
              <View
                style={{
                  width: 40,
                  height: 4,
                  borderRadius: 2,
                  backgroundColor: colors.border,
                }}
              />
            </View>
            <Text
              style={{
                color: colors.foreground,
                fontSize: 18,
                fontWeight: "800",
                textAlign: "right",
                marginBottom: 16,
              }}
            >
              إضافة رادار جديد
            </Text>

            <Text style={{ color: colors.muted, fontSize: 12, textAlign: "right", marginBottom: 4 }}>
              اسم الرادار *
            </Text>
            <TextInput
              value={form.name}
              onChangeText={(t) => setForm({ ...form, name: t })}
              placeholder="مثال: Bayan-AP-01"
              placeholderTextColor={colors.muted}
              style={{
                backgroundColor: colors.surface,
                borderWidth: 1,
                borderColor: colors.border,
                borderRadius: 12,
                paddingHorizontal: 14,
                paddingVertical: 12,
                color: colors.foreground,
                fontSize: 15,
                textAlign: "right",
                marginBottom: 12,
              }}
            />

            <Text style={{ color: colors.muted, fontSize: 12, textAlign: "right", marginBottom: 4 }}>
              النوع
            </Text>
            <View style={{ flexDirection: "row-reverse", gap: 8, marginBottom: 12 }}>
              {(["wifi", "bluetooth", "other"] as const).map((t) => (
                <Pressable
                  key={t}
                  onPress={() => setForm({ ...form, type: t })}
                  style={{
                    flex: 1,
                    paddingVertical: 10,
                    borderRadius: 10,
                    backgroundColor: form.type === t ? colors.primary : colors.surface,
                    borderWidth: 1,
                    borderColor: form.type === t ? colors.primary : colors.border,
                    alignItems: "center",
                  }}
                >
                  <Text
                    style={{
                      color: form.type === t ? "#ffffff" : colors.foreground,
                      fontWeight: "600",
                      fontSize: 13,
                    }}
                  >
                    {t === "wifi" ? "Wi-Fi" : t === "bluetooth" ? "Bluetooth" : "أخرى"}
                  </Text>
                </Pressable>
              ))}
            </View>

            <Text style={{ color: colors.muted, fontSize: 12, textAlign: "right", marginBottom: 4 }}>
              عنوان MAC (اختياري)
            </Text>
            <TextInput
              value={form.mac}
              onChangeText={(t) => setForm({ ...form, mac: t })}
              placeholder="AA:BB:CC:DD:EE:FF"
              placeholderTextColor={colors.muted}
              autoCapitalize="characters"
              style={{
                backgroundColor: colors.surface,
                borderWidth: 1,
                borderColor: colors.border,
                borderRadius: 12,
                paddingHorizontal: 14,
                paddingVertical: 12,
                color: colors.foreground,
                fontSize: 15,
                textAlign: "right",
                marginBottom: 12,
              }}
            />

            <Text style={{ color: colors.muted, fontSize: 12, textAlign: "right", marginBottom: 4 }}>
              التطبيق المرتبط (اختياري)
            </Text>
            <TextInput
              value={form.app}
              onChangeText={(t) => setForm({ ...form, app: t })}
              placeholder="مثال: بيان للحضور"
              placeholderTextColor={colors.muted}
              style={{
                backgroundColor: colors.surface,
                borderWidth: 1,
                borderColor: colors.border,
                borderRadius: 12,
                paddingHorizontal: 14,
                paddingVertical: 12,
                color: colors.foreground,
                fontSize: 15,
                textAlign: "right",
                marginBottom: 12,
              }}
            />

            <Text style={{ color: colors.muted, fontSize: 12, textAlign: "right", marginBottom: 4 }}>
              الوصف (اختياري)
            </Text>
            <TextInput
              value={form.description}
              onChangeText={(t) => setForm({ ...form, description: t })}
              placeholder="ملاحظات حول هذا الرادار"
              placeholderTextColor={colors.muted}
              multiline
              style={{
                backgroundColor: colors.surface,
                borderWidth: 1,
                borderColor: colors.border,
                borderRadius: 12,
                paddingHorizontal: 14,
                paddingVertical: 12,
                color: colors.foreground,
                fontSize: 15,
                textAlign: "right",
                marginBottom: 16,
                minHeight: 70,
              }}
            />

            <View style={{ flexDirection: "row-reverse", gap: 10 }}>
              <Pressable
                onPress={handleAdd}
                style={({ pressed }) => [
                  {
                    flex: 1,
                    backgroundColor: colors.primary,
                    paddingVertical: 14,
                    borderRadius: 12,
                    alignItems: "center",
                    opacity: pressed ? 0.85 : 1,
                  },
                ]}
              >
                <Text style={{ color: "#ffffff", fontWeight: "700", fontSize: 15 }}>
                  حفظ
                </Text>
              </Pressable>
              <Pressable
                onPress={() => setModalOpen(false)}
                style={({ pressed }) => [
                  {
                    flex: 1,
                    backgroundColor: colors.surface,
                    paddingVertical: 14,
                    borderRadius: 12,
                    alignItems: "center",
                    borderWidth: 1,
                    borderColor: colors.border,
                    opacity: pressed ? 0.85 : 1,
                  },
                ]}
              >
                <Text style={{ color: colors.foreground, fontWeight: "700", fontSize: 15 }}>
                  إلغاء
                </Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </ScreenContainer>
  );
}

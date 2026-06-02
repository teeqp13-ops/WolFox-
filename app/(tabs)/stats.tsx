import React, { useCallback, useState } from "react";
import { ScrollView, Text, View } from "react-native";
import { useFocusEffect } from "expo-router";

import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";
import { getSavedRadars, getScanStats, getScannedNetworks } from "@/lib/storage";

function formatRelativeDate(timestamp: number | null): string {
  if (!timestamp) return "لم يتم بعد";
  const diff = Date.now() - timestamp;
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return "قبل لحظات";
  if (minutes < 60) return `قبل ${minutes} دقيقة`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `قبل ${hours} ساعة`;
  const days = Math.floor(hours / 24);
  return `قبل ${days} يوم`;
}

export default function StatsScreen() {
  const colors = useColors();
  const [stats, setStats] = useState({
    scanCount: 0,
    lastScan: null as number | null,
    totalNetworks: 0,
    savedCount: 0,
    wifi: 0,
    bluetooth: 0,
    cellular: 0,
    other: 0,
    withApp: 0,
  });

  const load = useCallback(async () => {
    const [scanStats, networks, saved] = await Promise.all([
      getScanStats(),
      getScannedNetworks(),
      getSavedRadars(),
    ]);
    setStats({
      scanCount: scanStats.count,
      lastScan: scanStats.lastScan,
      totalNetworks: networks.length,
      savedCount: saved.length,
      wifi: networks.filter((n) => n.type === "wifi").length,
      bluetooth: networks.filter((n) => n.type === "bluetooth").length,
      cellular: networks.filter((n) => n.type === "cellular").length,
      other: networks.filter((n) => n.type === "other").length,
      withApp: networks.filter((n) => !!n.associatedApp).length,
    });
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  const maxBar = Math.max(stats.wifi, stats.bluetooth, stats.cellular, stats.other, 1);

  const StatCard = ({
    icon,
    label,
    value,
    color,
  }: {
    icon: string;
    label: string;
    value: string | number;
    color: string;
  }) => (
    <View
      style={{
        flex: 1,
        backgroundColor: colors.surface,
        borderRadius: 14,
        padding: 14,
        borderWidth: 1,
        borderColor: colors.border,
        gap: 8,
      }}
    >
      <View
        style={{
          width: 36,
          height: 36,
          borderRadius: 10,
          backgroundColor: `${color}20`,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <IconSymbol name={icon as never} size={20} color={color} />
      </View>
      <Text style={{ color: colors.muted, fontSize: 12, textAlign: "right" }}>{label}</Text>
      <Text
        style={{ color: colors.foreground, fontSize: 22, fontWeight: "800", textAlign: "right" }}
      >
        {value}
      </Text>
    </View>
  );

  const BarRow = ({
    label,
    count,
    color,
  }: {
    label: string;
    count: number;
    color: string;
  }) => (
    <View style={{ marginBottom: 12 }}>
      <View
        style={{
          flexDirection: "row-reverse",
          justifyContent: "space-between",
          marginBottom: 6,
        }}
      >
        <Text style={{ color: colors.foreground, fontSize: 13, fontWeight: "600" }}>
          {label}
        </Text>
        <Text style={{ color: colors.muted, fontSize: 13 }}>{count}</Text>
      </View>
      <View
        style={{
          height: 8,
          borderRadius: 4,
          backgroundColor: colors.border,
          overflow: "hidden",
        }}
      >
        <View
          style={{
            height: 8,
            width: `${(count / maxBar) * 100}%`,
            backgroundColor: color,
            borderRadius: 4,
          }}
        />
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
          نظرة عامة
        </Text>
        <Text
          style={{
            color: colors.foreground,
            fontSize: 22,
            fontWeight: "800",
            textAlign: "right",
          }}
        >
          الإحصائيات
        </Text>
      </View>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 24 }}>
        <View style={{ flexDirection: "row-reverse", gap: 10, marginBottom: 10 }}>
          <StatCard
            icon="magnifyingglass"
            label="عمليات المسح"
            value={stats.scanCount}
            color={colors.primary}
          />
          <StatCard
            icon="antenna.radiowaves.left.and.right"
            label="إجمالي الرادارات"
            value={stats.totalNetworks}
            color="#42A5F5"
          />
        </View>
        <View style={{ flexDirection: "row-reverse", gap: 10, marginBottom: 16 }}>
          <StatCard
            icon="list.bullet.rectangle"
            label="رادارات محفوظة"
            value={stats.savedCount}
            color={colors.warning}
          />
          <StatCard
            icon="checkmark.circle.fill"
            label="تم التعرف عليها"
            value={stats.withApp}
            color={colors.success}
          />
        </View>

        {/* آخر مسح */}
        <View
          style={{
            backgroundColor: colors.surface,
            borderRadius: 14,
            padding: 16,
            borderWidth: 1,
            borderColor: colors.border,
            marginBottom: 16,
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
              backgroundColor: `${colors.primary}20`,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <IconSymbol name="clock.fill" size={22} color={colors.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ color: colors.muted, fontSize: 12, textAlign: "right" }}>
              آخر عملية مسح
            </Text>
            <Text
              style={{
                color: colors.foreground,
                fontSize: 16,
                fontWeight: "700",
                textAlign: "right",
                marginTop: 2,
              }}
            >
              {formatRelativeDate(stats.lastScan)}
            </Text>
          </View>
        </View>

        {/* توزيع الأنواع */}
        <View
          style={{
            backgroundColor: colors.surface,
            borderRadius: 14,
            padding: 16,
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
              marginBottom: 14,
            }}
          >
            التوزيع حسب النوع
          </Text>
          <BarRow label="Wi-Fi" count={stats.wifi} color={colors.primary} />
          <BarRow label="Bluetooth" count={stats.bluetooth} color="#42A5F5" />
          <BarRow label="شبكة خلوية" count={stats.cellular} color={colors.warning} />
          <BarRow label="أخرى" count={stats.other} color={colors.muted} />
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}

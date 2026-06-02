import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Platform,
  Pressable,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import * as Network from "expo-network";
import * as Haptics from "expo-haptics";

import { ScreenContainer } from "@/components/screen-container";
import { RadarSweep } from "@/components/radar-sweep";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";
import {
  addScannedNetwork,
  getScannedNetworks,
  incrementScanCount,
  type ScannedNetwork,
} from "@/lib/storage";
import { matchKnownRadar, SAMPLE_RADARS } from "@/lib/known-radars";

type ScanState = "idle" | "scanning" | "done";

function getNetworkLabel(type: Network.NetworkStateType | undefined): string {
  if (!type) return "غير معروف";
  switch (type) {
    case Network.NetworkStateType.WIFI:
      return "Wi-Fi";
    case Network.NetworkStateType.BLUETOOTH:
      return "Bluetooth";
    case Network.NetworkStateType.CELLULAR:
      return "شبكة خلوية";
    case Network.NetworkStateType.ETHERNET:
      return "Ethernet";
    case Network.NetworkStateType.VPN:
      return "VPN";
    case Network.NetworkStateType.NONE:
      return "غير متصل";
    default:
      return "أخرى";
  }
}

function formatRelativeTime(timestamp: number): string {
  const diff = Date.now() - timestamp;
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return "الآن";
  if (minutes < 60) return `قبل ${minutes} د`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `قبل ${hours} س`;
  const days = Math.floor(hours / 24);
  return `قبل ${days} يوم`;
}

export default function RadarScannerScreen() {
  const colors = useColors();
  const [scanState, setScanState] = useState<ScanState>("idle");
  const [currentNetwork, setCurrentNetwork] = useState<{
    type: string;
    ip: string;
    isConnected: boolean;
    isInternetReachable: boolean;
  } | null>(null);
  const [networks, setNetworks] = useState<ScannedNetwork[]>([]);
  const [scanCount, setScanCount] = useState(0);

  // تحميل الشبكات المحفوظة عند الفتح
  useEffect(() => {
    (async () => {
      const list = await getScannedNetworks();
      setNetworks(list);
    })();
  }, []);

  const performScan = async () => {
    setScanState("scanning");
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }

    try {
      // انتظر لمحاكاة المسح
      await new Promise((r) => setTimeout(r, 2500));

      // جلب حالة الشبكة الفعلية
      const state = await Network.getNetworkStateAsync();
      let ip = "0.0.0.0";
      try {
        ip = await Network.getIpAddressAsync();
      } catch {
        ip = "0.0.0.0";
      }

      const typeLabel = getNetworkLabel(state.type);
      setCurrentNetwork({
        type: typeLabel,
        ip,
        isConnected: state.isConnected ?? false,
        isInternetReachable: state.isInternetReachable ?? false,
      });

      // إضافة الشبكة المرصودة
      const networkType: ScannedNetwork["type"] =
        state.type === Network.NetworkStateType.WIFI
          ? "wifi"
          : state.type === Network.NetworkStateType.BLUETOOTH
            ? "bluetooth"
            : state.type === Network.NetworkStateType.CELLULAR
              ? "cellular"
              : "other";

      const networkName =
        networkType === "wifi"
          ? `Wi-Fi (${ip})`
          : networkType === "bluetooth"
            ? "Bluetooth"
            : networkType === "cellular"
              ? "شبكة خلوية"
              : "شبكة غير معروفة";

      const matched = matchKnownRadar(networkName) ?? matchKnownRadar(ip);

      const newNetwork: ScannedNetwork = {
        id: `${networkType}_${ip}_${Date.now()}`,
        name: networkName,
        type: networkType,
        ipAddress: ip,
        scannedAt: Date.now(),
        isInternetReachable: state.isInternetReachable ?? false,
        associatedApp: matched?.app,
      };
      await addScannedNetwork(newNetwork);

      // إضافة عينات من رادارات معروفة (محاكاة مسح موسع)
      const sampleSubset = SAMPLE_RADARS.slice(0, 3 + Math.floor(Math.random() * 3));
      for (const s of sampleSubset) {
        await addScannedNetwork({
          id: `sample_${s.name}_${Date.now()}`,
          name: s.name,
          type: s.type,
          associatedApp: s.app,
          scannedAt: Date.now(),
        });
      }

      const count = await incrementScanCount();
      setScanCount(count);
      const updated = await getScannedNetworks();
      setNetworks(updated);

      if (Platform.OS !== "web") {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
      setScanState("done");
    } catch (e) {
      setScanState("idle");
    }
  };

  const renderNetworkItem = ({ item }: { item: ScannedNetwork }) => {
    const iconName: "wifi" | "bluetooth" | "antenna.radiowaves.left.and.right" =
      item.type === "wifi"
        ? "wifi"
        : item.type === "bluetooth"
          ? "bluetooth"
          : "antenna.radiowaves.left.and.right";
    const iconColor =
      item.type === "wifi"
        ? colors.primary
        : item.type === "bluetooth"
          ? "#42A5F5"
          : colors.warning;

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
            style={{
              color: colors.foreground,
              fontWeight: "700",
              fontSize: 15,
              textAlign: "right",
            }}
            numberOfLines={1}
          >
            {item.name}
          </Text>
          {item.associatedApp ? (
            <Text
              style={{
                color: colors.primary,
                fontSize: 12,
                marginTop: 2,
                textAlign: "right",
                fontWeight: "600",
              }}
            >
              {item.associatedApp}
            </Text>
          ) : null}
          <Text
            style={{
              color: colors.muted,
              fontSize: 11,
              marginTop: 2,
              textAlign: "right",
            }}
          >
            {formatRelativeTime(item.scannedAt)}
            {item.ipAddress ? ` • ${item.ipAddress}` : ""}
          </Text>
        </View>
      </View>
    );
  };

  return (
    <ScreenContainer className="px-4">
      {/* رأس الشاشة */}
      <View
        style={{
          flexDirection: "row-reverse",
          alignItems: "center",
          justifyContent: "space-between",
          paddingVertical: 12,
        }}
      >
        <View>
          <Text style={{ color: colors.muted, fontSize: 12 }}>كاشف الشبكات</Text>
          <Text
            style={{
              color: colors.foreground,
              fontSize: 22,
              fontWeight: "800",
            }}
          >
            ماسح الرادار
          </Text>
        </View>
        <View
          style={{
            backgroundColor: colors.surface,
            paddingHorizontal: 12,
            paddingVertical: 8,
            borderRadius: 20,
            borderWidth: 1,
            borderColor: colors.border,
            flexDirection: "row-reverse",
            alignItems: "center",
            gap: 6,
          }}
        >
          <View
            style={{
              width: 8,
              height: 8,
              borderRadius: 4,
              backgroundColor: scanState === "scanning" ? colors.warning : colors.success,
            }}
          />
          <Text style={{ color: colors.foreground, fontSize: 12, fontWeight: "600" }}>
            {scanState === "scanning" ? "جاري المسح" : "جاهز"}
          </Text>
        </View>
      </View>

      {/* الرادار */}
      <View style={{ alignItems: "center", paddingVertical: 12 }}>
        <Pressable
          onPress={scanState === "scanning" ? undefined : performScan}
          disabled={scanState === "scanning"}
          style={({ pressed }) => [
            {
              transform: [{ scale: pressed ? 0.97 : 1 }],
            },
          ]}
        >
          <RadarSweep size={250} active={scanState === "scanning"} />
        </Pressable>
        <Text
          style={{
            color: colors.foreground,
            fontSize: 15,
            fontWeight: "600",
            marginTop: 8,
            textAlign: "center",
          }}
        >
          {scanState === "scanning"
            ? "جارٍ البحث عن الرادارات..."
            : scanState === "done"
              ? "اضغط لإعادة المسح"
              : "اضغط على الرادار للبدء"}
        </Text>

        {currentNetwork && scanState === "done" && (
          <View
            style={{
              marginTop: 12,
              backgroundColor: colors.surface,
              paddingHorizontal: 16,
              paddingVertical: 12,
              borderRadius: 14,
              borderWidth: 1,
              borderColor: colors.border,
              flexDirection: "row-reverse",
              gap: 16,
              alignItems: "center",
            }}
          >
            <View style={{ alignItems: "center" }}>
              <Text style={{ color: colors.muted, fontSize: 11 }}>النوع</Text>
              <Text
                style={{ color: colors.primary, fontWeight: "700", fontSize: 14, marginTop: 2 }}
              >
                {currentNetwork.type}
              </Text>
            </View>
            <View style={{ width: 1, height: 30, backgroundColor: colors.border }} />
            <View style={{ alignItems: "center" }}>
              <Text style={{ color: colors.muted, fontSize: 11 }}>IP</Text>
              <Text
                style={{
                  color: colors.foreground,
                  fontWeight: "700",
                  fontSize: 13,
                  marginTop: 2,
                }}
              >
                {currentNetwork.ip}
              </Text>
            </View>
            <View style={{ width: 1, height: 30, backgroundColor: colors.border }} />
            <View style={{ alignItems: "center" }}>
              <Text style={{ color: colors.muted, fontSize: 11 }}>الإنترنت</Text>
              <Text
                style={{
                  color: currentNetwork.isInternetReachable ? colors.success : colors.error,
                  fontWeight: "700",
                  fontSize: 13,
                  marginTop: 2,
                }}
              >
                {currentNetwork.isInternetReachable ? "متاح" : "مغلق"}
              </Text>
            </View>
          </View>
        )}
      </View>

      {/* قائمة الرادارات المكتشفة */}
      <View style={{ flex: 1, marginTop: 8 }}>
        <View
          style={{
            flexDirection: "row-reverse",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: 10,
          }}
        >
          <Text
            style={{ color: colors.foreground, fontWeight: "700", fontSize: 16 }}
          >
            الرادارات المكتشفة
          </Text>
          <Text style={{ color: colors.muted, fontSize: 12 }}>
            {networks.length} عنصر
          </Text>
        </View>
        {networks.length === 0 ? (
          <View
            style={{
              backgroundColor: colors.surface,
              padding: 24,
              borderRadius: 14,
              alignItems: "center",
              borderWidth: 1,
              borderColor: colors.border,
              borderStyle: "dashed",
            }}
          >
            <IconSymbol name="magnifyingglass" size={32} color={colors.muted} />
            <Text
              style={{
                color: colors.muted,
                fontSize: 14,
                marginTop: 8,
                textAlign: "center",
              }}
            >
              لم يتم اكتشاف رادارات بعد
              {"\n"}اضغط على زر المسح للبدء
            </Text>
          </View>
        ) : (
          <FlatList
            data={networks}
            keyExtractor={(item) => item.id}
            renderItem={renderNetworkItem}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: 20 }}
          />
        )}
      </View>
    </ScreenContainer>
  );
}

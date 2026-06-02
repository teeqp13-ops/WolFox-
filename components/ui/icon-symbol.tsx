// Fallback for using MaterialIcons on Android and web.

import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { SymbolWeight, SymbolViewProps } from "expo-symbols";
import { ComponentProps } from "react";
import { OpaqueColorValue, type StyleProp, type TextStyle } from "react-native";

type IconMapping = Partial<Record<SymbolViewProps["name"], ComponentProps<typeof MaterialIcons>["name"]>>;
type IconSymbolName = keyof typeof MAPPING;

const MAPPING = {
  "house.fill": "home",
  "paperplane.fill": "send",
  "chevron.left.forwardslash.chevron.right": "code",
  "chevron.right": "chevron-right",
  "chevron.left": "chevron-left",
  "dot.radiowaves.left.and.right": "wifi-tethering",
  "list.bullet.rectangle": "list-alt",
  "chart.bar.fill": "bar-chart",
  "person.circle.fill": "account-circle",
  "wifi": "wifi",
  "bluetooth": "bluetooth",
  "lock.fill": "lock",
  "key.fill": "vpn-key",
  "plus": "add",
  "trash.fill": "delete",
  "doc.on.doc": "content-copy",
  "checkmark.circle.fill": "check-circle",
  "xmark.circle.fill": "cancel",
  "arrow.right": "arrow-forward",
  "arrow.left": "arrow-back",
  "gear": "settings",
  "shield.fill": "shield",
  "antenna.radiowaves.left.and.right": "settings-input-antenna",
  "magnifyingglass": "search",
  "info.circle.fill": "info",
  "exclamationmark.triangle.fill": "warning",
  "eye.fill": "visibility",
  "eye.slash.fill": "visibility-off",
  "arrow.right.square.fill": "logout",
  "square.and.arrow.up": "share",
  "wand.and.stars": "auto-fix-high",
  "clock.fill": "access-time-filled",
  "person.fill": "person",
  "lock.open.fill": "lock-open",
  "power": "power-settings-new",
} as IconMapping;

export function IconSymbol({
  name,
  size = 24,
  color,
  style,
}: {
  name: IconSymbolName;
  size?: number;
  color: string | OpaqueColorValue;
  style?: StyleProp<TextStyle>;
  weight?: SymbolWeight;
}) {
  return <MaterialIcons color={color} size={size} name={MAPPING[name]} style={style} />;
}

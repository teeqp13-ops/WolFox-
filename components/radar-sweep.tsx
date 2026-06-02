import React, { useEffect } from "react";
import { View } from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  Easing,
  cancelAnimation,
} from "react-native-reanimated";
import Svg, { Circle, Line, Defs, RadialGradient, Stop, G } from "react-native-svg";

import { useColors } from "@/hooks/use-colors";

interface RadarSweepProps {
  size?: number;
  active?: boolean;
}

/**
 * مكون رسومي للرادار مع شعاع دوّار ودوائر متحدة المركز ونقاط ضوئية.
 */
export function RadarSweep({ size = 280, active = true }: RadarSweepProps) {
  const colors = useColors();
  const rotation = useSharedValue(0);
  const pulse = useSharedValue(0);

  useEffect(() => {
    if (active) {
      rotation.value = withRepeat(
        withTiming(360, { duration: 3000, easing: Easing.linear }),
        -1,
        false,
      );
      pulse.value = withRepeat(
        withTiming(1, { duration: 2000, easing: Easing.out(Easing.ease) }),
        -1,
        false,
      );
    } else {
      cancelAnimation(rotation);
      cancelAnimation(pulse);
    }
    return () => {
      cancelAnimation(rotation);
      cancelAnimation(pulse);
    };
  }, [active, rotation, pulse]);

  const sweepStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${rotation.value}deg` }],
  }));

  const pulseStyle = useAnimatedStyle(() => ({
    opacity: 1 - pulse.value,
    transform: [{ scale: 0.5 + pulse.value * 0.5 }],
  }));

  const center = size / 2;
  const radii = [size * 0.18, size * 0.32, size * 0.45];

  return (
    <View
      style={{
        width: size,
        height: size,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {/* نبض دائري متوسع */}
      <Animated.View
        style={[
          {
            position: "absolute",
            width: size,
            height: size,
            borderRadius: size / 2,
            borderWidth: 2,
            borderColor: colors.primary,
          },
          pulseStyle,
        ]}
      />

      {/* الدوائر الثابتة */}
      <Svg width={size} height={size} style={{ position: "absolute" }}>
        {radii.map((r, i) => (
          <Circle
            key={i}
            cx={center}
            cy={center}
            r={r}
            stroke={colors.primary}
            strokeWidth={1}
            strokeOpacity={0.3}
            fill="transparent"
          />
        ))}
        {/* خطوط مرجعية */}
        <Line
          x1={center}
          y1={center - size * 0.45}
          x2={center}
          y2={center + size * 0.45}
          stroke={colors.primary}
          strokeWidth={0.5}
          strokeOpacity={0.25}
        />
        <Line
          x1={center - size * 0.45}
          y1={center}
          x2={center + size * 0.45}
          y2={center}
          stroke={colors.primary}
          strokeWidth={0.5}
          strokeOpacity={0.25}
        />
      </Svg>

      {/* الشعاع الدوّار */}
      <Animated.View
        style={[
          {
            position: "absolute",
            width: size,
            height: size,
          },
          sweepStyle,
        ]}
      >
        <Svg width={size} height={size}>
          <Defs>
            <RadialGradient id="sweepGrad" cx="50%" cy="50%" r="50%">
              <Stop offset="0%" stopColor={colors.primary} stopOpacity={0.9} />
              <Stop offset="100%" stopColor={colors.primary} stopOpacity={0} />
            </RadialGradient>
          </Defs>
          <G>
            {/* شريحة الشعاع */}
            <Circle
              cx={center}
              cy={center}
              r={size * 0.45}
              fill="url(#sweepGrad)"
              opacity={0.5}
              clipPath="url(#clip)"
            />
            {/* خط الشعاع */}
            <Line
              x1={center}
              y1={center}
              x2={center}
              y2={center - size * 0.45}
              stroke={colors.primary}
              strokeWidth={2}
              strokeOpacity={1}
            />
          </G>
        </Svg>
      </Animated.View>

      {/* نقطة المركز */}
      <View
        style={{
          width: 12,
          height: 12,
          borderRadius: 6,
          backgroundColor: colors.primary,
          shadowColor: colors.primary,
          shadowOpacity: 1,
          shadowRadius: 8,
          elevation: 8,
        }}
      />
    </View>
  );
}

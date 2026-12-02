import { useEffect, useState } from 'react';
import { View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { Animated } from 'react-native';

interface Props {
  fraction: number; // 0..1
  color: string;
  value: string;
  unit: string;
  size?: number;
  textColor: string;
  dimColor: string;
}

export function RingGauge({ fraction, color, value, unit, size = 108, textColor, dimColor }: Props) {
  const clamped = Math.min(1, Math.max(0, fraction));
  const stroke = 8;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const [progress] = useState(() => new Animated.Value(0));

  useEffect(() => {
    Animated.timing(progress, {
      toValue: clamped,
      duration: 800,
      useNativeDriver: false,
    }).start();
  }, [clamped]);

  const strokeDashoffset = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [c, c * (1 - clamped)],
  });

  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size}>
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={dimColor}
          strokeWidth={stroke}
          fill="none"
        />
        <AnimatedCircle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={color}
          strokeWidth={stroke}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={strokeDashoffset}
          rotation="-90"
          origin={`${size / 2}, ${size / 2}`}
        />
      </Svg>
      <View style={{ position: 'absolute', alignItems: 'center' }}>
        <Animated.Text style={{ color: textColor, fontSize: 20, fontWeight: '800' }}>
          {value}
        </Animated.Text>
        <Animated.Text style={{ color: dimColor, fontSize: 11, fontWeight: '600' }}>
          {unit}
        </Animated.Text>
      </View>
    </View>
  );
}

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

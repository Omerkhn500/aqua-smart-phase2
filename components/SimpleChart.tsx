import { useMemo } from 'react';
import { View, StyleSheet, Text, Dimensions } from 'react-native';
import Svg, { Polyline, Line, Circle as SvgCircle } from 'react-native-svg';

interface Props {
  data: number[];
  color: string;
  dimColor: string;
  limit?: number;
  band?: [number, number];
}

// Lightweight line chart with threshold line/band, no external chart library.
export function SimpleChart({ data, color, dimColor, limit, band }: Props) {
  const width = Dimensions.get('window').width - 64;
  const height = 120;
  const pad = 6;

  const { points, min, max } = useMemo(() => {
    const values = [...data, ...(limit !== undefined ? [limit] : []), ...(band ?? [])];
    let min = Math.min(...values);
    let max = Math.max(...values);
    const span = max - min || 1;
    min -= span * 0.08;
    max += span * 0.08;
    const pts = data.map((v, i) => {
      const x = pad + (i / Math.max(1, data.length - 1)) * (width - pad * 2);
      const y = height - pad - ((v - min) / (max - min)) * (height - pad * 2);
      return `${x},${y}`;
    });
    return { points: pts.join(' '), min, max };
  }, [data, limit, band, width]);

  const toY = (v: number) => height - pad - ((v - min) / (max - min)) * (height - pad * 2);

  return (
    <View style={{ width: '100%', height }}>
      <Svg width={width} height={height}>
        {band && (
          <>
            <Line x1={pad} x2={width - pad} y1={toY(band[1])} y2={toY(band[1])} stroke={dimColor} strokeWidth={1} strokeDasharray="4 4" />
            <Line x1={pad} x2={width - pad} y1={toY(band[0])} y2={toY(band[0])} stroke={dimColor} strokeWidth={1} strokeDasharray="4 4" />
          </>
        )}
        {limit !== undefined && !band && (
          <Line x1={pad} x2={width - pad} y1={toY(limit)} y2={toY(limit)} stroke={dimColor} strokeWidth={1} strokeDasharray="4 4" />
        )}
        <Polyline points={points} fill="none" stroke={color} strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" />
        {data.length > 0 && (
          <SvgCircle
            cx={pad + (width - pad * 2)}
            cy={toY(data[data.length - 1])}
            r={4}
            fill={color}
          />
        )}
      </Svg>
    </View>
  );
}

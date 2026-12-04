import { View } from "react-native";
import Svg, { Path } from "react-native-svg";

export type DonutSegment = { key: string; value: number; color: string };

/** Degrees left empty between slices, like the white gaps in Figma D1. */
const GAP_DEGREES = 2.5;

/** Start angle and sweep (degrees, clockwise from 12 o'clock) of each visible slice. */
export function sliceAngles(segments: DonutSegment[]) {
  const visible = segments.filter((segment) => segment.value > 0);
  const total = visible.reduce((sum, segment) => sum + segment.value, 0);
  const gap = visible.length > 1 ? GAP_DEGREES : 0;
  const sweeps = visible.map((segment) => (segment.value / total) * 360);
  return visible.map((segment, index) => {
    const start = sweeps.slice(0, index).reduce((sum, sweep) => sum + sweep, 0);
    return { segment, start: start + gap / 2, sweep: Math.max(sweeps[index] - gap, 0.5) };
  });
}

function point(center: number, radius: number, degrees: number) {
  const radians = ((degrees - 90) * Math.PI) / 180;
  return `${(center + radius * Math.cos(radians)).toFixed(3)} ${(center + radius * Math.sin(radians)).toFixed(3)}`;
}

/** SVG arc along the ring's centre line; a full circle is split in two because one arc cannot close on itself. */
function arcPath(center: number, radius: number, start: number, sweep: number): string {
  if (sweep >= 359.99) {
    return `M ${point(center, radius, 0)} A ${radius} ${radius} 0 1 1 ${point(center, radius, 180)} A ${radius} ${radius} 0 1 1 ${point(center, radius, 360)}`;
  }
  const largeArc = sweep > 180 ? 1 : 0;
  return `M ${point(center, radius, start)} A ${radius} ${radius} 0 ${largeArc} 1 ${point(center, radius, start + sweep)}`;
}

/**
 * Figma D1 donut. Decorative: the legend next to it carries every category,
 * percentage and amount as text, so it is hidden from screen readers.
 */
export function DonutChart({ segments, size = 124, thickness = 22 }: { segments: DonutSegment[]; size?: number; thickness?: number }) {
  const center = size / 2;
  const radius = (size - thickness) / 2;
  return (
    <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ width: size, height: size }}>
      <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        {sliceAngles(segments).map(({ segment, start, sweep }) => (
          <Path key={segment.key} d={arcPath(center, radius, start, sweep)} stroke={segment.color} strokeWidth={thickness} fill="none" />
        ))}
      </Svg>
    </View>
  );
}

import React, { useEffect } from "react";
import { useWindowDimensions } from "react-native";
import Animated, {
  useSharedValue,
  withSpring,
  useAnimatedProps,
} from "react-native-reanimated";
import Svg, { Path, Circle, Text as SvgText } from "react-native-svg";
import { colors, spacing } from "@/constants/avishu-theme";

const AnimatedPath = Animated.createAnimatedComponent(Path);

const AMP = 7;
const SVG_H = 66;
const THREAD_Y = 20;
const LABEL_Y = 52;

export type TrackerStatus =
  | "placed"
  | "confirmed"
  | "in_production"
  | "done";

const LABELS: Record<TrackerStatus, string> = {
  placed: "ОФОРМЛЕН",
  confirmed: "ПРИНЯТ",
  in_production: "В ПОШИВЕ",
  done: "ГОТОВО",
};

// --- Path math ---------------------------------------------------------------

type Segment = {
  x0: number; y0: number;
  cx: number; cy: number;
  x1: number; y1: number;
};

function buildSegments(stageX: number[], y: number, amp: number): Segment[] {
  return stageX.slice(1).map((x2, i) => {
    const x1 = stageX[i];
    const mx = (x1 + x2) / 2;
    return { x0: x1, y0: y, cx: mx, cy: y + (i % 2 === 0 ? -amp : amp), x1: x2, y1: y };
  });
}

/** Numerically integrates quadratic bezier length (~0.05% error at 20 steps). */
function bezierLen(seg: Segment, steps = 20): number {
  const { x0, y0, cx, cy, x1, y1 } = seg;
  let len = 0, px = x0, py = y0;
  for (let i = 1; i <= steps; i++) {
    const t = i / steps, mt = 1 - t;
    const x = mt * mt * x0 + 2 * mt * t * cx + t * t * x1;
    const y = mt * mt * y0 + 2 * mt * t * cy + t * t * y1;
    len += Math.sqrt((x - px) ** 2 + (y - py) ** 2);
    px = x; py = y;
  }
  return len;
}

function buildPath(segs: Segment[]): string {
  if (!segs.length) return "";
  let d = `M ${segs[0].x0},${segs[0].y0}`;
  for (const s of segs) d += ` Q ${s.cx},${s.cy} ${s.x1},${s.y1}`;
  return d;
}

// --- Component ---------------------------------------------------------------

export function ThreadTracker({
  statuses,
  currentStatus,
}: {
  statuses: readonly TrackerStatus[];
  currentStatus: string;
}) {
  const { width: screenW } = useWindowDimensions();
  const W = screenW - spacing.sm * 2;
  const n = statuses.length;

  const stageX = statuses.map((_, i) => (W / (n - 1)) * i);
  const segments = buildSegments(stageX, THREAD_Y, AMP);
  const segLengths = segments.map(bezierLen);
  const totalLen = segLengths.reduce((a, b) => a + b, 0);
  const pathD = buildPath(segments);

  const currentIndex = Math.max(0, statuses.indexOf(currentStatus as TrackerStatus));

  // Normalized 0→1 progress. The worklet reads totalLen from its closure
  // on every render, so it's always correct even if totalLen changes.
  const targetProgress = n > 1 ? currentIndex / (n - 1) : 0;
  const progress = useSharedValue(targetProgress);

  useEffect(() => {
    progress.value = withSpring(targetProgress, {
      mass: 0.5,
      stiffness: 55,
      damping: 12,
    });
  }, [targetProgress]);

  const animatedProps = useAnimatedProps(() => ({
    // totalLen captured from closure — always fresh on re-render
    strokeDashoffset: totalLen * (1 - progress.value),
  }));

  if (totalLen === 0) return null;

  return (
    <Svg width={W} height={SVG_H}>
      {/* Background thread */}
      <Path
        d={pathD}
        stroke={colors.gray300}
        strokeWidth={1.5}
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Animated foreground thread */}
      <AnimatedPath
        d={pathD}
        stroke={colors.black}
        strokeWidth={1.5}
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray={`${totalLen} ${totalLen}`}
        animatedProps={animatedProps}
      />

      {/* Stage markers */}
      {statuses.map((s, i) => {
        const isPast = i < currentIndex;
        const isCurrent = i === currentIndex;
        const isFuture = i > currentIndex;
        const x = stageX[i];

        return (
          <React.Fragment key={s}>
            {/* Halo on current stage only */}
            {isCurrent && (
              <Circle
                cx={x} cy={THREAD_Y} r={9}
                fill="none"
                stroke={colors.black}
                strokeWidth={0.6}
                opacity={0.18}
              />
            )}

            <Circle
              cx={x}
              cy={THREAD_Y}
              r={isCurrent ? 5 : isPast ? 3.5 : 3}
              fill={isFuture ? colors.white : colors.black}
              stroke={isFuture ? colors.gray300 : colors.black}
              strokeWidth={1.2}
            />

            <SvgText
              x={x}
              y={LABEL_Y}
              textAnchor={i === 0 ? "start" : i === n - 1 ? "end" : "middle"}
              fontSize={7}
              fontWeight={isCurrent ? "700" : isPast ? "400" : "400"}
              fill={isCurrent ? colors.black : isPast ? colors.gray500 : colors.gray300}
              letterSpacing={0.8}
            >
              {LABELS[s]}
            </SvgText>
          </React.Fragment>
        );
      })}
    </Svg>
  );
}

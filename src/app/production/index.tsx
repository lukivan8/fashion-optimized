import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
} from "react-native";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { Doc } from "../../../convex/_generated/dataModel";
import { colors, spacing, borderRadius, borderWidth } from "@/constants/avishu-theme";

function useClock() {
  const [time, setTime] = useState(() =>
    new Date().toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" }),
  );
  useEffect(() => {
    const t = setInterval(() => {
      setTime(new Date().toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" }));
    }, 10_000);
    return () => clearInterval(t);
  }, []);
  return time;
}

export default function ProductionScreen() {
  const completeOrder = useMutation(api.orders.completeOrder);
  const clock = useClock();

  const orders = useQuery(api.orders.getOrdersByStatus, {
    status: "in_production",
  });

  if (!orders) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={colors.black} />
      </View>
    );
  }

  const [active, ...queue] = orders;

  if (!active) {
    return (
      <View style={styles.center}>
        <Text style={styles.idleTitle}>ЦЕХ СВОБОДЕН</Text>
        <Text style={styles.idleSub}>Нет заказов в пошиве</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>ЦЕХ AVISHU</Text>
        <Text style={styles.headerTime}>{clock}</Text>
      </View>

      <Text style={styles.queueLabel}>ОЧЕРЕДЬ НА ПОШИВ</Text>

      {/* Active task */}
      <View style={styles.activeCard}>
        <Text style={styles.activeCardLabel}>АКТИВНАЯ ЗАДАЧА</Text>
        <Text style={styles.activeProductName}>{active.productName}</Text>
        {active.autoAccepted && (
          <Text style={styles.rtsTag}>READY-TO-STITCH</Text>
        )}
        <Text style={styles.activePrice}>
          {(active.price ?? 0).toLocaleString("ru-KZ")} ₸
        </Text>

        {active.measurements && (
          <MeasurementsBlock measurements={active.measurements} />
        )}

        <TouchableOpacity
          style={styles.completeBtn}
          onPress={() => completeOrder({ orderId: active._id })}
          activeOpacity={0.8}
        >
          <Text style={styles.completeBtnText}>ЗАВЕРШИТЬ ПОШИВ</Text>
        </TouchableOpacity>
      </View>

      {/* Queue */}
      {queue.length > 0 && (
        <View style={styles.queue}>
          <Text style={styles.queueHeader}>СЛЕДУЮЩИЕ В ОЧЕРЕДИ</Text>
          <View style={styles.queueDivider} />
          {queue.map((order) => (
            <QueueRow key={order._id} order={order} />
          ))}
        </View>
      )}
    </View>
  );
}

type Measurements = NonNullable<Doc<"orders">["measurements"]>;

function MeasurementsBlock({ measurements: m }: { measurements: Measurements }) {
  const hasCustom = m.height || m.chest || m.waist || m.hips || m.notes;
  return (
    <View style={styles.measureBlock}>
      <Text style={styles.measureTitle}>МЕРКИ</Text>
      {m.size && (
        <Text style={styles.measureSize}>{m.size}</Text>
      )}
      {hasCustom && (
        <View style={styles.measureGrid}>
          {m.height && <MeasureCell label="РОСТ" value={`${m.height} см`} />}
          {m.chest && <MeasureCell label="ГРУДЬ" value={`${m.chest} см`} />}
          {m.waist && <MeasureCell label="ТАЛИЯ" value={`${m.waist} см`} />}
          {m.hips && <MeasureCell label="БЁДРА" value={`${m.hips} см`} />}
        </View>
      )}
      {m.notes && (
        <Text style={styles.measureNotes}>{m.notes}</Text>
      )}
    </View>
  );
}

function MeasureCell({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.measureCell}>
      <Text style={styles.measureLabel}>{label}</Text>
      <Text style={styles.measureValue}>{value}</Text>
    </View>
  );
}

function QueueRow({ order }: { order: Doc<"orders"> }) {
  return (
    <View style={styles.queueRow}>
      <Text style={styles.queueName}>{order.productName}</Text>
      <Text style={styles.queuePrice}>
        {(order.price ?? 0).toLocaleString("ru-KZ")} ₸
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.black,
    padding: spacing.sm,
    gap: spacing.sm,
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: colors.black,
    gap: spacing.xs,
  },
  idleTitle: {
    fontSize: 20,
    fontWeight: "700",
    letterSpacing: 4,
    color: colors.white,
  },
  idleSub: {
    fontSize: 12,
    color: colors.gray500,
    letterSpacing: 1,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingBottom: spacing.xs,
    borderBottomWidth: borderWidth,
    borderBottomColor: colors.gray700,
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: "700",
    letterSpacing: 3,
    color: colors.white,
  },
  headerTime: {
    fontSize: 14,
    color: colors.gray500,
    letterSpacing: 1,
  },
  queueLabel: {
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 3,
    color: colors.gray500,
  },
  activeCard: {
    borderWidth,
    borderColor: colors.gray700,
    borderRadius,
    padding: spacing.sm,
    gap: spacing.xs,
    flex: 1,
    justifyContent: "center",
  },
  activeCardLabel: {
    fontSize: 9,
    fontWeight: "700",
    letterSpacing: 3,
    color: colors.gray500,
  },
  activeProductName: {
    fontSize: 32,
    fontWeight: "700",
    letterSpacing: 2,
    color: colors.white,
    textTransform: "uppercase",
  },
  rtsTag: {
    fontSize: 9,
    fontWeight: "700",
    letterSpacing: 2,
    color: colors.gray500,
  },
  activePrice: {
    fontSize: 16,
    color: colors.gray300,
    marginTop: 4,
  },
  completeBtn: {
    backgroundColor: colors.white,
    paddingVertical: spacing.sm,
    alignItems: "center",
    borderRadius,
    marginTop: spacing.sm,
  },
  completeBtnText: {
    color: colors.black,
    fontSize: 14,
    fontWeight: "700",
    letterSpacing: 3,
  },
  queue: {
    gap: spacing.xs,
    paddingTop: spacing.xs,
    borderTopWidth: borderWidth,
    borderTopColor: colors.gray700,
  },
  queueHeader: {
    fontSize: 9,
    fontWeight: "700",
    letterSpacing: 3,
    color: colors.gray500,
  },
  queueDivider: {
    height: borderWidth,
    backgroundColor: colors.gray700,
  },
  queueRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 6,
    borderBottomWidth: borderWidth,
    borderBottomColor: colors.gray700,
  },
  queueName: {
    fontSize: 14,
    color: colors.gray300,
    letterSpacing: 0.5,
  },
  queuePrice: {
    fontSize: 12,
    color: colors.gray500,
  },
  measureBlock: {
    borderWidth,
    borderColor: colors.gray700,
    borderRadius,
    padding: spacing.xs,
    gap: 6,
  },
  measureTitle: {
    fontSize: 9,
    fontWeight: "700",
    letterSpacing: 3,
    color: colors.gray500,
  },
  measureSize: {
    fontSize: 20,
    fontWeight: "700",
    letterSpacing: 4,
    color: colors.white,
  },
  measureGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.xs,
  },
  measureCell: {
    minWidth: 72,
    gap: 2,
  },
  measureLabel: {
    fontSize: 8,
    fontWeight: "700",
    letterSpacing: 1,
    color: colors.gray500,
  },
  measureValue: {
    fontSize: 14,
    fontWeight: "700",
    color: colors.white,
  },
  measureNotes: {
    fontSize: 11,
    color: colors.gray300,
    fontStyle: "italic",
  },
});

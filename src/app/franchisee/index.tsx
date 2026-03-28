import React, { useEffect, useRef } from "react";
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
} from "react-native";
import { useRouter } from "expo-router";
import { useQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { Doc } from "../../../convex/_generated/dataModel";
import { useUser } from "@/context/user";
import { colors, spacing, borderRadius, borderWidth } from "@/constants/avishu-theme";
import { feedbackNewOrder } from "@/utils/feedback";

const PLAN = 1_000_000;

export default function FranchiseeDashboard() {
  const { user } = useUser();
  const router = useRouter();

  const orders = useQuery(
    api.orders.getFranchiseeOrders,
    user ? { franchiseeId: user._id } : "skip",
  );

  // Ping when a new "placed" order arrives in real-time
  const prevPlacedCount = useRef<number | null>(null);
  useEffect(() => {
    if (!orders) return;
    const placedCount = orders.filter(
      (o) => o.status === "placed" && !o.autoAccepted,
    ).length;
    if (prevPlacedCount.current !== null && placedCount > prevPlacedCount.current) {
      feedbackNewOrder();
    }
    prevPlacedCount.current = placedCount;
  }, [orders]);

  if (!user) {
    return (
      <View style={styles.center}>
        <TouchableOpacity onPress={() => router.replace("/(auth)/login")}>
          <Text style={styles.link}>← ВОЙТИ</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (!orders) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={colors.black} />
      </View>
    );
  }

  const revenue = orders
    .filter((o) => o.status === "done")
    .reduce((sum, o) => sum + (o.price ?? 0), 0);

  const planPct = Math.min(Math.round((revenue / PLAN) * 100), 100);
  const active = orders.filter(
    (o) => o.status === "placed" && !o.autoAccepted,
  );
  const autoActive = orders.filter(
    (o) => o.status === "in_production" && o.autoAccepted,
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.brand}>AVISHU</Text>
        <Text style={styles.userName}>{user.name}</Text>
      </View>

      {/* Metrics */}
      <View style={styles.metrics}>
        <View style={styles.metricBox}>
          <Text style={styles.metricLabel}>ВЫРУЧКА</Text>
          <Text style={styles.metricValue}>
            {revenue.toLocaleString("ru-KZ")} ₸
          </Text>
        </View>
        <View style={[styles.metricBox, styles.metricBoxRight]}>
          <Text style={styles.metricLabel}>ПЛАН</Text>
          <View style={styles.planBar}>
            <View style={[styles.planFill, { width: `${planPct}%` as any }]} />
          </View>
          <Text style={styles.planPct}>{planPct}%</Text>
        </View>
      </View>

      {/* Active orders */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>АКТИВНЫЕ ЗАКАЗЫ</Text>
        {active.length === 0 ? (
          <Text style={styles.empty}>Нет новых заказов</Text>
        ) : (
          active.map((order) => (
            <OrderRow key={order._id} order={order} isNew />
          ))
        )}
      </View>

      {autoActive.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>READY-TO-STITCH (АВТО)</Text>
          {autoActive.map((order) => (
            <OrderRow key={order._id} order={order} isNew={false} />
          ))}
        </View>
      )}

      {/* Link to kanban */}
      <TouchableOpacity
        style={styles.kanbanBtn}
        onPress={() => router.push("/franchisee/orders")}
        activeOpacity={0.8}
      >
        <Text style={styles.kanbanBtnText}>ВСЕ ЗАКАЗЫ — КАНБАН →</Text>
      </TouchableOpacity>
    </View>
  );
}

function OrderRow({
  order,
  isNew,
}: {
  order: Doc<"orders">;
  isNew: boolean;
}) {
  const time = new Date(order.createdAt).toLocaleTimeString("ru-RU", {
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <View style={[styles.orderRow, !isNew && styles.orderRowAuto]}>
      <Text style={styles.orderMark}>{isNew ? "[!]" : "✓"}</Text>
      <Text style={styles.orderName} numberOfLines={1}>
        {order.productName}
      </Text>
      <Text style={styles.orderTime}>{time}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.white,
    justifyContent: "space-between",
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: colors.white,
  },
  link: {
    fontSize: 11,
    letterSpacing: 2,
    color: colors.gray500,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: spacing.sm,
    paddingTop: spacing.sm,
    paddingBottom: spacing.xs,
    borderBottomWidth: borderWidth,
    borderBottomColor: colors.gray300,
  },
  brand: {
    fontSize: 20,
    fontWeight: "700",
    letterSpacing: 4,
    color: colors.black,
  },
  userName: {
    fontSize: 12,
    color: colors.gray700,
    letterSpacing: 0.5,
  },
  metrics: {
    flexDirection: "row",
    borderBottomWidth: borderWidth,
    borderBottomColor: colors.gray300,
  },
  metricBox: {
    flex: 1,
    padding: spacing.sm,
    gap: 6,
  },
  metricBoxRight: {
    borderLeftWidth: borderWidth,
    borderLeftColor: colors.gray300,
  },
  metricLabel: {
    fontSize: 9,
    fontWeight: "700",
    letterSpacing: 2,
    color: colors.gray500,
  },
  metricValue: {
    fontSize: 20,
    fontWeight: "700",
    color: colors.black,
    letterSpacing: 1,
  },
  planBar: {
    height: 6,
    backgroundColor: colors.gray100,
    borderRadius: 2,
    overflow: "hidden",
  },
  planFill: {
    height: "100%",
    backgroundColor: colors.black,
  },
  planPct: {
    fontSize: 14,
    fontWeight: "700",
    color: colors.black,
  },
  section: {
    paddingHorizontal: spacing.sm,
    paddingTop: spacing.sm,
    gap: spacing.xs,
  },
  sectionTitle: {
    fontSize: 9,
    fontWeight: "700",
    letterSpacing: 3,
    color: colors.gray500,
    marginBottom: 4,
  },
  empty: {
    fontSize: 12,
    color: colors.gray500,
    letterSpacing: 0.3,
  },
  orderRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    paddingVertical: 6,
    borderBottomWidth: borderWidth,
    borderBottomColor: colors.gray100,
  },
  orderRowAuto: {
    opacity: 0.5,
  },
  orderMark: {
    fontSize: 11,
    fontWeight: "700",
    color: colors.black,
    width: 28,
  },
  orderName: {
    flex: 1,
    fontSize: 12,
    color: colors.black,
    letterSpacing: 0.3,
  },
  orderTime: {
    fontSize: 10,
    color: colors.gray500,
  },
  kanbanBtn: {
    margin: spacing.sm,
    borderWidth,
    borderColor: colors.black,
    paddingVertical: spacing.sm,
    alignItems: "center",
    borderRadius,
  },
  kanbanBtnText: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 2,
    color: colors.black,
  },
});

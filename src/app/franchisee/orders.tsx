import React from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
} from "react-native";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { Doc } from "../../../convex/_generated/dataModel";
import { useUser } from "@/context/user";
import { useRouter } from "expo-router";
import { colors, spacing, borderRadius, borderWidth } from "@/constants/avishu-theme";

type Status = "placed" | "in_production" | "done";

const COLUMNS: { status: Status; label: string }[] = [
  { status: "placed", label: "НОВЫЕ" },
  { status: "in_production", label: "В ПОШИВЕ" },
  { status: "done", label: "ГОТОВО" },
];

export default function FranchiseeOrdersScreen() {
  const { user } = useUser();
  const router = useRouter();
  const confirmOrder = useMutation(api.orders.confirmOrder);

  const orders = useQuery(
    api.orders.getFranchiseeOrders,
    user ? { franchiseeId: user._id } : "skip",
  );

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

  const byStatus = (status: Status) =>
    orders.filter((o) => o.status === status);

  return (
    <ScrollView
      horizontal
      style={styles.container}
      contentContainerStyle={styles.board}
      showsHorizontalScrollIndicator={false}
    >
      {COLUMNS.map(({ status, label }) => (
        <View key={status} style={styles.column}>
          <View style={styles.columnHeader}>
            <Text style={styles.columnTitle}>{label}</Text>
            <Text style={styles.columnCount}>{byStatus(status).length}</Text>
          </View>

          {byStatus(status).length === 0 ? (
            <Text style={styles.empty}>—</Text>
          ) : (
            byStatus(status).map((order) => (
              <OrderCard
                key={order._id}
                order={order}
                onConfirm={
                  status === "placed"
                    ? () => confirmOrder({ orderId: order._id })
                    : undefined
                }
              />
            ))
          )}
        </View>
      ))}
    </ScrollView>
  );
}

type Measurements = NonNullable<Doc<"orders">["measurements"]>;

function MeasurementsSummary({ m }: { m: Measurements }) {
  const parts: string[] = [];
  if (m.size) parts.push(m.size);
  if (m.height) parts.push(`${m.height}см`);
  if (m.chest) parts.push(`Г${m.chest}`);
  if (m.waist) parts.push(`Т${m.waist}`);
  if (m.hips) parts.push(`Б${m.hips}`);

  if (parts.length === 0 && !m.notes) return null;

  return (
    <View style={styles.measureWrap}>
      {parts.length > 0 && (
        <Text style={styles.measureLine}>{parts.join(" · ")}</Text>
      )}
      {m.notes && <Text style={styles.measureNotes}>{m.notes}</Text>}
    </View>
  );
}

function OrderCard({
  order,
  onConfirm,
}: {
  order: Doc<"orders">;
  onConfirm?: () => void;
}) {
  const time = new Date(order.createdAt).toLocaleTimeString("ru-RU", {
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <View style={[styles.card, order.autoAccepted && styles.cardAuto]}>
      <Text style={styles.cardName}>{order.productName}</Text>
      {order.autoAccepted && (
        <Text style={styles.cardRts}>READY-TO-STITCH</Text>
      )}
      <Text style={styles.cardPrice}>
        {(order.price ?? 0).toLocaleString("ru-KZ")} ₸
      </Text>
      <Text style={styles.cardTime}>{time}</Text>

      {order.measurements && <MeasurementsSummary m={order.measurements} />}

      {onConfirm && (
        <TouchableOpacity
          style={styles.confirmBtn}
          onPress={onConfirm}
          activeOpacity={0.8}
        >
          <Text style={styles.confirmBtnText}>ПРИНЯТЬ</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.white,
  },
  board: {
    flexDirection: "row",
    padding: spacing.sm,
    gap: spacing.sm,
    alignItems: "flex-start",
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
  column: {
    width: 220,
    gap: spacing.xs,
  },
  columnHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingBottom: spacing.xs,
    borderBottomWidth: borderWidth,
    borderBottomColor: colors.black,
    marginBottom: spacing.xs,
  },
  columnTitle: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 2,
    color: colors.black,
  },
  columnCount: {
    fontSize: 11,
    fontWeight: "700",
    color: colors.gray500,
  },
  empty: {
    fontSize: 12,
    color: colors.gray300,
    textAlign: "center",
    marginTop: spacing.sm,
  },
  card: {
    borderWidth,
    borderColor: colors.gray300,
    borderRadius,
    padding: spacing.xs,
    gap: 4,
    backgroundColor: colors.white,
  },
  cardAuto: {
    opacity: 0.6,
  },
  cardName: {
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 0.5,
    color: colors.black,
    textTransform: "uppercase",
  },
  cardRts: {
    fontSize: 8,
    fontWeight: "700",
    letterSpacing: 2,
    color: colors.gray500,
  },
  cardPrice: {
    fontSize: 13,
    color: colors.black,
  },
  cardTime: {
    fontSize: 10,
    color: colors.gray500,
  },
  measureWrap: {
    borderTopWidth: borderWidth,
    borderTopColor: colors.gray100,
    paddingTop: 4,
    gap: 2,
  },
  measureLine: {
    fontSize: 9,
    fontWeight: "700",
    letterSpacing: 1,
    color: colors.black,
  },
  measureNotes: {
    fontSize: 9,
    color: colors.gray500,
    fontStyle: "italic",
  },
  confirmBtn: {
    backgroundColor: colors.black,
    paddingVertical: 8,
    alignItems: "center",
    borderRadius,
    marginTop: 4,
  },
  confirmBtnText: {
    color: colors.white,
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 2,
  },
});

import React from "react";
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
import { ClientTabBar } from "@/components/client-tab-bar";
import { ThreadTracker, TrackerStatus } from "@/components/thread-tracker";
import { colors, spacing, borderRadius, borderWidth } from "@/constants/avishu-theme";

const STATUSES = ["placed", "confirmed", "in_production", "done"] as const satisfies readonly TrackerStatus[];

export default function ClientOrdersScreen() {
  const { user } = useUser();
  const router = useRouter();

  const orders = useQuery(
    api.orders.getClientOrders,
    user ? { clientId: user._id } : "skip",
  );

  if (!user) {
    return (
      <View style={styles.container}>
        <View style={styles.center}>
          <TouchableOpacity onPress={() => router.replace("/(auth)/login")}>
            <Text style={styles.loginLink}>← ВОЙТИ</Text>
          </TouchableOpacity>
        </View>
        <ClientTabBar />
      </View>
    );
  }

  if (!orders) {
    return (
      <View style={styles.container}>
        <View style={styles.center}>
          <ActivityIndicator color={colors.black} />
        </View>
        <ClientTabBar />
      </View>
    );
  }

  if (orders.length === 0) {
    return (
      <View style={styles.container}>
        <View style={styles.center}>
          <Text style={styles.emptyTitle}>НЕТ ЗАКАЗОВ</Text>
          <TouchableOpacity onPress={() => router.replace("/client")}>
            <Text style={styles.emptyLink}>ПЕРЕЙТИ В КАТАЛОГ →</Text>
          </TouchableOpacity>
        </View>
        <ClientTabBar />
      </View>
    );
  }

  const sorted = [...orders].sort((a, b) => b.createdAt - a.createdAt);

  return (
    <View style={styles.container}>
      <FlatList
        data={sorted}
        keyExtractor={(item) => item._id}
        contentContainerStyle={styles.list}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        renderItem={({ item }) => <OrderRow order={item} />}
      />
      <ClientTabBar />
    </View>
  );
}

function OrderRow({ order }: { order: Doc<"orders"> }) {
  const effectiveStatuses: readonly TrackerStatus[] = order.autoAccepted
    ? ["placed", "in_production", "done"]
    : STATUSES;

  return (
    <View style={styles.orderCard}>
      <View style={styles.orderHeader}>
        <Text style={styles.orderName}>{order.productName}</Text>
        <Text style={styles.orderPrice}>
          {(order.price ?? 0).toLocaleString("ru-KZ")} ₸
        </Text>
      </View>

      {order.autoAccepted && (
        <Text style={styles.rtsTag}>READY-TO-STITCH</Text>
      )}

      <ThreadTracker
        statuses={effectiveStatuses}
        currentStatus={order.status}
      />

      <Text style={styles.orderDate}>
        {new Date(order.createdAt).toLocaleDateString("ru-RU", {
          day: "numeric",
          month: "short",
          hour: "2-digit",
          minute: "2-digit",
        })}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.white,
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: spacing.sm,
  },
  loginLink: {
    fontSize: 11,
    letterSpacing: 2,
    color: colors.gray500,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: "700",
    letterSpacing: 4,
    color: colors.black,
  },
  emptyLink: {
    fontSize: 11,
    letterSpacing: 2,
    color: colors.gray500,
  },
  list: {
    padding: spacing.sm,
  },
  separator: {
    height: borderWidth,
    backgroundColor: colors.gray100,
    marginVertical: spacing.sm,
  },
  orderCard: {
    gap: spacing.sm,
  },
  orderHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  orderName: {
    fontSize: 13,
    fontWeight: "700",
    letterSpacing: 1,
    color: colors.black,
    textTransform: "uppercase",
    flex: 1,
  },
  orderPrice: {
    fontSize: 13,
    color: colors.black,
    fontWeight: "400",
  },
  rtsTag: {
    fontSize: 8,
    fontWeight: "700",
    letterSpacing: 2,
    color: colors.gray500,
  },
  orderDate: {
    fontSize: 10,
    color: colors.gray500,
    letterSpacing: 0.3,
  },
});

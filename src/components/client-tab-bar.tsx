import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { useRouter, usePathname } from "expo-router";
import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { useUser } from "@/context/user";
import { colors, spacing, borderWidth } from "@/constants/avishu-theme";

const TABS = [
  { label: "КАТАЛОГ", href: "/client" as const },
  { label: "ЗАКАЗЫ", href: "/client/orders" as const },
] as const;

export function ClientTabBar() {
  const router = useRouter();
  const pathname = usePathname();
  const { user } = useUser();

  const orders = useQuery(
    api.orders.getClientOrders,
    user ? { clientId: user._id } : "skip",
  );

  const activeOrderCount = orders?.filter(
    (o) => o.status !== "done",
  ).length ?? 0;

  return (
    <View style={styles.container}>
      {TABS.map((tab) => {
        const isActive =
          tab.href === "/client"
            ? pathname === "/client" || pathname === "/"
            : pathname.startsWith(tab.href);

        return (
          <TouchableOpacity
            key={tab.href}
            style={[styles.tab, isActive && styles.tabActive]}
            onPress={() => router.replace(tab.href)}
            activeOpacity={0.7}
          >
            <Text style={[styles.label, isActive && styles.labelActive]}>
              {tab.label}
            </Text>
            {tab.href === "/client/orders" && activeOrderCount > 0 && (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{activeOrderCount}</Text>
              </View>
            )}
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    borderTopWidth: borderWidth,
    borderTopColor: colors.gray300,
    backgroundColor: colors.white,
  },
  tab: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: spacing.sm,
    gap: 6,
    borderTopWidth: 2,
    borderTopColor: "transparent",
  },
  tabActive: {
    borderTopColor: colors.black,
  },
  label: {
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 2,
    color: colors.gray500,
  },
  labelActive: {
    color: colors.black,
  },
  badge: {
    backgroundColor: colors.black,
    borderRadius: 8,
    minWidth: 16,
    height: 16,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 4,
  },
  badgeText: {
    color: colors.white,
    fontSize: 9,
    fontWeight: "700",
  },
});

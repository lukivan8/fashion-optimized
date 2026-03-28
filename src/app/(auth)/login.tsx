import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from "react-native";
import { useRouter } from "expo-router";
import { useQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { Doc } from "../../../convex/_generated/dataModel";
import { useUser } from "@/context/user";
import { colors, spacing, borderRadius, borderWidth } from "@/constants/avishu-theme";

const ROLE_LABELS: Record<Doc<"users">["role"], string> = {
  client: "КЛИЕНТ",
  franchisee: "ФРАНЧАЙЗИ",
  production: "ЦЕХ",
};

const ROLE_DESCRIPTIONS: Record<Doc<"users">["role"], string> = {
  client: "Каталог, заказы, трекинг",
  franchisee: "Управление заказами",
  production: "Очередь пошива",
};

const ROLE_ROUTES: Record<Doc<"users">["role"], string> = {
  client: "/client",
  franchisee: "/franchisee",
  production: "/production",
};

export default function LoginScreen() {
  const { setUser } = useUser();
  const router = useRouter();
  const users = useQuery(api.users.getAll);

  function handleSelect(user: Doc<"users">) {
    setUser(user);
    router.replace(ROLE_ROUTES[user.role] as `/${string}`);
  }

  if (!users) {
    return (
      <View style={styles.loader}>
        <ActivityIndicator color={colors.black} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.brand}>AVISHU</Text>
        <View style={styles.divider} />
        <Text style={styles.subtitle}>ВЫБЕРИТЕ РОЛЬ</Text>
      </View>

      <View style={styles.roles}>
        {users.map((user) => (
          <TouchableOpacity
            key={user._id}
            style={styles.card}
            onPress={() => handleSelect(user)}
            activeOpacity={0.8}
          >
            <View style={styles.cardLeft}>
              <Text style={styles.roleLabel}>{ROLE_LABELS[user.role]}</Text>
              <Text style={styles.roleDesc}>{ROLE_DESCRIPTIONS[user.role]}</Text>
            </View>
            <View style={styles.cardRight}>
              <Text style={styles.userName}>{user.name}</Text>
              <Text style={styles.arrow}>→</Text>
            </View>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.demoNote}>DEMO · avishu2024</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.white,
    justifyContent: "center",
    paddingHorizontal: spacing.md,
    gap: spacing.lg,
  },
  loader: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: colors.white,
  },
  header: {
    alignItems: "center",
    gap: spacing.xs,
  },
  brand: {
    fontSize: 40,
    fontWeight: "700",
    letterSpacing: 10,
    color: colors.black,
  },
  divider: {
    width: 40,
    height: borderWidth,
    backgroundColor: colors.black,
    marginVertical: spacing.xs,
  },
  subtitle: {
    fontSize: 10,
    fontWeight: "300",
    letterSpacing: 4,
    color: colors.gray500,
  },
  roles: {
    gap: spacing.sm,
  },
  card: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderWidth,
    borderColor: colors.black,
    borderRadius,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.sm,
  },
  cardLeft: {
    gap: 4,
  },
  roleLabel: {
    fontSize: 14,
    fontWeight: "700",
    letterSpacing: 2,
    color: colors.black,
  },
  roleDesc: {
    fontSize: 10,
    color: colors.gray500,
    letterSpacing: 0.5,
  },
  cardRight: {
    alignItems: "flex-end",
    gap: 4,
  },
  userName: {
    fontSize: 12,
    color: colors.gray700,
    letterSpacing: 0.5,
  },
  arrow: {
    fontSize: 16,
    color: colors.black,
  },
  demoNote: {
    textAlign: "center",
    fontSize: 9,
    letterSpacing: 3,
    color: colors.gray300,
  },
});

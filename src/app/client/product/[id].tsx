import React from "react";
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
} from "react-native";
import { Redirect, useLocalSearchParams, useRouter, Stack } from "expo-router";
import { useQuery } from "convex/react";
import { api } from "../../../../convex/_generated/api";
import { Id } from "../../../../convex/_generated/dataModel";
import { useCart } from "@/context/cart";
import { useUser } from "@/context/user";
import { CartHeaderButton } from "@/components/cart-header-button";
import {
  colors,
  spacing,
  borderRadius,
  borderWidth,
} from "@/constants/avishu-theme";
import { ActivityIndicator } from "react-native";

export default function ProductScreen() {
  const { id: rawId } = useLocalSearchParams<{ id: string | string[] }>();
  const id = Array.isArray(rawId) ? rawId[0] : rawId;
  const router = useRouter();
  const { add } = useCart();

  const product = useQuery(
    api.products.getById,
    id ? { productId: id as Id<"products"> } : "skip",
  );

  if (!id) {
    return <Redirect href="/client" />;
  }

  if (!product) {
    return (
      <View style={styles.loader}>
        <ActivityIndicator color={colors.black} />
      </View>
    );
  }

  const isPreorder = product.type === "preorder";

  function handleAddToCart() {
    add(product!);
  }

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ headerRight: () => <CartHeaderButton /> }} />

      <ScrollView bounces={false} showsVerticalScrollIndicator={false}>
        {/* Image */}
        <View style={styles.imageContainer}>
          <Image
            source={{ uri: product.imageUrl }}
            style={styles.image}
            resizeMode="cover"
          />
          {product.autoAccept && (
            <View style={styles.rtsBadge}>
              <Text style={styles.rtsBadgeText}>READY-TO-STITCH</Text>
            </View>
          )}
        </View>

        {/* Content */}
        <View style={styles.content}>
          <View style={styles.typeRow}>
            <View style={styles.typePill}>
              <Text style={styles.typePillText}>
                {isPreorder ? "ПРЕДЗАКАЗ" : "В НАЛИЧИИ"}
              </Text>
            </View>
            {product.autoAccept && (
              <Text style={styles.autoNote}>
                Пошив начнётся сразу после оформления
              </Text>
            )}
          </View>

          <Text style={styles.name}>{product.name}</Text>
          <Text style={styles.price}>
            {product.price.toLocaleString("ru-KZ")} ₸
          </Text>

          <View style={styles.separator} />

          <View style={styles.details}>
            <DetailRow
              label="ТИП"
              value={isPreorder ? "Индивидуальный пошив" : "Готовая вещь"}
            />
            <DetailRow
              label="СРОК"
              value={`${product.daysToComplete} ${daysLabel(product.daysToComplete)}`}
            />
            {product.autoAccept && (
              <DetailRow label="ОБРАБОТКА" value="Автоматически" />
            )}
          </View>

          <View style={styles.separator} />

          {isPreorder && !product.autoAccept && (
            <Text style={styles.note}>
              После оформления франчайзи подтвердит заказ и передаст в пошивочный цех.
            </Text>
          )}
        </View>
      </ScrollView>

      {/* CTA */}
      <View style={styles.cta}>
        <TouchableOpacity
          style={styles.button}
          onPress={handleAddToCart}
          activeOpacity={0.8}
        >
          <Text style={styles.buttonText}>
            {isPreorder ? "ДОБАВИТЬ ПРЕДЗАКАЗ" : "ДОБАВИТЬ В КОРЗИНУ"}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.detailRow}>
      <Text style={styles.detailLabel}>{label}</Text>
      <Text style={styles.detailValue}>{value}</Text>
    </View>
  );
}

function daysLabel(n: number) {
  if (n % 10 === 1 && n % 100 !== 11) return "день";
  if ([2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100))
    return "дня";
  return "дней";
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.white,
  },
  loader: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: colors.white,
  },
  imageContainer: {
    width: "100%",
    aspectRatio: 3 / 4,
    position: "relative",
  },
  image: {
    width: "100%",
    height: "100%",
    backgroundColor: colors.gray100,
  },
  rtsBadge: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: colors.black,
    paddingVertical: 8,
    alignItems: "center",
  },
  rtsBadgeText: {
    color: colors.white,
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 3,
  },
  content: {
    padding: spacing.sm,
    gap: spacing.xs,
  },
  typeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    marginBottom: 4,
  },
  typePill: {
    borderWidth,
    borderColor: colors.black,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius,
  },
  typePillText: {
    fontSize: 9,
    fontWeight: "700",
    letterSpacing: 1.5,
    color: colors.black,
  },
  autoNote: {
    fontSize: 10,
    color: colors.gray500,
    letterSpacing: 0.3,
    flex: 1,
  },
  name: {
    fontSize: 24,
    fontWeight: "700",
    letterSpacing: 3,
    color: colors.black,
    textTransform: "uppercase",
    marginTop: 4,
  },
  price: {
    fontSize: 20,
    fontWeight: "400",
    color: colors.black,
    marginTop: 4,
  },
  separator: {
    height: borderWidth,
    backgroundColor: colors.gray300,
    marginVertical: spacing.xs,
  },
  details: {
    gap: spacing.xs,
  },
  detailRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  detailLabel: {
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 2,
    color: colors.gray500,
  },
  detailValue: {
    fontSize: 12,
    fontWeight: "400",
    color: colors.black,
    letterSpacing: 0.5,
  },
  note: {
    fontSize: 12,
    color: colors.gray700,
    lineHeight: 18,
    letterSpacing: 0.3,
  },
  cta: {
    padding: spacing.sm,
    borderTopWidth: borderWidth,
    borderTopColor: colors.gray300,
    backgroundColor: colors.white,
  },
  button: {
    backgroundColor: colors.black,
    paddingVertical: spacing.sm,
    alignItems: "center",
    borderRadius,
  },
  buttonText: {
    color: colors.white,
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 3,
  },
});

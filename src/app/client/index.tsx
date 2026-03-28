import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  FlatList,
  Image,
  TouchableOpacity,
  StyleSheet,
  useWindowDimensions,
  ActivityIndicator,
} from "react-native";
import { useRouter, Stack } from "expo-router";
import { useQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { Doc } from "../../../convex/_generated/dataModel";
import { useCart } from "@/context/cart";
import { CartHeaderButton } from "@/components/cart-header-button";
import { ClientTabBar } from "@/components/client-tab-bar";
import {
  colors,
  spacing,
  borderRadius,
  borderWidth,
} from "@/constants/avishu-theme";

const COLUMN_GAP = spacing.sm;
const SCREEN_PADDING = spacing.sm;

export default function CatalogScreen() {
  const { width } = useWindowDimensions();
  const CARD_WIDTH = (width - SCREEN_PADDING * 2 - COLUMN_GAP) / 2;
  const products = useQuery(api.products.getAll);
  const router = useRouter();
  const { add } = useCart();

  if (!products) {
    return (
      <View style={styles.loader}>
        <ActivityIndicator color={colors.black} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ headerRight: () => <CartHeaderButton /> }} />
      <FlatList
        data={products}
        keyExtractor={(item) => item._id}
        numColumns={2}
        columnWrapperStyle={styles.row}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={CatalogHeader}
        renderItem={({ item }) => (
          <ProductCard
            product={item}
            onPress={() => router.push(`/client/product/${item._id}`)}
            onAddToCart={() => add(item)}
          />
        )}
      />
      <ClientTabBar />
    </View>
  );
}

function CatalogHeader() {
  return (
    <View style={styles.header}>
      <Text style={styles.brand}>AVISHU</Text>
      <View style={styles.divider} />
      <Text style={styles.collection}>КОЛЛЕКЦИЯ</Text>
      <Text style={styles.season}>ВЕСНА — ЛЕТО</Text>
    </View>
  );
}

function ProductCard({
  product,
  onPress,
  onAddToCart,
}: {
  product: Doc<"products">;
  onPress: () => void;
  onAddToCart: () => void;
}) {
  const isPreorder = product.type === "preorder";
  const [added, setAdded] = useState(false);

  useEffect(() => {
    if (!added) return;
    const t = setTimeout(() => setAdded(false), 1200);
    return () => clearTimeout(t);
  }, [added]);

  function handleAddToCart() {
    onAddToCart();
    setAdded(true);
  }

  return (
    <View style={styles.card}>
      <TouchableOpacity onPress={onPress} activeOpacity={0.85}>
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
          {isPreorder && (
            <View style={styles.typeBadge}>
              <Text style={styles.typeBadgeText}>ПРЕДЗАКАЗ</Text>
            </View>
          )}
        </View>

        <View style={styles.info}>
          <Text style={styles.name} numberOfLines={2}>
            {product.name}
          </Text>
          <Text style={styles.price}>
            {product.price.toLocaleString("ru-KZ")} ₸
          </Text>
          {isPreorder && (
            <Text style={styles.days}>{product.daysToComplete} дней</Text>
          )}
          {product.autoAccept && (
            <Text style={styles.autoNote}>Пошив начнётся сразу</Text>
          )}
        </View>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.addBtn, added && styles.addBtnAdded]}
        onPress={handleAddToCart}
        activeOpacity={0.7}
      >
        <Text style={styles.addBtnText}>
          {added ? "✓ ДОБАВЛЕНО" : isPreorder ? "ПРЕДЗАКАЗ" : "В КОРЗИНУ"}
        </Text>
      </TouchableOpacity>
    </View>
  );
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
  listContent: {
    paddingHorizontal: SCREEN_PADDING,
    paddingBottom: spacing.xl,
  },
  row: {
    gap: COLUMN_GAP,
    marginBottom: COLUMN_GAP,
  },
  // Header
  header: {
    paddingVertical: spacing.lg,
    alignItems: "center",
    marginBottom: spacing.sm,
  },
  brand: {
    fontSize: 32,
    fontWeight: "700",
    letterSpacing: 8,
    color: colors.black,
  },
  divider: {
    width: 40,
    height: borderWidth,
    backgroundColor: colors.black,
    marginVertical: spacing.xs,
  },
  collection: {
    fontSize: 10,
    fontWeight: "300",
    letterSpacing: 4,
    color: colors.gray500,
  },
  season: {
    fontSize: 10,
    fontWeight: "300",
    letterSpacing: 4,
    color: colors.gray500,
    marginTop: 2,
  },
  // Card
  card: {
    width: CARD_WIDTH,
    backgroundColor: colors.white,
    borderWidth,
    borderColor: colors.gray300,
    borderRadius,
  },
  imageContainer: {
    width: "100%",
    aspectRatio: 3 / 4,
    position: "relative",
    overflow: "hidden",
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
    paddingVertical: 4,
    alignItems: "center",
  },
  rtsBadgeText: {
    color: colors.white,
    fontSize: 8,
    fontWeight: "700",
    letterSpacing: 2,
  },
  typeBadge: {
    position: "absolute",
    top: spacing.xs,
    left: spacing.xs,
    borderWidth,
    borderColor: colors.white,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  typeBadgeText: {
    color: colors.white,
    fontSize: 8,
    fontWeight: "700",
    letterSpacing: 1,
  },
  // Info
  info: {
    padding: spacing.xs,
    gap: 2,
  },
  name: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1,
    color: colors.black,
    textTransform: "uppercase",
  },
  price: {
    fontSize: 13,
    fontWeight: "400",
    color: colors.black,
    marginTop: 4,
  },
  days: {
    fontSize: 10,
    color: colors.gray500,
    letterSpacing: 0.5,
  },
  autoNote: {
    fontSize: 9,
    color: colors.gray500,
    letterSpacing: 0.5,
    fontStyle: "italic",
  },
  addBtn: {
    backgroundColor: colors.black,
    margin: spacing.xs,
    marginTop: 0,
    paddingVertical: 9,
    alignItems: "center",
    borderRadius,
  },
  addBtnAdded: {
    backgroundColor: colors.gray500,
  },
  addBtnText: {
    color: colors.white,
    fontSize: 9,
    fontWeight: "700",
    letterSpacing: 2,
  },
});

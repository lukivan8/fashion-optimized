import React from "react";
import { Text, View } from "react-native";
import { useQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";

export default function ClientOrdersScreen() {
  const products = useQuery(api.products.getAll);

  return (
    <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
      <Text>Client Orders</Text>
      <Text>Convex: {products ? `connected (${products.length} products)` : "loading..."}</Text>
    </View>
  );
}

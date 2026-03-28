import React from "react";
import { Text, View } from "react-native";
import { useQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { colors } from "@/constants/avishu-theme";

export default function LoginScreen() {
  const products = useQuery(api.products.getAll);

  return (
    <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
      <Text style={{ color: colors.black }}>Login Screen</Text>
      <Text>Convex: {products ? `connected (${products.length} products)` : "loading..."}</Text>
    </View>
  );
}

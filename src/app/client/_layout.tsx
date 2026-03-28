import React from "react";
import { Stack } from "expo-router";
import { CartProvider } from "@/context/cart";

export default function ClientLayout() {
  return (
    <CartProvider>
      <Stack />
    </CartProvider>
  );
}

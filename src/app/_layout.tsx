import { ConvexProvider, ConvexReactClient } from "convex/react";
import { Stack } from "expo-router";
import React from "react";
import { UserProvider } from "@/context/user";

const convex = new ConvexReactClient(
  process.env.EXPO_PUBLIC_CONVEX_URL as string,
);

export default function RootLayout() {
  return (
    <ConvexProvider client={convex}>
      <UserProvider>
        <Stack />
      </UserProvider>
    </ConvexProvider>
  );
}

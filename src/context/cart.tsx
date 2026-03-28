import React, { createContext, useContext, useState } from "react";
import { Doc } from "../../convex/_generated/dataModel";

export type Measurements = {
  size?: "XS" | "S" | "M" | "L" | "XL";
  height?: number;
  chest?: number;
  waist?: number;
  hips?: number;
  notes?: string;
};

export type CartItem = {
  product: Doc<"products">;
  quantity: number;
  measurements?: Measurements;
};

type CartContextValue = {
  items: CartItem[];
  add: (product: Doc<"products">) => void;
  remove: (productId: string) => void;
  clear: () => void;
  setMeasurements: (productId: string, measurements: Measurements) => void;
  totalCount: number;
  totalPrice: number;
};

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);

  function add(product: Doc<"products">) {
    setItems((prev) => {
      const existing = prev.find((i) => i.product._id === product._id);
      if (existing) {
        return prev.map((i) =>
          i.product._id === product._id
            ? { ...i, quantity: i.quantity + 1 }
            : i,
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
  }

  function remove(productId: string) {
    setItems((prev) => prev.filter((i) => i.product._id !== productId));
  }

  function clear() {
    setItems([]);
  }

  function setMeasurements(productId: string, measurements: Measurements) {
    setItems((prev) =>
      prev.map((i) =>
        i.product._id === productId ? { ...i, measurements } : i,
      ),
    );
  }

  const totalCount = items.reduce((sum, i) => sum + i.quantity, 0);
  const totalPrice = items.reduce(
    (sum, i) => sum + i.product.price * i.quantity,
    0,
  );

  return (
    <CartContext.Provider
      value={{ items, add, remove, clear, setMeasurements, totalCount, totalPrice }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside CartProvider");
  return ctx;
}

import React, { createContext, useContext, useState } from "react";
import { Doc } from "../../convex/_generated/dataModel";

type UserContextValue = {
  user: Doc<"users"> | null;
  setUser: (user: Doc<"users"> | null) => void;
};

const UserContext = createContext<UserContextValue | null>(null);

export function UserProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<Doc<"users"> | null>(null);
  return (
    <UserContext.Provider value={{ user, setUser }}>
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  const ctx = useContext(UserContext);
  if (!ctx) throw new Error("useUser must be used inside UserProvider");
  return ctx;
}

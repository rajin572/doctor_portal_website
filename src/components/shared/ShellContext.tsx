"use client";

import { createContext, useContext } from "react";

export interface ShellUser {
  fullName: string;
  email: string;
}

/** Read-only session info from the layout (decoded on the server); no data fetching happens here. */
const ShellContext = createContext<{ user: ShellUser | null }>({ user: null });

export const ShellProvider = ({ user, children }: { user: ShellUser | null; children: React.ReactNode }) => (
  <ShellContext.Provider value={{ user }}>{children}</ShellContext.Provider>
);

export const useShell = () => useContext(ShellContext);

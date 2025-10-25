"use client";

import { ConvexProvider, ConvexReactClient } from "convex/react";
import { ReactNode } from "react";

// Create a mock client for demo purposes
const convex = new ConvexReactClient(process.env.NEXT_PUBLIC_CONVEX_URL || "https://demo.convex.cloud");

export function ConvexClientProvider({ children }: { children: ReactNode }) {
  return <ConvexProvider client={convex}>{children}</ConvexProvider>;
}

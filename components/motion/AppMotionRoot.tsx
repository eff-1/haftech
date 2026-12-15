"use client";

import React from "react";
import { LayoutGroup } from "framer-motion";

export function AppMotionRoot({ children }: { children: React.ReactNode }) {
  return <LayoutGroup id="haftech-root">{children}</LayoutGroup>;
}

"use client";

import { motion } from "framer-motion";
import type { HoverCardProps } from "@/types/ui";

export default function HoverCard({
  children,
  className,
}: HoverCardProps): React.JSX.Element {
  return (
    <motion.div
      className={className}
      whileHover={{ y: -4 }}
      transition={{ type: "spring", stiffness: 380, damping: 35, mass: 0.8 }}
    >
      {children}
    </motion.div>
  );
}

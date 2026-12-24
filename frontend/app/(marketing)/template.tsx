"use client";

import { useEffect } from "react";
import { motion } from "framer-motion";

let visited = false;

/** Fades between pages. The first page is shown at once, so search engines and slow phones never wait for it. */
export default function Template({ children }: { children: React.ReactNode }) {
  useEffect(() => { visited = true; }, []);
  return <motion.div initial={visited ? { opacity: 0 } : false} animate={{ opacity: 1 }} transition={{ duration: 0.25 }}>{children}</motion.div>;
}

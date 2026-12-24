"use client";

import { motion, type MotionProps, type Variants } from "framer-motion";
import { cn } from "@/lib/utils";

// ── Preset Variants ─────────────────────────────────────────────────────────

const fadeVariants: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1 },
  exit: { opacity: 0 },
};

const slideUpVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: 20 },
};

const slideDownVariants: Variants = {
  hidden: { opacity: 0, y: -20 },
  visible: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -20 },
};

const slideLeftVariants: Variants = {
  hidden: { opacity: 0, x: 20 },
  visible: { opacity: 1, x: 0 },
  exit: { opacity: 0, x: 20 },
};

const slideRightVariants: Variants = {
  hidden: { opacity: 0, x: -20 },
  visible: { opacity: 1, x: 0 },
  exit: { opacity: 0, x: -20 },
};

const scaleVariants: Variants = {
  hidden: { opacity: 0, scale: 0.95 },
  visible: { opacity: 1, scale: 1 },
  exit: { opacity: 0, scale: 0.95 },
};

const expandVariants: Variants = {
  hidden: { opacity: 0, height: 0, overflow: "hidden" },
  visible: { opacity: 1, height: "auto", overflow: "unset" },
  exit: { opacity: 0, height: 0, overflow: "hidden" },
};

// ── Default transition ──────────────────────────────────────────────────────

const defaultTransition = {
  duration: 0.3,
  ease: [0.4, 0, 0.2, 1] as const,
};

const springTransition = {
  type: "spring" as const,
  stiffness: 350,
  damping: 30,
};

// ── Animation Components ────────────────────────────────────────────────────

type AnimateProps = MotionProps & {
  className?: string;
  children: React.ReactNode;
};

/** Fade in/out */
export function AnimateFade({ className, children, ...props }: AnimateProps) {
  return (
    <motion.div
      variants={fadeVariants}
      initial="hidden"
      animate="visible"
      exit="exit"
      transition={defaultTransition}
      className={cn(className)}
      {...props}
    >
      {children}
    </motion.div>
  );
}

/** Slide up */
export function AnimateSlideUp({ className, children, ...props }: AnimateProps) {
  return (
    <motion.div
      variants={slideUpVariants}
      initial="hidden"
      animate="visible"
      exit="exit"
      transition={defaultTransition}
      className={cn(className)}
      {...props}
    >
      {children}
    </motion.div>
  );
}

/** Slide down */
export function AnimateSlideDown({ className, children, ...props }: AnimateProps) {
  return (
    <motion.div
      variants={slideDownVariants}
      initial="hidden"
      animate="visible"
      exit="exit"
      transition={defaultTransition}
      className={cn(className)}
      {...props}
    >
      {children}
    </motion.div>
  );
}

/** Slide from left */
export function AnimateSlideLeft({ className, children, ...props }: AnimateProps) {
  return (
    <motion.div
      variants={slideLeftVariants}
      initial="hidden"
      animate="visible"
      exit="exit"
      transition={defaultTransition}
      className={cn(className)}
      {...props}
    >
      {children}
    </motion.div>
  );
}

/** Slide from right */
export function AnimateSlideRight({ className, children, ...props }: AnimateProps) {
  return (
    <motion.div
      variants={slideRightVariants}
      initial="hidden"
      animate="visible"
      exit="exit"
      transition={defaultTransition}
      className={cn(className)}
      {...props}
    >
      {children}
    </motion.div>
  );
}

/** Scale in/out */
export function AnimateScale({ className, children, ...props }: AnimateProps) {
  return (
    <motion.div
      variants={scaleVariants}
      initial="hidden"
      animate="visible"
      exit="exit"
      transition={defaultTransition}
      className={cn(className)}
      {...props}
    >
      {children}
    </motion.div>
  );
}

/** Expand/collapse (height animation) */
export function AnimateExpand({ className, children, ...props }: AnimateProps) {
  return (
    <motion.div
      variants={expandVariants}
      initial="hidden"
      animate="visible"
      exit="exit"
      transition={defaultTransition}
      className={cn(className)}
      {...props}
    >
      {children}
    </motion.div>
  );
}

// ── Stagger Container ───────────────────────────────────────────────────────

const staggerContainer = {
  visible: {
    transition: {
      staggerChildren: 0.06,
    },
  },
};

const staggerItem = {
  hidden: { opacity: 0, y: 10 },
  visible: { opacity: 1, y: 0 },
};

export function StaggerContainer({ className, children, ...props }: AnimateProps) {
  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={staggerContainer}
      transition={defaultTransition}
      className={cn(className)}
      {...props}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({ className, children, ...props }: AnimateProps) {
  return (
    <motion.div
      variants={staggerItem}
      transition={defaultTransition}
      className={cn(className)}
      {...props}
    >
      {children}
    </motion.div>
  );
}

// ── Page Transition Wrapper ─────────────────────────────────────────────────

export function PageTransition({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 8 }}
      transition={{ duration: 0.25, ease: [0.4, 0, 0.2, 1] }}
      className={cn(className)}
    >
      {children}
    </motion.div>
  );
}

// ── Hover Card ──────────────────────────────────────────────────────────────

export function HoverCard({
  children,
  className,
  scale = 1.02,
}: {
  children: React.ReactNode;
  className?: string;
  scale?: number;
}) {
  return (
    <motion.div
      whileHover={{ scale, transition: { duration: 0.2 } }}
      whileTap={{ scale: 0.98 }}
      className={cn(className)}
    >
      {children}
    </motion.div>
  );
}

// ── Collapse (height animation) ─────────────────────────────────────────────

export function Collapse({
  isOpen,
  children,
  className,
}: {
  isOpen: boolean;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      initial={false}
      animate={isOpen ? { height: "auto", opacity: 1 } : { height: 0, opacity: 0 }}
      transition={{ duration: 0.25, ease: [0.4, 0, 0.2, 1] }}
      className={cn("overflow-hidden", className)}
    >
      {children}
    </motion.div>
  );
}

// ── Re-exports ──────────────────────────────────────────────────────────────

export { motion, type Variants };
export { fadeVariants, slideUpVariants, slideDownVariants, scaleVariants, expandVariants };
export { defaultTransition, springTransition };

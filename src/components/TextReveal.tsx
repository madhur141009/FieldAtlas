import React from "react";
import { motion } from "motion/react";
import { cn } from "@/lib/utils";
import { CINEMATIC_EASE, EDITORIAL_EASE, VIEWPORT_ONCE } from "@/lib/animations";
import { useReducedMotion } from "@/hooks/useReducedMotion";

export type RevealMode = "mask" | "words" | "chars" | "unfold" | "fade";

interface TextRevealProps {
  children: string;
  mode?: RevealMode;
  className?: string;
  delay?: number;
  duration?: number;
  stagger?: number;
  as?: "h1" | "h2" | "h3" | "p" | "span" | "div";
  immediate?: boolean;
}

export const TextReveal: React.FC<TextRevealProps> = React.memo(
  ({
    children,
    mode = "mask",
    className,
    delay = 0,
    duration = 0.95,
    stagger = 0.045,
    as = "div",
    immediate = false,
  }) => {
    const prefersReducedMotion = useReducedMotion();
    const Tag = as;

    if (prefersReducedMotion) {
      return <Tag className={className}>{children}</Tag>;
    }

    if (mode === "mask") {
      return (
        <Tag className={cn("overflow-hidden", className)}>
          <motion.span
            className="block will-change-transform"
            initial={{ y: "106%", opacity: 0.01 }}
            {...(immediate
              ? { animate: { y: "0%", opacity: 1 } }
              : {
                  whileInView: { y: "0%", opacity: 1 },
                  viewport: VIEWPORT_ONCE,
                })}
            transition={{ duration, delay, ease: CINEMATIC_EASE }}
          >
            {children}
          </motion.span>
        </Tag>
      );
    }

    if (mode === "words") {
      const words = children.split(" ");
      return (
        <Tag className={cn("inline-flex flex-wrap gap-x-[0.28em]", className)}>
          {words.map((word, idx) => (
            <span key={`${word}-${idx}`} className="overflow-hidden inline-block pb-[0.06em]">
              <motion.span
                className="inline-block will-change-transform"
                initial={{ y: "108%", rotateZ: 2.5, opacity: 0 }}
                {...(immediate
                  ? { animate: { y: "0%", rotateZ: 0, opacity: 1 } }
                  : {
                      whileInView: { y: "0%", rotateZ: 0, opacity: 1 },
                      viewport: VIEWPORT_ONCE,
                    })}
                transition={{
                  duration: duration * 0.9,
                  delay: delay + idx * stagger,
                  ease: EDITORIAL_EASE,
                }}
              >
                {word}
              </motion.span>
            </span>
          ))}
        </Tag>
      );
    }

    if (mode === "chars") {
      const chars = Array.from(children);
      return (
        <Tag className={cn("inline-block", className)} aria-label={children}>
          {chars.map((char, idx) => (
            <motion.span
              key={`${char}-${idx}`}
              aria-hidden="true"
              className="inline-block will-change-transform"
              style={{ whiteSpace: char === " " ? "pre" : "normal" }}
              initial={{ y: "0.7em", opacity: 0, rotateX: -55 }}
              {...(immediate
                ? { animate: { y: "0em", opacity: 1, rotateX: 0 } }
                : {
                    whileInView: { y: "0em", opacity: 1, rotateX: 0 },
                    viewport: VIEWPORT_ONCE,
                  })}
              transition={{
                duration: duration * 0.72,
                delay: delay + idx * Math.min(stagger, 0.032),
                ease: CINEMATIC_EASE,
              }}
            >
              {char}
            </motion.span>
          ))}
        </Tag>
      );
    }

    if (mode === "unfold") {
      return (
        <Tag className={cn("perspective-stage overflow-hidden", className)}>
          <motion.span
            className="block origin-bottom will-change-transform"
            initial={{
              opacity: 0,
              rotateX: 52,
              y: 32,
              clipPath: "inset(0 0 100% 0)",
            }}
            {...(immediate
              ? {
                  animate: {
                    opacity: 1,
                    rotateX: 0,
                    y: 0,
                    clipPath: "inset(0 0 0% 0)",
                  },
                }
              : {
                  whileInView: {
                    opacity: 1,
                    rotateX: 0,
                    y: 0,
                    clipPath: "inset(0 0 0% 0)",
                  },
                  viewport: VIEWPORT_ONCE,
                })}
            transition={{ duration, delay, ease: EDITORIAL_EASE }}
          >
            {children}
          </motion.span>
        </Tag>
      );
    }

    return (
      <Tag className={className}>
        <motion.span
          className="block"
          initial={{ opacity: 0, y: 18 }}
          {...(immediate
            ? { animate: { opacity: 1, y: 0 } }
            : {
                whileInView: { opacity: 1, y: 0 },
                viewport: VIEWPORT_ONCE,
              })}
          transition={{ duration, delay, ease: EDITORIAL_EASE }}
        >
          {children}
        </motion.span>
      </Tag>
    );
  }
);

TextReveal.displayName = "TextReveal";

"use client";

import { Fragment, useRef } from "react";
import { motion, useScroll, useTransform, type MotionValue } from "motion/react";
import { useLite } from "@/lib/device";
import { useReducedMotionSafe } from "@/lib/hooks";

/** How faint a word is before the scroll reaches it. */
const unlit = 0.18;
/** How far a word lights up when the paragraph stresses other words than this one. */
const setBack = 0.62;

/** The words of `text`, each marked with whether it falls between a pair of **. */
function readWords(text: string) {
  return text.split("**").flatMap((part, i) =>
    part
      .split(" ")
      .filter(Boolean)
      .map((word) => ({ word, stressed: i % 2 === 1 })),
  );
}

function Word({
  children,
  range,
  lit,
  progress,
}: {
  children: string;
  range: [number, number];
  lit: number;
  progress: MotionValue<number>;
}) {
  const opacity = useTransform(progress, range, [unlit, lit]);
  return <motion.span style={{ opacity }}>{children}</motion.span>;
}

/**
 * A paragraph whose words light up one by one as it scrolls up the screen.
 * Wrap a sentence in ** to stress it: the stressed words light up fully and
 * the rest stop a little short, so the paragraph ends with those sentences
 * standing forward. With nothing stressed, every word lights up fully.
 */
export function ScrollText({ text, className }: { text: string; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  // A slow device gets the paragraph as it ends: lighting it word by word is work on every scroll.
  const lite = useLite();
  const reduce = useReducedMotionSafe() || lite;
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.85", "end 0.5"] });

  const words = readWords(text);
  const stresses = words.some((w) => w.stressed);
  const lit = (stressed: boolean) => (stresses && !stressed ? setBack : 1);

  return (
    <p ref={ref} className={className}>
      {words.map(({ word, stressed }, i) => (
        <Fragment key={i}>
          {reduce ? (
            <span style={{ opacity: lit(stressed) }}>{word}</span>
          ) : (
            <Word
              progress={scrollYProgress}
              range={[i / words.length, (i + 1) / words.length]}
              lit={lit(stressed)}
            >
              {word}
            </Word>
          )}{" "}
        </Fragment>
      ))}
    </p>
  );
}

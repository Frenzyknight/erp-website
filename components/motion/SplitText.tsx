"use client";

import { Fragment } from "react";
import { motion } from "motion/react";
import { riseEase } from "@/components/motion/Reveal";

/** Marks each word of `text` that falls inside the phrase `accent`, and each word that opens a new line. */
function splitWords(text: string, accent?: string) {
  const from = accent ? text.replaceAll("\n", " ").indexOf(accent) : -1;
  const to = from + (accent?.length ?? 0);
  const words: { word: string; accented: boolean; breakBefore: boolean }[] = [];
  let at = 0;
  text.split("\n").forEach((line, l) => {
    line.split(" ").forEach((word, w) => {
      words.push({ word, accented: from >= 0 && at >= from && at < to, breakBefore: l > 0 && w === 0 });
      at += word.length + 1;
    });
  });
  return words;
}

/**
 * A heading whose words rise one after another from under their own line,
 * the first time it scrolls into view. Each word sits in a mask; the small
 * padding keeps descenders from being clipped. Pass `accent`, a phrase taken
 * from the text, to set those words in the accent colour. A newline in `text`
 * starts a new line there.
 */
export function SplitText({
  text,
  accent,
  accentClass = "text-highlight-ink",
}: {
  text: string;
  accent?: string;
  accentClass?: string;
}) {
  return (
    <motion.span
      className="block"
      initial="hidden"
      whileInView="shown"
      viewport={{ once: true, margin: "0px 0px -6% 0px" }}
      transition={{ staggerChildren: 0.035 }}
    >
      {splitWords(text, accent).map(({ word, accented, breakBefore }, i) => (
        <Fragment key={i}>
          {breakBefore && <br />}
          <span className="-mb-[0.12em] inline-block overflow-hidden pb-[0.12em] align-bottom">
            <motion.span
              className={`inline-block ${accented ? accentClass : ""}`}
              variants={{ hidden: { y: "115%" }, shown: { y: 0 } }}
              transition={{ duration: 0.9, ease: riseEase }}
            >
              {word}
            </motion.span>
          </span>{" "}
        </Fragment>
      ))}
    </motion.span>
  );
}

"use client";

import { useId, useState } from "react";
import { Plus } from "lucide-react";

/**
 * A line that opens to show more underneath: a plus that turns into a cross,
 * and the text unfolding below it. Closed, the text is not read out or
 * reached by the keyboard.
 */
export function Disclosure({ label, children }: { label: string; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const id = useId();

  return (
    <div>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((o) => !o)}
        className="inline-flex min-h-11 items-center gap-2 text-caption font-medium text-navy transition-colors duration-200 ease-out hover:text-blue"
      >
        <Plus
          aria-hidden
          strokeWidth={1.5}
          className={`size-4 transition-transform duration-300 ease-swift ${open ? "rotate-45" : ""}`}
        />
        {label}
      </button>
      {/* A grid row can be animated between nothing and its content's own height, which a height cannot. */}
      <div
        id={id}
        className={`grid transition-[grid-template-rows,opacity] duration-500 ease-swift ${
          open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
        }`}
      >
        <div className={`overflow-hidden transition-[visibility] duration-500 ${open ? "visible" : "invisible"}`}>
          {children}
        </div>
      </div>
    </div>
  );
}

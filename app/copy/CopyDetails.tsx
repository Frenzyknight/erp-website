"use client";

import { useState, useSyncExternalStore } from "react";

const subscribe = (onChange: () => void) => {
  window.addEventListener("hashchange", onChange);
  return () => window.removeEventListener("hashchange", onChange);
};

/** The email puts the details in the #fragment as base64url, so they never reach the server. */
function decode(hash: string) {
  try {
    const base64 = hash.slice(1).replace(/-/g, "+").replace(/_/g, "/");
    return new TextDecoder().decode(Uint8Array.from(atob(base64), (c) => c.charCodeAt(0)));
  } catch {
    return "";
  }
}

export function CopyDetails() {
  const hash = useSyncExternalStore(subscribe, () => window.location.hash, () => "");
  const text = decode(hash);
  const [status, setStatus] = useState<"idle" | "copied" | "failed">("idle");

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setStatus("copied");
    } catch {
      setStatus("failed");
    }
  }

  return (
    <section className="mx-auto w-full max-w-2xl px-4 pb-20 pt-32">
      <div className="rounded-2xl bg-white p-6 text-ink md:p-10">
        <h1 className="font-display text-h3 text-navy">Enquiry details</h1>
        {text ? (
          <>
            <pre className="my-6 whitespace-pre-wrap break-words rounded-lg bg-surface p-4 font-sans text-caption">
              {text}
            </pre>
            <button
              type="button"
              onClick={copy}
              className="rounded-md bg-blue px-6 py-3 text-caption font-semibold text-white hover:bg-blue-deep"
            >
              {status === "copied" ? "Copied" : "Copy details"}
            </button>
            <p role="status" className="mt-3 text-caption text-muted">
              {status === "failed" ? "Copying was blocked. Select the text above and copy it." : ""}
            </p>
          </>
        ) : (
          <p className="mt-4 text-muted">Open this page from the Copy details button in an enquiry email.</p>
        )}
      </div>
    </section>
  );
}

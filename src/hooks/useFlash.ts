"use client";

import { useEffect, useState } from "react";

const EVENT = "dt:flash";

/** Briefly highlights a row/card after a save (design: 1.5s tint). */
export const flashRow = (id: string) => window.dispatchEvent(new CustomEvent(EVENT, { detail: id }));

export function useFlash() {
  const [id, setId] = useState<string | null>(null);
  useEffect(() => {
    let t: ReturnType<typeof setTimeout>;
    const on = (e: Event) => {
      setId((e as CustomEvent<string>).detail);
      clearTimeout(t);
      t = setTimeout(() => setId(null), 1600);
    };
    window.addEventListener(EVENT, on);
    return () => {
      window.removeEventListener(EVENT, on);
      clearTimeout(t);
    };
  }, []);
  return id;
}

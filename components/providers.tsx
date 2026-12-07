"use client";

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import type { FontKey } from "@/lib/scale";

/* One shared workbench: the audit can send colors to the contrast checker,
   and the 1440px proof reads the same colors, scale and typeface. */
interface Workbench {
  fg: string;
  bg: string;
  base: number;
  ratio: number;
  font: FontKey;
  setFg: (hex: string) => void;
  setBg: (hex: string) => void;
  swapColors: () => void;
  applyColors: (fg: string, bg: string) => void;
  setBase: (n: number) => void;
  setRatio: (n: number) => void;
  setFont: (f: FontKey) => void;
}

const WorkbenchContext = createContext<Workbench | null>(null);

export function Providers({ children }: { children: ReactNode }) {
  // Starts on a pair that fails AA for normal text, so the first view shows a problem and its fix.
  const [fg, setFg] = useState("#7C8AA5");
  const [bg, setBg] = useState("#FFFFFF");
  const [base, setBase] = useState(16);
  const [ratio, setRatio] = useState(1.25);
  const [font, setFont] = useState<FontKey>("body");

  const swapColors = useCallback(() => {
    setFg(bg);
    setBg(fg);
  }, [fg, bg]);

  const applyColors = useCallback((nextFg: string, nextBg: string) => {
    setFg(nextFg);
    setBg(nextBg);
  }, []);

  const value = useMemo<Workbench>(
    () => ({ fg, bg, base, ratio, font, setFg, setBg, swapColors, applyColors, setBase, setRatio, setFont }),
    [fg, bg, base, ratio, font, swapColors, applyColors],
  );

  return <WorkbenchContext.Provider value={value}>{children}</WorkbenchContext.Provider>;
}

export function useWorkbench(): Workbench {
  const ctx = useContext(WorkbenchContext);
  if (!ctx) throw new Error("useWorkbench must be used inside <Providers>");
  return ctx;
}

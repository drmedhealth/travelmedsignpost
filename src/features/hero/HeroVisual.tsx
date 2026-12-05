"use client";

import { motion, useReducedMotion } from "framer-motion";
import { CalendarClock, Mountain, ShieldCheck, Syringe } from "lucide-react";
import dynamic from "next/dynamic";
import { useSyncExternalStore, type ReactNode } from "react";

import { EASE } from "@/components/motion/Motion";
import { useSettingsStore } from "@/stores/settingsStore";

import { StaticPage } from "./StaticPage";

// three.js stays out of the first-load bundle; the static page shows until it arrives.
const GlobeScene = dynamic(() => import("./GlobeScene"), {
  ssr: false,
  loading: () => <StaticPage />,
});

let webglCache: boolean | null = null;
function hasWebGL(): boolean {
  if (webglCache !== null) return webglCache;
  try {
    const canvas = document.createElement("canvas");
    webglCache = Boolean(canvas.getContext("webgl2") ?? canvas.getContext("webgl"));
  } catch {
    webglCache = false;
  }
  return webglCache;
}
const noop = () => () => {};

function Float({
  className,
  delay,
  children,
}: {
  className: string;
  delay: number;
  children: ReactNode;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.94 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.8, delay, ease: EASE }}
      className={`absolute ${className}`}
    >
      <div className="animate-bob">{children}</div>
    </motion.div>
  );
}

export function HeroVisual() {
  const reduce = useReducedMotion();
  const quality = useSettingsStore((s) => s.sceneQuality);
  const webgl = useSyncExternalStore(noop, hasWebGL, () => false);
  const use3d = webgl && quality !== "off";

  return (
    <div className="relative mx-auto aspect-square w-full max-w-[520px]" aria-hidden="true">
      <div className="absolute inset-[10%] rounded-full bg-on-navy/5" />
      <div className="absolute inset-0 rounded-full border border-dashed border-on-navy/15" />
      <div className="absolute right-[4%] bottom-[8%] size-16 rotate-12 rounded-2xl bg-sun sm:size-20" />
      <div className="absolute top-[10%] left-[2%] size-10 -rotate-12 rounded-xl bg-pop sm:size-12" />
      <div className="absolute inset-0">
        {use3d ? <GlobeScene animate={!reduce} /> : <StaticPage />}
      </div>

      <Float className="top-[4%] -right-1 sm:right-0" delay={0.5}>
        <div className="flex items-center gap-2 rounded-2xl bg-surface px-3 py-2 text-ink shadow-lift">
          <Syringe className="size-4 text-primary" />
          <span className="text-[13px] font-bold">Typhoid</span>
          <span className="stamp stamp-recommended text-[10px]">Recommended</span>
        </div>
      </Float>
      <Float className="bottom-[16%] -left-1 sm:-left-4" delay={0.7}>
        <div className="max-w-[220px] rounded-2xl bg-navy px-3 py-2.5 text-on-navy shadow-lift ring-1 ring-on-navy/20">
          <p className="flex items-center gap-1.5 font-mono text-[12px] font-bold text-sun">
            <CalendarClock className="size-3.5" /> Start by
          </p>
          <p className="text-[12.5px] leading-snug text-on-navy/90">
            dates worked back from departure
          </p>
        </div>
      </Float>
      <Float className="right-[2%] bottom-[30%] hidden sm:block" delay={0.9}>
        <div className="flex items-center gap-2 rounded-full bg-sun px-3 py-1.5 text-[12px] font-bold text-sun-ink shadow-lift">
          <ShieldCheck className="size-4" /> Every line cited
        </div>
      </Float>
      <Float className="top-[30%] -left-2 hidden md:block" delay={1.05}>
        <div className="flex items-center gap-2 rounded-full bg-pop px-3 py-1.5 text-[12px] font-bold text-navy-deep shadow-lift">
          <Mountain className="size-4" /> Altitude advice
        </div>
      </Float>
    </div>
  );
}

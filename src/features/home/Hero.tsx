"use client";

import { motion } from "framer-motion";
import { ArrowRight, BookMarked, CalendarClock, KeyRound, Lock, Map } from "lucide-react";
import Link from "next/link";

import { EASE, Magnetic } from "@/components/motion/Motion";
import { HeroVisual } from "@/features/hero/HeroVisual";

const word = {
  hidden: { opacity: 0, y: 26 },
  show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: EASE } },
};

const LINE_1 = ["Pre-travel", "consults,"];
const LINE_2 = ["planned", "and"];

export function Hero({ countryCount }: { countryCount: number }) {
  return (
    <section
      aria-labelledby="hero-title"
      className="relative overflow-hidden bg-navy-deep text-on-navy"
    >
      <div aria-hidden className="dot-layer absolute inset-0 text-on-navy/[0.08]" />
      <div
        aria-hidden
        className="absolute -top-28 -right-24 size-80 animate-bob-slow rounded-full bg-primary/25 sm:size-[26rem]"
      />
      <div className="container-page relative grid items-center gap-10 pt-12 pb-16 sm:pt-16 lg:grid-cols-[1.05fr_1fr] lg:pb-24">
        <div>
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 rounded-full border border-on-navy/20 bg-on-navy/10 px-3 py-1 text-xs font-bold tracking-[0.14em] text-sun uppercase"
          >
            For clinicians · Open source · Free
          </motion.p>
          <motion.h1
            id="hero-title"
            initial="hidden"
            animate="show"
            variants={{ show: { transition: { staggerChildren: 0.07, delayChildren: 0.1 } } }}
            className="mt-5 font-display text-[2.4rem] leading-[1.05] font-extrabold tracking-[-0.035em] text-on-navy sm:text-6xl lg:text-[4rem]"
          >
            <span className="sr-only">Pre-travel consults, planned and cited.</span>
            <span aria-hidden="true">
              {LINE_1.map((w) => (
                <motion.span key={w} variants={word} className="mr-[0.22em] inline-block">
                  {w}
                </motion.span>
              ))}
              <br className="hidden sm:block" />
              {LINE_2.map((w) => (
                <motion.span key={w} variants={word} className="mr-[0.22em] inline-block">
                  {w}
                </motion.span>
              ))}
              <motion.span variants={word} className="inline-block">
                <span className="mark-block bg-sun text-sun-ink">cited.</span>
              </motion.span>
            </span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.45, ease: EASE }}
            className="mt-6 max-w-xl text-lg leading-relaxed text-on-navy/80"
          >
            Enter the itinerary and patient factors. Get vaccines with start-by dates, malaria
            prevention per destination, medicine interactions and advice, every line linked to the
            CDC Yellow Book or the drug label. Copy it as a note or print a traveler handout.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.55, ease: EASE }}
            className="mt-8 flex flex-wrap gap-3"
          >
            <Magnetic>
              <Link href="/plan" className="btn-sun btn-lg shadow-coral">
                Plan a consult <ArrowRight aria-hidden className="size-5" />
              </Link>
            </Magnetic>
            <Link href="/coverage" className="btn-on-navy btn-lg">
              <Map aria-hidden className="size-5" /> {countryCount} destinations
            </Link>
          </motion.div>
          <ul className="mt-8 grid max-w-xl gap-2.5 text-sm text-on-navy/80 sm:grid-cols-2">
            {[
              { icon: CalendarClock, text: "Start-by dates worked back from departure" },
              { icon: BookMarked, text: "Rules cited to CDC pages and drug labels" },
              { icon: Lock, text: "No patient identifiers, no server, no analytics" },
              { icon: KeyRound, text: "Optional AI with your own key" },
            ].map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-2.5">
                <Icon aria-hidden className="size-4 shrink-0 text-sun" />
                {text}
              </li>
            ))}
          </ul>
        </div>
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.9, delay: 0.15, ease: EASE }}
        >
          <HeroVisual />
        </motion.div>
      </div>
    </section>
  );
}

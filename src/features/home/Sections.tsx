import {
  ArrowRight,
  BookMarked,
  ClipboardCopy,
  ClipboardList,
  KeyRound,
  Lock,
  Pill,
  Printer,
  ShieldCheck,
  Syringe,
} from "lucide-react";
import Link from "next/link";

import { Reveal, Stagger, StaggerItem } from "@/components/motion/Motion";
import { SOURCES } from "@/data/sources";

const STEPS = [
  {
    icon: ClipboardList,
    title: "Itinerary and patient",
    text: "Destinations, dates, activities, age, weight, pregnancy, immune status, allergies, prior vaccines and current medicines. No names or record numbers.",
    tone: "bg-sky-soft text-primary",
  },
  {
    icon: Syringe,
    title: "Vaccines with dates",
    text: "Required, recommended and consider tiers, a start-by date for each schedule, and contraindications or precautions from the patient factors.",
    tone: "bg-sun-soft text-sun-ink dark:text-sun",
  },
  {
    icon: Pill,
    title: "Malaria and interactions",
    text: "CDC-listed options per destination, filtered by patient factors, with dose and start/stop timing, plus a curated, cited interaction table.",
    tone: "bg-pop-soft text-pop-ink",
  },
  {
    icon: Printer,
    title: "Note and handout",
    text: "Copy the plan as a clinic note with numbered references, print it, or print a plain-language handout for the traveler.",
    tone: "bg-ok-soft text-ok",
  },
] as const;

const FAQ = [
  {
    q: "Where do the rules come from?",
    a: "From the free online CDC Yellow Book, the CDC Travelers' Health destination pages and FDA drug labels on DailyMed. Each rule carries its source, section, link and the date it was checked, and is summarised in our own words. The Coverage page lists every source and the known gaps.",
  },
  {
    q: "Is the plan a recommendation I can act on without checking?",
    a: "No. It is decision support. Review every line against the linked source and your own judgment, check current CDC Travel Health Notices, and confirm yellow fever entry rules close to departure because they can change.",
  },
  {
    q: "Is this app connected to CDC?",
    a: "No. It is an independent open-source project that summarises and cites CDC's free online content. It is not affiliated with or endorsed by CDC.",
  },
  {
    q: "Do I need an AI key?",
    a: "No. The plan, note and handout are built by a deterministic rules engine in your browser. AI is optional: it can explain the plan or rewrite the handout more plainly, using your own key for Anthropic, OpenAI, Google Gemini or OpenRouter, or a local Ollama model. It cannot add vaccines or medicines, and its reply is checked for any it names that are not in the plan.",
  },
  {
    q: "What about patient privacy?",
    a: "The form asks for no names, dates of birth or record numbers. Nothing is sent to a server. The case lives in tab memory; the optional 'Keep this session' switch uses sessionStorage, which the browser clears when the tab closes. There is no analytics.",
  },
] as const;

export function HowItWorks() {
  return (
    <section
      aria-labelledby="how-title"
      className="relative overflow-hidden border-y border-line/20 bg-surface py-20 sm:py-24"
    >
      <div aria-hidden className="dot-layer absolute inset-0 text-line/25" />
      <div className="container-page relative">
        <Reveal className="max-w-2xl">
          <span className="eyebrow">How it works</span>
          <h2 id="how-title" className="section-title mt-4">
            One form, a <span className="squiggle">complete</span> plan
          </h2>
        </Reveal>
        <Stagger className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((step, i) => (
            <StaggerItem key={step.title} className="card card-hover relative p-6">
              <span className="absolute top-5 right-5 font-mono text-sm font-bold text-muted">
                0{i + 1}
              </span>
              <span
                className={`inline-flex size-12 items-center justify-center rounded-2xl ${step.tone}`}
              >
                <step.icon aria-hidden className="size-6" />
              </span>
              <h3 className="mt-5 text-xl">{step.title}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-muted">{step.text}</p>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  );
}

export function Sources({
  countryCount,
  malariaCount,
}: {
  countryCount: number;
  malariaCount: number;
}) {
  const items = [
    { icon: BookMarked, value: String(countryCount), label: "destinations from CDC pages" },
    { icon: Pill, value: String(malariaCount), label: "with malaria prevention data" },
    {
      icon: ShieldCheck,
      value: String(Object.keys(SOURCES).length),
      label: "cited official sources",
    },
    { icon: ClipboardCopy, value: "1 click", label: "copy as a referenced note" },
  ];
  return (
    <section aria-labelledby="sources-title" className="py-20 sm:py-24">
      <div className="container-page">
        <Reveal className="max-w-2xl">
          <span className="eyebrow">Cited, dated, reviewable</span>
          <h2 id="sources-title" className="section-title mt-4">
            Every line points to its source
          </h2>
          <p className="section-sub">
            Rules are data, not model output. Each one has an id, a source, a section, a link and
            the date it was verified, so you can check it in a click.
          </p>
        </Reveal>
        <Stagger className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((item) => (
            <StaggerItem key={item.label} className="card card-hover p-6">
              <item.icon aria-hidden className="size-8 text-primary" />
              <p className="mt-4 font-display text-4xl font-extrabold">{item.value}</p>
              <p className="mt-1 text-[15px] text-muted">{item.label}</p>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  );
}

export function PrivacyBand() {
  return (
    <section aria-labelledby="privacy-title" className="py-6">
      <div className="container-page">
        <Reveal className="relative overflow-hidden rounded-4xl bg-primary px-6 py-12 text-primary-ink sm:px-12 dark:bg-navy">
          <div
            aria-hidden
            className="dot-layer absolute inset-0 text-primary-ink/10 dark:text-on-navy/10"
          />
          <div
            aria-hidden
            className="absolute -right-10 -bottom-12 size-56 rounded-full bg-sun/90"
          />
          <div className="relative grid gap-8 lg:grid-cols-[1.3fr_1fr]">
            <div>
              <h2
                id="privacy-title"
                className="text-3xl text-primary-ink sm:text-4xl dark:text-on-navy"
              >
                No identifiers, no server
              </h2>
              <p className="mt-4 max-w-xl text-lg text-primary-ink/85 dark:text-on-navy/80">
                There is no TravelMedSignpost server to upload to. The plan is computed in your
                browser. If you use AI, only the structured, de-identified case goes straight from
                your device to the provider you choose.
              </p>
              <Link
                href="/privacy"
                className="mt-6 inline-flex items-center gap-2 font-bold text-primary-ink underline underline-offset-4 dark:text-sun"
              >
                Read the privacy model <ArrowRight aria-hidden className="size-4" />
              </Link>
            </div>
            <ul className="space-y-3 text-[15px] font-semibold">
              {[
                { icon: ClipboardList, text: "Rules engine runs on your device" },
                { icon: Lock, text: "Session kept only if you ask, in sessionStorage" },
                { icon: KeyRound, text: "AES-GCM encrypted keys, never uploaded" },
                { icon: ShieldCheck, text: "No analytics, no tracking" },
              ].map(({ icon: Icon, text }) => (
                <li
                  key={text}
                  className="flex items-center gap-3 rounded-2xl bg-surface px-4 py-3 text-ink shadow-card"
                >
                  <Icon aria-hidden className="size-5 shrink-0 text-primary" />
                  {text}
                </li>
              ))}
            </ul>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

export function Faq() {
  return (
    <section aria-labelledby="faq-title" className="py-20 sm:py-24">
      <div className="container-page grid gap-10 lg:grid-cols-[1fr_1.6fr]">
        <Reveal>
          <span className="eyebrow">FAQ</span>
          <h2 id="faq-title" className="section-title mt-4">
            Good questions
          </h2>
          <p className="section-sub">
            Something else? See <Link href="/coverage">coverage and sources</Link> or open an issue
            on GitHub.
          </p>
        </Reveal>
        <div className="space-y-3">
          {FAQ.map((item) => (
            <details key={item.q} className="group card p-0 open:shadow-lift">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 font-display text-[17px] font-bold [&::-webkit-details-marker]:hidden">
                {item.q}
                <span
                  aria-hidden
                  className="inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-sky-soft font-mono text-primary transition-transform duration-300 group-open:rotate-45"
                >
                  +
                </span>
              </summary>
              <p className="px-5 pb-5 leading-relaxed text-ink/85">{item.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

export function FinalCta() {
  return (
    <section className="pb-4">
      <div className="container-page">
        <Reveal className="relative overflow-hidden rounded-4xl bg-navy-deep px-6 py-14 text-center text-on-navy sm:px-12">
          <div aria-hidden className="dot-layer absolute inset-0 text-on-navy/10" />
          <div aria-hidden className="absolute -top-10 -left-10 size-40 rounded-full bg-pop/30" />
          <div
            aria-hidden
            className="absolute -right-8 -bottom-8 size-32 rotate-12 rounded-3xl bg-sun/80"
          />
          <div className="relative">
            <h2 className="mx-auto max-w-2xl text-3xl text-on-navy sm:text-5xl">
              Plan the trip. <span className="text-sun">Cite</span> every step.
            </h2>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link href="/plan" className="btn-sun btn-lg shadow-coral">
                Plan a consult <ArrowRight aria-hidden className="size-5" />
              </Link>
              <Link href="/coverage" className="btn-on-navy btn-lg">
                Coverage and sources
              </Link>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

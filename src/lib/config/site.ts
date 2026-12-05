/**
 * Brand and URLs live here and only here, so the project can be renamed or moved to a new
 * domain by editing one file (plus `render.yaml` and the README).
 */
export const BRAND = {
  name: "TravelMedSignpost",
  /** Short tagline used in titles and the hero. */
  tagline: "Cited pre-travel plans for clinicians",
  developer: "Dr. Nilesh Panchal",
} as const;

export const REPO_URL = "https://github.com/drmedhealth/travelmedsignpost";
/** Production domain. Override with NEXT_PUBLIC_SITE_URL. */
export const DEFAULT_SITE_URL = "https://travelmedsignpost.com";

const LOCAL_HOST = /^https?:\/\/(?:localhost|127\.0\.0\.1|0\.0\.0\.0|\[::1\])(?::\d+)?(?:\/|$)/i;

/**
 * Public site URL for canonical links, OpenGraph, sitemap and robots. `NEXT_PUBLIC_SITE_URL`
 * overrides the default, except that a production build never points metadata at localhost.
 */
export function resolveSiteUrl(envUrl: string | undefined, nodeEnv: string | undefined): string {
  const candidate = envUrl?.trim();
  if (!candidate) return DEFAULT_SITE_URL;
  if (nodeEnv === "production" && LOCAL_HOST.test(candidate)) return DEFAULT_SITE_URL;
  return candidate.replace(/\/+$/, "");
}

export const SITE_URL = resolveSiteUrl(process.env.NEXT_PUBLIC_SITE_URL, process.env.NODE_ENV);

export const SITE = {
  name: BRAND.name,
  title: `${BRAND.name}: cited pre-travel consultation plans`,
  description:
    "Open-source pre-travel consultation planner for clinicians: vaccines with start-by dates, malaria prophylaxis filtered by patient factors, label-based interaction checks and a traveler handout, every line cited to CDC or FDA sources. Bring your own AI key for optional explanations.",
  url: SITE_URL,
  repoUrl: REPO_URL,
  issuesUrl: `${REPO_URL}/issues`,
  newIssueUrl: `${REPO_URL}/issues/new/choose`,
  developer: BRAND.developer,
} as const;

/** The one-line safety notice shown wherever AI output appears. */
export const CLINICIAN_NOTICE =
  "For clinicians. Decision support only: review every plan, explanation and handout before use. Not medical advice. Not affiliated with CDC.";

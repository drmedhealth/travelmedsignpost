import type { Citation } from "./sources";

/**
 * Short advice sections, summarised in our own words from the linked CDC pages. Traveler lines
 * feed the plain-language handout; clinician lines appear only in the clinician plan.
 */

export interface AdviceRule {
  id: "food-water" | "insects" | "altitude" | "notices";
  title: string;
  traveler: string[];
  clinician: string[];
  citations: Citation[];
}

export const ADVICE: Record<AdviceRule["id"], AdviceRule> = {
  "food-water": {
    id: "food-water",
    title: "Food, water and travelers' diarrhea",
    traveler: [
      "Choose food and drinks carefully, and wash your hands with soap (or use a hand sanitizer with at least 60% alcohol).",
      "If you get diarrhea, drink plenty of fluids. Oral rehydration salts mixed with safe water work best.",
      "Loperamide can ease symptoms. Diarrhea with blood or fever needs medical advice, not loperamide alone.",
      "Babies and young children dry out faster: start oral rehydration early.",
    ],
    clinician: [
      "Antibiotic prophylaxis is generally not recommended for most travelers (resistance and C. difficile risks); it may rarely be considered for high-risk travelers such as the immunocompromised.",
      "Bismuth subsalicylate prophylaxis reduced TD by about half in studies; avoid with aspirin allergy, gout, kidney insufficiency, anticoagulants, pregnancy and children under 12, and use for no more than 3 weeks.",
      "For severe (incapacitating) diarrhea, dysentery or febrile diarrhea, CDC lists azithromycin as preferred: 1,000 mg once or 500 mg daily for 3 days.",
    ],
    citations: [{ source: "yb-travelers-diarrhea", section: "Prevention; Treatment" }],
  },
  insects: {
    id: "insects",
    title: "Preventing insect bites",
    traveler: [
      "Use an EPA-registered insect repellent with DEET, picaridin, IR3535, oil of lemon eucalyptus (OLE/PMD) or 2-undecanone. Higher strengths last longer.",
      "Put on sunscreen first, then repellent.",
      "Treat clothing and gear (not skin) with permethrin, and sleep under a mosquito net where mosquitoes can get in.",
      "Do not use OLE or PMD products on children under 3 years old.",
    ],
    clinician: [
      "Products under 10% active ingredient may protect for only 1 to 2 hours; DEET efficacy plateaus near 50%.",
      "DEET over sunscreen can lower SPF by about a third; sunscreen may need reapplying more often.",
    ],
    citations: [
      { source: "yb-arthropods", section: "Insect repellents; Permethrin-treated clothing" },
    ],
  },
  altitude: {
    id: "altitude",
    title: "High altitude",
    traveler: [
      "Go up gradually, in stages, rather than all at once.",
      "Avoid alcohol for the first 48 hours at altitude.",
      "Altitude illness can be serious and can affect the brain or lungs. Ask your clinician before you go what to do if you feel unwell at altitude.",
    ],
    clinician: [
      "Any unacclimatized traveler going to a sleeping altitude of 2,450 m (8,000 ft) or higher is at risk; the syndromes are AMS, HACE and HAPE.",
      "CDC advises staged ascent and lists acetazolamide to speed acclimatization when abrupt ascent is unavoidable; see the chapter for the schedule and doses.",
    ],
    citations: [{ source: "yb-altitude", section: "Risk; Prevention" }],
  },
  notices: {
    id: "notices",
    title: "Check current Travel Health Notices",
    traveler: [
      "Outbreaks change often. Check the CDC Travel Health Notices for your destinations shortly before you leave.",
    ],
    clinician: [
      "Outbreak status (for example cholera, chikungunya, measles, polio) changes faster than this rules data; re-check notices and destination pages on the day of the visit.",
    ],
    citations: [{ source: "cdc-notices", section: "Travel Health Notices (live list)" }],
  },
};

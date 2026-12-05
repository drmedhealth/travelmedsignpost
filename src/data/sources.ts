/**
 * Every official document the rules cite. Rules reference a source by id plus the exact
 * section, so one citation renders as "<title> · <section>" with a link. `verifiedOn` is the
 * date the page was fetched and checked for this release.
 */
export interface Source {
  id: string;
  title: string;
  publisher: string;
  url: string;
  /** Date shown on the page itself (last updated / reviewed), when the page states one. */
  pageDate?: string;
  verifiedOn: string;
}

export const DATA_VERIFIED_ON = "2026-12-05";

const yb = (path: string) => `https://www.cdc.gov/yellow-book/hcp/${path}.html`;
const dailymed = (setid: string) =>
  `https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=${setid}`;

export const SOURCES = {
  "cdc-destinations": {
    id: "cdc-destinations",
    title: "CDC Travelers' Health: Destinations (Vaccines and Medicines tables)",
    publisher: "US Centers for Disease Control and Prevention",
    url: "https://wwwnc.cdc.gov/travel/destinations/list",
    verifiedOn: DATA_VERIFIED_ON,
  },
  "cdc-notices": {
    id: "cdc-notices",
    title: "CDC Travel Health Notices",
    publisher: "US Centers for Disease Control and Prevention",
    url: "https://wwwnc.cdc.gov/travel/notices",
    verifiedOn: DATA_VERIFIED_ON,
  },
  "yb-by-country": {
    id: "yb-by-country",
    title: "CDC Yellow Book: Yellow Fever Vaccine & Malaria Prevention Information, by Country",
    publisher: "US Centers for Disease Control and Prevention",
    url: yb(
      "preparing-international-travelers/yellow-fever-vaccine-and-malaria-prevention-information-by-country",
    ),
    pageDate: "2025-04-23",
    verifiedOn: DATA_VERIFIED_ON,
  },
  "yb-malaria": {
    id: "yb-malaria",
    title: "CDC Yellow Book: Malaria",
    publisher: "US Centers for Disease Control and Prevention",
    url: yb("travel-associated-infections-diseases/malaria"),
    pageDate: "2025-04-23",
    verifiedOn: DATA_VERIFIED_ON,
  },
  "yb-yellow-fever": {
    id: "yb-yellow-fever",
    title: "CDC Yellow Book: Yellow Fever",
    publisher: "US Centers for Disease Control and Prevention",
    url: yb("travel-associated-infections-diseases/yellow-fever"),
    pageDate: "2025-04-23",
    verifiedOn: DATA_VERIFIED_ON,
  },
  "yb-typhoid": {
    id: "yb-typhoid",
    title: "CDC Yellow Book: Typhoid and Paratyphoid Fever",
    publisher: "US Centers for Disease Control and Prevention",
    url: yb("travel-associated-infections-diseases/typhoid-and-paratyphoid-fever"),
    pageDate: "2025-04-23",
    verifiedOn: DATA_VERIFIED_ON,
  },
  "yb-cholera": {
    id: "yb-cholera",
    title: "CDC Yellow Book: Cholera",
    publisher: "US Centers for Disease Control and Prevention",
    url: yb("travel-associated-infections-diseases/cholera"),
    pageDate: "2025-04-23",
    verifiedOn: DATA_VERIFIED_ON,
  },
  "yb-je": {
    id: "yb-je",
    title: "CDC Yellow Book: Japanese Encephalitis",
    publisher: "US Centers for Disease Control and Prevention",
    url: yb("travel-associated-infections-diseases/japanese-encephalitis"),
    pageDate: "2026-02-20",
    verifiedOn: DATA_VERIFIED_ON,
  },
  "yb-rabies": {
    id: "yb-rabies",
    title: "CDC Yellow Book: Rabies",
    publisher: "US Centers for Disease Control and Prevention",
    url: yb("travel-associated-infections-diseases/rabies"),
    pageDate: "2025-04-23",
    verifiedOn: DATA_VERIFIED_ON,
  },
  "yb-hepatitis-a": {
    id: "yb-hepatitis-a",
    title: "CDC Yellow Book: Hepatitis A",
    publisher: "US Centers for Disease Control and Prevention",
    url: yb("travel-associated-infections-diseases/hepatitis-a"),
    pageDate: "2025-04-23",
    verifiedOn: DATA_VERIFIED_ON,
  },
  "cdc-hepb-admin": {
    id: "cdc-hepb-admin",
    title: "CDC: Hepatitis B Vaccine Administration (for healthcare providers)",
    publisher: "US Centers for Disease Control and Prevention",
    url: "https://www.cdc.gov/hepatitis-b/hcp/vaccine-administration/index.html",
    pageDate: "2026-11-09",
    verifiedOn: DATA_VERIFIED_ON,
  },
  "yb-measles": {
    id: "yb-measles",
    title: "CDC Yellow Book: Measles (Rubeola)",
    publisher: "US Centers for Disease Control and Prevention",
    url: yb("travel-associated-infections-diseases/measles-rubeola"),
    pageDate: "2025-04-23",
    verifiedOn: DATA_VERIFIED_ON,
  },
  "yb-polio": {
    id: "yb-polio",
    title: "CDC Yellow Book: Poliomyelitis",
    publisher: "US Centers for Disease Control and Prevention",
    url: yb("travel-associated-infections-diseases/poliomyelitis"),
    pageDate: "2025-04-23",
    verifiedOn: DATA_VERIFIED_ON,
  },
  "yb-meningococcal": {
    id: "yb-meningococcal",
    title: "CDC Yellow Book: Meningococcal Disease",
    publisher: "US Centers for Disease Control and Prevention",
    url: yb("travel-associated-infections-diseases/meningococcal-disease"),
    pageDate: "2025-04-23",
    verifiedOn: DATA_VERIFIED_ON,
  },
  "cdc-chikungunya-vaccines": {
    id: "cdc-chikungunya-vaccines",
    title: "CDC: Chikungunya Vaccines",
    publisher: "US Centers for Disease Control and Prevention",
    url: "https://www.cdc.gov/chikungunya/vaccines/index.html",
    pageDate: "2026-01-23",
    verifiedOn: DATA_VERIFIED_ON,
  },
  "yb-travelers-diarrhea": {
    id: "yb-travelers-diarrhea",
    title: "CDC Yellow Book: Travelers' Diarrhea",
    publisher: "US Centers for Disease Control and Prevention",
    url: yb("preparing-international-travelers/travelers-diarrhea"),
    pageDate: "2026-03-24",
    verifiedOn: DATA_VERIFIED_ON,
  },
  "yb-altitude": {
    id: "yb-altitude",
    title: "CDC Yellow Book: High-Altitude Travel and Altitude Illness",
    publisher: "US Centers for Disease Control and Prevention",
    url: yb("environmental-hazards-risks/high-altitude-travel-and-altitude-illness"),
    verifiedOn: DATA_VERIFIED_ON,
  },
  "yb-arthropods": {
    id: "yb-arthropods",
    title: "CDC Yellow Book: Mosquitoes, Ticks, and Other Arthropods",
    publisher: "US Centers for Disease Control and Prevention",
    url: yb("environmental-hazards-risks/mosquitoes-ticks-and-other-arthropods"),
    pageDate: "2025-04-23",
    verifiedOn: DATA_VERIFIED_ON,
  },
  "label-malarone": {
    id: "label-malarone",
    title: "FDA label: MALARONE (atovaquone and proguanil hydrochloride) tablets",
    publisher: "DailyMed, US National Library of Medicine",
    url: dailymed("fc22e8d8-3bfb-4f70-a599-dd81262a4887"),
    pageDate: "2026-07-23",
    verifiedOn: DATA_VERIFIED_ON,
  },
  "label-mefloquine": {
    id: "label-mefloquine",
    title: "FDA label: Mefloquine hydrochloride tablets (Teva)",
    publisher: "DailyMed, US National Library of Medicine",
    url: dailymed("09716a24-d7da-42b2-af29-c03a1b6670bd"),
    pageDate: "2026-02-04",
    verifiedOn: DATA_VERIFIED_ON,
  },
  "label-arakoda": {
    id: "label-arakoda",
    title: "FDA label: ARAKODA (tafenoquine) tablets",
    publisher: "DailyMed, US National Library of Medicine",
    url: dailymed("299e49d8-470f-4779-a010-4a1ee0e0c6cd"),
    pageDate: "2025-01-14",
    verifiedOn: DATA_VERIFIED_ON,
  },
  "label-primaquine": {
    id: "label-primaquine",
    title: "FDA label: Primaquine phosphate tablets (Sanofi)",
    publisher: "DailyMed, US National Library of Medicine",
    url: dailymed("1bfbf4ae-81b8-4160-a00d-6322aadd4b59"),
    pageDate: "2026-02-23",
    verifiedOn: DATA_VERIFIED_ON,
  },
  "label-chloroquine": {
    id: "label-chloroquine",
    title: "FDA label: Chloroquine phosphate tablets (Chartwell)",
    publisher: "DailyMed, US National Library of Medicine",
    url: dailymed("ff199f31-bfda-45f8-adbd-4662f7054f1c"),
    pageDate: "2026-11-30",
    verifiedOn: DATA_VERIFIED_ON,
  },
  "label-plaquenil": {
    id: "label-plaquenil",
    title: "FDA label: PLAQUENIL (hydroxychloroquine sulfate) tablets",
    publisher: "DailyMed, US National Library of Medicine",
    url: dailymed("34496b43-05a2-45fb-a769-52b12e099341"),
    pageDate: "2026-05-21",
    verifiedOn: DATA_VERIFIED_ON,
  },
  "label-doxycycline": {
    id: "label-doxycycline",
    title: "FDA label: DORYX MPC (doxycycline hyclate) delayed-release tablets",
    publisher: "DailyMed, US National Library of Medicine",
    url: dailymed("f9277bb8-982d-444d-9325-35d5c53a2d35"),
    pageDate: "2026-02-18",
    verifiedOn: DATA_VERIFIED_ON,
  },
  "label-vivotif": {
    id: "label-vivotif",
    title: "FDA label: VIVOTIF (Typhoid Vaccine Live Oral Ty21a)",
    publisher: "DailyMed, US National Library of Medicine",
    url: dailymed("09d800e3-427e-4973-9261-61592d662bbd"),
    pageDate: "2025-02-17",
    verifiedOn: DATA_VERIFIED_ON,
  },
  "label-vaxchora": {
    id: "label-vaxchora",
    title: "FDA label: VAXCHORA (Cholera Vaccine, Live, Oral)",
    publisher: "DailyMed, US National Library of Medicine",
    url: dailymed("2d33d9ae-1fe6-477e-9285-8890f6e98be4"),
    pageDate: "2025-02-17",
    verifiedOn: DATA_VERIFIED_ON,
  },
} as const satisfies Record<string, Source>;

export type SourceId = keyof typeof SOURCES;

export interface Citation {
  source: SourceId;
  /** Exact table, box, section or heading on the source page. */
  section: string;
}

export function sourceOf(id: SourceId): Source {
  return SOURCES[id];
}

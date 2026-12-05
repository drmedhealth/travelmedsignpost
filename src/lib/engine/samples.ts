import { addDays } from "./dates";
import type { TravelCase } from "./types";

/** Synthetic example cases. No real patients: ages, weights and medicines are made up. */

type Patient = TravelCase["patient"];

const BASE_PATIENT: Patient = {
  ageYears: 35,
  ageMonths: 0,
  weightKg: null,
  pregnant: false,
  breastfeeding: false,
  immuno: "none",
  thymusDisorder: false,
  allergies: [],
  priorVaccines: [],
  g6pd: "unknown",
  severeRenalImpairment: false,
  psychiatric: "none",
  seizureHistory: false,
  cardiacConduction: false,
  psoriasis: false,
  meds: [],
};

export interface Sample {
  id: string;
  title: string;
  blurb: string;
  build: (today: string) => TravelCase;
}

export const SAMPLES: readonly Sample[] = [
  {
    id: "safari",
    title: "Safari: Kenya then Tanzania",
    blurb: "Adult on warfarin, 16 days, game parks, 6 weeks to departure.",
    build: (today) => ({
      stops: [
        { slug: "kenya", region: "Maasai Mara" },
        { slug: "tanzania", region: "Serengeti" },
      ],
      departureDate: addDays(today, 42),
      tripLengthDays: 16,
      activities: ["rural", "outdoor"],
      patient: {
        ...BASE_PATIENT,
        ageYears: 58,
        priorVaccines: ["mmr", "polioPrimary"],
        meds: ["warfarin"],
      },
    }),
  },
  {
    id: "vfr-child",
    title: "Family visit: India with a 6-year-old",
    blurb: "VFR child, 20 kg, 4 weeks, departing in 3 weeks.",
    build: (today) => ({
      stops: [{ slug: "india", region: "Gujarat" }],
      departureDate: addDays(today, 21),
      tripLengthDays: 28,
      activities: ["vfr", "rural", "street-food"],
      patient: { ...BASE_PATIENT, ageYears: 6, weightKg: 20, priorVaccines: ["mmr", "hepA"] },
    }),
  },
  {
    id: "pregnant-ghana",
    title: "Pregnant traveler to Ghana",
    blurb: "Second trimester, 10-day work trip to Accra and Kumasi.",
    build: (today) => ({
      stops: [{ slug: "ghana", region: "Accra, Kumasi" }],
      departureDate: addDays(today, 30),
      tripLengthDays: 10,
      activities: [],
      patient: { ...BASE_PATIENT, ageYears: 31, pregnant: true, priorVaccines: ["mmr"] },
    }),
  },
  {
    id: "backpacker",
    title: "Backpacking Thailand, Cambodia, Vietnam",
    blurb: "3 months, rural and border areas, on isotretinoin, G6PD normal.",
    build: (today) => ({
      stops: [
        { slug: "thailand", region: "Bangkok, then the Cambodian border" },
        { slug: "cambodia", region: "" },
        { slug: "vietnam", region: "" },
      ],
      departureDate: addDays(today, 60),
      tripLengthDays: 90,
      activities: ["rural", "outdoor", "animal-contact", "street-food"],
      patient: {
        ...BASE_PATIENT,
        ageYears: 23,
        g6pd: "normal",
        meds: ["isotretinoin", "oral-contraceptive"],
        priorVaccines: ["mmr", "polioPrimary", "hepB"],
      },
    }),
  },
  {
    id: "peru-trek",
    title: "Peru: Cusco trek then the Amazon",
    blurb: "High altitude, then Madre de Dios jungle lodge; history of depression.",
    build: (today) => ({
      stops: [{ slug: "peru", region: "Cusco, Inca Trail, then Puerto Maldonado" }],
      departureDate: addDays(today, 35),
      tripLengthDays: 15,
      activities: ["high-altitude", "rural", "outdoor"],
      patient: {
        ...BASE_PATIENT,
        ageYears: 44,
        psychiatric: "depression-anxiety",
        priorVaccines: ["mmr"],
      },
    }),
  },
];

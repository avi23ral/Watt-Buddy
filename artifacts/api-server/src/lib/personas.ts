import type { CapabilityFlags } from "./tier";

/**
 * Pre-seeded demo personas used for the recorded product walkthrough. This is
 * the single source of truth shared by the seed script (`seed-personas.ts`) and
 * the dev persona switcher route (`routes/dev.ts`). Emails are namespaced under
 * `@sunpay.local` so they can never collide with real Replit OIDC accounts and
 * so the UI can gate the "Demo" switcher on that suffix.
 */
export type PersonaDef = {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  suburb: string;
  province: string;
  monthlyConsumptionKwh: number;
  solarKw: number;
  batteryKwh: number;
  simSeed: number;
  caps: CapabilityFlags;
  referralCode: string;
  /** Spec's headline figure; only used as a pre-seed fallback in the switcher. */
  expectedMonthlyZar: number;
};

export const PERSONAS: PersonaDef[] = [
  {
    id: "persona-thabo",
    email: "thabo.demo@sunpay.local",
    firstName: "Thabo",
    lastName: "Mokoena",
    suburb: "Linden",
    province: "Gauteng",
    monthlyConsumptionKwh: 1800,
    solarKw: 6,
    batteryKwh: 0,
    simSeed: 1001,
    caps: {
      eskom_account: true,
      smart_meter: true,
      solar: true,
      sseg: false,
      battery: false,
      dispatchable_inverter: false,
      vpp: false,
    },
    referralCode: "THABO2026",
    expectedMonthlyZar: 1178,
  },
  {
    id: "persona-naledi",
    email: "naledi.demo@sunpay.local",
    firstName: "Naledi",
    lastName: "Van Zyl",
    suburb: "Bishopscourt",
    province: "Western Cape",
    monthlyConsumptionKwh: 2400,
    solarKw: 10,
    batteryKwh: 15,
    simSeed: 1002,
    caps: {
      eskom_account: true,
      smart_meter: true,
      solar: true,
      sseg: true,
      battery: true,
      dispatchable_inverter: false,
      vpp: false,
    },
    referralCode: "NALEDI2026",
    expectedMonthlyZar: 3240,
  },
  {
    id: "persona-sipho",
    email: "sipho.demo@sunpay.local",
    firstName: "Sipho",
    lastName: "Nkosi",
    suburb: "Midrand",
    province: "Gauteng",
    monthlyConsumptionKwh: 1100,
    solarKw: 0,
    batteryKwh: 0,
    simSeed: 1003,
    caps: {
      eskom_account: true,
      smart_meter: false,
      solar: false,
      sseg: false,
      battery: false,
      dispatchable_inverter: false,
      vpp: false,
    },
    referralCode: "SIPHO2026",
    expectedMonthlyZar: 0,
  },
];

const PERSONA_EMAILS = new Set(PERSONAS.map((p) => p.email));

export function isPersonaEmail(email: string | null | undefined): boolean {
  return typeof email === "string" && PERSONA_EMAILS.has(email);
}

export function personaByEmail(email: string): PersonaDef | undefined {
  return PERSONAS.find((p) => p.email === email);
}

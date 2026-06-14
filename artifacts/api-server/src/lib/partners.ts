export type PartnerCategory = "finance" | "hardware" | "software" | "regulatory";

export const CTA_DEFAULTS: Record<PartnerCategory, string> = {
  finance: "Get pre-approval",
  hardware: "Get a quote",
  software: "Learn more",
  regulatory: "View role",
};

export const PARTNER_CATEGORY_ORDER: PartnerCategory[] = [
  "finance",
  "hardware",
  "software",
  "regulatory",
];

export const PARTNER_INITIALS: Record<string, string> = {
  "Standard Bank": "SB",
  Nedbank: "ND",
  WesBank: "WB",
  Capitec: "CP",
  "Versofy SOLAR": "VS",
  GoSolr: "GS",
  Sunsynk: "SS",
  SolarEdge: "SE",
  "Freedom Won": "FW",
  Pylontech: "PY",
  Conlog: "CO",
  Sigenergy: "SG",
  GridCars: "GC",
  AWS: "AWS",
  "Eskom (NEDCSA + NTCSA)": "ES",
  NERSA: "NR",
  SAPVIA: "SP",
};

// Real partner logos provided by the brand, served from the web app's
// public/partners/ directory. Partners without an entry fall back to initials.
export const PARTNER_LOGO: Record<string, string> = {
  "Standard Bank": "partners/standard-bank.jpeg",
  Nedbank: "partners/nedbank.png",
  Sunsynk: "partners/sunsynk.png",
  SolarEdge: "partners/solaredge.png",
  AWS: "partners/aws.png",
  "Eskom (NEDCSA + NTCSA)": "partners/eskom.png",
  NERSA: "partners/nersa.jpeg",
};

export function logoFor(name: string): string | undefined {
  return PARTNER_LOGO[name];
}

function slug(name: string): string {
  return name
    .toLowerCase()
    .replace(/\(.*?\)/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function initialsFor(name: string): string {
  return PARTNER_INITIALS[name] ?? name.slice(0, 2).toUpperCase();
}

type PartnerSeed = {
  name: string;
  category: PartnerCategory;
  subCategory: string;
  oneLiner: string;
  tierRelevance: number[];
  isAnchor: boolean;
  orderInCategory: number;
};

export const PARTNER_SEED: PartnerSeed[] = [
  // FINANCE
  {
    name: "Standard Bank",
    category: "finance",
    subCategory: "loan",
    oneLiner: "Solar finance via LookSee · pre-approval in minutes",
    tierRelevance: [3, 5],
    isAnchor: true,
    orderInCategory: 0,
  },
  {
    name: "Nedbank",
    category: "finance",
    subCategory: "loan",
    oneLiner: "Solar loan, open to all South Africans",
    tierRelevance: [3, 5],
    isAnchor: false,
    orderInCategory: 1,
  },
  {
    name: "WesBank",
    category: "finance",
    subCategory: "loan",
    oneLiner: "Competitive asset finance for solar systems",
    tierRelevance: [3, 5],
    isAnchor: false,
    orderInCategory: 2,
  },
  {
    name: "Capitec",
    category: "finance",
    subCategory: "loan",
    oneLiner: "Solar finance for everyday South Africans",
    tierRelevance: [3, 5],
    isAnchor: false,
    orderInCategory: 3,
  },
  // HARDWARE
  {
    name: "Versofy SOLAR",
    category: "hardware",
    subCategory: "installer",
    oneLiner: "Solar-as-a-service · national installer network",
    tierRelevance: [3],
    isAnchor: false,
    orderInCategory: 0,
  },
  {
    name: "GoSolr",
    category: "hardware",
    subCategory: "installer",
    oneLiner: "Subscription solar · no upfront capital",
    tierRelevance: [3],
    isAnchor: false,
    orderInCategory: 1,
  },
  {
    name: "Sunsynk",
    category: "hardware",
    subCategory: "inverter",
    oneLiner: "South Africa's most-installed hybrid inverter",
    tierRelevance: [3, 6],
    isAnchor: true,
    orderInCategory: 2,
  },
  {
    name: "SolarEdge",
    category: "hardware",
    subCategory: "inverter",
    oneLiner: "Premium grid-tied inverter · 12-year warranty",
    tierRelevance: [3, 6],
    isAnchor: false,
    orderInCategory: 3,
  },
  {
    name: "Freedom Won",
    category: "hardware",
    subCategory: "battery",
    oneLiner: "Africa's largest lithium battery manufacturer",
    tierRelevance: [5],
    isAnchor: false,
    orderInCategory: 4,
  },
  {
    name: "Pylontech",
    category: "hardware",
    subCategory: "battery",
    oneLiner: "Global volume leader · 8-year SA track record",
    tierRelevance: [5],
    isAnchor: false,
    orderInCategory: 5,
  },
  {
    name: "Conlog",
    category: "hardware",
    subCategory: "meter",
    oneLiner: "Smart meters · National Treasury RT29 partner",
    tierRelevance: [2],
    isAnchor: false,
    orderInCategory: 6,
  },
  // SOFTWARE
  {
    name: "Sigenergy",
    category: "software",
    subCategory: "platform",
    oneLiner: "AI-native all-in-one inverter system",
    tierRelevance: [6],
    isAnchor: false,
    orderInCategory: 0,
  },
  {
    name: "GridCars",
    category: "software",
    subCategory: "platform",
    oneLiner: "EV charging network · controllable load partner",
    tierRelevance: [6, 7],
    isAnchor: false,
    orderInCategory: 1,
  },
  {
    name: "AWS",
    category: "software",
    subCategory: "platform",
    oneLiner: "Cloud infrastructure · enterprise-grade reliability",
    tierRelevance: [1, 2, 3, 4, 5, 6, 7],
    isAnchor: false,
    orderInCategory: 2,
  },
  // REGULATORY
  {
    name: "Eskom (NEDCSA + NTCSA)",
    category: "regulatory",
    subCategory: "utility",
    oneLiner: "Distribution + transmission counterparty",
    tierRelevance: [1, 2, 3, 4, 5, 6, 7],
    isAnchor: true,
    orderInCategory: 0,
  },
  {
    name: "NERSA",
    category: "regulatory",
    subCategory: "regulator",
    oneLiner: "Energy regulator · Market Code 2026",
    tierRelevance: [4, 7],
    isAnchor: true,
    orderInCategory: 1,
  },
  {
    name: "SAPVIA",
    category: "regulatory",
    subCategory: "industry_body",
    oneLiner: "SA Photovoltaic Industry Association",
    tierRelevance: [3, 4],
    isAnchor: false,
    orderInCategory: 2,
  },
];

export function seedRowFor(p: PartnerSeed) {
  return {
    name: p.name,
    category: p.category,
    subCategory: p.subCategory,
    oneLiner: p.oneLiner,
    tierRelevance: p.tierRelevance,
    logoSlot: `/partners/${slug(p.name)}.svg`,
    ctaText: CTA_DEFAULTS[p.category],
    isAnchor: p.isAnchor,
    orderInCategory: p.orderInCategory,
  };
}

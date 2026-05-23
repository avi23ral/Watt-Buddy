import type { Capabilities } from "@workspace/db";

export const GATE_KEYS = [
  "eskom_account",
  "smart_meter",
  "solar",
  "sseg",
  "battery",
  "dispatchable_inverter",
  "vpp",
] as const;

export type GateKey = (typeof GATE_KEYS)[number];

export type CapabilityFlags = {
  eskom_account: boolean;
  smart_meter: boolean;
  solar: boolean;
  sseg: boolean;
  battery: boolean;
  dispatchable_inverter: boolean;
  vpp: boolean;
};

export const STARTING_PROFILES = [
  "new_to_eskom",
  "eskom_customer",
  "smart_meter",
  "solar",
  "solar_registered",
  "solar_battery",
  "solar_battery_dispatchable",
] as const;

export type StartingProfile = (typeof STARTING_PROFILES)[number];

const PROFILE_CAPS: Record<StartingProfile, GateKey[]> = {
  new_to_eskom: [],
  eskom_customer: ["eskom_account"],
  smart_meter: ["eskom_account", "smart_meter"],
  solar: ["eskom_account", "smart_meter", "solar"],
  solar_registered: ["eskom_account", "smart_meter", "solar", "sseg"],
  solar_battery: ["eskom_account", "smart_meter", "solar", "sseg", "battery"],
  solar_battery_dispatchable: [
    "eskom_account",
    "smart_meter",
    "solar",
    "sseg",
    "battery",
    "dispatchable_inverter",
  ],
};

export function capsFromStartingProfile(profile: StartingProfile): CapabilityFlags {
  const set = new Set<GateKey>(PROFILE_CAPS[profile]);
  return {
    eskom_account: set.has("eskom_account"),
    smart_meter: set.has("smart_meter"),
    solar: set.has("solar"),
    sseg: set.has("sseg"),
    battery: set.has("battery"),
    dispatchable_inverter: set.has("dispatchable_inverter"),
    vpp: set.has("vpp"),
  };
}

export function flagsFromRow(row: Capabilities): CapabilityFlags {
  return {
    eskom_account: row.eskomAccount,
    smart_meter: row.smartMeter,
    solar: row.solar,
    sseg: row.sseg,
    battery: row.battery,
    dispatchable_inverter: row.dispatchableInverter,
    vpp: row.vpp,
  };
}

export function tierFromCaps(c: CapabilityFlags): number {
  for (let i = 0; i < GATE_KEYS.length; i++) {
    if (!c[GATE_KEYS[i]!]) return i + 1;
  }
  return 7;
}

export const TIER_DEFS: Array<{
  tier: number;
  key:
    | "joiner"
    | "connected"
    | "producer"
    | "registered"
    | "storer"
    | "dispatchable"
    | "grid_hero";
  label: string;
  gate: GateKey;
  description: string;
  revenueMechanic: string;
  partnerHint: string | null;
}> = [
  {
    tier: 1,
    key: "joiner",
    label: "L1 Joiner",
    gate: "eskom_account",
    description: "You're on the grid. Linking your Eskom account unlocks the ladder.",
    revenueMechanic: "Baseline — bill visibility only",
    partnerHint: "Eskom account linking partners",
  },
  {
    tier: 2,
    key: "connected",
    label: "L2 Connected",
    gate: "smart_meter",
    description: "Smart meter installed. Real interval data flows in.",
    revenueMechanic: "Time-of-use awareness",
    partnerHint: "Smart meter installers",
  },
  {
    tier: 3,
    key: "producer",
    label: "L3 Producer",
    gate: "solar",
    description: "Solar producing. Self-consumption cuts your daytime bill.",
    revenueMechanic: "Self-consumption savings",
    partnerHint: "Solar EPC partners",
  },
  {
    tier: 4,
    key: "registered",
    label: "L4 Registered",
    gate: "sseg",
    description: "SSEG-registered. Export credits start landing on your bill.",
    revenueMechanic: "Homeflex export credits",
    partnerHint: "SSEG registration consultants",
  },
  {
    tier: 5,
    key: "storer",
    label: "L5 Storer",
    gate: "battery",
    description: "Battery installed. Shift consumption out of peak windows.",
    revenueMechanic: "Peak avoidance arbitrage",
    partnerHint: "Battery suppliers & installers",
  },
  {
    tier: 6,
    key: "dispatchable",
    label: "L6 Dispatchable",
    gate: "dispatchable_inverter",
    description: "Dispatchable inverter. We can call your battery during peak events.",
    revenueMechanic: "Dispatch revenue (Wattbuddy clearing fee applies)",
    partnerHint: "Compatible inverter brands",
  },
  {
    tier: 7,
    key: "grid_hero",
    label: "L7 Grid Hero",
    gate: "vpp",
    description: "Enrolled in the virtual power plant. Earning at every peak event.",
    revenueMechanic: "VPP capacity payments + dispatch",
    partnerHint: "VPP aggregator onboarding",
  },
];

export function nextGate(c: CapabilityFlags): GateKey | null {
  for (const gate of GATE_KEYS) {
    if (!c[gate]) return gate;
  }
  return null;
}

export function tierLabel(tier: number): string {
  return TIER_DEFS[tier - 1]?.label ?? `L${tier}`;
}

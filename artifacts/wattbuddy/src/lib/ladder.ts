export type TierKey =
  | "joiner"
  | "connected"
  | "producer"
  | "registered"
  | "storer"
  | "dispatchable"
  | "grid_hero";

/**
 * Default incremental monthly uplift (ZAR) contributed by each rung for a
 * canonical L7 Grid Hero household. Sums to R 4 888/mo. Tunable here.
 */
export const TIER_UPLIFT: Record<TierKey, number> = {
  joiner: 0,
  connected: 80,
  producer: 1100,
  registered: 700,
  storer: 1200,
  dispatchable: 950,
  grid_hero: 858,
};

/**
 * Presentation copy for each rung: "[State]. [What it unlocks]."
 * Overrides the backend description without touching simulation output.
 */
export const TIER_DESCRIPTION: Record<TierKey, string> = {
  joiner: "Eskom account linked. Foundation for everything below.",
  connected: "Smart meter installed. Real interval data flows in.",
  producer: "Solar producing. Self-consumption cuts your daytime bill.",
  registered: "SSEG-registered. Export credits start landing on your bill.",
  storer: "Battery installed. Shift consumption out of peak windows.",
  dispatchable: "Inverter connected. We can call your battery during peak events.",
  grid_hero: "Enrolled in the VPP. Earning at every peak event.",
};

/** Strip the internal "L1 "/"L2 " prefix from a tier label for display. */
export function stripTierPrefix(label: string): string {
  return label.replace(/^L\d+\s+/, "");
}

export type RungUplift = { uplift: number; potential: boolean };

/**
 * Distribute the household's current monthly total across achieved rungs
 * proportional to each rung's default weight, so achieved uplifts sum
 * exactly to the current total. Locked rungs show their potential uplift.
 */
export function computeRungUplifts(
  rungs: Array<{ key: string; achieved: boolean }>,
  currentTotalZar: number,
): RungUplift[] {
  const weights = rungs.map((r) => TIER_UPLIFT[r.key as TierKey] ?? 0);
  const achievedWeight = rungs.reduce(
    (s, r, i) => s + (r.achieved ? weights[i]! : 0),
    0,
  );
  return rungs.map((r, i) => {
    if (r.achieved) {
      const uplift =
        achievedWeight > 0 ? (currentTotalZar * weights[i]!) / achievedWeight : 0;
      return { uplift, potential: false };
    }
    return { uplift: weights[i]!, potential: true };
  });
}

/**
 * Tier-aware "next move" content for the home screen. For L1-L6 this is the
 * next onboarding gate; for L7 it is a plausible operational action.
 */
export const NEXT_MOVE: Record<number, { title: string; body: string }> = {
  1: {
    title: "Verify your Eskom account",
    body: "Link your account to unlock bill visibility and start climbing the ladder.",
  },
  2: {
    title: "Add your smart meter",
    body: "A smart meter brings in real interval data so we can value every kilowatt-hour.",
  },
  3: {
    title: "Register with SSEG",
    body: "Registration lets export credits land on your Eskom bill.",
  },
  4: {
    title: "Add battery storage",
    body: "Storage lets you shift consumption out of peak windows and earn more.",
  },
  5: {
    title: "Connect your inverter",
    body: "A dispatchable inverter lets us call your battery during peak events.",
  },
  6: {
    title: "Enrol in the VPP",
    body: "Join the virtual power plant to earn capacity payments at every peak.",
  },
  7: {
    title: "Tomorrow's peak: 17:30–19:30",
    body: "Pre-authorise dispatch to earn 3× the standard rate during the evening peak.",
  },
};

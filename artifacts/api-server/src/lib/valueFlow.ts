import type { SimTotals } from "./simulator";
import type { CapabilityFlags } from "./tier";

export type Side = {
  actor: string;
  monthlyZar: number;
  lines: Array<{ label: string; zar: number; kind: "revenue" | "cost" | "savings" }>;
};

export function buildValueFlow(opts: {
  tier: number;
  totals: SimTotals;
  caps: CapabilityFlags;
}): { tier: number; household: Side; gridx: Side; eskom: Side; assumptions: string[] } {
  const { tier, totals, caps } = opts;

  // Scale daily → monthly
  const m = 30;
  const monthlySavings = round(totals.dailySavingsZar * m);
  const monthlyExportKwh = round(totals.gridExportKwh * m);
  const monthlyDispatchKwh = round(totals.dispatchedKwh * m);

  // Dispatch revenue (split): Wattbuddy clearing fee 15%, Eskom avoided cost R8/kWh during peak
  const dispatchRevenueZar = round(monthlyDispatchKwh * 6.5);
  const wattbuddyFee = round(dispatchRevenueZar * 0.15);
  const householdDispatch = round(dispatchRevenueZar - wattbuddyFee);

  // VPP capacity payment (flat monthly when enrolled)
  const vppCapacity = caps.vpp ? 180 : 0;
  const vppFee = caps.vpp ? round(vppCapacity * 0.15) : 0;

  // Eskom avoided peaker cost: each dispatched kWh saves ~R12/kWh vs OCGT
  const eskomAvoided = round(monthlyDispatchKwh * 12);

  const householdLines: Side["lines"] = [
    { label: "Self-consumption savings", zar: round(monthlySavings * 0.7), kind: "savings" },
    {
      label: "Export credits (Homeflex)",
      zar: round(monthlyExportKwh * 0.9 - monthlyDispatchKwh * 0.9),
      kind: "savings",
    },
    ...(caps.dispatchable_inverter
      ? [
          {
            label: "Dispatch revenue (your share)",
            zar: householdDispatch,
            kind: "revenue" as const,
          },
        ]
      : []),
    ...(caps.vpp
      ? [
          {
            label: "VPP capacity payment (your share)",
            zar: round(vppCapacity - vppFee),
            kind: "revenue" as const,
          },
        ]
      : []),
  ];

  const gridxLines: Side["lines"] = [];
  if (caps.dispatchable_inverter && dispatchRevenueZar > 0) {
    gridxLines.push({ label: "Clearing fee (15% of dispatch)", zar: wattbuddyFee, kind: "revenue" });
  }
  if (caps.vpp) {
    gridxLines.push({ label: "VPP aggregator fee", zar: vppFee, kind: "revenue" });
  }
  if (gridxLines.length === 0) {
    gridxLines.push({
      label: "No revenue at this tier — climb the ladder",
      zar: 0,
      kind: "revenue",
    });
  }

  const eskomLines: Side["lines"] = [
    {
      label: "Avoided peaker generation cost",
      zar: eskomAvoided,
      kind: "savings",
    },
    {
      label: "Lost retail margin",
      zar: -round(monthlySavings * 0.7 + monthlyExportKwh * 0.9),
      kind: "cost",
    },
  ];

  const household: Side = {
    actor: "You",
    monthlyZar: round(householdLines.reduce((s, l) => s + l.zar, 0)),
    lines: householdLines,
  };
  const gridx: Side = {
    actor: "Wattbuddy",
    monthlyZar: round(gridxLines.reduce((s, l) => s + l.zar, 0)),
    lines: gridxLines,
  };
  const eskom: Side = {
    actor: "Eskom",
    monthlyZar: round(eskomLines.reduce((s, l) => s + l.zar, 0)),
    lines: eskomLines,
  };

  const assumptions = [
    "Homeflex TOU rates (illustrative): peak R5.50, standard R3.20, off-peak R1.80 / kWh import.",
    "Export credits at ~R0.90/kWh (Homeflex 2025 schedule, illustrative).",
    "Eskom avoided peaker cost: R12/kWh during peak events vs OCGT alternative.",
    "Wattbuddy takes a 15% clearing fee on dispatch revenue.",
    `Numbers project today's simulation × 30 days (current tier L${tier}).`,
  ];

  return { tier, household, gridx, eskom, assumptions };
}

function round(n: number): number {
  return Math.round(n * 100) / 100;
}

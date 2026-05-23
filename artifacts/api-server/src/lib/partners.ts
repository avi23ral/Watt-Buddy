type Partner = {
  id: string;
  name: string;
  category: string;
  blurb: string;
  ctaLabel: string;
  commissionHint?: string | null;
};

export const PARTNERS_BY_TIER: Record<number, Partner[]> = {
  1: [
    {
      id: "p-eskom-link",
      name: "MyEskom Connect",
      category: "Account linking",
      blurb: "Pull your Eskom prepaid / contract details and bring them into Wattbuddy.",
      ctaLabel: "Coming soon",
      commissionHint: null,
    },
  ],
  2: [
    {
      id: "p-smartmeter-bay",
      name: "Bay Power Metering",
      category: "Smart meters",
      blurb: "AMI smart meter installation across the Western Cape with City of CT compliance.",
      ctaLabel: "Coming soon",
      commissionHint: "Partner pays Wattbuddy R250 per install",
    },
  ],
  3: [
    {
      id: "p-solar-aurora",
      name: "Aurora Solar EPC",
      category: "Solar installers",
      blurb: "Turnkey 5-15kW residential PV with finance via PaySolar.",
      ctaLabel: "Coming soon",
      commissionHint: null,
    },
    {
      id: "p-solar-helio",
      name: "Helio Roofworks",
      category: "Solar installers",
      blurb: "Premium residential PV with German inverters and 25-year workmanship guarantee.",
      ctaLabel: "Coming soon",
      commissionHint: null,
    },
  ],
  4: [
    {
      id: "p-sseg-consult",
      name: "SSEG Compliance Co",
      category: "SSEG registration",
      blurb: "End-to-end small-scale embedded generator registration with your municipality.",
      ctaLabel: "Coming soon",
      commissionHint: null,
    },
  ],
  5: [
    {
      id: "p-bat-freedomwon",
      name: "Freedom Won eTower",
      category: "LiFePO4 batteries",
      blurb: "South African-made lithium battery storage, 10-year warranty.",
      ctaLabel: "Coming soon",
      commissionHint: null,
    },
    {
      id: "p-bat-pylontech",
      name: "Pylontech US3000C",
      category: "LiFePO4 batteries",
      blurb: "Modular 3.5kWh battery stacks with broad inverter compatibility.",
      ctaLabel: "Coming soon",
      commissionHint: null,
    },
  ],
  6: [
    {
      id: "p-inv-sunsynk",
      name: "Sunsynk 8kW Hybrid",
      category: "Dispatchable inverters",
      blurb: "Cloud-controllable hybrid inverter with Wattbuddy dispatch integration.",
      ctaLabel: "Coming soon",
      commissionHint: null,
    },
    {
      id: "p-inv-victron",
      name: "Victron MultiPlus-II",
      category: "Dispatchable inverters",
      blurb: "Modbus-controllable inverter for advanced grid-services participation.",
      ctaLabel: "Coming soon",
      commissionHint: null,
    },
  ],
  7: [
    {
      id: "p-vpp-onboard",
      name: "Wattbuddy VPP",
      category: "Virtual power plant",
      blurb: "Enrol your battery in the Wattbuddy virtual power plant. Monthly capacity payments + per-event dispatch revenue.",
      ctaLabel: "Coming soon",
      commissionHint: null,
    },
  ],
};

import { Beat, PersonaWalkthrough } from './PersonaWalkthrough';
import {
  Callout,
  TermBadge,
  BrainBadge,
  StatPill,
  MiniEarningBar,
  PERSONA_COLORS,
} from '../ui/PersonaUI';

const GREEN = PERSONA_COLORS.GREEN;
const home = { src: 'app-shots/naledi/home.png', imgH: 3912 };
const ladder = { src: 'app-shots/naledi/ladder.png', imgH: 3352 };

export function NalediScene() {
  const beats: Beat[] = [
    {
      atMs: 400,
      screen: home,
      fromFrac: 0,
      toFrac: 0.18,
      panDuration: 6,
      calloutKey: 'home',
      callout: (
        <Callout accent={GREEN}>
          <div className="text-[1.6vh] uppercase tracking-[0.1em] text-[#0B2E4F]/45 font-bold">
            Earned this month
          </div>
          <StatPill label="" value="R 4 528" accent="#0B2E4F" />
          <p className="mt-[2vh] text-[2.1vh] text-[#0B2E4F]/70 leading-snug">
            On track for R 6 898 — a 10 kW solar + battery home humming at
            9,3 kW peak.
          </p>
        </Callout>
      ),
    },
    {
      atMs: 6800,
      screen: ladder,
      fromFrac: 0.2,
      toFrac: 1,
      panDuration: 9.8,
      calloutKey: 'inverter',
      callout: (
        <Callout accent={GREEN}>
          <TermBadge accent={GREEN} />
          <div className="mt-[2vh] text-[4vh] font-bold text-[#0B2E4F] leading-none">
            Inverter
          </div>
          <p className="mt-[1.6vh] text-[2.2vh] text-[#0B2E4F]/75 leading-snug">
            The smart box that turns your solar and battery into grid-ready
            power. Connect it and SunPay can call on your battery during peak
            demand.
          </p>
          <div className="mt-[2.4vh] inline-flex items-center gap-[1vh] rounded-full bg-[#2F7A4D]/12 text-[#2F7A4D] px-[2vh] py-[0.9vh] text-[1.8vh] font-bold">
            Step 6 · unlocks +R 950/mo
          </div>
        </Callout>
      ),
    },
    {
      atMs: 17000,
      screen: home,
      fromFrac: 0.45,
      toFrac: 0.55,
      panDuration: 7,
      calloutKey: 'brain',
      callout: (
        <Callout accent={GREEN}>
          <BrainBadge />
          <div className="mt-[2vh] text-[3vh] font-bold text-[#0B2E4F] leading-tight">
            Tomorrow&rsquo;s plan
          </div>
          <p className="mt-[1.6vh] text-[2.1vh] text-[#0B2E4F]/70 leading-snug">
            Peak window <span className="font-bold text-[#0B2E4F]">17:30–19:30</span>,
            just <span className="font-bold text-[#0B2E4F]">9% cloud cover</span> —
            her battery is set to cash in.
          </p>
        </Callout>
      ),
    },
    {
      atMs: 24600,
      screen: home,
      fromFrac: 0.55,
      toFrac: 1,
      panDuration: 6,
      calloutKey: 'vpp',
      callout: (
        <Callout accent={GREEN}>
          <div className="text-[2.4vh] font-bold text-[#0B2E4F] mb-[2vh]">
            Join the Virtual Power Plant
          </div>
          <MiniEarningBar now="R 4 528/mo" target="R 11 320/mo" frac={0.4} />
        </Callout>
      ),
    },
  ];

  return (
    <PersonaWalkthrough
      name="Naledi"
      location="Bishopscourt, W. Cape"
      level="Dispatchable · Level 6"
      accent={GREEN}
      beats={beats}
    />
  );
}

import { Beat, PersonaWalkthrough } from './PersonaWalkthrough';
import {
  Callout,
  TermBadge,
  StatPill,
  MiniEarningBar,
  PERSONA_COLORS,
} from '../ui/PersonaUI';

const GOLD = PERSONA_COLORS.GOLD;
const home = { src: 'app-shots/thabo/home.png', imgH: 3836 };
const ladder = { src: 'app-shots/thabo/ladder.png', imgH: 3544 };

export function ThaboScene() {
  const beats: Beat[] = [
    {
      atMs: 400,
      screen: home,
      fromFrac: 0,
      toFrac: 0.2,
      panDuration: 6.8,
      calloutKey: 'home',
      callout: (
        <Callout accent={GOLD}>
          <div className="text-[1.6vh] uppercase tracking-[0.1em] text-[#0B2E4F]/45 font-bold">
            Earned this month
          </div>
          <StatPill label="" value="R 1 554" accent="#0B2E4F" />
          <p className="mt-[2vh] text-[2.1vh] text-[#0B2E4F]/70 leading-snug">
            Real solar earnings, tracked to the rand — available R 0, peak solar
            6,1 kW today.
          </p>
        </Callout>
      ),
    },
    {
      atMs: 7500,
      screen: ladder,
      fromFrac: 0.12,
      toFrac: 0.92,
      panDuration: 13,
      calloutKey: 'sseg',
      callout: (
        <Callout accent={GOLD}>
          <TermBadge accent={GOLD} />
          <div className="mt-[2vh] text-[4vh] font-bold text-[#0B2E4F] leading-none">
            SSEG
          </div>
          <p className="mt-[1.6vh] text-[2.2vh] text-[#0B2E4F]/75 leading-snug">
            Small-Scale Embedded Generation — the official sign-off that lets
            your surplus solar earn export credits on your Eskom bill.
          </p>
          <div className="mt-[2.4vh] inline-flex items-center gap-[1vh] rounded-full bg-[#F4B43C]/15 text-[#b97f12] px-[2vh] py-[0.9vh] text-[1.8vh] font-bold">
            Step 4 · unlocks +R 700/mo
          </div>
        </Callout>
      ),
    },
    {
      atMs: 21300,
      screen: ladder,
      fromFrac: 0.92,
      toFrac: 0.95,
      panDuration: 5.5,
      calloutKey: 'brain',
      callout: (
        <Callout accent={GOLD}>
          <div className="text-[3vh] font-bold text-[#0B2E4F] leading-tight">
            One tap to register
          </div>
          <p className="mt-[1.6vh] text-[2.1vh] text-[#0B2E4F]/70 leading-snug">
            SunPay spots the gap and hands Thabo the next move — tap{' '}
            <span className="font-bold text-[#0B2E4F]">Start</span> and the SSEG
            paperwork is on its way. No maze.
          </p>
        </Callout>
      ),
    },
    {
      atMs: 27400,
      screen: home,
      fromFrac: 0.55,
      toFrac: 1,
      panDuration: 6,
      calloutKey: 'climb',
      callout: (
        <Callout accent={GOLD}>
          <div className="text-[2.4vh] font-bold text-[#0B2E4F] mb-[2vh]">
            His earning power climbs
          </div>
          <MiniEarningBar now="R 1 554/mo" target="R 3 884/mo" frac={0.4} />
        </Callout>
      ),
    },
  ];

  return (
    <PersonaWalkthrough
      name="Thabo"
      location="Linden, Gauteng"
      level="Registered · Level 4"
      accent={GOLD}
      beats={beats}
    />
  );
}

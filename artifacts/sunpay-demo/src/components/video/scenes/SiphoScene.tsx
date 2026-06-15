import { Beat, PersonaWalkthrough } from './PersonaWalkthrough';
import {
  Callout,
  BrainBadge,
  StatPill,
  MiniEarningBar,
  PERSONA_COLORS,
} from '../ui/PersonaUI';

const NAVY = PERSONA_COLORS.NAVY;
const home = { src: 'app-shots/sipho/home.png', imgH: 3924 };
const partners = { src: 'app-shots/sipho/partners.png', imgH: 6242 };

export function SiphoScene() {
  const beats: Beat[] = [
    {
      atMs: 400,
      screen: home,
      fromFrac: 0,
      toFrac: 0.18,
      panDuration: 6,
      calloutKey: 'home',
      callout: (
        <Callout accent={NAVY}>
          <div className="text-[1.6vh] uppercase tracking-[0.1em] text-[#0B2E4F]/45 font-bold">
            Earned this month
          </div>
          <StatPill label="" value="R 39" accent="#0B2E4F" />
          <p className="mt-[2vh] text-[2.1vh] text-[#0B2E4F]/70 leading-snug">
            No solar yet — just a smart meter. Everyone starts somewhere, and
            SunPay still finds the rands.
          </p>
        </Callout>
      ),
    },
    {
      atMs: 6500,
      screen: home,
      fromFrac: 0.18,
      toFrac: 0.85,
      panDuration: 8,
      calloutKey: 'smart',
      callout: (
        <Callout accent={NAVY}>
          <BrainBadge />
          <div className="mt-[2vh] text-[3.4vh] font-bold text-[#0B2E4F] leading-tight">
            A smart meter saves R 469/mo
          </div>
          <p className="mt-[1.6vh] text-[2.1vh] text-[#0B2E4F]/70 leading-snug">
            Time his usage out of peak windows and his earning power leaps —
          </p>
          <div className="mt-[2.4vh]">
            <MiniEarningBar now="R 39/mo" target="R 2 180/mo" frac={0.18} />
          </div>
        </Callout>
      ),
    },
    {
      atMs: 14800,
      screen: partners,
      fromFrac: 0.03,
      toFrac: 0.5,
      panDuration: 6.5,
      calloutKey: 'partners',
      callout: (
        <Callout accent={NAVY}>
          <div className="text-[3vh] font-bold text-[#0B2E4F] leading-tight">
            One ecosystem, one tap
          </div>
          <p className="mt-[1.6vh] text-[2.1vh] text-[#0B2E4F]/70 leading-snug">
            Banks pre-approve finance and vetted installers fit your system —
            some with no upfront capital. The whole journey lives in SunPay.
          </p>
        </Callout>
      ),
    },
  ];

  return (
    <PersonaWalkthrough
      name="Sipho"
      location="Midrand, Gauteng"
      level="Connected · Level 2"
      accent={NAVY}
      beats={beats}
    />
  );
}

import { motion } from 'framer-motion';
import { ReactNode } from 'react';

const NAVY = '#0B2E4F';
const GOLD = '#F4B43C';

export function PersonaHeader({
  name,
  location,
  level,
  accent = GOLD,
}: {
  name: string;
  location: string;
  level: string;
  accent?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="text-[6vh] font-bold tracking-tight text-[#0B2E4F] leading-none">
        {name}
      </div>
      <div className="mt-[1.6vh] flex items-center gap-[1.6vh] text-[2.1vh] text-[#0B2E4F]/55">
        <span>{location}</span>
        <span className="w-[0.6vh] h-[0.6vh] rounded-full bg-[#0B2E4F]/30" />
        <span
          className="font-bold rounded-full px-[1.6vh] py-[0.5vh] text-[1.7vh]"
          style={{ backgroundColor: `${accent}22`, color: accent }}
        >
          {level}
        </span>
      </div>
    </motion.div>
  );
}

export function Callout({
  children,
  accent = GOLD,
}: {
  children: ReactNode;
  accent?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, x: 44 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -24 }}
      transition={{ type: 'spring', stiffness: 240, damping: 26 }}
      className="bg-white rounded-[2.6vh] p-[3.4vh] border border-[#EFEAE0]"
      style={{
        borderLeft: `0.7vh solid ${accent}`,
        boxShadow: '0 2.5vh 6vh rgba(11,46,79,0.13)',
      }}
    >
      {children}
    </motion.div>
  );
}

export function TermBadge({ accent = GOLD }: { accent?: string }) {
  return (
    <div
      className="inline-flex items-center gap-[1vh] rounded-full px-[1.8vh] py-[0.7vh] text-[1.5vh] font-bold uppercase tracking-[0.12em]"
      style={{ backgroundColor: `${accent}1A`, color: accent }}
    >
      <svg
        width="2vh"
        height="2vh"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle cx="12" cy="12" r="10" />
        <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
        <path d="M12 17h.01" />
      </svg>
      Jargon buster
    </div>
  );
}

export function BrainBadge() {
  return (
    <div className="inline-flex items-center gap-[1vh] rounded-full px-[1.8vh] py-[0.7vh] text-[1.5vh] font-bold uppercase tracking-[0.12em] bg-[#0B2E4F]/8 text-[#0B2E4F]">
      <svg
        width="2vh"
        height="2vh"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M12 5a3 3 0 1 0-5.997.142 4 4 0 0 0-2.526 5.77 4 4 0 0 0 .556 6.588A4 4 0 1 0 12 18Z" />
        <path d="M12 5a3 3 0 1 1 5.997.142 4 4 0 0 1 2.526 5.77 4 4 0 0 1-.556 6.588A4 4 0 1 1 12 18Z" />
      </svg>
      SunPay Brain
    </div>
  );
}

export function StatPill({
  label,
  value,
  accent = GOLD,
}: {
  label: string;
  value: string;
  accent?: string;
}) {
  return (
    <div className="flex items-baseline gap-[1.4vh]">
      <span className="text-[4.4vh] font-bold tabular-nums tracking-tight" style={{ color: accent }}>
        {value}
      </span>
      <span className="text-[1.8vh] font-semibold text-[#0B2E4F]/55">{label}</span>
    </div>
  );
}

export function MiniEarningBar({
  now,
  target,
  frac,
}: {
  now: string;
  target: string;
  frac: number;
}) {
  return (
    <div>
      <div className="flex justify-between text-[1.5vh] font-bold uppercase tracking-[0.08em] text-[#0B2E4F]/45">
        <span>Now</span>
        <span>At Grid Hero</span>
      </div>
      <div className="flex justify-between items-end mt-[0.6vh]">
        <span className="text-[3.4vh] font-bold text-[#0B2E4F] tabular-nums">{now}</span>
        <span className="text-[3.4vh] font-bold text-[#F4B43C] tabular-nums">{target}</span>
      </div>
      <div className="mt-[1.6vh] h-[1.6vh] rounded-full bg-[#0B2E4F]/10 overflow-hidden">
        <motion.div
          className="h-full rounded-full"
          style={{ background: 'linear-gradient(90deg,#F4B43C,#e0982a)' }}
          initial={{ width: 0 }}
          animate={{ width: `${Math.round(frac * 100)}%` }}
          transition={{ duration: 1.4, ease: 'easeOut', delay: 0.25 }}
        />
      </div>
    </div>
  );
}

export const PERSONA_COLORS = { NAVY, GOLD, GREEN: '#2F7A4D' };

import { motion } from 'framer-motion';
import { ReactNode } from 'react';

interface StatCardProps {
  label: string;
  value: string;
  sub: string;
  tone?: 'accent' | 'signal' | 'muted';
}

export function StatCard({ label, value, sub, tone = 'accent' }: StatCardProps) {
  const colorMap = {
    accent: 'text-[#1A7A5E]',
    signal: 'text-[#F4B43C]',
    muted: 'text-[#2C2C2A]/40'
  };

  return (
    <div className="bg-[#FFFFFF] rounded-[16px] p-[2.5vh] border-[1px] border-[#EFEAE0] shadow-sm">
      <div className="text-[1.2vh] uppercase tracking-[0.06em] text-[#2C2C2A]/60 font-bold">
        {label}
      </div>
      <div className={`text-[3.5vh] font-bold tracking-tight tabular-nums mt-[1vh] ${colorMap[tone]}`}>
        {value}
      </div>
      <div className="text-[1.4vh] text-[#2C2C2A]/60 mt-[0.5vh]">
        {sub}
      </div>
    </div>
  );
}

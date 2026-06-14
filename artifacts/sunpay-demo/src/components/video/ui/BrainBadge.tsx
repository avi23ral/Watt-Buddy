import { motion } from 'framer-motion';

export function BrainBadge({ className = '' }: { className?: string }) {
  return (
    <span
      className={`inline-flex items-center gap-[0.5vh] rounded-full bg-[#F4B43C] text-[#0B2E4F] font-bold uppercase tracking-[0.04em] leading-none px-[1vh] py-[0.5vh] text-[1.4vh] ${className}`}
    >
      <svg xmlns="http://www.w3.org/2000/svg" width="1.2vh" height="1.2vh" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"/>
      </svg>
      Brain
    </span>
  );
}

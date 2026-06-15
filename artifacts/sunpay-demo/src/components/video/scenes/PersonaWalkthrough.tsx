import { AnimatePresence, motion } from 'framer-motion';
import { useState, useEffect, ReactNode } from 'react';
import { PhoneFrame, PhoneScreen } from '../ui/PhoneFrame';
import { PersonaHeader } from '../ui/PersonaUI';

export interface Beat {
  atMs: number;
  screen: PhoneScreen;
  fromFrac: number;
  toFrac: number;
  panDuration: number;
  calloutKey: string;
  callout: ReactNode;
}

interface PersonaWalkthroughProps {
  name: string;
  location: string;
  level: string;
  accent: string;
  beats: Beat[];
}

export function PersonaWalkthrough({
  name,
  location,
  level,
  accent,
  beats,
}: PersonaWalkthroughProps) {
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    const timers = beats.map((b, i) =>
      setTimeout(() => setPhase(i), b.atMs),
    );
    return () => timers.forEach((t) => clearTimeout(t));
    // beats is a static, scene-scoped array
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const cur = beats[phase];

  return (
    <motion.div
      className="absolute inset-0 overflow-hidden"
      style={{
        background:
          'radial-gradient(130vh 130vh at 88% -12%, rgba(244,180,60,0.18), transparent 60%), #FAF8F3',
      }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="absolute inset-0 flex items-center gap-[7vh] px-[10vh]">
        {/* Phone */}
        <motion.div
          className="flex-none flex items-center justify-center"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        >
          <PhoneFrame
            screen={cur.screen}
            fromFrac={cur.fromFrac}
            toFrac={cur.toFrac}
            panDuration={cur.panDuration}
          />
        </motion.div>

        {/* Right column */}
        <div className="flex-1 flex flex-col justify-center max-w-[74vh]">
          <PersonaHeader
            name={name}
            location={location}
            level={level}
            accent={accent}
          />
          <div className="mt-[4vh] min-h-[36vh]">
            <AnimatePresence mode="wait">
              <div key={cur.calloutKey}>{cur.callout}</div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

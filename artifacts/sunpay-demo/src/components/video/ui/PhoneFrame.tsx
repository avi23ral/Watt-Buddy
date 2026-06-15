import { motion } from 'framer-motion';

export interface PhoneScreen {
  /** path relative to the app base, e.g. "app-shots/thabo/home.png" */
  src: string;
  /** natural pixel height of the screenshot (width is always 780) */
  imgH: number;
}

interface PhoneFrameProps {
  screen: PhoneScreen;
  /** scroll position the screen mounts at, 0 = top, 1 = bottom */
  fromFrac?: number;
  /** scroll position the screen pans to */
  toFrac?: number;
  /** seconds the pan takes */
  panDuration?: number;
  /** phone screen height in vh */
  heightVh?: number;
}

const IMG_W = 780;

export function PhoneFrame({
  screen,
  fromFrac = 0,
  toFrac = 0,
  panDuration = 5,
  heightVh = 82,
}: PhoneFrameProps) {
  const screenH = heightVh;
  const screenW = (screenH * 390) / 844;
  const viewportAspect = 844 / 390; // height / width of the visible window
  const imgAspect = screen.imgH / IMG_W; // height / width of the screenshot
  const maxScrollPct = Math.max(0, 1 - viewportAspect / imgAspect);

  const clamp = (f: number) => Math.max(0, Math.min(1, f));
  const yFrom = -(clamp(fromFrac) * maxScrollPct * 100);
  const yTo = -(clamp(toFrac) * maxScrollPct * 100);

  const base = import.meta.env.BASE_URL;

  return (
    <div
      className="relative"
      style={{ height: `${screenH + 2.4}vh`, width: `${screenW + 2.4}vh` }}
    >
      {/* outer shell */}
      <div
        className="absolute inset-0 rounded-[6vh] bg-[#0B2E4F]"
        style={{ boxShadow: '0 5vh 9vh rgba(11,46,79,0.35)' }}
      />
      <div className="absolute inset-[0.5vh] rounded-[5.6vh] bg-black" />

      {/* screen window */}
      <div
        className="absolute overflow-hidden bg-white"
        style={{
          top: '1.2vh',
          left: '1.2vh',
          width: `${screenW}vh`,
          height: `${screenH}vh`,
          borderRadius: '4.8vh',
        }}
      >
        <motion.img
          key={screen.src}
          src={base + screen.src}
          alt=""
          draggable={false}
          className="absolute top-0 left-0 w-full select-none block"
          initial={{ y: `${yFrom}%`, opacity: 0 }}
          animate={{ y: `${yTo}%`, opacity: 1 }}
          transition={{
            y: { duration: panDuration, ease: [0.4, 0, 0.2, 1] },
            opacity: { duration: 0.45, ease: 'easeOut' },
          }}
        />
        {/* subtle screen glare */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'linear-gradient(135deg, rgba(255,255,255,0.12), transparent 38%)',
          }}
        />
      </div>

      {/* dynamic island */}
      <div
        className="absolute left-1/2 -translate-x-1/2 rounded-full bg-black"
        style={{ top: '2.6vh', width: '11vh', height: '2.4vh' }}
      />
    </div>
  );
}

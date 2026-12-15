import { motion } from 'motion/react';
import { drawLine, fade, inViewOnce } from '../../utils/motion';
import { useIntro } from '../../context/IntroContext';

// Section label in the style of a gallery room number: "IV —— THE CHEFS".
// tone: 'light' on light grounds, 'dark' on dark grounds.
export default function Eyebrow({ numeral, children, tone = 'light', className = '', animate = true }) {
  const { introDone } = useIntro(); // scroll reveals wait for the intro to hand over
  const colour = tone === 'dark' ? 'text-bronze-light' : 'text-bronze-ink';
  const props = animate ? { initial: 'hidden', whileInView: introDone ? 'visible' : undefined, viewport: inViewOnce } : {};
  // Phones: if the words don't fit beside the numeral and rule, they drop to a centred line of their own.
  return (
    <motion.p className={`label flex flex-wrap items-center justify-center gap-x-4 gap-y-2 md:flex-nowrap md:justify-start ${colour} ${className}`} {...props}>
      {numeral && (
        <motion.span variants={fade} className="font-display text-[1.0625rem] font-medium normal-case tracking-[0.08em]">
          {numeral}
        </motion.span>
      )}
      {numeral && <motion.span variants={drawLine} className="block h-px w-10 origin-left bg-current opacity-60" aria-hidden="true" />}
      <motion.span variants={fade}>{children}</motion.span>
    </motion.p>
  );
}

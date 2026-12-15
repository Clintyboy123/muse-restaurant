import { motion } from 'motion/react';
import { inViewOnce, lineUp, stagger } from '../../utils/motion';
import { useIntro } from '../../context/IntroContext';

// A heading whose words rise out of their own masks, one after another.
// `parts`: a string, or an array of { text, em, break } where em renders as italic serif.
// Screen readers get the full sentence once: an aria-label on headings, an sr-only copy on other tags (where
// aria-label isn't allowed). The animated words are hidden from them.
// The last two words travel together, so a heading never ends on a word alone (no widows).
// `duration` overrides the rise time (heroes use the quicker first-screen timing).
export default function SplitHeading({ as = 'h2', parts, className = '', delay = 0, play, gap = 0.06, duration }) {
  const { introDone } = useIntro(); // scroll reveals wait for the intro to hand over
  const Tag = motion[as];
  const list = typeof parts === 'string' ? [{ text: parts }] : parts;
  const label = list.map((p) => p.text).join(' ');
  const isHeading = /^h[1-6]$/.test(as);
  const trigger = play === undefined ? { whileInView: introDone ? 'visible' : undefined, viewport: inViewOnce } : { animate: play ? 'visible' : 'hidden' };
  const rise = duration ? { ...lineUp, visible: { ...lineUp.visible, transition: { ...lineUp.visible.transition, duration } } } : lineUp;

  const words = list.flatMap((part) => {
    const ws = part.text.split(' ');
    return ws.map((w, i) => ({ w, em: part.em, br: part.break && i === ws.length - 1 }));
  });

  const word = ({ w, em }, key) => (
    <span key={key} className={`inline-block overflow-hidden pb-[0.12em] -mb-[0.12em] align-top ${em ? 'statement' : ''}`}>
      <motion.span className="inline-block will-change-transform" variants={rise}>
        {w}
      </motion.span>
    </span>
  );
  const after = (item) => (item.br ? <br /> : ' ');
  const n = words.length;

  return (
    <Tag className={`text-balance ${className}`} aria-label={isHeading ? label : undefined} initial="hidden" variants={stagger(gap, delay)} {...trigger}>
      {!isHeading && <span className="sr-only">{label}</span>}
      <span aria-hidden="true">
        {words.slice(0, Math.max(0, n - 2)).map((item, i) => [word(item, i), <span key={`s${i}`}>{after(item)}</span>])}
        {n >= 2 && !words[n - 2].br ? (
          <span className="whitespace-nowrap">
            {word(words[n - 2], 'a')} {word(words[n - 1], 'b')}
          </span>
        ) : (
          words.slice(Math.max(0, n - 2)).map((item, i) => [word(item, `e${i}`), <span key={`t${i}`}>{after(item)}</span>])
        )}
      </span>
    </Tag>
  );
}

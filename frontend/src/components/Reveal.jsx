import { motion } from 'motion/react';
import { fadeUp, inViewOnce, stagger } from '../utils/motion';
import { useIntro } from '../context/IntroContext';

// Animates its content in the first time it scrolls into view.
//   <Reveal>...</Reveal>                       one block fades up
//   <Reveal group> <Reveal.Item/> ... </Reveal> children arrive one after another
export default function Reveal({ as = 'div', group = false, gap, delay = 0, className, children, ...props }) {
  const { introDone } = useIntro(); // scroll reveals wait for the intro to hand over
  const Tag = motion[as];
  return (
    <Tag className={className} variants={group ? stagger(gap, delay) : fadeUp} initial="hidden" whileInView={introDone ? 'visible' : undefined} viewport={inViewOnce} {...props}>
      {children}
    </Tag>
  );
}

Reveal.Item = function RevealItem({ as = 'div', className, children, ...props }) {
  const Tag = motion[as];
  return (
    <Tag className={className} variants={fadeUp} {...props}>
      {children}
    </Tag>
  );
};

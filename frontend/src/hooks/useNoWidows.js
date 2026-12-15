import { useEffect } from 'react';

// No widows (Clint's rule, every screen size): text-wrap: pretty does most of the work in CSS; this is the fallback.
// In every block of text (paragraphs, headings, list items, quotes, captions, spans styled as blocks) the last two
// words are tied with a non-breaking space, so a line never ends with one word alone. It runs on each page and
// again on just the parts React changes. Hyphenated compounds are kept whole too.
// [data-wrap]: short labels that are meant to wrap on narrow screens (e.g. two-line tabs on a 320px phone).
const SKIP = '[aria-hidden="true"], [data-wrap], .sr-only, svg, script, style, input, textarea, select, [contenteditable]';
const TEXT_BLOCKS = 'p, h1, h2, h3, h4, h5, h6, li, blockquote, figcaption, dd';
const TIED = / \S+\s*$/;
const MAX_TAIL = 18; // never tie a long last word (a URL or e-mail address would be pushed off small screens)

const visibleText = (el) => {
  const out = [];
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, {
    acceptNode: (n) => (n.parentElement.closest(SKIP) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT),
  });
  while (walker.nextNode()) out.push(walker.currentNode);
  return out;
};

// Hyphenated compounds (five-star, husband-and-wife) stay in one piece: a word joiner after the hyphen.
const COMPOUND = /(\p{L})-(?!\u2060)(?=\p{L})/gu;

function tieBlock(el) {
  const nodes = visibleText(el);
  nodes.forEach((n) => {
    if (COMPOUND.test(n.data)) n.data = n.data.replace(COMPOUND, '$1-\u2060');
    COMPOUND.lastIndex = 0;
  });
  const text = nodes.map((n) => n.data).join('');
  if (!text.trim() || TIED.test(text)) return;
  const m = text.match(/[ \t\n]+(?=\S+\s*$)/);
  if (!m || text.trimEnd().length - (m.index + m[0].length) > MAX_TAIL) return;
  // Turn the last character of that final gap into a non-breaking space, in whichever text node holds it.
  let at = m.index + m[0].length - 1;
  for (const n of nodes) {
    if (at < n.data.length) {
      n.data = n.data.slice(0, at) + ' ' + n.data.slice(at + 1);
      return;
    }
    at -= n.data.length;
  }
}

// A text block: an element with text of its own that is a paragraph-type element or isn't laid out inline.
const isBlock = (el) => {
  if (el.closest(SKIP)) return false;
  const ownText = [...el.childNodes].some((c) => c.nodeType === Node.TEXT_NODE && c.data.trim());
  if (!ownText) return false;
  return el.matches(TEXT_BLOCKS) || !getComputedStyle(el).display.startsWith('inline');
};

function tie(root) {
  const el = root.nodeType === Node.ELEMENT_NODE ? root : root.parentElement;
  if (!el || !el.isConnected) return;
  const blocks = new Set();
  // The block this change sits in…
  for (let a = el; a && a !== document.body; a = a.parentElement) {
    if (isBlock(a)) {
      blocks.add(a);
      break;
    }
  }
  // …and every block inside it.
  el.querySelectorAll('*').forEach((c) => isBlock(c) && blocks.add(c));
  blocks.forEach(tieBlock);
}

export default function useNoWidows(key) {
  useEffect(() => {
    let frame = 0;
    const pending = new Set([document.body]);
    const flush = () => {
      frame = 0;
      pending.forEach(tie);
      pending.clear();
    };
    // Only the parts of the page that changed are looked at again (the music timer ticks several times a second).
    const observer = new MutationObserver((records) => {
      records.forEach((r) => {
        if (r.type === 'characterData') pending.add(r.target);
        else r.addedNodes.forEach((n) => pending.add(n));
      });
      if (!frame) frame = requestAnimationFrame(flush);
    });
    frame = requestAnimationFrame(flush);
    observer.observe(document.body, { childList: true, subtree: true, characterData: true });
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [key]);
}

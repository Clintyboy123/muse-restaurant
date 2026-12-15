import { dietLabels } from '../../content/menu';

// One dish (or drink) set like a printed menu: name and price on one line, ingredients beneath in the text face.
// tone: 'light' on ivory/sand, 'dark' on charcoal.
export function Price({ value, tone = 'light' }) {
  return <span className={`shrink-0 font-display text-h4 tabular-nums ${tone === 'dark' ? 'text-bronze-light' : 'text-bronze-ink'}`}>{value}</span>;
}

// The dietary mark (V, VG…), drawn as a ringed badge after the dish name. Its letters come from CSS and it is
// named for screen readers. `stack`: on phones it sits above the centred dish name.
export function Diet({ code, tone = 'light', stack = false }) {
  if (!code) return null;
  return (
    <span
      role="img"
      aria-label={dietLabels[code]}
      title={dietLabels[code]}
      data-code={code}
      className={`label ml-3 inline-flex h-6 min-w-6 items-center justify-center rounded-full border px-1.5 align-middle text-[0.625rem] tracking-[0.12em] before:content-[attr(data-code)] ${stack ? 'max-md:ml-0' : ''} ${tone === 'dark' ? 'border-bronze-light/60 text-bronze-light' : 'border-bronze-ink/50 text-bronze-ink'}`}
    />
  );
}

export default function MenuItem({ item, tone = 'light', centred = false }) {
  const muted = tone === 'dark' ? 'text-mist' : 'text-stone';
  return (
    <div className={`py-5 ${centred ? 'text-center md:text-left' : ''}`}>
      <div className={`flex items-baseline gap-4 ${centred ? 'justify-center md:justify-between' : 'justify-between'}`}>
        {/* Phones (centred): the dietary mark sits above the dish name as a centred stack. */}
        <h4 className={`font-display text-h4 font-normal ${centred ? 'max-md:flex max-md:flex-col-reverse max-md:items-center max-md:gap-2' : ''}`}>
          {item.name}
          <Diet code={item.diet} tone={tone} stack={centred} />
        </h4>
        <span className={centred ? 'hidden md:inline' : undefined}>
          <Price value={item.price} tone={tone} />
        </span>
      </div>
      {item.description && <p className={`mt-1 max-w-[46ch] text-small ${muted} ${centred ? 'mx-auto md:mx-0' : ''}`}>{item.description}</p>}
      {centred && (
        <p className="mt-2 md:hidden">
          <Price value={item.price} tone={tone} />
        </p>
      )}
      {item.extra && <p className={`mt-1 text-small italic ${muted}`}>{item.extra}</p>}
    </div>
  );
}

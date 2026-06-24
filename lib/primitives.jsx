/* ============================================================
   CARNA COURSE · Primitives
   Brand primitives rebuilt from the Carna design system source
   (Button, Tag, Badge, Input) + course-specific helpers:
   a full line-icon set, Logo, PhotoTile, ProgressRing, and
   small hooks (useLocalStorage). Exported to window so the
   other babel scripts can consume them.
   ============================================================ */
const { useState, useEffect, useRef, useCallback, createContext, useContext } = React;

/* ---------- persistence hook ---------- */
function useLocalStorage(key, initial) {
  const [val, setVal] = useState(() => {
    try {
      const raw = localStorage.getItem(key);
      return raw != null ? JSON.parse(raw) : initial;
    } catch (e) { return initial; }
  });
  useEffect(() => {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) {}
  }, [key, val]);
  return [val, setVal];
}

/* ---------- icon set (stroke 1.6, quiet UI) ---------- */
function Icon({ name, size = 20, color = 'currentColor', stroke = 1.6, style = {} }) {
  const P = {
    menu: <><path d="M3 6h18"/><path d="M3 12h18"/><path d="M3 18h18"/></>,
    close: <><path d="M6 6l12 12"/><path d="M18 6L6 18"/></>,
    chevronRight: <path d="M9 6l6 6-6 6"/>,
    chevronLeft: <path d="M15 6l-6 6 6 6"/>,
    chevronDown: <path d="M6 9l6 6 6-6"/>,
    arrowRight: <><path d="M5 12h14"/><path d="M13 6l6 6-6 6"/></>,
    arrowLeft: <><path d="M19 12H5"/><path d="M11 18l-6-6 6-6"/></>,
    play: <path d="M8 5.5v13l11-6.5-11-6.5Z" fill={color} stroke="none"/>,
    pause: <><rect x="7" y="5" width="3.4" height="14" rx="1" fill={color} stroke="none"/><rect x="13.6" y="5" width="3.4" height="14" rx="1" fill={color} stroke="none"/></>,
    globe: <><circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3c2.6 2.5 4 5.7 4 9s-1.4 6.5-4 9c-2.6-2.5-4-5.7-4-9s1.4-6.5 4-9Z"/></>,
    check: <path d="M5 12.5l4.5 4.5L19 7"/>,
    checkCircle: <><circle cx="12" cy="12" r="9"/><path d="M8 12.2l2.6 2.6L16 9.4"/></>,
    circle: <circle cx="12" cy="12" r="8.5"/>,
    x: <><path d="M6 6l12 12"/><path d="M18 6L6 18"/></>,
    leaf: <><path d="M4 20c0-8 6-14 16-15C19 13 13 20 4 20Z"/><path d="M4 20c3-5 7-8 11-9"/></>,
    clock: <><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></>,
    cart: <><circle cx="9" cy="20" r="1.4"/><circle cx="18" cy="20" r="1.4"/><path d="M2 3h2.2l2.2 12.4A2 2 0 0 0 8.6 17h9a2 2 0 0 0 2-1.6L21 7H5.5"/></>,
    spark: <path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z"/>,
    book: <><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5Z"/><path d="M4 5.5v15"/></>,
    film: <><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 4v16M17 4v16M3 9h4M3 15h4M17 9h4M17 15h4"/></>,
    text: <><path d="M5 6h14M5 12h14M5 18h9"/></>,
    image: <><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8.5" cy="9.5" r="1.6"/><path d="M21 16l-5-5L5 20"/></>,
    quote: <><path d="M9 7c-2.5 1-4 3.2-4 6.5V18h5v-5H7c0-2 .8-3.4 2.6-4.2ZM19 7c-2.5 1-4 3.2-4 6.5V18h5v-5h-3c0-2 .8-3.4 2.6-4.2Z" fill={color} stroke="none"/></>,
    layers: <><path d="M12 3 3 8l9 5 9-5-9-5Z"/><path d="M3 13l9 5 9-5"/></>,
    help: <><circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.4 2.3c-.8.3-1.4.9-1.4 1.7v.5"/><path d="M12 17h.01"/></>,
    flag: <><path d="M5 21V4h13l-2.5 4L18 12H5"/></>,
    grip: <><circle cx="9" cy="7" r="1.2" fill={color} stroke="none"/><circle cx="9" cy="12" r="1.2" fill={color} stroke="none"/><circle cx="9" cy="17" r="1.2" fill={color} stroke="none"/><circle cx="15" cy="7" r="1.2" fill={color} stroke="none"/><circle cx="15" cy="12" r="1.2" fill={color} stroke="none"/><circle cx="15" cy="17" r="1.2" fill={color} stroke="none"/></>,
    flip: <><path d="M3 12a9 9 0 0 1 15-6.7L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-15 6.7L3 16"/><path d="M3 21v-5h5"/></>,
    plus: <><path d="M12 5v14M5 12h14"/></>,
    minus: <path d="M5 12h14"/>,
    trash: <><path d="M4 7h16M9 7V5h6v2M6 7l1 13h10l1-13"/></>,
    sliders: <><path d="M4 6h10M18 6h2M4 12h2M10 12h10M4 18h7M15 18h5"/><circle cx="16" cy="6" r="2"/><circle cx="8" cy="12" r="2"/><circle cx="13" cy="18" r="2"/></>,
    wallet: <><rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 10h18"/><circle cx="16.5" cy="14" r="1.2" fill={color} stroke="none"/></>,
    target: <><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.4" fill={color} stroke="none"/></>,
    heart: <path d="M12 20s-7-4.6-9.2-9C1.3 8 3 4.5 6.4 4.5c2 0 3.3 1.2 4.1 2.4l1.5 2 1.5-2c.8-1.2 2.1-2.4 4.1-2.4 3.4 0 5.1 3.5 3.6 6.5C19 15.4 12 20 12 20Z"/>,
  };
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color}
         strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round"
         style={{ flex: '0 0 auto', display: 'block', ...style }} aria-hidden="true">
      {P[name] || null}
    </svg>
  );
}

/* ---------- wordmark ---------- */
function Logo({ size = 26, color = 'var(--text-strong)', dot = 'var(--gold-600)' }) {
  return (
    <span style={{ fontFamily: 'var(--type-display)', fontWeight: 700, fontSize: size, lineHeight: 1, letterSpacing: '0.02em', color }}>
      carna<span style={{ color: dot }}>.</span>
    </span>
  );
}

/* ---------- branded photo placeholder ---------- */
function PhotoTile({ label = 'Food photography', ratio = '4 / 3', radius = 'var(--radius-lg)', tone = 'dark', style = {} }) {
  const tones = {
    dark:  { bg: 'linear-gradient(150deg, var(--aubergine-600), var(--aubergine-900))', mono: 'color-mix(in oklab, var(--gold-400) 65%, transparent)', cap: 'color-mix(in oklab, var(--cream-100) 55%, transparent)' },
    gold:  { bg: 'linear-gradient(150deg, var(--gold-300), var(--gold-500))', mono: 'color-mix(in oklab, var(--aubergine-800) 35%, transparent)', cap: 'color-mix(in oklab, var(--aubergine-800) 55%, transparent)' },
    cream: { bg: 'linear-gradient(150deg, var(--cream-200), var(--cream-300))', mono: 'color-mix(in oklab, var(--aubergine-800) 22%, transparent)', cap: 'color-mix(in oklab, var(--aubergine-800) 45%, transparent)' },
  };
  const t = tones[tone] || tones.dark;
  return (
    <div style={{ position: 'relative', aspectRatio: ratio, background: t.bg, borderRadius: radius, overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', ...style }}>
      <span style={{ fontFamily: 'var(--type-display)', fontWeight: 700, fontSize: 'clamp(56px, 12vw, 120px)', color: t.mono, lineHeight: 1 }}>c</span>
      <span style={{ position: 'absolute', insetInlineStart: 16, bottom: 14, font: '600 10px/1 var(--font-sans)', letterSpacing: '0.16em', textTransform: 'uppercase', color: t.cap }}>{label}</span>
    </div>
  );
}

/* ---------- Button ---------- */
function Button({ children, variant = 'primary', size = 'md', fullWidth = false, disabled = false, iconLeft = null, iconRight = null, style = {}, ...rest }) {
  const sizes = {
    sm: { padding: '8px 16px', font: '500 13px/1 var(--font-sans)', gap: '8px', minHeight: 36 },
    md: { padding: '13px 24px', font: '500 15px/1 var(--font-sans)', gap: '10px', minHeight: 46 },
    lg: { padding: '17px 32px', font: '500 16px/1 var(--font-sans)', gap: '12px', minHeight: 56 },
  };
  const variants = {
    primary:   { background: 'var(--brand)', color: 'var(--text-on-dark)', border: '1px solid var(--brand)' },
    gold:      { background: 'var(--gold-400)', color: 'var(--text-on-gold)', border: '1px solid var(--gold-400)' },
    secondary: { background: 'transparent', color: 'var(--text-strong)', border: '1px solid var(--border-strong)' },
    ghost:     { background: 'transparent', color: 'var(--text-strong)', border: '1px solid transparent' },
  };
  const s = sizes[size] || sizes.md;
  const v = variants[variant] || variants.primary;
  return (
    <button disabled={disabled} className={`carna-btn carna-btn--${variant}`}
      style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: s.gap, padding: s.padding, minHeight: s.minHeight, width: fullWidth ? '100%' : 'auto', font: s.font, letterSpacing: '0.01em', borderRadius: 'var(--radius-pill)', cursor: disabled ? 'not-allowed' : 'pointer', opacity: disabled ? 0.45 : 1, transition: 'background var(--dur-base) var(--ease-standard), transform var(--dur-fast) var(--ease-standard), border-color var(--dur-base) var(--ease-standard)', WebkitFontSmoothing: 'antialiased', ...v, ...style }} {...rest}>
      {iconLeft}{children}{iconRight}
    </button>
  );
}

/* ---------- Tag ---------- */
function Tag({ children, tone = 'neutral', selected = false, dot = false, style = {}, ...rest }) {
  const tones = {
    neutral: { bg: 'color-mix(in oklab, var(--aubergine-800) 6%, transparent)', fg: 'var(--text-body)', bd: 'var(--border-soft)', dot: 'var(--aubergine-400)' },
    gold:    { bg: 'var(--gold-200)', fg: 'var(--aubergine-800)', bd: 'color-mix(in oklab, var(--gold-700) 30%, transparent)', dot: 'var(--gold-700)' },
    plum:    { bg: 'color-mix(in oklab, var(--aubergine-600) 12%, transparent)', fg: 'var(--aubergine-700)', bd: 'color-mix(in oklab, var(--aubergine-600) 28%, transparent)', dot: 'var(--aubergine-600)' },
    success: { bg: 'var(--success-100)', fg: 'var(--success-600)', bd: 'color-mix(in oklab, var(--success-600) 28%, transparent)', dot: 'var(--success-600)' },
  };
  const t = tones[tone] || tones.neutral;
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '7px', padding: '6px 12px', font: '500 12.5px/1 var(--font-sans)', letterSpacing: '0.02em', color: selected ? 'var(--text-on-dark)' : t.fg, background: selected ? 'var(--brand)' : t.bg, border: `1px solid ${selected ? 'var(--brand)' : t.bd}`, borderRadius: 'var(--radius-pill)', whiteSpace: 'nowrap', ...style }} {...rest}>
      {dot && <span style={{ width: 6, height: 6, borderRadius: '50%', background: selected ? 'var(--gold-400)' : t.dot, flex: '0 0 auto' }} />}
      {children}
    </span>
  );
}

/* ---------- Badge ---------- */
function Badge({ children, tone = 'gold', style = {}, ...rest }) {
  const tones = {
    gold:    { bg: 'var(--gold-400)', fg: 'var(--aubergine-800)' },
    dark:    { bg: 'var(--aubergine-800)', fg: 'var(--cream-100)' },
    outline: { bg: 'transparent', fg: 'var(--text-strong)', bd: 'var(--border-strong)' },
    danger:  { bg: 'var(--danger-100)', fg: 'var(--danger-600)' },
    success: { bg: 'var(--success-100)', fg: 'var(--success-600)' },
  };
  const t = tones[tone] || tones.gold;
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', padding: '4px 9px', font: '600 10.5px/1 var(--font-sans)', letterSpacing: '0.1em', textTransform: 'uppercase', color: t.fg, background: t.bg, border: t.bd ? `1px solid ${t.bd}` : '1px solid transparent', borderRadius: 'var(--radius-xs)', ...style }} {...rest}>
      {children}
    </span>
  );
}

/* ---------- ProgressRing (module progress) ---------- */
function ProgressRing({ value = 0, size = 30, stroke = 3, track = 'var(--border-strong)', fill = 'var(--gold-600)', children }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const done = value >= 1;
  return (
    <span style={{ position: 'relative', display: 'inline-flex', width: size, height: size, flex: '0 0 auto' }}>
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={track} strokeWidth={stroke} />
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={fill} strokeWidth={stroke}
          strokeDasharray={c} strokeDashoffset={c * (1 - Math.min(1, Math.max(0, value)))}
          strokeLinecap="round" style={{ transition: 'stroke-dashoffset var(--dur-slow) var(--ease-out)' }} />
      </svg>
      <span style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', color: done ? 'var(--gold-700)' : 'var(--text-muted)' }}>
        {children != null ? children : done ? <Icon name="check" size={size * 0.5} /> : null}
      </span>
    </span>
  );
}

/* ---------- Markdown (lesson written content + scripts) ----------
   Renders lightweight markdown (bold/italic/lists/sub-headings) from
   author-written lesson JSON. `text` may be a single string or an
   array of paragraph strings. Content is local + author-controlled,
   so marked's output is trusted (no extra sanitiser needed). The
   `.md` wrapper class styles the output to the prose tokens. */
function mdToHtml(text) {
  const src = Array.isArray(text) ? text.join('\n\n') : (text || '');
  if (typeof marked === 'undefined') return src; // graceful: show raw if lib missing
  try {
    return marked.parse(src, { breaks: true, gfm: true });
  } catch (e) { return src; }
}
function Markdown({ text, className = 'md', style }) {
  return <div className={className} style={style} dangerouslySetInnerHTML={{ __html: mdToHtml(text) }} />;
}

Object.assign(window, { useLocalStorage, Icon, Logo, PhotoTile, Button, Tag, Badge, ProgressRing, Markdown, mdToHtml });

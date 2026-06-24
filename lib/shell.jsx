/* ============================================================
   CARNA COURSE · Shell
   The course interface: collapsible left sidebar (push or overlay),
   top bar with language switch + overall progress, prev/next footer,
   RTL support, and the block renderer that turns lesson data into
   the templated content blocks. Wires Tweaks (reading size, sidebar
   behaviour). This is the file that mounts the app.
   ============================================================ */
const { useState: useStateS, useEffect: useEffectS, useRef: useRefS } = React;

/* ---------- block renderer ----------
   `content` is the lesson's fetched JSON (or null). While it loads we
   show a light skeleton; if it's missing/invalid we show ComingSoon. */
const BLOCK_MAP = {
  video: VideoBlock, lead: LeadBlock, text: TextBlock, 'stat-row': StatRow,
  pullquote: PullQuote, image: ImageBlock, flipcards: FlipCards, accordion: Accordion,
  'knowledge-check': KnowledgeCheck, grocery: GrocerySim, takeaways: Takeaways,
};
function LessonBody({ lesson, content, status, feedbackMode }) {
  if (status === 'loading') return <LessonSkeleton />;
  if (status === 'missing' || !content || !Array.isArray(content.blocks)) return <ComingSoon lesson={lesson} />;
  return (
    <>
      {content.blocks.map((b, i) => {
        const C = BLOCK_MAP[b.type];
        return C ? <C key={i} block={b} feedbackMode={feedbackMode} /> : null;
      })}
    </>
  );
}

function LessonSkeleton() {
  const bar = (w) => <div style={{ height: 16, width: w, borderRadius: 'var(--radius-sm)', background: 'color-mix(in oklab, var(--aubergine-800) 8%, transparent)' }} />;
  return (
    <Block>
      <div style={{ display: 'grid', gap: 'var(--space-4)' }} aria-busy="true" aria-label="Loading lesson">
        <div style={{ aspectRatio: '16 / 9', borderRadius: 'var(--radius-lg)', background: 'color-mix(in oklab, var(--aubergine-800) 8%, transparent)' }} />
        {bar('80%')}{bar('92%')}{bar('64%')}
      </div>
    </Block>
  );
}

function ComingSoon({ lesson }) {
  return (
    <Block>
      <div style={{ textAlign: 'center', padding: 'var(--space-10) var(--space-6)', border: '1px dashed var(--border-strong)', borderRadius: 'var(--radius-lg)', background: 'var(--surface-card)' }}>
        <div style={{ display: 'inline-flex', marginBottom: 'var(--space-4)', color: 'var(--gold-700)' }}><Icon name="film" size={32} /></div>
        <h3 style={{ font: 'var(--display-md)', marginBottom: 'var(--space-3)' }}>{lesson.title}</h3>
        <p style={{ font: 'var(--text-lg)', color: 'var(--text-muted)', maxWidth: '46ch', margin: '0 auto' }}>
          This lesson follows the same video-first template you see in the showcase lesson — film, transcript, supporting blocks and a knowledge check. Its content is still in production.
        </p>
        <div style={{ marginTop: 'var(--space-5)' }}><Badge tone="outline">In production</Badge></div>
      </div>
    </Block>
  );
}

/* ---------- sidebar ---------- */
function Sidebar({ open, mode, narrow, current, setCurrent, completed, lessonProgress, onClose, rtl }) {
  const overall = Math.round((completed.length / LESSON_ORDER.length) * 100);
  // on narrow screens the sidebar is a full-screen drawer (full width, from the top)
  const fullScreen = !!narrow;
  const floating = fullScreen || mode === 'overlay';
  return (
    <>
      {mode === 'overlay' && !fullScreen && open && <div onClick={onClose} style={{ position: 'fixed', inset: 0, background: 'color-mix(in oklab, var(--aubergine-900) 45%, transparent)', zIndex: 40, backdropFilter: 'blur(2px)' }} />}
      <aside aria-label="Course contents" style={{
        position: floating ? 'fixed' : 'sticky', top: 0,
        insetInlineStart: 0, height: '100vh',
        width: fullScreen ? '100%' : 332, maxWidth: '100vw',
        flex: fullScreen ? 'none' : '0 0 332px', zIndex: 41,
        background: 'var(--surface-inverse)', color: 'var(--text-on-dark)',
        display: 'flex', flexDirection: 'column',
        transform: open ? 'none' : `translateX(${rtl ? '' : '-'}100%)`,
        marginInlineStart: (!fullScreen && mode === 'push' && !open) ? -332 : 0,
        transition: 'transform var(--dur-base) var(--ease-out), margin var(--dur-base) var(--ease-out)',
        boxShadow: floating && open ? 'var(--shadow-lg)' : 'none',
        borderInlineEnd: fullScreen ? 'none' : '1px solid var(--border-ondark)',
      }}>
        {/* sidebar head */}
        <div style={{ padding: 'var(--space-5) var(--space-6)', borderBottom: '1px solid var(--border-ondark)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Logo size={24} color="var(--cream-100)" dot="var(--gold-400)" />
          <button onClick={onClose} aria-label="Close menu" style={iconBtnDark}><Icon name="close" size={18} color="var(--cream-100)" /></button>
        </div>

        {/* course meta + overall progress */}
        <div style={{ padding: 'var(--space-6)', borderBottom: '1px solid var(--border-ondark)' }}>
          <div style={{ font: 'var(--eyebrow)', letterSpacing: 'var(--tracking-eyebrow)', textTransform: 'uppercase', color: 'var(--gold-400)', marginBottom: 8 }}>Course</div>
          <div style={{ font: 'var(--display-sm)', color: 'var(--cream-100)', marginBottom: 'var(--space-4)' }}>{COURSE.title}</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)' }}>
            <ProgressRing value={completed.length / LESSON_ORDER.length} size={44} stroke={4} track="color-mix(in oklab, var(--cream-100) 18%, transparent)" fill="var(--gold-400)">
              <span style={{ font: '600 11px/1 var(--font-mono)', color: 'var(--cream-100)' }}>{overall}%</span>
            </ProgressRing>
            <div style={{ font: 'var(--text-sm)', color: 'var(--text-on-dark-muted)' }}>{completed.length} of {LESSON_ORDER.length} lessons complete</div>
          </div>
        </div>

        {/* module + lesson tree */}
        <nav className="sidebar-nav" style={{ flex: 1, overflowY: 'auto', padding: 'var(--space-4) var(--space-3) var(--space-8)' }}>
          {COURSE.modules.map(m => {
            const mLessons = m.lessons;
            const mDone = mLessons.filter(l => completed.includes(l.id)).length;
            return (
              <div key={m.id} style={{ marginBottom: 'var(--space-5)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)', padding: '6px var(--space-4)' }}>
                  <ProgressRing value={mDone / mLessons.length} size={26} stroke={2.5} track="color-mix(in oklab, var(--cream-100) 16%, transparent)" fill="var(--gold-400)">
                    <span style={{ font: '600 9px/1 var(--font-mono)', color: 'var(--cream-100)' }}>{m.n}</span>
                  </ProgressRing>
                  <div>
                    <div style={{ font: '600 14px/1.2 var(--font-sans)', color: 'var(--cream-100)' }}>{m.title}</div>
                    <div style={{ font: '400 11px/1 var(--font-sans)', color: 'var(--text-on-dark-muted)', marginTop: 3 }}>{mDone}/{mLessons.length} · {m.lessons.length} films</div>
                  </div>
                </div>
                <ul style={{ listStyle: 'none', margin: '4px 0 0', padding: 0 }}>
                  {mLessons.map(l => {
                    const on = current === l.id;
                    const done = completed.includes(l.id);
                    return (
                      <li key={l.id}>
                        <button onClick={() => setCurrent(l.id)} aria-current={on ? 'true' : undefined}
                          style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 'var(--space-3)', padding: '10px var(--space-4)', paddingInlineStart: 'var(--space-7)', border: 'none', background: on ? 'color-mix(in oklab, var(--gold-400) 16%, transparent)' : 'transparent', borderInlineStart: `2px solid ${on ? 'var(--gold-400)' : 'transparent'}`, cursor: 'pointer', textAlign: 'start', transition: 'background var(--dur-fast) var(--ease-standard)' }}
                          className="lesson-link">
                          <span style={{ flex: '0 0 auto', color: done ? 'var(--gold-400)' : 'color-mix(in oklab, var(--cream-100) 40%, transparent)' }}>
                            <Icon name={done ? 'checkCircle' : 'circle'} size={16} />
                          </span>
                          <span style={{ flex: 1, font: on ? '500 13.5px/1.35 var(--font-sans)' : '400 13.5px/1.35 var(--font-sans)', color: on ? 'var(--cream-100)' : 'var(--text-on-dark-muted)' }}>{l.title}</span>
                          {l.built && <span title="Available now" style={{ flex: '0 0 auto' }}><Icon name="play" size={11} color="var(--gold-400)" /></span>}
                          <span style={{ font: '400 11px/1 var(--font-mono)', color: 'color-mix(in oklab, var(--cream-100) 45%, transparent)', flex: '0 0 auto' }}>{l.duration}</span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })}
        </nav>
      </aside>
    </>
  );
}

const iconBtnDark = { width: 38, height: 38, display: 'grid', placeItems: 'center', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-ondark)', background: 'transparent', cursor: 'pointer' };
const iconBtnLight = { width: 42, height: 42, display: 'grid', placeItems: 'center', borderRadius: 'var(--radius-sm)', border: 'none', background: 'transparent', cursor: 'pointer', color: 'var(--text-strong)' };

/* ---------- language switcher ---------- */
const LANGS = [
  { code: 'en', label: 'English', native: 'English', dir: 'ltr' },
  { code: 'ar', label: 'Arabic', native: 'العربية', dir: 'rtl' },
];
function LanguageSwitch({ lang, setLang }) {
  const [open, setOpen] = useStateS(false);
  const ref = useRefS(null);
  useEffectS(() => {
    const h = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', h); return () => document.removeEventListener('mousedown', h);
  }, []);
  const cur = LANGS.find(l => l.code === lang);
  return (
    <div ref={ref} style={{ position: 'relative' }}>
      <button className="topbar-btn" onClick={() => setOpen(o => !o)} aria-haspopup="listbox" aria-expanded={open}
        style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '9px 14px', borderRadius: 'var(--radius-pill)', border: 'none', background: 'transparent', cursor: 'pointer', font: '500 13.5px/1 var(--font-sans)', color: 'var(--text-strong)' }}>
        <Icon name="globe" size={16} color="var(--gold-700)" />
        <span>{cur.native}</span>
        <Icon name="chevronDown" size={14} color="var(--text-subtle)" style={{ transform: open ? 'rotate(180deg)' : 'none', transition: 'transform var(--dur-fast) var(--ease-standard)' }} />
      </button>
      {open && (
        <ul role="listbox" style={{ position: 'absolute', insetInlineEnd: 0, top: 'calc(100% + 8px)', listStyle: 'none', margin: 0, padding: 6, minWidth: 190, background: 'var(--surface-raised)', border: '1px solid var(--border-soft)', borderRadius: 'var(--radius-md)', boxShadow: 'var(--shadow-md)', zIndex: 60 }}>
          {LANGS.map(l => {
            const on = l.code === lang;
            return (
              <li key={l.code}>
                <button role="option" aria-selected={on} onClick={() => { setLang(l.code); setOpen(false); }}
                  style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px', border: 'none', borderRadius: 'var(--radius-sm)', background: on ? 'var(--cream-100)' : 'transparent', cursor: 'pointer', textAlign: 'start' }}>
                  <span style={{ flex: 1 }}>
                    <span style={{ display: 'block', font: '500 14px/1.3 var(--font-sans)', color: 'var(--text-strong)' }}>{l.native}</span>
                    <span style={{ display: 'block', font: '400 11.5px/1 var(--font-sans)', color: 'var(--text-subtle)', marginTop: 3 }}>{l.label}{l.dir === 'rtl' ? ' · RTL' : ''}</span>
                  </span>
                  {on && <Icon name="check" size={15} color="var(--gold-700)" />}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

/* ---------- top bar ---------- */
function TopBar({ onMenu, sidebarOpen, lesson, lang, setLang, completed }) {
  const overall = Math.round((completed.length / LESSON_ORDER.length) * 100);
  return (
    <header style={{ position: 'sticky', top: 0, zIndex: 30, display: 'flex', alignItems: 'center', gap: 'var(--space-4)', padding: '12px clamp(16px, 3vw, 28px)', background: 'color-mix(in oklab, var(--cream-100) 92%, transparent)', backdropFilter: 'blur(10px)', borderBottom: '1px solid var(--border-soft)' }}>
      <button className="topbar-btn" onClick={onMenu} aria-label={sidebarOpen ? 'Hide contents' : 'Show contents'} style={iconBtnLight}>
        <Icon name={sidebarOpen ? 'close' : 'menu'} size={20} />
      </button>
      <div style={{ minWidth: 0, flex: 1 }}>
        <div style={{ font: '600 10.5px/1 var(--font-sans)', letterSpacing: '0.14em', textTransform: 'uppercase', color: 'var(--text-gold)', marginBottom: 4 }}>{lesson.moduleN} · {lesson.moduleTitle}</div>
        <div style={{ font: '500 15px/1.2 var(--font-sans)', color: 'var(--text-strong)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{lesson.title}</div>
      </div>
      {/* overall progress (hide on narrow) */}
      <div className="topbar-progress" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <div style={{ width: 120, height: 6, borderRadius: 3, background: 'var(--cream-300)', overflow: 'hidden' }}>
          <div style={{ height: '100%', width: `${overall}%`, background: 'var(--gold-600)', transition: 'width var(--dur-slow) var(--ease-out)' }} />
        </div>
        <span style={{ font: '600 12px/1 var(--font-mono)', color: 'var(--text-muted)' }}>{overall}%</span>
      </div>
      <LanguageSwitch lang={lang} setLang={setLang} />
    </header>
  );
}

/* ---------- footer nav ---------- */
function FooterNav({ idx, lesson, completed, toggleComplete, go }) {
  const prev = idx > 0 ? LESSON_ORDER[idx - 1] : null;
  const next = idx < LESSON_ORDER.length - 1 ? LESSON_ORDER[idx + 1] : null;
  const done = completed.includes(lesson.id);
  return (
    <footer style={{ borderTop: '1px solid var(--border-soft)', background: 'var(--surface-card)', marginTop: 'var(--space-9)' }}>
      <div style={{ maxWidth: 760, margin: '0 auto', padding: 'var(--space-6) var(--gutter)', display: 'flex', alignItems: 'center', gap: 'var(--space-4)', flexWrap: 'wrap' }}>
        <button onClick={() => prev && go(prev.id)} disabled={!prev}
          style={{ display: 'inline-flex', alignItems: 'center', gap: 10, padding: '10px 16px', borderRadius: 'var(--radius-pill)', border: '1px solid var(--border-strong)', background: 'transparent', cursor: prev ? 'pointer' : 'not-allowed', opacity: prev ? 1 : 0.4, color: 'var(--text-strong)', font: '500 14px/1 var(--font-sans)' }}>
          <Icon name="arrowLeft" size={16} /> <span className="nav-word">Previous</span>
        </button>
        <span style={{ flex: 1 }} />
        <Button variant={done ? 'secondary' : 'gold'} onClick={() => toggleComplete(lesson.id)} iconLeft={<Icon name={done ? 'checkCircle' : 'check'} size={16} />}>
          {done ? 'Completed' : 'Mark complete'}
        </Button>
        <button onClick={() => next && go(next.id)} disabled={!next}
          style={{ display: 'inline-flex', alignItems: 'center', gap: 10, padding: '12px 22px', borderRadius: 'var(--radius-pill)', border: '1px solid var(--brand)', background: 'var(--brand)', cursor: next ? 'pointer' : 'not-allowed', opacity: next ? 1 : 0.4, color: 'var(--cream-100)', font: '500 14px/1 var(--font-sans)' }}>
          <span className="nav-word">Next lesson</span> <Icon name="arrowRight" size={16} color="var(--cream-100)" />
        </button>
      </div>
    </footer>
  );
}

/* ---------- the app ---------- */
/* Reader-adjustable settings (the only one left in the Tweaks panel). */
const TWEAK_DEFAULTS = { readingSize: 100 };

/* corner-radius presets — overwrite the radius tokens on :root */
const CORNER_MAPS = {
  soft:   { '--radius-xs': '4px',  '--radius-sm': '8px', '--radius-md': '12px', '--radius-lg': '18px', '--radius-xl': '28px', '--radius-pill': '999px', '--radius-card': '18px' },
  sharp:  { '--radius-xs': '2px',  '--radius-sm': '4px', '--radius-md': '6px',  '--radius-lg': '8px',  '--radius-xl': '12px', '--radius-pill': '8px',   '--radius-card': '8px' },
  square: { '--radius-xs': '0px',  '--radius-sm': '0px', '--radius-md': '0px',  '--radius-lg': '0px',  '--radius-xl': '0px',  '--radius-pill': '2px',   '--radius-card': '0px' },
};

/* curated brand-palette options for evaluating the colour direction.
   Each is [ink, accent(gold), paper]; derived shades keep hovers cohesive. */
const PALETTES = [
  { value: ['#371931', '#FBDE9C', '#FCF3E4'], label: 'Aubergine' },
  { value: ['#57345E', '#FBDE9C', '#FCF3E4'], label: 'Plum' },
  { value: ['#3B1B23', '#F2C879', '#FBF1E2'], label: 'Wine · amber' },
  { value: ['#2E1530', '#FBE3A8', '#F7F0E8'], label: 'Cool aubergine' },
];

/* Locked-in design decisions — applied directly (not reader-tweakable),
   so any previously-saved tweak values can't override them. */
const PERMANENT = {
  feedbackMode: 'per',         // knowledge checks: submit each question
  corners: 'square',           // square corners
  sidebarMode: 'push',         // sidebar pushes content (full-screen on narrow)
  palette: PALETTES[3].value,  // 'Cool aubergine' (the fourth option)
};

function applyVars(vars) {
  const el = document.documentElement;
  Object.entries(vars).forEach(([k, v]) => el.style.setProperty(k, v));
}
function applyPalette(arr) {
  const [ink, gold, paper] = arr;
  applyVars({
    '--brand': ink,
    '--brand-hover': `color-mix(in oklab, ${ink} 82%, black)`,
    '--brand-press': `color-mix(in oklab, ${ink} 64%, black)`,
    '--surface-inverse': ink,
    '--surface-inverse-2': `color-mix(in oklab, ${ink} 86%, black)`,
    '--aubergine-800': ink,
    '--aubergine-900': `color-mix(in oklab, ${ink} 80%, black)`,
    '--accent': gold,
    '--accent-strong': `color-mix(in oklab, ${gold} 60%, #6b4400)`,
    '--surface-gold': gold,
    '--gold-400': gold,
    '--gold-500': `color-mix(in oklab, ${gold} 86%, #b07d18)`,
    '--gold-600': `color-mix(in oklab, ${gold} 72%, #936512)`,
    '--gold-700': `color-mix(in oklab, ${gold} 58%, #6b4400)`,
    '--text-gold': `color-mix(in oklab, ${gold} 55%, #6b4400)`,
    '--cream-100': paper,
    '--surface-page': paper,
    '--surface-card': `color-mix(in oklab, ${paper} 55%, white)`,
  });
}

function App() {
  const [t, setTweak] = useTweaks(TWEAK_DEFAULTS);
  const [current, setCurrent] = useLocalStorage('carna.course.current', 'm1_2');
  const [completed, setCompleted] = useLocalStorage('carna.course.completed', []);
  const [lang, setLang] = useLocalStorage('carna.course.lang', 'en');
  const isDesktop = typeof window !== 'undefined' && window.matchMedia('(min-width: 980px)').matches;
  const [sidebarOpen, setSidebarOpen] = useStateS(isDesktop);
  // narrow / mobile: sidebar becomes a full-screen drawer
  const [narrow, setNarrow] = useStateS(() => typeof window !== 'undefined' && window.matchMedia('(max-width: 768px)').matches);

  const rtl = LANGS.find(l => l.code === lang)?.dir === 'rtl';
  const mode = PERMANENT.sidebarMode;

  // track the narrow breakpoint for the full-screen sidebar
  useEffectS(() => {
    const mq = window.matchMedia('(max-width: 768px)');
    const h = (e) => setNarrow(e.matches);
    mq.addEventListener('change', h);
    return () => mq.removeEventListener('change', h);
  }, []);

  // apply dir + reading size to the document
  useEffectS(() => {
    document.documentElement.dir = rtl ? 'rtl' : 'ltr';
    document.documentElement.lang = lang;
  }, [rtl, lang]);
  useEffectS(() => {
    document.documentElement.style.fontSize = (16 * (t.readingSize / 100)) + 'px';
  }, [t.readingSize]);
  // permanent design tokens — applied once, independent of saved tweaks
  useEffectS(() => { applyVars(CORNER_MAPS[PERMANENT.corners]); }, []);
  useEffectS(() => { applyPalette(PERMANENT.palette); }, []);

  const idx = LESSON_ORDER.findIndex(l => l.id === current);
  const lesson = LESSON_ORDER[idx] || LESSON_ORDER[0];

  const go = (id) => { setCurrent(id); window.scrollTo({ top: 0, behavior: 'smooth' }); if (mode === 'overlay' || narrow) setSidebarOpen(false); };
  const toggleComplete = (id) => setCompleted(c => c.includes(id) ? c.filter(x => x !== id) : [...c, id]);

  // ---- lazy-load the current lesson's content (lessons/<id>/lesson.json) ----
  // cached in a ref so re-navigation doesn't refetch. status: loading|loaded|missing
  const lessonCache = useRefS({});
  const [content, setContent] = useStateS(null);
  const [status, setStatus] = useStateS('loading');
  useEffectS(() => {
    let alive = true;
    const id = lesson.id;
    const cached = lessonCache.current[id];
    if (cached !== undefined) { setContent(cached); setStatus(cached ? 'loaded' : 'missing'); return; }
    setContent(null); setStatus('loading');
    fetch(`lessons/${id}/lesson.json`, { cache: 'no-cache' })
      .then(r => { if (!r.ok) throw new Error('not found'); return r.json(); })
      .then(data => { if (!alive) return; lessonCache.current[id] = data; setContent(data); setStatus('loaded'); })
      .catch(() => { if (!alive) return; lessonCache.current[id] = null; setContent(null); setStatus('missing'); });
    return () => { alive = false; };
  }, [lesson.id]);

  const loaded = status === 'loaded' ? content : null;

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--surface-page)' }}>
      <Sidebar open={sidebarOpen} mode={mode} narrow={narrow} current={current} setCurrent={go} completed={completed}
        onClose={() => setSidebarOpen(false)} rtl={rtl} />

      <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
        <TopBar onMenu={() => setSidebarOpen(o => !o)} sidebarOpen={sidebarOpen} lesson={lesson} lang={lang} setLang={setLang} completed={completed} />

        <main style={{ flex: 1 }}>
          {/* lesson hero */}
          <div style={{ maxWidth: 760, margin: '0 auto', padding: 'var(--space-8) var(--gutter) 0' }}>
            <div style={{ font: 'var(--eyebrow)', letterSpacing: 'var(--tracking-eyebrow)', textTransform: 'uppercase', color: 'var(--text-gold)', marginBottom: 'var(--space-3)' }}>
              {loaded?.eyebrow || `${lesson.moduleN} · ${lesson.moduleTitle}`}
            </div>
            <h1 style={{ font: 'var(--display-lg)', marginBottom: 'var(--space-4)' }}>{loaded?.title || lesson.title}</h1>
            {loaded?.standfirst && <p style={{ font: 'var(--text-xl)', color: 'var(--text-body)', maxWidth: '52ch' }}>{loaded.standfirst}</p>}
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-5)', marginTop: 'var(--space-5)', flexWrap: 'wrap' }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, font: 'var(--text-sm)', color: 'var(--text-muted)' }}><Icon name="clock" size={15} color="var(--gold-700)" /> {loaded?.meta?.duration || lesson.duration}</span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, font: 'var(--text-sm)', color: 'var(--text-muted)' }}><Icon name="book" size={15} color="var(--gold-700)" /> Lesson {idx + 1} of {LESSON_ORDER.length}</span>
              {loaded?.meta?.updated && <span style={{ font: 'var(--text-sm)', color: 'var(--text-subtle)' }}>{loaded.meta.updated}</span>}
            </div>
            <hr className="gold-rule" style={{ marginTop: 'var(--space-6)' }} />
          </div>

          {/* blocks */}
          <div style={{ maxWidth: 760, margin: '0 auto', padding: '0 var(--gutter)' }}>
            <LessonBody lesson={lesson} content={content} status={status} feedbackMode={PERMANENT.feedbackMode} />
          </div>
        </main>

        <FooterNav idx={idx} lesson={lesson} completed={completed} toggleComplete={toggleComplete} go={go} />
      </div>

      {/* Tweaks — reader settings (feedback, corners, sidebar & palette are now permanent) */}
      <TweaksPanel title="Tweaks">
        <TweakSection label="Reading" />
        <TweakSlider label="Reading size" value={t.readingSize} min={85} max={130} step={5} unit="%" onChange={(v) => setTweak('readingSize', v)} />
      </TweaksPanel>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<App />);

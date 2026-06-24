/* ============================================================
   CARNA COURSE · Content blocks
   Templated, "prefixed" content types. Each block renders a small
   type kicker (icon + label) so authors recognise the template,
   then the content. Video-first: the VideoBlock is the hero of
   almost every lesson and carries a Video / Transcript tab set.
   ============================================================ */
const { useState: useStateB, useRef: useRefB, useEffect: useEffectB } = React;

/* Small label that prefixes every content block. */
function BlockKicker({ icon, label, right = null }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 'var(--space-4)' }}>
      <span style={{ display: 'inline-flex', color: 'var(--gold-700)' }}><Icon name={icon} size={16} /></span>
      <span style={{ font: 'var(--eyebrow)', letterSpacing: 'var(--tracking-eyebrow)', textTransform: 'uppercase', color: 'var(--text-gold)' }}>{label}</span>
      <span style={{ flex: 1, height: 1, background: 'var(--border-soft)' }} />
      {right}
    </div>
  );
}

/* Generic block container — sets the rhythm between blocks. */
function Block({ children, style = {} }) {
  return <section className="course-block" style={style}>{children}</section>;
}

/* ---------- VIDEO + TRANSCRIPT ---------- */
function VideoBlock({ block }) {
  const [tab, setTab] = useStateB('video');
  const [playing, setPlaying] = useStateB(false);
  return (
    <Block>
      <BlockKicker icon="film" label="Video"
        right={<span style={{ font: '500 12px/1 var(--font-mono)', color: 'var(--text-subtle)', letterSpacing: '0.04em' }}>{block.length}</span>} />
      <div style={{ borderRadius: 'var(--radius-lg)', overflow: 'hidden', border: '1px solid var(--border-soft)', background: 'var(--surface-inverse)', boxShadow: 'var(--shadow-md)' }}>
        {/* tab bar */}
        <div role="tablist" style={{ display: 'flex', gap: 2, padding: '6px 6px 0', background: 'var(--aubergine-900)' }}>
          {[['video', 'Video', 'play'], ['transcript', 'Transcript', 'text']].map(([id, lbl, ic]) => {
            const on = tab === id;
            return (
              <button key={id} role="tab" aria-selected={on} onClick={() => setTab(id)}
                style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '11px 18px', cursor: 'pointer', border: 'none', borderRadius: 'var(--radius-sm) var(--radius-sm) 0 0', font: '500 13.5px/1 var(--font-sans)', letterSpacing: '0.02em', color: on ? 'var(--aubergine-900)' : 'var(--text-on-dark-muted)', background: on ? 'var(--cream-100)' : 'transparent', transition: 'background var(--dur-base) var(--ease-standard), color var(--dur-base) var(--ease-standard)' }}>
                <Icon name={ic} size={15} /> {lbl}
              </button>
            );
          })}
        </div>

        {tab === 'video' ? (
          <div>
            {block.embed ? (
              /* real embedded player (YouTube / Vimeo / any embed URL) */
              <div style={{ position: 'relative', aspectRatio: '16 / 9', background: 'var(--aubergine-900)' }}>
                <iframe
                  src={toEmbedUrl(block.embed)}
                  title={block.title || 'Lesson video'}
                  style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', border: 'none', display: 'block' }}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen></iframe>
              </div>
            ) : (
              /* fallback: drop-in poster slot with play chrome over it */
              <div style={{ position: 'relative', aspectRatio: '16 / 9', background: 'var(--aubergine-900)' }}>
                <image-slot id={block.slot} fit="cover" shape="rect"
                  style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
                  placeholder="Drop video poster — or add an embed link in lesson.json"></image-slot>
                <PhotoTilePosterFallback label={block.poster} />
                {/* play button */}
                <button onClick={() => setPlaying(p => !p)} aria-label={playing ? 'Pause' : 'Play'}
                  style={{ position: 'absolute', inset: 0, margin: 'auto', width: 84, height: 84, borderRadius: '50%', border: '1px solid color-mix(in oklab, var(--cream-100) 40%, transparent)', background: 'color-mix(in oklab, var(--aubergine-900) 45%, transparent)', backdropFilter: 'blur(4px)', color: 'var(--cream-100)', cursor: 'pointer', display: 'grid', placeItems: 'center', transition: 'transform var(--dur-base) var(--ease-out), background var(--dur-base) var(--ease-standard)' }}
                  className="video-play">
                  <Icon name={playing ? 'pause' : 'play'} size={30} color="var(--cream-100)" />
                </button>
                <div style={{ position: 'absolute', insetInline: 0, bottom: 0, padding: '40px 20px 16px', background: 'linear-gradient(to top, color-mix(in oklab, var(--aubergine-900) 85%, transparent), transparent)' }}>
                  <div style={{ fontFamily: 'var(--type-display)', fontWeight: 600, fontSize: 22, color: 'var(--cream-100)', letterSpacing: 'var(--tracking-tight)' }}>{block.title}</div>
                  {/* fake scrubber */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 12 }}>
                    <span style={{ font: '500 11px/1 var(--font-mono)', color: 'var(--cream-100)' }}>{playing ? '0:14' : '0:00'}</span>
                    <span style={{ position: 'relative', flex: 1, height: 4, borderRadius: 2, background: 'color-mix(in oklab, var(--cream-100) 25%, transparent)' }}>
                      <span style={{ position: 'absolute', insetInlineStart: 0, top: 0, bottom: 0, width: playing ? '4%' : '0%', borderRadius: 2, background: 'var(--gold-400)', transition: 'width var(--dur-slow) var(--ease-standard)' }} />
                    </span>
                    <span style={{ font: '500 11px/1 var(--font-mono)', color: 'color-mix(in oklab, var(--cream-100) 70%, transparent)' }}>{block.length}</span>
                  </div>
                </div>
              </div>
            )}
            {block.caption && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '12px 16px', background: 'var(--cream-50)', borderTop: '1px solid var(--border-soft)' }}>
                <Icon name="film" size={14} color="var(--text-subtle)" />
                <span style={{ font: 'var(--text-sm)', color: 'var(--text-muted)' }}>{block.caption}</span>
              </div>
            )}
          </div>
        ) : (
          <TranscriptPanel transcript={block.transcript} />
        )}
      </div>
    </Block>
  );
}

/* Fallback art behind the drop-in poster slot (shows until a poster is dropped). */
function PhotoTilePosterFallback({ label }) {
  return (
    <div style={{ position: 'absolute', inset: 0, zIndex: -1, background: 'linear-gradient(150deg, var(--aubergine-600), var(--aubergine-900))', display: 'grid', placeItems: 'center' }}>
      <span style={{ fontFamily: 'var(--type-display)', fontWeight: 700, fontSize: 'clamp(60px,12vw,120px)', color: 'color-mix(in oklab, var(--gold-400) 55%, transparent)', lineHeight: 1 }}>c</span>
    </div>
  );
}

/* Transcript accepts: a [{t,s}] timestamp array (rendered as a timed list),
   a markdown string (the script — rendered as prose), or an array of strings. */
function TranscriptPanel({ transcript }) {
  const [active, setActive] = useStateB(null);
  const isTimed = Array.isArray(transcript) && transcript.length > 0 && typeof transcript[0] === 'object' && transcript[0] !== null;
  return (
    <div style={{ background: 'var(--cream-50)', maxHeight: 460, overflowY: 'auto', padding: 'var(--space-5) var(--space-6)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 'var(--space-4)', color: 'var(--text-muted)' }}>
        <Icon name="text" size={15} />
        <span style={{ font: '600 11px/1 var(--font-sans)', letterSpacing: '0.14em', textTransform: 'uppercase' }}>Full transcript</span>
      </div>
      {!transcript ? (
        <p style={{ font: 'var(--text-base)', color: 'var(--text-subtle)' }}>No transcript for this film yet.</p>
      ) : isTimed ? (
        <ol style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: 'var(--space-3)' }}>
          {transcript.map((line, i) => (
            <li key={i} onMouseEnter={() => setActive(i)} onMouseLeave={() => setActive(null)}
              style={{ display: 'grid', gridTemplateColumns: 'auto 1fr', gap: 'var(--space-4)', alignItems: 'baseline', padding: '8px 10px', marginInline: -10, borderRadius: 'var(--radius-sm)', background: active === i ? 'var(--cream-200)' : 'transparent', transition: 'background var(--dur-fast) var(--ease-standard)', cursor: 'default' }}>
              <span style={{ font: '500 12px/1.4 var(--font-mono)', color: 'var(--gold-700)', letterSpacing: '0.02em' }}>{line.t}</span>
              <span style={{ font: 'var(--text-base)', color: 'var(--text-body)' }}>{line.s}</span>
            </li>
          ))}
        </ol>
      ) : (
        <Markdown text={transcript} className="md md--transcript" />
      )}
    </div>
  );
}

/* ---------- LEAD / standfirst paragraph (markdown) ---------- */
function LeadBlock({ block }) {
  return (
    <Block>
      <Markdown text={block.text} className="md" style={{ font: 'var(--text-xl)', maxWidth: '42ch' }} />
    </Block>
  );
}

/* ---------- TEXT (markdown written content) ---------- */
function TextBlock({ block }) {
  return (
    <Block>
      <BlockKicker icon="text" label="Read" />
      {block.heading && <h3 style={{ font: 'var(--display-sm)', marginBottom: 'var(--space-4)' }}>{block.heading}</h3>}
      <Markdown text={block.text} className="md" />
    </Block>
  );
}

/* ---------- STAT ROW ---------- */
function StatRow({ block }) {
  const toneColor = { success: 'var(--success-600)', danger: 'var(--danger-600)', neutral: 'var(--text-strong)' };
  return (
    <Block>
      <BlockKicker icon="spark" label="By the numbers" />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 'var(--space-4)' }}>
        {block.stats.map((s, i) => (
          <div key={i} style={{ padding: 'var(--space-5)', background: 'var(--surface-card)', border: '1px solid var(--border-soft)', borderRadius: 'var(--radius-md)' }}>
            <div style={{ font: '600 clamp(1.8rem,3vw,2.4rem)/1 var(--font-mono)', color: toneColor[s.tone] || 'var(--text-strong)', letterSpacing: '-0.02em' }}>{s.figure}</div>
            <div style={{ font: 'var(--text-sm)', color: 'var(--text-muted)', marginTop: 8 }}>{s.label}</div>
          </div>
        ))}
      </div>
      {block.caption && <p style={{ font: 'var(--text-xs)', color: 'var(--text-subtle)', marginTop: 'var(--space-3)', letterSpacing: '0.02em' }}>{block.caption}</p>}
    </Block>
  );
}

/* ---------- PULL QUOTE ---------- */
function PullQuote({ block }) {
  return (
    <Block>
      <figure style={{ margin: 0, paddingInlineStart: 'var(--space-6)', borderInlineStart: '2px solid var(--gold-600)' }}>
        <span style={{ display: 'inline-flex', color: 'var(--gold-600)', marginBottom: 'var(--space-3)' }}><Icon name="quote" size={28} /></span>
        <blockquote style={{ margin: 0, font: 'var(--display-md)', color: 'var(--text-strong)', letterSpacing: 'var(--tracking-tight)', maxWidth: '24ch' }}>{block.text}</blockquote>
        {block.cite && <figcaption style={{ marginTop: 'var(--space-4)', font: 'var(--text-sm)', color: 'var(--text-muted)' }}>{block.cite}</figcaption>}
      </figure>
    </Block>
  );
}

/* ---------- IMAGE + CAPTION (drop-in slot) ---------- */
function ImageBlock({ block }) {
  return (
    <Block>
      <BlockKicker icon="image" label="Image" />
      <figure style={{ margin: 0 }}>
        <div style={{ position: 'relative', borderRadius: 'var(--radius-lg)', overflow: 'hidden', border: '1px solid var(--border-soft)' }}>
          <div style={{ position: 'absolute', inset: 0, zIndex: -1 }}><PhotoTile label={block.poster} tone={block.tone || 'cream'} ratio="16 / 9" radius="0" /></div>
          <image-slot id={block.slot} fit="cover" shape="rect"
            style={{ display: 'block', width: '100%', aspectRatio: '16 / 9' }}
            placeholder="Drop a photo"></image-slot>
        </div>
        <figcaption style={{ display: 'flex', gap: 10, marginTop: 'var(--space-3)', font: 'var(--text-sm)', color: 'var(--text-muted)' }}>
          <span style={{ color: 'var(--gold-700)', flex: '0 0 auto' }}><Icon name="image" size={15} /></span>
          {block.caption}
        </figcaption>
      </figure>
    </Block>
  );
}

/* ---------- FLIP CARDS ---------- */
function FlipCards({ block }) {
  return (
    <Block>
      <BlockKicker icon="flip" label="Flip cards" right={<span style={{ font: 'var(--text-xs)', color: 'var(--text-subtle)' }}>{block.hint}</span>} />
      <h3 style={{ font: 'var(--display-sm)', marginBottom: 'var(--space-5)' }}>{block.title}</h3>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 'var(--space-4)' }}>
        {block.cards.map((c, i) => <FlipCard key={i} card={c} />)}
      </div>
    </Block>
  );
}
function FlipCard({ card }) {
  const [flipped, setFlipped] = useStateB(false);
  const toneBg = { danger: 'var(--danger-100)', gold: 'var(--gold-200)', success: 'var(--success-100)' };
  const toneFg = { danger: 'var(--danger-600)', gold: 'var(--gold-700)', success: 'var(--success-600)' };
  return (
    <button onClick={() => setFlipped(f => !f)} aria-pressed={flipped}
      style={{ perspective: 1000, border: 'none', background: 'none', padding: 0, cursor: 'pointer', textAlign: 'start', minHeight: 188 }}>
      <div style={{ position: 'relative', width: '100%', height: 188, transformStyle: 'preserve-3d', transition: 'transform var(--dur-slow) var(--ease-out)', transform: flipped ? 'rotateY(180deg)' : 'none' }}>
        {/* front */}
        <div style={{ position: 'absolute', inset: 0, backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-soft)', background: 'var(--surface-card)', padding: 'var(--space-5)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <span style={{ alignSelf: 'flex-start', font: '600 10px/1 var(--font-sans)', letterSpacing: '0.12em', textTransform: 'uppercase', color: toneFg[card.tone], background: toneBg[card.tone], padding: '5px 9px', borderRadius: 'var(--radius-xs)' }}>{card.frontSub}</span>
          <div>
            <div style={{ font: 'var(--display-sm)', color: 'var(--text-strong)' }}>{card.front}</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 10, color: 'var(--text-subtle)', font: 'var(--text-xs)' }}>
              <Icon name="flip" size={13} /> Tap to flip
            </div>
          </div>
        </div>
        {/* back */}
        <div style={{ position: 'absolute', inset: 0, backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden', transform: 'rotateY(180deg)', borderRadius: 'var(--radius-md)', border: '1px solid var(--brand)', background: 'var(--surface-inverse)', color: 'var(--text-on-dark)', padding: 'var(--space-5)', display: 'flex', alignItems: 'center' }}>
          <p style={{ font: 'var(--text-base)', color: 'var(--cream-100)' }}>{card.back}</p>
        </div>
      </div>
    </button>
  );
}

/* ---------- ACCORDION ---------- */
function Accordion({ block }) {
  const [open, setOpen] = useStateB(0);
  return (
    <Block>
      <BlockKicker icon="layers" label="Accordion" />
      <h3 style={{ font: 'var(--display-sm)', marginBottom: 'var(--space-5)' }}>{block.title}</h3>
      <div style={{ border: '1px solid var(--border-strong)', borderRadius: 'var(--radius-md)', overflow: 'hidden', background: 'var(--surface-raised)' }}>
        {block.items.map((it, i) => {
          const on = open === i;
          return (
            <div key={i} style={{ borderTop: i ? '1px solid var(--border-soft)' : 'none' }}>
              <button onClick={() => setOpen(on ? -1 : i)} aria-expanded={on}
                style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 'var(--space-4)', padding: 'var(--space-5)', border: 'none', borderInlineStart: `3px solid ${on ? 'var(--gold-600)' : 'transparent'}`, background: 'transparent', cursor: 'pointer', textAlign: 'start', transition: 'border-color var(--dur-base) var(--ease-standard)' }}
                className="accordion-head">
                <span style={{ flex: 1, font: 'var(--weight-semibold) 16.5px/1.4 var(--font-sans)', color: 'var(--text-strong)' }}>{it.q}</span>
                <span style={{ flex: '0 0 auto', width: 28, height: 28, borderRadius: '50%', display: 'grid', placeItems: 'center', background: on ? 'var(--brand)' : 'color-mix(in oklab, var(--aubergine-800) 8%, transparent)', color: on ? 'var(--gold-400)' : 'var(--text-muted)', transition: 'transform var(--dur-base) var(--ease-standard), background var(--dur-base) var(--ease-standard)', transform: on ? 'rotate(180deg)' : 'none' }}>
                  <Icon name="chevronDown" size={16} color="currentColor" />
                </span>
              </button>
              <div style={{ display: 'grid', gridTemplateRows: on ? '1fr' : '0fr', transition: 'grid-template-rows var(--dur-base) var(--ease-standard)' }}>
                <div style={{ overflow: 'hidden' }}>
                  <p style={{ padding: '0 var(--space-5) var(--space-5)', paddingInlineStart: 'calc(var(--space-5) + 3px)', font: 'var(--text-base)', color: 'var(--text-body)', maxWidth: '62ch' }}>{it.a}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </Block>
  );
}

/* ---------- TAKEAWAYS ---------- */
function Takeaways({ block }) {
  return (
    <Block>
      <div style={{ background: 'var(--surface-inverse)', color: 'var(--text-on-dark)', borderRadius: 'var(--radius-lg)', padding: 'var(--space-7)', boxShadow: 'var(--shadow-md)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 'var(--space-5)' }}>
          <Icon name="flag" size={18} color="var(--gold-400)" />
          <span style={{ font: 'var(--eyebrow)', letterSpacing: 'var(--tracking-eyebrow)', textTransform: 'uppercase', color: 'var(--gold-400)' }}>Key takeaways</span>
        </div>
        <h3 style={{ font: 'var(--display-md)', color: 'var(--cream-100)', marginBottom: 'var(--space-6)' }}>{block.title}</h3>
        <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: 'var(--space-4)' }}>
          {block.points.map((p, i) => (
            <li key={i} style={{ display: 'grid', gridTemplateColumns: 'auto 1fr', gap: 'var(--space-4)', alignItems: 'start' }}>
              <span style={{ marginTop: 2, color: 'var(--gold-400)' }}><Icon name="checkCircle" size={20} /></span>
              <span style={{ font: 'var(--text-lg)', color: 'color-mix(in oklab, var(--cream-100) 92%, transparent)' }}>{p}</span>
            </li>
          ))}
        </ul>
      </div>
    </Block>
  );
}

Object.assign(window, { Block, BlockKicker, VideoBlock, LeadBlock, TextBlock, StatRow, PullQuote, ImageBlock, FlipCards, Accordion, Takeaways });

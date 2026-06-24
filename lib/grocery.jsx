/* ============================================================
   CARNA COURSE · Grocery budget simulation
   Build a week of meals under a fixed budget. Adds/removes items,
   tracks spend against budget, and scores the basket on protein,
   fibre and ultra-processed load — the lesson's thesis, made
   interactive.
   ============================================================ */
const { useState: useStateG, useMemo: useMemoG } = React;

function GrocerySim({ block }) {
  const budget = block.budget;
  const [cart, setCart] = useStateG({}); // id -> qty
  const items = GROCERY_ITEMS;

  const add = (id) => setCart(c => ({ ...c, [id]: (c[id] || 0) + 1 }));
  const sub = (id) => setCart(c => { const n = { ...c }; if (!n[id]) return n; n[id]--; if (n[id] <= 0) delete n[id]; return n; });
  const clear = () => setCart({});

  const lines = Object.entries(cart).map(([id, qty]) => ({ ...items.find(i => i.id === id), qty }));
  const total = lines.reduce((s, l) => s + l.price * l.qty, 0);
  const count = lines.reduce((s, l) => s + l.qty, 0);
  const over = total > budget;
  const pct = Math.min(100, (total / budget) * 100);

  const rank = { high: 3, med: 2, low: 1 };
  const proteinScore = lines.reduce((s, l) => s + rank[l.protein] * l.qty, 0);
  const fibreScore = lines.reduce((s, l) => s + rank[l.fibre] * l.qty, 0);
  const upfCount = lines.filter(l => l.upf).reduce((s, l) => s + l.qty, 0);
  const proteinLvl = levelOf(proteinScore, count);
  const fibreLvl = levelOf(fibreScore, count);

  const cats = [...new Set(items.map(i => i.cat))];

  return (
    <Block>
      <BlockKicker icon="cart" label="Interactive · Build your cart" />
      <h3 style={{ font: 'var(--display-sm)', marginBottom: 'var(--space-3)' }}>{block.title}</h3>
      <p style={{ font: 'var(--text-base)', color: 'var(--text-muted)', maxWidth: '60ch', marginBottom: 'var(--space-6)' }}>{block.intro}</p>

      <div className="grocery-grid" style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1.5fr) minmax(0,1fr)', gap: 'var(--space-6)', alignItems: 'start' }}>
        {/* catalogue */}
        <div style={{ border: '1px solid var(--border-soft)', borderRadius: 'var(--radius-lg)', background: 'var(--surface-card)', overflow: 'hidden' }}>
          <div style={{ padding: 'var(--space-4) var(--space-5)', borderBottom: '1px solid var(--border-soft)', font: '600 11px/1 var(--font-sans)', letterSpacing: '0.14em', textTransform: 'uppercase', color: 'var(--text-muted)' }}>The shelves</div>
          <div style={{ maxHeight: 460, overflowY: 'auto', padding: 'var(--space-4)' }}>
            {cats.map(cat => (
              <div key={cat} style={{ marginBottom: 'var(--space-5)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 'var(--space-3)' }}>
                  <span style={{ font: '600 11px/1 var(--font-sans)', letterSpacing: '0.1em', textTransform: 'uppercase', color: catTone(cat).fg }}>{cat}</span>
                  <span style={{ flex: 1, height: 1, background: 'var(--border-soft)' }} />
                </div>
                <div style={{ display: 'grid', gap: 'var(--space-2)' }}>
                  {items.filter(i => i.cat === cat).map(it => (
                    <ShelfItem key={it.id} it={it} qty={cart[it.id] || 0} onAdd={() => add(it.id)} onSub={() => sub(it.id)} />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* trolley */}
        <div style={{ position: 'sticky', top: 88, display: 'grid', gap: 'var(--space-4)' }}>
          {/* budget meter */}
          <div style={{ border: `1px solid ${over ? 'var(--danger-600)' : 'var(--border-strong)'}`, borderRadius: 'var(--radius-lg)', background: 'var(--surface-raised)', padding: 'var(--space-5)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 'var(--space-3)' }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, font: '600 11px/1 var(--font-sans)', letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--text-muted)' }}><Icon name="wallet" size={15} /> Spend</span>
              <span style={{ font: '600 13px/1 var(--font-mono)', color: 'var(--text-subtle)' }}>Budget £{budget.toFixed(2)}</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
              <span style={{ font: '600 clamp(2rem,4vw,2.6rem)/1 var(--font-mono)', color: over ? 'var(--danger-600)' : 'var(--text-strong)', letterSpacing: '-0.02em' }}>£{total.toFixed(2)}</span>
              <span style={{ font: 'var(--text-sm)', color: 'var(--text-muted)' }}>{count} item{count === 1 ? '' : 's'}</span>
            </div>
            <div style={{ position: 'relative', height: 8, borderRadius: 4, background: 'var(--cream-300)', marginTop: 'var(--space-4)', overflow: 'hidden' }}>
              <div style={{ position: 'absolute', insetInlineStart: 0, top: 0, bottom: 0, width: `${pct}%`, background: over ? 'var(--danger-600)' : pct > 80 ? 'var(--gold-600)' : 'var(--success-600)', transition: 'width var(--dur-base) var(--ease-out), background var(--dur-base) var(--ease-standard)' }} />
            </div>
            <p style={{ marginTop: 'var(--space-3)', font: 'var(--text-sm)', color: over ? 'var(--danger-600)' : 'var(--text-muted)' }}>
              {over ? `£${(total - budget).toFixed(2)} over budget — try swapping a pricey item.` : `£${(budget - total).toFixed(2)} left to spend.`}
            </p>
          </div>

          {/* basket health */}
          <div style={{ border: '1px solid var(--border-soft)', borderRadius: 'var(--radius-lg)', background: 'var(--surface-card)', padding: 'var(--space-5)' }}>
            <div style={{ font: '600 11px/1 var(--font-sans)', letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: 'var(--space-4)' }}>Basket health</div>
            <Meter label="Protein" lvl={proteinLvl} />
            <Meter label="Fibre" lvl={fibreLvl} />
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 'var(--space-4)', paddingTop: 'var(--space-4)', borderTop: '1px solid var(--border-soft)' }}>
              <Icon name={upfCount > 2 ? 'x' : 'checkCircle'} size={17} color={upfCount > 2 ? 'var(--danger-600)' : 'var(--success-600)'} />
              <span style={{ font: 'var(--text-sm)', color: 'var(--text-body)' }}>{upfCount === 0 ? 'No ultra-processed items — beautifully clean.' : `${upfCount} ultra-processed item${upfCount === 1 ? '' : 's'} in the cart.`}</span>
            </div>
            <Verdict over={over} count={count} proteinScore={proteinScore} fibreScore={fibreScore} upfCount={upfCount} />
          </div>

          {count > 0 && (
            <button onClick={clear} style={{ justifySelf: 'start', display: 'inline-flex', alignItems: 'center', gap: 8, padding: '8px 14px', border: '1px solid var(--border-soft)', borderRadius: 'var(--radius-pill)', background: 'transparent', cursor: 'pointer', font: '500 13px/1 var(--font-sans)', color: 'var(--text-muted)' }}>
              <Icon name="trash" size={15} /> Empty cart
            </button>
          )}
        </div>
      </div>
    </Block>
  );
}

function catTone(cat) {
  if (/UPF|Refined/.test(cat)) return { fg: 'var(--danger-600)' };
  if (/Whole|Legumes|Veg|Fruit|Protein/.test(cat)) return { fg: 'var(--success-600)' };
  return { fg: 'var(--text-muted)' };
}

function ShelfItem({ it, qty, onAdd, onSub }) {
  const dot = { success: 'var(--success-600)', neutral: 'var(--aubergine-400)', gold: 'var(--gold-600)', danger: 'var(--danger-600)' }[it.tone];
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)', padding: '8px 10px', borderRadius: 'var(--radius-sm)', background: qty ? 'var(--cream-100)' : 'transparent', border: `1px solid ${qty ? 'var(--border-soft)' : 'transparent'}`, transition: 'background var(--dur-fast) var(--ease-standard)' }}>
      <span style={{ width: 7, height: 7, borderRadius: '50%', background: dot, flex: '0 0 auto' }} />
      <span style={{ flex: 1, font: 'var(--text-sm)', color: 'var(--text-strong)' }}>{it.name}</span>
      <span style={{ font: '500 13px/1 var(--font-mono)', color: 'var(--text-muted)', minWidth: 44, textAlign: 'end' }}>£{it.price.toFixed(2)}</span>
      {qty > 0 ? (
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
          <Stepper icon="minus" onClick={onSub} />
          <span style={{ font: '600 13px/1 var(--font-mono)', color: 'var(--text-strong)', minWidth: 14, textAlign: 'center' }}>{qty}</span>
          <Stepper icon="plus" onClick={onAdd} primary />
        </span>
      ) : (
        <button onClick={onAdd} aria-label={`Add ${it.name}`}
          style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '6px 12px', borderRadius: 'var(--radius-pill)', border: '1px solid var(--border-strong)', background: 'var(--surface-raised)', cursor: 'pointer', font: '500 12px/1 var(--font-sans)', color: 'var(--text-strong)' }}>
          <Icon name="plus" size={13} /> Add
        </button>
      )}
    </div>
  );
}
function Stepper({ icon, onClick, primary }) {
  return (
    <button onClick={onClick} style={{ width: 26, height: 26, display: 'grid', placeItems: 'center', borderRadius: '50%', border: `1px solid ${primary ? 'var(--brand)' : 'var(--border-strong)'}`, background: primary ? 'var(--brand)' : 'var(--surface-raised)', color: primary ? 'var(--cream-100)' : 'var(--text-strong)', cursor: 'pointer' }}>
      <Icon name={icon} size={13} color={primary ? 'var(--cream-100)' : 'currentColor'} />
    </button>
  );
}

function levelOf(score, count) {
  if (!count) return { word: '—', ratio: 0, color: 'var(--text-subtle)', bar: 'var(--border-strong)' };
  const ratio = Math.min(1, score / (count * 3));
  if (ratio >= 0.6) return { word: 'High', ratio, color: 'var(--success-600)', bar: 'var(--success-600)' };
  if (ratio >= 0.38) return { word: 'Medium', ratio, color: 'var(--warning-600)', bar: 'var(--warning-600)' };
  return { word: 'Low', ratio: Math.max(0.08, ratio), color: 'var(--danger-600)', bar: 'var(--danger-600)' };
}

function Meter({ label, lvl }) {
  return (
    <div style={{ marginBottom: 'var(--space-3)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 5 }}>
        <span style={{ font: 'var(--text-sm)', color: 'var(--text-body)' }}>{label}</span>
        <span style={{ font: '600 12.5px/1 var(--font-sans)', color: lvl.color, letterSpacing: '0.02em' }}>{lvl.word}</span>
      </div>
      <div style={{ position: 'relative', height: 6, borderRadius: 3, background: 'var(--cream-300)', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', insetInlineStart: 0, top: 0, bottom: 0, width: `${lvl.ratio * 100}%`, background: lvl.bar, transition: 'width var(--dur-base) var(--ease-out), background var(--dur-base) var(--ease-standard)' }} />
      </div>
    </div>
  );
}

function Verdict({ over, count, proteinScore, fibreScore, upfCount }) {
  if (count === 0) return null;
  let msg, tone;
  if (over) { msg = 'Over budget — but you can almost always swap your way back under by trading meat for legumes.'; tone = 'var(--danger-600)'; }
  else if (upfCount > 2) { msg = 'Under budget, but a lot of that money is going to ultra-processed food that won\'t keep you full.'; tone = 'var(--gold-700)'; }
  else if (proteinScore >= 8 && fibreScore >= 8) { msg = 'Under budget, high in protein and fibre — this is exactly the point of the lesson.'; tone = 'var(--success-600)'; }
  else { msg = 'A solid start. Push protein and fibre higher with more legumes, oats and veg.'; tone = 'var(--text-body)'; }
  return (
    <p style={{ marginTop: 'var(--space-4)', paddingTop: 'var(--space-4)', borderTop: '1px solid var(--border-soft)', font: 'var(--text-sm)', color: tone }}>{msg}</p>
  );
}

Object.assign(window, { GrocerySim });

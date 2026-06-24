/* ============================================================
   CARNA COURSE · Interactions (reusable knowledge-check template)
   <KnowledgeCheck block={…} feedbackMode="all|per|instant" /> renders
   any set of mixed question types and is fully self-contained — drop
   it into any lesson, pass a `questions` array, and it works.

   Question kinds: mcq (single), multi (check all), fill (short
   answer), sort (drag to order). Three feedback modes:
     • instant — feedback the moment a question is answered (stays live)
     • per     — each question has its own "Check answer" button
     • all     — one "Submit answers" reveals everything at once
   ============================================================ */
const { useState: useStateI } = React;

const norm = (s) => String(s).trim().toLowerCase().replace(/[.\s]+$/, '');
const KIND_LABEL = { mcq: 'Multiple choice', multi: 'Select all', fill: 'Short answer', sort: 'Put in order' };

const blankAnswer = (q) => q.kind === 'multi' ? [] : q.kind === 'sort' ? [...q.items] : q.kind === 'fill' ? '' : null;

function KnowledgeCheck({ block, feedbackMode = 'all', onComplete }) {
  const qs = block.questions;
  const mode = feedbackMode; // 'instant' | 'per' | 'all'
  const [answers, setAnswers] = useStateI(() => Object.fromEntries(qs.map(q => [q.id, blankAnswer(q)])));
  const [revealed, setRevealed] = useStateI({}); // qid -> bool

  const setA = (id, v) => setAnswers(prev => ({ ...prev, [id]: v }));
  const reveal = (id) => setRevealed(prev => prev[id] ? prev : { ...prev, [id]: true });

  const isCorrect = (q) => {
    const a = answers[q.id];
    if (q.kind === 'mcq') return a === q.answer;
    if (q.kind === 'multi') return a.length === q.answer.length && q.answer.every(x => a.includes(x));
    if (q.kind === 'fill') return q.accept.some(acc => norm(acc) === norm(a));
    if (q.kind === 'sort') return q.answer.every((x, i) => a[i] === x);
    return false;
  };
  const answeredQ = (q) => {
    const a = answers[q.id];
    if (q.kind === 'multi') return a.length > 0;
    if (q.kind === 'fill') return a.trim().length > 0;
    if (q.kind === 'mcq') return a != null;
    return true; // sort always has an order
  };
  const answeredAll = qs.every(answeredQ);

  // change handler — in instant mode, engaging with a question reveals it
  const handleChange = (q, v) => {
    setA(q.id, v);
    if (mode === 'instant' && q.kind !== 'fill') reveal(q.id);
  };
  const commit = (q) => { if (mode === 'instant' && answeredQ(q)) reveal(q.id); };

  const revealAll = () => {
    setRevealed(Object.fromEntries(qs.map(q => [q.id, true])));
    if (onComplete) onComplete();
  };
  const reset = () => {
    setAnswers(Object.fromEntries(qs.map(q => [q.id, blankAnswer(q)])));
    setRevealed({});
  };

  const revealedCount = qs.filter(q => revealed[q.id]).length;
  const score = qs.filter(q => revealed[q.id] && isCorrect(q)).length;
  const allRevealed = revealedCount === qs.length;

  return (
    <Block>
      <BlockKicker icon="help" label="Knowledge check" right={<ModeChip mode={mode} />} />
      <div style={{ border: '1px solid var(--border-strong)', borderRadius: 'var(--radius-lg)', overflow: 'hidden', background: 'var(--surface-card)' }}>
        <div style={{ padding: 'var(--space-6) var(--space-6) var(--space-2)' }}>
          <h3 style={{ font: 'var(--display-sm)' }}>{block.title}</h3>
          <p style={{ font: 'var(--text-base)', color: 'var(--text-muted)', marginTop: 8 }}>{block.intro}</p>
        </div>
        <div style={{ display: 'grid', gap: 0 }}>
          {qs.map((q, i) => (
            <Question key={q.id} q={q} n={i + 1} mode={mode}
              value={answers[q.id]}
              onChange={(v) => handleChange(q, v)}
              onCommit={() => commit(q)}
              revealed={!!revealed[q.id]}
              locked={!!revealed[q.id] && mode !== 'instant'}
              correct={isCorrect(q)}
              answered={answeredQ(q)}
              onCheck={() => reveal(q.id)} />
          ))}
        </div>
        {/* footer */}
        <div style={{ padding: 'var(--space-5) var(--space-6)', borderTop: '1px solid var(--border-soft)', background: 'var(--cream-100)', display: 'flex', alignItems: 'center', gap: 'var(--space-4)', flexWrap: 'wrap' }}>
          {mode === 'all' && !allRevealed ? (
            <>
              <Button variant="primary" onClick={revealAll} disabled={!answeredAll} iconRight={<Icon name="arrowRight" size={16} />}>Submit answers</Button>
              <span style={{ font: 'var(--text-sm)', color: 'var(--text-subtle)' }}>{answeredAll ? `All ${qs.length} answered — ready when you are.` : `Answer all ${qs.length} questions to submit.`}</span>
            </>
          ) : revealedCount === 0 ? (
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10, font: 'var(--text-sm)', color: 'var(--text-subtle)' }}>
              <Icon name={mode === 'instant' ? 'spark' : 'help'} size={15} color="var(--gold-700)" />
              {mode === 'instant' ? 'Answer a question to see feedback instantly.' : 'Check each question above as you go.'}
            </span>
          ) : (
            <>
              <ScorePill score={score} total={qs.length} answered={revealedCount} done={allRevealed} />
              <span style={{ flex: 1 }} />
              <Button variant="secondary" size="sm" onClick={reset} iconLeft={<Icon name="flip" size={15} />}>Reset</Button>
            </>
          )}
        </div>
      </div>
    </Block>
  );
}

function ModeChip({ mode }) {
  const label = mode === 'instant' ? 'Instant feedback' : mode === 'per' ? 'Check per question' : 'Submit all';
  return <span style={{ font: '500 11px/1 var(--font-sans)', letterSpacing: '0.04em', color: 'var(--text-subtle)' }}>{label}</span>;
}

function ScorePill({ score, total, answered, done }) {
  const perfect = done && score === total;
  return (
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 12 }}>
      <ProgressRing value={total ? score / total : 0} size={40} stroke={3.5} fill={perfect ? 'var(--success-600)' : 'var(--gold-600)'}>
        <span style={{ font: '600 12px/1 var(--font-mono)', color: 'var(--text-strong)' }}>{score}/{total}</span>
      </ProgressRing>
      <div>
        <div style={{ font: '600 15px/1.2 var(--font-sans)', color: 'var(--text-strong)' }}>{!done ? `${score} correct so far` : perfect ? 'Perfect score' : score >= total / 2 ? 'Nicely done' : 'Worth another look'}</div>
        <div style={{ font: 'var(--text-sm)', color: 'var(--text-muted)' }}>{done ? `${score} of ${total} correct` : `${answered} of ${total} answered`}</div>
      </div>
    </div>
  );
}

function Question({ q, n, mode, value, onChange, onCommit, revealed, locked, correct, answered, onCheck }) {
  return (
    <div style={{ padding: 'var(--space-6)', borderTop: '1px solid var(--border-soft)' }}>
      <div style={{ display: 'flex', gap: 'var(--space-4)', alignItems: 'baseline' }}>
        <span style={{ font: '600 13px/1.4 var(--font-mono)', color: 'var(--gold-700)', flex: '0 0 auto' }}>{String(n).padStart(2, '0')}</span>
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 'var(--space-4)' }}>
            <Badge tone="outline">{KIND_LABEL[q.kind]}</Badge>
            {revealed && <ResultFlag correct={correct} />}
          </div>
          <p style={{ font: '500 17px/1.5 var(--font-sans)', color: 'var(--text-strong)', marginBottom: 'var(--space-5)' }}>{q.prompt}</p>
          {q.kind === 'mcq' && <MCQ q={q} value={value} onChange={onChange} locked={locked} revealed={revealed} />}
          {q.kind === 'multi' && <Multi q={q} value={value} onChange={onChange} locked={locked} revealed={revealed} />}
          {q.kind === 'fill' && <Fill q={q} value={value} onChange={onChange} onCommit={onCommit} locked={locked} revealed={revealed} correct={correct} />}
          {q.kind === 'sort' && <Sortable q={q} value={value} onChange={onChange} locked={locked} revealed={revealed} />}

          {/* per-question check button */}
          {mode === 'per' && !revealed && (
            <div style={{ marginTop: 'var(--space-4)' }}>
              <Button variant="secondary" size="sm" disabled={!answered} onClick={onCheck} iconRight={<Icon name="check" size={15} />}>Check answer</Button>
            </div>
          )}

          {revealed && (
            <p style={{ marginTop: 'var(--space-4)', padding: 'var(--space-4)', background: 'var(--cream-100)', borderInlineStart: '2px solid var(--gold-600)', borderRadius: '0 var(--radius-sm) var(--radius-sm) 0', font: 'var(--text-sm)', color: 'var(--text-body)' }}>
              <strong style={{ color: 'var(--text-strong)' }}>Why: </strong>{q.explain}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

function ResultFlag({ correct }) {
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, font: '600 11px/1 var(--font-sans)', letterSpacing: '0.08em', textTransform: 'uppercase', color: correct ? 'var(--success-600)' : 'var(--danger-600)' }}>
      <Icon name={correct ? 'checkCircle' : 'x'} size={15} /> {correct ? 'Correct' : 'Not quite'}
    </span>
  );
}

/* option row shared visual for mcq/multi */
function OptionRow({ selected, state, multi, label, onClick, disabled }) {
  // state: null | 'correct' | 'wrong' | 'missed'
  const palette = {
    correct: { bd: 'var(--success-600)', bg: 'var(--success-100)', mk: 'var(--success-600)' },
    wrong: { bd: 'var(--danger-600)', bg: 'var(--danger-100)', mk: 'var(--danger-600)' },
    missed: { bd: 'var(--gold-700)', bg: 'var(--gold-100)', mk: 'var(--gold-700)' },
  };
  const p = state ? palette[state] : null;
  return (
    <button onClick={disabled ? undefined : onClick} aria-pressed={selected} aria-disabled={disabled}
      style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)', width: '100%', textAlign: 'start', padding: '14px 16px', cursor: disabled ? 'default' : 'pointer', pointerEvents: disabled ? 'none' : 'auto', borderRadius: 'var(--radius-md)', border: `1px solid ${p ? p.bd : selected ? 'var(--brand)' : 'var(--border-strong)'}`, backgroundColor: p ? p.bg : selected ? 'color-mix(in oklab, var(--aubergine-800) 5%, transparent)' : 'var(--surface-raised)', transition: 'border-color var(--dur-base) var(--ease-standard), background-color var(--dur-base) var(--ease-standard)' }}>
      <span style={{ flex: '0 0 auto', width: 22, height: 22, borderRadius: multi ? 'var(--radius-xs)' : '50%', border: `1.5px solid ${p ? p.mk : selected ? 'var(--brand)' : 'var(--border-strong)'}`, backgroundColor: (selected || state === 'correct') ? (p ? p.mk : 'var(--brand)') : 'transparent', display: 'grid', placeItems: 'center', transition: 'all var(--dur-fast) var(--ease-standard)' }}>
        {(selected || state === 'correct') && <Icon name="check" size={14} color={'var(--cream-100)'} />}
        {state === 'missed' && !selected && <Icon name="check" size={14} color={p.mk} />}
      </span>
      <span style={{ font: 'var(--text-base)', color: 'var(--text-strong)' }}>{label}</span>
    </button>
  );
}

function MCQ({ q, value, onChange, locked, revealed }) {
  return (
    <div style={{ display: 'grid', gap: 'var(--space-3)' }}>
      {q.options.map((opt, i) => {
        let state = null;
        if (revealed) {
          if (i === q.answer) state = 'correct';
          else if (i === value) state = 'wrong';
        }
        return <OptionRow key={i} label={opt} multi={false} selected={value === i} state={state} disabled={locked} onClick={() => onChange(i)} />;
      })}
    </div>
  );
}

function Multi({ q, value, onChange, locked, revealed }) {
  const toggle = (i) => onChange(value.includes(i) ? value.filter(x => x !== i) : [...value, i]);
  return (
    <div style={{ display: 'grid', gap: 'var(--space-3)' }}>
      {q.options.map((opt, i) => {
        const sel = value.includes(i);
        let state = null;
        if (revealed) {
          const should = q.answer.includes(i);
          if (should && sel) state = 'correct';
          else if (!should && sel) state = 'wrong';
          else if (should && !sel) state = 'missed';
        }
        return <OptionRow key={i} label={opt} multi selected={sel} state={state} disabled={locked} onClick={() => toggle(i)} />;
      })}
    </div>
  );
}

function Fill({ q, value, onChange, onCommit, locked, revealed, correct }) {
  return (
    <div style={{ maxWidth: 420 }}>
      <div className="carna-field" style={{ display: 'flex', alignItems: 'center', padding: '0 16px', minHeight: 50, backgroundColor: 'var(--surface-raised)', border: `1px solid ${revealed ? (correct ? 'var(--success-600)' : 'var(--danger-600)') : 'var(--border-strong)'}`, borderRadius: 'var(--radius-md)' }}>
        <input value={value} readOnly={locked} onChange={(e) => onChange(e.target.value)}
          onBlur={onCommit} onKeyDown={(e) => { if (e.key === 'Enter') { onCommit(); e.target.blur(); } }}
          placeholder="Type your answer…"
          style={{ flex: 1, border: 'none', outline: 'none', background: 'transparent', font: '400 16px/1.4 var(--font-sans)', color: 'var(--text-strong)', padding: '14px 0' }} />
        {revealed && <Icon name={correct ? 'checkCircle' : 'x'} size={18} color={correct ? 'var(--success-600)' : 'var(--danger-600)'} />}
      </div>
      {revealed && !correct && (
        <p style={{ marginTop: 8, font: 'var(--text-sm)', color: 'var(--text-muted)' }}>Accepted answer: <strong style={{ color: 'var(--success-600)' }}>{q.answer}</strong></p>
      )}
    </div>
  );
}

/* drag-to-sort with native DnD + tap-friendly move buttons */
function Sortable({ q, value, onChange, locked, revealed }) {
  const [dragI, setDragI] = useStateI(null);
  const move = (from, to) => {
    if (to < 0 || to >= value.length) return;
    const next = [...value];
    const [it] = next.splice(from, 1);
    next.splice(to, 0, it);
    onChange(next);
  };
  return (
    <ol style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: 'var(--space-3)' }}>
      {value.map((item, i) => {
        const rightPos = revealed ? q.answer[i] === item : null;
        return (
          <li key={item}
            draggable={!locked}
            onDragStart={() => !locked && setDragI(i)}
            onDragOver={(e) => { e.preventDefault(); }}
            onDrop={(e) => { e.preventDefault(); if (!locked && dragI != null && dragI !== i) move(dragI, i); setDragI(null); }}
            onDragEnd={() => setDragI(null)}
            style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)', padding: '12px 14px', borderRadius: 'var(--radius-md)', border: `1px solid ${revealed ? (rightPos ? 'var(--success-600)' : 'var(--danger-600)') : 'var(--border-strong)'}`, backgroundColor: revealed ? (rightPos ? 'var(--success-100)' : 'var(--danger-100)') : 'var(--surface-raised)', opacity: dragI === i ? 0.4 : 1, cursor: locked ? 'default' : 'grab', transition: 'border-color var(--dur-base) var(--ease-standard), background-color var(--dur-base) var(--ease-standard)' }}>
            <span style={{ font: '600 13px/1 var(--font-mono)', color: 'var(--gold-700)', width: 18, flex: '0 0 auto' }}>{i + 1}</span>
            {!locked && <span style={{ color: 'var(--text-subtle)', cursor: 'grab', display: 'inline-flex' }}><Icon name="grip" size={16} /></span>}
            <span style={{ flex: 1, font: 'var(--text-base)', color: 'var(--text-strong)' }}>{item}</span>
            {revealed ? (
              <Icon name={rightPos ? 'checkCircle' : 'x'} size={17} color={rightPos ? 'var(--success-600)' : 'var(--danger-600)'} />
            ) : (
              <span style={{ display: 'inline-flex', gap: 2 }}>
                <MoveBtn dir="up" onClick={() => move(i, i - 1)} disabled={i === 0} />
                <MoveBtn dir="down" onClick={() => move(i, i + 1)} disabled={i === value.length - 1} />
              </span>
            )}
          </li>
        );
      })}
    </ol>
  );
}
function MoveBtn({ dir, onClick, disabled }) {
  return (
    <button onClick={onClick} disabled={disabled} aria-label={`Move ${dir}`}
      style={{ width: 30, height: 30, display: 'grid', placeItems: 'center', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-soft)', background: 'var(--surface-card)', cursor: disabled ? 'default' : 'pointer', opacity: disabled ? 0.35 : 1, color: 'var(--text-muted)' }}>
      <Icon name="chevronDown" size={15} style={{ transform: dir === 'up' ? 'rotate(180deg)' : 'none' }} />
    </button>
  );
}

Object.assign(window, { KnowledgeCheck });

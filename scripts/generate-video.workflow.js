export const meta = {
  name: 'generate-video',
  description: 'Generate a Remotion health/nutrition explainer video from a lesson transcript',
  phases: [
    { title: 'Storyboard', detail: 'Break transcript into scenes with animation beats' },
    { title: 'Generate Scenes', detail: 'Write all scene .tsx files in parallel' },
    { title: 'Wire Up', detail: 'Write timing, index files, update registry' },
    { title: 'Render', detail: 'Render final MP4 with voiceover' },
  ],
};

// ─── Args ────────────────────────────────────────────────────────────────────
// Run via: Workflow({ name: 'generate-video', args: { lessonId: 'm1_4' } })
// Or Claude Code will call it when you say "generate video for lesson m1_4"

const { lessonId } = args || {};
if (!lessonId) throw new Error('args.lessonId is required (e.g. "m1_4")');

const ROOT   = 'C:/Users/test/Desktop/carna course';
const LESSON = `${ROOT}/lessons/${lessonId}`;
const SRC    = `${LESSON}/src`;

// ─── Read transcript ──────────────────────────────────────────────────────────

const transcript = await agent(
  `Read the file ${LESSON}/transcript.json and return its entire JSON content verbatim as your response. Nothing else.`,
  { label: 'read-transcript', effort: 'low' }
);

let tx;
try { tx = JSON.parse(transcript); }
catch { throw new Error('Could not parse transcript.json — run new-video.ps1 first'); }

const title = tx.title || lessonId;
const totalSec = tx.durationSeconds;
log(`Lesson: "${title}" — ${totalSec.toFixed(1)}s`);

// ─── Design system reference (injected into every scene prompt) ───────────────

const DS = `
DESIGN SYSTEM  (import from '../ds' — which re-exports videos/src/design-system)
─────────────────────────────────────────────────────────────────────────────────
Layout:
  SceneFrame     props: { variant?: 'light'|'dark', bleed?: boolean, name?: string }
                 light bg = #FCF3E4 (cream),  dark bg = #371931 (aubergine)
  Stage          wraps the whole composition

Colors (colors.*):
  cream #FCF3E4   creamLight #FFFDF9   creamMuted #D9CAB1
  aubergine #371931   aubergineDeep #25101F
  plum #57345E   plumSubtle #6B4172
  gold #FBDE9C   goldRich #C79A3F   goldLight #FFF8EA
  ink #2A1C27    white #FFFFFF
  success #4F7A52   warning #C08A3A   danger #A8443F

Fonts (fonts.*)  →  headline: 'Plus Jakarta Sans', body: 'Inter', mono: 'DM Mono'
fontStacks.*     →  headline: "'Plus Jakarta Sans', sans-serif"  etc.

Assets:
  GoldGlow       <GoldGlow cx={} cy={} rx={} ry={} mode="static"|"loop" peakOpacity={} />
  Icons (all accept size={} color={}):
    IconArrowUp  IconArrowDown  IconArrowLeft  IconArrowRight
    IconShield   IconRefreshLoop  IconCheck  IconX  IconStar  IconHeart
    IconActivity  IconZap  IconTarget  IconTrendingUp  IconBarChart  IconCircle

ANIMATION UTILS  (import from '../anim')
─────────────────────────────────────────────────────────────────────────────────
  kf(f, [frames], [values], easing?)  — eased+clamped interpolation. Default easing: inOut(ease).
                                         Use for ALL entrances, exits, and transforms.
  lin(f, [frames], [values])          — linear+clamped. Use for draw-on strokeDashoffset / progress bars.
  breathe(f, period=90, amp=0.012)    — continuous subtle scale oscillation. Apply to EVERY held element.
  wiggle(f, period=60, amp=4, phase=0)— continuous positional oscillation (px or deg).
  sec(s)                              — converts seconds (relative to scene start) to frames at 60fps.

CANVAS: 1920×1080 @ 60fps. SAFE_MARGIN = 96px (SceneFrame applies this automatically).
For full-bleed SVG: add bleed to SceneFrame and use viewBox="0 0 1920 1080" on the <svg>.
`;

// ─── Quality rules (injected into every scene prompt) ────────────────────────

const QUALITY = `
QUALITY BAR: $100,000 professional motion graphics studio standard.
─────────────────────────────────────────────────────────────────────────────────
REFERENCE: Read C:/Users/test/Desktop/carna course/lessons/m1_3/src/scenes/Scene09_Cycle.tsx
           and Scene01_Hook.tsx before writing. That is the visual and code standard.

RULES (all non-negotiable):
1. SYNC      Every beat maps to a keyframe: const f0 = sec(beat_offset_in_scene);
             at f0 something NEW becomes visible or changes.
2. ALIVE     Every element that holds on screen for >30 frames gets breathe() or wiggle().
             Nothing is ever frozen.
3. SVG-FIRST Complex visuals live inside <svg viewBox="0 0 1920 1080"> on a bleed SceneFrame.
             Simple overlaid text labels go as <div> on top.
4. EASING    All entrances/exits: kf(). Never CSS transitions or raw style interpolation.
5. MINIMAL TEXT  At most 2-3 short labels per scene. The VISUAL carries the meaning.
6. CREATIVE  Find a geometric/abstract metaphor — don't show the words literally.
             Think: forces, loops, gradients of scale, branching trees, flowing paths.
7. LAYERING  Background → mid → foreground, each staggered by ≥12 frames.
8. EXIT      If durationFrames > 300, fade or scale out in the final 30 frames.
9. DARK/LIGHT Use the variant palette consistently.
             dark: cream/gold text on aubergine.  light: ink/plum on cream, gold accents.
10. NO MAGIC  No Math.random(). Use seeded(n) from '../anim' for deterministic variation.
`;

// ─────────────────────────────────────────────────────────────────────────────
// PHASE 1 — STORYBOARD
// ─────────────────────────────────────────────────────────────────────────────

phase('Storyboard');

const STORYBOARD_SCHEMA = {
  type: 'object',
  required: ['scenes'],
  properties: {
    scenes: {
      type: 'array',
      items: {
        type: 'object',
        required: ['key','name','startSeconds','endSeconds','concept','variant','transcript','beats'],
        properties: {
          key:           { type: 'string', description: 's01, s02, ...' },
          name:          { type: 'string', description: '01 · Hook' },
          startSeconds:  { type: 'number' },
          endSeconds:    { type: 'number' },
          concept:       { type: 'string', description: 'What the VIEWER SEES — the SVG visual metaphor' },
          variant:       { type: 'string', enum: ['light','dark'] },
          transcript:    { type: 'string', description: 'The narration spoken during this scene' },
          beats: {
            type: 'array',
            items: {
              type: 'object',
              required: ['second','action'],
              properties: {
                second: { type: 'number', description: 'ABSOLUTE timestamp in the audio' },
                action: { type: 'string', description: 'What animation event fires at this moment' }
              }
            }
          }
        }
      }
    }
  }
};

const storyboard = await agent(
  `You are a senior motion designer planning a Carna Course health/nutrition explainer video.

LESSON TRANSCRIPT (${totalSec.toFixed(1)}s):
${JSON.stringify(tx.segments, null, 2)}

Break this into scenes. Each scene = one distinct narrative beat or topic shift.

RULES:
- 8–20 scenes depending on audio length. Longer audio → more scenes.
- Scene durations must sum to exactly ${totalSec.toFixed(3)}s (the total audio length).
- Alternate 'light' / 'dark' variants for visual rhythm. Start dark for high-impact hooks.
- "concept": describe what the VIEWER SEES — the abstract geometric metaphor. Not the words.
  Examples: "A lone circle expands outward, orbited by 3 smaller dots that arrive one by one"
            "A vertical bar graph rises then shatters into dots that reassemble as a spiral"
- "beats": 3–6 per scene. beats[].second is the ABSOLUTE timestamp from the audio.
- MINIMAL TEXT in the final video — the concept description drives the visuals.

Output the full storyboard JSON.`,
  { label: 'storyboard', schema: STORYBOARD_SCHEMA, effort: 'high' }
);

log(`Storyboard: ${storyboard.scenes.length} scenes · ${storyboard.scenes.reduce((s,sc) => s + (sc.endSeconds - sc.startSeconds), 0).toFixed(1)}s total`);

// ─────────────────────────────────────────────────────────────────────────────
// PHASE 2 — GENERATE SCENES (parallel)
// ─────────────────────────────────────────────────────────────────────────────

phase('Generate Scenes');

const SCENE_RESULT_SCHEMA = {
  type: 'object',
  required: ['componentName','fileName'],
  properties: {
    componentName: { type: 'string' },
    fileName:      { type: 'string' }
  }
};

const sceneResults = await parallel(
  storyboard.scenes.map((scene, i) => () => {
    const num   = String(i + 1).padStart(2, '0');
    const label = scene.name.replace(/^\d+\s*·\s*/, '').trim().replace(/[^a-zA-Z0-9]+/g, '_').replace(/^_|_$/g, '');
    const componentName = `Scene${num}_${label}`;
    const fileName      = `${componentName}.tsx`;
    const filePath      = `${SRC}/scenes/${fileName}`;

    const durationSeconds = scene.endSeconds - scene.startSeconds;
    const durationFrames  = Math.round(durationSeconds * 60);

    const beatsText = scene.beats.map(b => {
      const relSec = +(b.second - scene.startSeconds).toFixed(3);
      const frame  = Math.round(relSec * 60);
      return `  f=${frame} (${relSec}s into scene): ${b.action}`;
    }).join('\n');

    return agent(
      `You are a senior Remotion engineer + motion designer.
Your work is referenced by the creative director as the gold standard.

─── SCENE TO BUILD ───────────────────────────────────────────────────────────
Name:       ${scene.name}
Variant:    ${scene.variant}
Duration:   ${durationSeconds.toFixed(2)}s = ${durationFrames} frames @ 60fps
Narration:  "${scene.transcript}"
Visual:     ${scene.concept}
Component:  ${componentName}
File:       ${filePath}

─── ANIMATION BEATS (f = useCurrentFrame(), 0 = scene start) ─────────────────
${beatsText}

─── DESIGN SYSTEM ─────────────────────────────────────────────────────────────
${DS}

─── QUALITY BAR ───────────────────────────────────────────────────────────────
${QUALITY}

─── YOUR TASK ────────────────────────────────────────────────────────────────
1. Read lessons/m1_3/src/scenes/Scene09_Cycle.tsx to calibrate your animation density.
2. Write the complete .tsx file for ${componentName} to: ${filePath}
   - Pure TSX, no markdown fences, no explanation text in the file
   - All imports at the top (React, remotion, ds, anim)
   - Component body: compute all animation values from f, then return JSX
3. After writing, return { "componentName": "${componentName}", "fileName": "${fileName}" }`,
      { label: `scene:${scene.key}`, schema: SCENE_RESULT_SCHEMA, effort: 'high', phase: 'Generate Scenes' }
    );
  })
);

const written = sceneResults.filter(Boolean);
log(`${written.length}/${storyboard.scenes.length} scenes written`);

// ─────────────────────────────────────────────────────────────────────────────
// PHASE 3 — WIRE UP
// ─────────────────────────────────────────────────────────────────────────────

phase('Wire Up');

// Derive component name for the main video from lessonId (e.g. m1_4 → M1_4Video)
const videoComponent = lessonId
  .split('_')
  .map(p => p.charAt(0).toUpperCase() + p.slice(1))
  .join('') + 'Video';
const metaExport     = lessonId.replace(/_/g, '') + 'Meta';
const compositionId  = lessonId.replace(/_/g, '-');   // m1-4

// Build timing entries from storyboard (use storyboard data, not unreliable results)
const timingLines = storyboard.scenes.map((sc, i) => {
  const num   = String(i + 1).padStart(2, '0');
  const label = sc.name.replace(/^\d+\s*·\s*/, '').trim().replace(/[^a-zA-Z0-9]+/g, '_').replace(/^_|_$/g, '');
  const frames = Math.round((sc.endSeconds - sc.startSeconds) * 60);
  return `  { key: '${sc.key}', name: '${sc.name}', durationInFrames: ${frames} }`;
}).join(',\n');

const totalFrames = storyboard.scenes.reduce((s, sc) => s + Math.round((sc.endSeconds - sc.startSeconds) * 60), 0);

// Build scenes/index.ts import + map lines from written results
const importLines = written.map(r =>
  `import { ${r.componentName} } from './${r.fileName.replace('.tsx','')}';`
).join('\n');

const mapLines = written.map((r, i) => {
  const key = storyboard.scenes[i] ? storyboard.scenes[i].key : `s${String(i+1).padStart(2,'0')}`;
  return `  ${key}: ${r.componentName},`;
}).join('\n');

await agent(
  `Write the following 5 files exactly as specified. Use the Write tool for each.

━━━ FILE 1: ${SRC}/timing.ts ━━━
// Synced to voiceover: ${totalFrames} frames @ 60fps = ${(totalFrames/60).toFixed(2)}s
export const FPS = 60;

export type SceneEntry = { key: string; name: string; durationInFrames: number };

export const SCENES: SceneEntry[] = [
${timingLines},
];

export const TOTAL_FRAMES = SCENES.reduce((sum, s) => sum + s.durationInFrames, 0); // ${totalFrames}

━━━ FILE 2: ${SRC}/scenes/index.ts ━━━
import React from 'react';
${importLines}

export const SCENE_COMPONENTS: Record<string, React.FC> = {
${mapLines}
};

━━━ FILE 3: ${SRC}/ds.ts ━━━
export * from '../../../videos/src/design-system';

━━━ FILE 4: ${SRC}/anim.ts ━━━
import { interpolate, Easing } from 'remotion';

type Ease = (t: number) => number;

export const seeded = (n: number) => {
  const s = Math.sin(n * 12.9898) * 43758.5453;
  return s - Math.floor(s);
};

export const kf = (f: number, frames: number[], values: number[], easing: Ease = Easing.inOut(Easing.ease)) =>
  interpolate(f, frames, values, { easing, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

export const lin = (f: number, frames: number[], values: number[]) =>
  interpolate(f, frames, values, { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

export const breathe = (f: number, period = 90, amp = 0.012) => 1 + Math.sin((f / period) * Math.PI * 2) * amp;

export const wiggle = (f: number, period = 60, amp = 4, phase = 0) => Math.sin((f / period + phase) * Math.PI * 2) * amp;

export const sec = (s: number) => Math.round(s * 60);

━━━ FILE 5: ${SRC}/${videoComponent}.tsx ━━━
import React from 'react';
import { AbsoluteFill, Audio, Series, staticFile } from 'remotion';
import { Stage } from './ds';
import { SCENES } from './timing';
import { SCENE_COMPONENTS } from './scenes';

export const ${videoComponent}: React.FC = () => {
  return (
    <AbsoluteFill>
      <Stage>
        <Series>
          {SCENES.map((scene) => {
            const Scene = SCENE_COMPONENTS[scene.key];
            return (
              <Series.Sequence key={scene.key} durationInFrames={scene.durationInFrames}>
                <Scene />
              </Series.Sequence>
            );
          })}
        </Series>
      </Stage>
      <Audio src={staticFile('${lessonId}/audio.mp3')} />
    </AbsoluteFill>
  );
};

━━━ FILE 6: ${SRC}/index.ts ━━━
import { ${videoComponent} } from './${videoComponent}';
import { TOTAL_FRAMES, FPS } from './timing';

export { ${videoComponent} } from './${videoComponent}';

export const ${metaExport} = {
  id: '${compositionId}',
  component: ${videoComponent},
  durationInFrames: TOTAL_FRAMES,
  fps: FPS,
  width: 1920,
  height: 1080,
} as const;

━━━ REGISTRY UPDATE: ${ROOT}/videos/src/registry.ts ━━━
Read the current content of ${ROOT}/videos/src/registry.ts.
Add these two lines (do not remove existing imports/exports):
  - Import: import { ${metaExport} } from '../../lessons/${lessonId}/src';
  - Add ${metaExport} to the VIDEOS array alongside existing entries.

Write all 6 items above, then confirm each file path.`,
  { label: 'wire-up', effort: 'medium' }
);

log('All scaffolding files written and registry updated');

// ─────────────────────────────────────────────────────────────────────────────
// PHASE 4 — RENDER
// ─────────────────────────────────────────────────────────────────────────────

phase('Render');

const outputPath = `${LESSON}/${lessonId.toUpperCase()}_Video.mp4`;

await agent(
  `Run the Remotion renderer to produce the final MP4.

Command (run from the videos/ directory):
  cd "${ROOT}/videos" && npx remotion render src/index.ts ${compositionId} "${outputPath}" --log=verbose

Steps:
1. Run the command above using Bash (background=false, wait for completion).
2. If it fails with a TypeScript error, read the offending file and fix it, then re-render.
3. Once successful, report: output path, file size, total frames.`,
  { label: 'render', effort: 'medium' }
);

log(`Done — ${LESSON}/${lessonId.toUpperCase()}_Video.mp4`);
return { lessonId, scenes: written.length, output: outputPath };

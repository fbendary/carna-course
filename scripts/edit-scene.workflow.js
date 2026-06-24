export const meta = {
  name: 'edit-scene',
  description: 'Edit a specific scene in a generated Carna Course video and re-render',
  phases: [
    { title: 'Read Context', detail: 'Load scene file, timing, and transcript segment' },
    { title: 'Edit Scene', detail: 'Rewrite the scene component with requested changes' },
    { title: 'Verify', detail: 'Render a proof of the edited scene' },
  ],
};

// ─── Args ────────────────────────────────────────────────────────────────────
// Workflow({ name: 'edit-scene', args: { lessonId: 'm1_4', sceneKey: 's03', change: 'make the bars animate faster' } })
// sceneKey: 's01' ... 's19' etc.   OR   sceneNum: 3  (either works)
// change: free-text description of what to change

const { lessonId, sceneKey: rawKey, sceneNum, change } = args || {};
if (!lessonId) throw new Error('args.lessonId is required');
if (!change)   throw new Error('args.change is required — describe what to change');
if (!rawKey && !sceneNum) throw new Error('args.sceneKey (e.g. "s03") or args.sceneNum (e.g. 3) is required');

const ROOT   = 'C:/Users/test/Desktop/carna course';
const LESSON = `${ROOT}/lessons/${lessonId}`;
const SRC    = `${LESSON}/src`;

// ─── Phase 1: Read Context ────────────────────────────────────────────────────

phase('Read Context');

// Read timing.ts to discover scene list and match the requested scene
const contextResult = await agent(
  `Perform the following reads and return a JSON object.

1. Read: ${SRC}/timing.ts
2. Read: ${LESSON}/transcript.json
3. Read the scenes directory listing: ${SRC}/scenes/ (list all .tsx files)

From timing.ts, find the scene with key="${rawKey || ('s' + String(sceneNum).padStart(2,'0'))}"
(if rawKey is blank, match by index ${sceneNum ? sceneNum - 1 : '?'}).

Return JSON:
{
  "sceneKey": "s03",
  "sceneName": "03 · Math",
  "durationInFrames": 564,
  "sceneFile": "Scene03_Math.tsx",
  "sceneIndex": 2,
  "sceneStartSeconds": 12.6,
  "sceneEndSeconds": 22.0,
  "transcriptSegments": [ { "start": 12.6, "end": 14.1, "text": "..." }, ... ],
  "currentCode": "<full content of the .tsx file>"
}

For sceneStartSeconds/sceneEndSeconds: sum all previous scene durations (each / 60 = seconds).
For transcriptSegments: include all segments from transcript.json that overlap this scene's time range.
For currentCode: read and return the full file content of the matching .tsx in ${SRC}/scenes/.`,
  {
    label: 'read-context',
    schema: {
      type: 'object',
      required: ['sceneKey','sceneName','durationInFrames','sceneFile','sceneIndex','sceneStartSeconds','sceneEndSeconds','transcriptSegments','currentCode'],
      properties: {
        sceneKey:           { type: 'string' },
        sceneName:          { type: 'string' },
        durationInFrames:   { type: 'number' },
        sceneFile:          { type: 'string' },
        sceneIndex:         { type: 'number' },
        sceneStartSeconds:  { type: 'number' },
        sceneEndSeconds:    { type: 'number' },
        transcriptSegments: { type: 'array', items: { type: 'object' } },
        currentCode:        { type: 'string' }
      }
    },
    effort: 'medium'
  }
);

log(`Editing ${contextResult.sceneName} (${contextResult.durationInFrames} frames)`);

// ─── Phase 2: Edit Scene ──────────────────────────────────────────────────────

phase('Edit Scene');

const sceneFilePath = `${SRC}/scenes/${contextResult.sceneFile}`;
const durationSec   = (contextResult.durationInFrames / 60).toFixed(2);

const transcriptText = contextResult.transcriptSegments
  .map(s => `  [${s.start.toFixed(2)}s–${s.end.toFixed(2)}s] "${s.text}"`)
  .join('\n');

await agent(
  `You are a senior Remotion engineer making a targeted edit to a scene component.

━━━ SCENE INFO ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Scene:     ${contextResult.sceneName}
Duration:  ${durationSec}s = ${contextResult.durationInFrames} frames
File:      ${sceneFilePath}

━━━ NARRATION IN THIS SCENE ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
${transcriptText}

━━━ REQUESTED CHANGE ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
${change}

━━━ CURRENT CODE ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
${contextResult.currentCode}

━━━ ANIMATION UTILITIES (from '../anim') ━━━━━━━━━━━━━━━━━━━━━━━━━━
  kf(f, [frames], [values])  — eased clamped interpolation
  lin(f, [frames], [values]) — linear clamped
  breathe(f, period, amp)    — continuous scale oscillation
  wiggle(f, period, amp)     — continuous positional oscillation
  sec(s)                     — seconds (relative to scene start) → frames

━━━ DESIGN SYSTEM (from '../ds') ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  SceneFrame, colors.*, fonts.*, fontStacks.*, GoldGlow, Icon*
  (same imports as existing code — do not change import structure unless adding new icons)

━━━ RULES ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
- Apply ONLY the requested change. Do not refactor or clean up unrelated code.
- Maintain all existing animation beats unless the change explicitly affects them.
- Preserve the component name (${contextResult.sceneFile.replace('.tsx','')}).
- All held elements must retain breathe() / wiggle().
- No Math.random() — use seeded(n) for any deterministic variation.

Write the updated file to: ${sceneFilePath}`,
  { label: 'edit', effort: 'high' }
);

log(`${contextResult.sceneName} updated`);

// ─── Phase 3: Verify (render proof) ──────────────────────────────────────────

phase('Verify');

// Derive the composition ID from lessonId
const compositionId = lessonId.replace(/_/g, '-');

// Render just the affected scene's frame range as a still sequence proof
// (full re-render would be too slow; we render a short window around the scene)
const startFrame = storyboard ? 0 : contextResult.sceneIndex * 60; // rough fallback

await agent(
  `Run a render proof for the edited scene to confirm it compiles and looks correct.

Use Remotion's still renderer to capture a few frames from ${contextResult.sceneName}:

Command (run from the videos/ directory):
  cd "${ROOT}/videos" && npx remotion still src/index.ts ${compositionId} --frame=0 "${LESSON}/proof_${contextResult.sceneKey}_f0.png" --log=verbose

If that succeeds, also try a frame near the middle of the scene:
  npx remotion still src/index.ts ${compositionId} --frame=${Math.round(contextResult.durationInFrames / 2)} "${LESSON}/proof_${contextResult.sceneKey}_mid.png"

If either command fails due to a TypeScript error in the edited file, read the error,
fix the scene file at ${sceneFilePath}, and re-run.

Report: whether the proof rendered successfully, any errors encountered and how you fixed them.`,
  { label: 'verify', effort: 'medium' }
);

log(`Proof frames saved → lessons/${lessonId}/proof_${contextResult.sceneKey}_*.png`);
log('Scene edit complete. Run generate-video to re-render the full MP4 when ready.');

return {
  lessonId,
  sceneKey: contextResult.sceneKey,
  sceneName: contextResult.sceneName,
  change,
  proofPath: `${LESSON}/proof_${contextResult.sceneKey}_f0.png`,
};

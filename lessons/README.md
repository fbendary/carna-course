# Authoring lessons

Every lesson's content lives in **one file**: `lessons/<lesson-id>/lesson.json`.
Edit that file and the matching lesson page updates — no other files to touch.

## Add a lesson in 3 steps

1. **Copy the template.** Duplicate the `_TEMPLATE/` folder and rename it to the
   lesson's id (e.g. `m2_3/`). Inside it, keep the file named `lesson.json`.
   - Lesson ids are listed in `lib/course-data.jsx` under `COURSE` — they look like
     `m1_1`, `m1_4`, `m2_3` (`m<module>_<lesson>`). The folder name must exactly
     match the id of the lesson you're writing for.
2. **Fill in `lesson.json`** (schema below). The richest worked example is
   [`m1_4/lesson.json`](m1_4/lesson.json) — copy blocks from it.
3. **Publish it.** In `lib/course-data.jsx`, find that lesson in `COURSE` and add
   `built: true` to its line. That makes the sidebar show it as available.
   (Example: `{ id: 'm2_3', title: '…', duration: '9 min', built: true }`.)

> The site must be opened over **http://** (e.g. `python -m http.server 8000`),
> not by double-clicking the file — lesson content is fetched at runtime.

## File shape

```json
{
  "title": "Lesson title (shown as the big heading)",
  "standfirst": "Intro sentence under the title.",
  "meta": { "duration": "6 min film", "updated": "Updated June 2026" },
  "eyebrow": "Module 01 · Why this matters",   // optional — auto-filled from COURSE if omitted
  "blocks": [ ... ]                              // the page, top to bottom
}
```

`blocks` is an ordered list. Each block has a `"type"` and renders in order.
The four you'll use most are **video**, **text**, **knowledge-check** — plus the
**transcript** that rides on the video block.

## Writing text — Markdown

Anywhere you see a `text` / `transcript` field, you can write **Markdown**:
`**bold**`, `*italics*`, `## sub-heading`, bullet (`- item`) and numbered lists,
`> quotes`, and `[links](https://…)`. Use a blank line between paragraphs
(in JSON that's `\n\n` inside the string).

## Video — embed link

Paste a normal share link into `embed`; it's converted to a player automatically:

- YouTube — `https://www.youtube.com/watch?v=…`, `https://youtu.be/…`, or a Shorts link
- Vimeo — `https://vimeo.com/123456789`
- …or any full embed URL (it's used as-is)

```json
{
  "type": "video",
  "embed": "https://youtu.be/dQw4w9WgXcQ",
  "title": "Follow the money",
  "length": "9:12",
  "caption": "Carna Original",
  "transcript": "The full script as **markdown**.\n\nNew paragraph here."
}
```

`transcript` accepts either a markdown string (above) **or** a timestamped array:

```json
"transcript": [
  { "t": "00:00", "s": "First line of the script." },
  { "t": "00:14", "s": "Second line." }
]
```

If you leave `embed` out, the video tab shows a drop-in poster placeholder instead.

## Written content — text block

```json
{ "type": "text", "heading": "Optional heading", "text": "Markdown content…" }
```

## Knowledge check

One block holds any mix of four question kinds. `answer`/`accept` mark what's correct.

```json
{
  "type": "knowledge-check",
  "title": "Knowledge check",
  "intro": "Short framing line.",
  "questions": [
    { "id": "q1", "kind": "mcq",   "prompt": "…?", "options": ["a","b","c"], "answer": 2, "explain": "why" },
    { "id": "q2", "kind": "multi", "prompt": "…?", "options": ["a","b","c"], "answer": [0,2], "explain": "why" },
    { "id": "q3", "kind": "fill",  "prompt": "… ______ …", "accept": ["word","Word"], "answer": "word", "explain": "why" },
    { "id": "q4", "kind": "sort",  "prompt": "Order these.", "items": ["A","B","C"], "answer": ["A","B","C"], "explain": "why" }
  ]
}
```

- **mcq** — single choice; `answer` is the 0-based index of the correct option.
- **multi** — select all; `answer` is the list of correct 0-based indexes.
- **fill** — short answer; `accept` lists all strings counted correct (case-insensitive).
- **sort** — drag to order; `items` is the pool, `answer` is the correct order.
- Each question needs a unique `id` within the lesson.

How answers are revealed (instant / per-question / submit-all) is a reader setting
in the **Tweaks** panel — you don't set it per lesson.

## Other available blocks (optional)

These power the showcase lesson; copy from [`m1_4/lesson.json`](m1_4/lesson.json):

| `type`       | What it is                | Key fields |
|--------------|---------------------------|------------|
| `lead`       | Large intro paragraph     | `text` (markdown) |
| `pullquote`  | Pulled quote with accent  | `text`, `cite` |
| `stat-row`   | Row of big figures        | `stats: [{ figure, label, tone }]`, `caption` |
| `flipcards`  | Tap-to-flip cards         | `title`, `hint`, `cards: [{ front, frontSub, back, tone }]` |
| `accordion`  | Expandable Q&A list       | `title`, `items: [{ q, a }]` |
| `image`      | Captioned drop-in image   | `slot`, `poster`, `caption`, `tone` |
| `grocery`    | Budget shopping simulator | `title`, `intro`, `budget` (number) |
| `takeaways`  | Dark "key takeaways" card | `title`, `points: [ … ]` |

`tone` values: `success` (green), `gold`, `danger` (red), `neutral`.

## If a lesson has no file

Navigating to a lesson with no `lesson.json` (or a file with a JSON typo) shows a
graceful "in production" notice — it never breaks the rest of the site. If your
lesson shows that notice unexpectedly, check the JSON is valid (matched quotes,
commas between items, no trailing comma).

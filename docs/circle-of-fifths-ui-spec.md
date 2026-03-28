# Circle of 5ths UI — Display Specification

This spec defines **what** the UI should show and **which existing APIs** to call. No code in `src/music/`; no new music-theory functions.

---

## 1. Relationship labels (per key)

For each key, the UI should show three relationship lines. All text is derived from existing `src/music/circleOfFifths.ts` functions only.

### 1.1 When the key in question is a **major** key

Use that key’s root as `majorRoot`. Then:

| Label | Source | Example (C major) |
|-------|--------|-------------------|
| **Relative minor** | `getRelativeMinorRoot(majorRoot)` | "Relative minor: Am" |
| **Dominant (V)** | `getNextFifth(majorRoot)` | "Dominant (V): G" |
| **Subdominant (IV)** | `getPrevFifth(majorRoot)` | "Subdominant (IV): F" |

- Display format: **Relative minor:** `{note}m`, **Dominant (V):** `{note}`, **Subdominant (IV):** `{note}` (e.g. `Am`, `G`, `F`). Use the `NoteName` value as returned; the codebase already uses `{root}m` for minor elsewhere.

### 1.2 When the key in question is a **minor** key (natural minor)

The API only takes a major root. Resolve the “parent” major key first:

- From `getCircleOrder()`, find the major root `M` such that `getRelativeMinorRoot(M) === selectedMinorRoot`. In code, use `getRelativeMajor(selectedMinorRoot)` from scales.ts instead of the manual search.
- Then use `M` as above: **Relative minor:** `getRelativeMinorRoot(M)` (same as selected key, e.g. "Am"), **Dominant (V):** `getNextFifth(M)`, **Subdominant (IV):** `getPrevFifth(M)`.

So for Am, the UI shows the same three lines as for C major (Relative minor: Am, Dominant (V): G, Subdominant (IV): F), using only the existing functions.

### 1.3 Where to show these labels

- **Recommended:** Show these three lines for the **currently selected key** (whether major or minor), in a dedicated “Key relationships” or “Current key” area next to or below the circle.
- **Optional:** For each major/minor button in the circle, show the same three lines as a tooltip or expandable section so users can see relationships for any key without selecting it.

---

## 2. Key signature / scale notes (optional)

Use **only** `getKeySignatureNotes(root, scale)`.

- **Signature:** `root` = key root (major or the minor root), `scale` = `'major'` or `'naturalMinor'`.
- Returns the **seven scale degrees** (ordered 1–7) as `NoteName[]`.

### 2.1 Simple option (no extra logic)

- **Tooltip or line:** “Scale: …” and list the 7 note names as returned (e.g. “Scale: G, A, B, C, D, E, F#” for G major). No filtering; no new logic in `src/music/`.

### 2.2 Key signature accidentals (UI-only derivation)

If the UI wants a “Key signature: F#, C#” style line for a major key:

- Call `getKeySignatureNotes(root, 'major')` (or `'naturalMinor'` for a minor key).
- In the UI only (no new logic in `src/music/`): from that list, take the notes whose name contains `'#'` (the type uses sharp spellings). Display as a comma-separated list, e.g. “Key signature: F#, C#”.
- If you need flat spellings or more theory (e.g. “2 sharps”), that would require new logic in `src/music/`, so **do not** add it under this spec; stick to “list the 7 scale notes” or the UI-only sharp list above.
- Flat key signature display (e.g. "F: B♭") is deferred; it would require a single source of flat spellings in `src/music/` (e.g. notation or circleOfFifths).

### 2.3 Optional: Pivot chords between two keys

Optional: for a chosen current key and target key (e.g. one step on the circle), show a short pivot-chord hint (e.g. "Am works in both C and G"). Compute by intersecting `getKeySignatureNotes(currentRoot, scale)` and `getKeySignatureNotes(targetRoot, scale)` to find shared scale degrees; map to chord names if desired. No new `src/music/` functions required.

### 2.4 Tooltips for one-step modulation

For the Circle of 5ths UI, tooltips can explain one-step movement. Example text: "One step clockwise: add one sharp (dominant key)" and "One step counter-clockwise: add one flat (subdominant key)". Generate from `getNextFifth(currentRoot)` and `getPrevFifth(currentRoot)` and the current key; e.g. "From C, next key clockwise is G (one sharp)."

---

## 3. API summary (display → function)

| What to show | Function to call |
|--------------|------------------|
| Order of keys around the circle | `getCircleOrder()` |
| Relative minor of a major key | `getRelativeMinorRoot(majorRoot)` |
| Dominant (V) for a major key | `getNextFifth(majorRoot)` |
| Subdominant (IV) for a major key | `getPrevFifth(majorRoot)` |
| Seven scale notes / key signature source | `getKeySignatureNotes(root, scale)` with `scale` = `'major'` or `'naturalMinor'` |
| Parent major for a minor key (for relationship labels) | `getRelativeMajor(minorRoot)` from scales.ts |

---

## 4. Copy checklist for implementer

- [ ] **Relative minor:** always via `getRelativeMinorRoot(majorRoot)`; display as `{note}m`.
- [ ] **Dominant (V):** always via `getNextFifth(majorRoot)`; display as `{note}`.
- [ ] **Subdominant (IV):** always via `getPrevFifth(majorRoot)`; display as `{note}`.
- [ ] For a **minor** selected key, resolve `majorRoot` via `getRelativeMajor(selectedMinorRoot)` from scales.ts, then use that `majorRoot` for all three labels.
- [ ] Key signature / scale: optional tooltip or line using `getKeySignatureNotes(root, scale)` — either “Scale: [7 notes]” or UI-only filter to sharps for “Key signature: …”.
- [ ] No new functions in `src/music/`; display and “which function to call” only.

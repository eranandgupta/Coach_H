# Coach Himanshu — Design Rules

The one place every screen's look is decided. Read this before building or
restyling any page, so new screens match the old ones instead of being
designed from scratch each time.

**Feel:** premium, calm, confident. A fitness *product*, not a template.
Most of the product is used on phones (installed as a PWA), so design
mobile-first and treat desktop as the enhancement.

---

## 1. Colour — restrained, meaning-only

Use the theme tokens; never raw hex in components (except `snow` / `ink`).
Every class below flips correctly between dark (default) and light theme.

| Role | Class | Notes |
|---|---|---|
| Page background | `bg-brand-navy` | |
| Card / surface | `bg-brand-navy-light` (or `/60`) | |
| Inset (inputs, chips at rest) | `bg-brand-navy` inside a card | |
| Hairline border | `border-white/[0.08]`, `border-white/10` | never heavy dividers |
| Primary text | `text-white` | = "ink", flips in light mode |
| Secondary text | `text-gray-300` / `text-gray-400` | |
| Hints, meta | `text-gray-500` | **lowest allowed for text** — `gray-600` fails contrast in light mode |
| Brand / primary action / selected | `bg-brand-blue text-white` | the only accent |
| Success / active | green | only when it means success |
| Error / risk / inactive | red / rose | only when it means a problem |

Rules
- Roughly 60 / 30 / 10: navy surfaces / grey text / blue accent. One blue
  thing should be the obvious next action on each screen.
- No rainbow rows, no multi-hued stat cards, no gradients on body text.
- **No emoji in UI.** Use `lucide-react` icons, one style (outline, 1.5–2 stroke).
- Icons in a selected (blue) state turn `text-white`, never blue-on-blue.

## 2. Type — one family, hierarchy from size & weight

Font: **Inter** (loaded in `app/layout.tsx`). Do not add a second family.

| Use | Mobile | ≥ sm |
|---|---|---|
| Page title | `text-2xl font-bold tracking-tight` | `text-4xl` |
| Section / step title | `text-xl font-bold` | `text-2xl` |
| Question / field label | `text-[15px] font-medium` | same |
| Body | `text-base leading-relaxed` | same |
| Hint / caption | `text-[13px]` or `text-xs` | same |
| Badge / micro label | `text-[11px]` minimum | same |

Rules
- **Nothing under 11px.** Counter badges inside a 16px dot may use 10px.
- Inputs, textareas and selects are **16px on touch devices** (a global rule
  in `globals.css` enforces this — iOS zooms the page on anything smaller).
- Uppercase micro labels get `tracking-wide`/`tracking-wider`.
- Headings attract attention; paragraphs support understanding: body gets
  `leading-relaxed` and a softer grey, not more weight.

## 3. Spacing & layout — 4/8 grid

- Spacing values come from the Tailwind scale (multiples of 4px); prefer 8s
  (`2, 4, 6, 8`) for gaps between blocks.
- Page gutter: `px-4` on phones, wider from `sm:`. Everything on a screen
  starts from the same left edge.
- Inside a card: `p-4` phones, `sm:p-6`/`sm:p-8` larger.
- Between form fields / sections: `space-y-5`. Related items sit closer than
  unrelated ones — don't pad everything equally.
- Radius: cards `rounded-2xl`, controls `rounded-xl`, pills `rounded-full`.

## 4. Touch & controls (mobile)

- **Tap targets ≥ 44px.** Buttons `h-11`/`h-12` or `min-h-[48px]`. A small
  icon button keeps its look but adds the `hit` class (44px touch area).
- Yes/No questions: question on its own line, two full-width buttons under
  it; follow-up field opens inside the same card.
- Choices: tappable chips in a grid (`grid-cols-2`/`3`), not dropdowns or
  sliders. 1–10 ratings are a 5×2 grid of number buttons.
- Number fields: `inputMode="numeric"` / `"decimal"`; set `enterKeyHint`.
- The primary action on long forms / flows lives in a **sticky bottom bar**
  (`sticky bottom-0`, blurred navy, safe-area padding) so it's reachable
  without scrolling. Back = small square icon button; primary = `flex-1`.
- Money actions show the amount on the button ("Pay ₹4,999"), not a bare "Pay".
- Never scroll the page in response to typing or tapping. Only scroll on a
  real navigation (step change → top) or to reveal a validation error.
  (Don't call `scrollIntoView` from a ref callback — it runs every render.)
- Hide floating extras (WhatsApp button, install prompt) on task screens like
  `/assessment` where they cover inputs.

## 5. Motion

- Library: `framer-motion`. Never linear easing.
- Default enter: `opacity 0→1, y 8→0, duration 0.2`. Avoid horizontal
  slide-ins on phones (they cause sideways overflow).
- Sheets / drawers: ease `cubic-bezier(.22,1,.36,1)`, ~300ms.
- Press feedback on tappables: `active:scale-[0.97]`–`[0.99]`.
- Any gesture (swipe to dismiss, etc.) must also have a visible button.

## 6. Components to reuse

- Form primitives (`Field`, `Chip`, `YesNo`, `Scale`, `OptionCard`, input
  classes): `components/PreAssessmentForm.tsx` bottom of file. Lift them into
  `components/ui/` when a second form needs them.
- Mobile nav + "More" sheet: `components/MobileBottomNav.tsx`.
- Theme rules for solid accent surfaces: `app/globals.css` → THEME LAYER.

## 7. Before shipping a screen

- [ ] Checked at 390px wide (iPhone) **and** desktop.
- [ ] Checked in dark **and** light theme.
- [ ] No text under 11px, no `text-gray-600` text, inputs 16px on phone.
- [ ] Every tappable ≥ 44px; primary action reachable without hunting.
- [ ] One blue primary action; colour only where it carries meaning.
- [ ] No emoji.

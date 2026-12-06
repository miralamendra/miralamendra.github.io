---
name: Miral Seneviratne
description: A calm researcher's page where soft, blended light carries the colour and plain type carries the words.
colors:
  misted-base: "#eef2ee"
  sage-light: "#d9e7e0"
  mist-blue: "#dbe4ee"
  pale-paddy: "#eef1e8"
  eucalyptus: "#2f6a5a"
  ink: "#1c2b27"
  ink-soft: "#4a5a54"
  hair: "rgb(28 43 39 / 0.12)"
  eucalyptus-night: "#1a2c28"
  night-ink: "#e9efea"
  night-ink-soft: "#a9bab3"
  night-hair: "rgba(233,239,234,0.16)"
  tone-sage: "#d6e7da"
  tone-clay: "#efdfd5"
  tone-paddy: "#f0e7cb"
  tone-stone: "#e6e3dc"
  tone-mist: "#d8e4ee"
typography:
  display:
    fontFamily: "Onest Variable, Onest, system-ui, sans-serif"
    fontSize: "clamp(3rem, 8.4vw, 6rem)"
    fontWeight: 300
    lineHeight: 1
    letterSpacing: "-0.04em"
  headline:
    fontFamily: "Onest Variable, Onest, system-ui, sans-serif"
    fontSize: "clamp(2rem, 4.2vw, 3.5rem)"
    fontWeight: 320
    lineHeight: 1.08
    letterSpacing: "-0.03em"
  lead:
    fontFamily: "Onest Variable, Onest, system-ui, sans-serif"
    fontSize: "clamp(1.2rem, 1.9vw, 1.55rem)"
    fontWeight: 350
    lineHeight: 1.5
    letterSpacing: "-0.01em"
  title:
    fontFamily: "Onest Variable, Onest, system-ui, sans-serif"
    fontSize: "clamp(1.05rem, 1.6vw, 1.25rem)"
    fontWeight: 420
    letterSpacing: "-0.01em"
  body:
    fontFamily: "Onest Variable, Onest, system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 380
    lineHeight: 1.7
    fontFeature: "'ss01' on"
  label:
    fontFamily: "Onest Variable, Onest, system-ui, sans-serif"
    fontSize: "0.9rem"
    fontWeight: 380
  tag:
    fontFamily: "Onest Variable, Onest, system-ui, sans-serif"
    fontSize: "0.8rem"
    fontWeight: 380
rounded:
  focus: "4px"
  skip: "6px"
  panel: "18px"
  pill: "999px"
  dot: "50%"
spacing:
  page-gutter: "clamp(1.25rem, 5vw, 5rem)"
  header-height: "4.25rem"
  section-block: "clamp(6rem, 18vh, 11rem)"
  column-gap: "clamp(2rem, 6vw, 7rem)"
  row: "1.05rem"
  timeline-row: "1.4rem"
components:
  nav-link:
    textColor: "{colors.ink-soft}"
    typography: "{typography.label}"
  nav-link-current:
    textColor: "{colors.ink}"
  index-row:
    textColor: "{colors.ink}"
    typography: "{typography.title}"
    padding: "1.05rem 0"
  tag-pill:
    backgroundColor: "rgb(255 255 255 / 0.42)"
    textColor: "{colors.ink-soft}"
    typography: "{typography.tag}"
    rounded: "{rounded.pill}"
    padding: "0.3rem 0.75rem"
  paper-panel:
    backgroundColor: "rgb(255 255 255 / 0.38)"
    textColor: "{colors.ink}"
    rounded: "{rounded.panel}"
    padding: "1.5rem 1.6rem 1.6rem"
  skip-link:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.misted-base}"
    rounded: "{rounded.skip}"
    padding: "0.6rem 0.9rem"
---

# Design System: Miral Seneviratne

## Overview

**Creative North Star: "The Drifting Field"**

The page is a misted ground lit by three large, heavily blurred lights. The lights carry all of the colour. As the reader scrolls, each section's own tone triple flows into those lights, so the whole page slowly takes on the colour of what is being read. Type stays plain and light on top, and nothing on the surface competes with the field.

The system is quiet and professional, with generous space. Display type is light (300–320) and set in sentence case, and the body runs at a relaxed 1.7 leading. Structure comes from hairline rules and whitespace, never boxes. Only the publication sits on a surface, a frosted translucent panel. A single deep eucalyptus accent appears in a few small places. The page ends by turning dark: the contact section shifts ground and ink to a deep eucalyptus night.

Every motion is slow and eased. Lights drift on 22–37s loops, tones cross-fade over 1.8s, and words settle out of a soft blur. Nothing snaps.

**Key Characteristics:**
- A fixed field of three blurred radial lights whose colours come from `--c1`/`--c2`/`--c3`.
- Each `[data-tone]` section sets the field's colours. GSAP tweens them on `:root` together with `--base`/`--ink`/`--ink-2`/`--hair`, and `data-dark` switches the section to night mode.
- Onest Variable is the only face. Display weights are light and everything is in sentence case.
- Hairline rules, a soft pill for tags, and one frosted panel. There are no cards.
- One accent, eucalyptus, used only in small doses.
- Two review-capture flags: `?still` shows a static page and `?end` shows the finished opening.

## Colors

The palette is analogous and low in chroma: sages, mists, paddy and stone over a misted green-grey ground, ending in a deep eucalyptus night.

### Primary
- **Eucalyptus** (`eucalyptus`): the only accent. It appears in the breathing status dot, the text caret, and the selection tint (mixed 22% into white). It is never used for text, fills or borders.

### Neutral (the live, tweened set)
These four values are the custom properties that GSAP tweens on `:root`. Every surface reads them, so a section's mode reaches the whole page.
- **Misted Base** (`misted-base`, `--base`): the light-mode ground under the field. It is also the `theme-color` meta value, which the script updates to match the current mode.
- **Deep Ink** (`ink`, `--ink`): headings, body text, the name mark and current nav links.
- **Soft Ink** (`ink-soft`, `--ink-2`): metadata, the about lead, tags, dates, captions and resting nav links.
- **Hairline** (`hair`, `--hair`): the 1px rules on the index and timeline.
- **Eucalyptus Night** (`eucalyptus-night`), **Night Ink** (`night-ink`), **Night Soft Ink** (`night-ink-soft`), **Night Hairline** (`night-hair`): the dark-mode values of the same four properties. They apply when the active section carries `data-dark`.

### The field lights
- **Sage Light**, **Mist Blue**, **Pale Paddy** (`sage-light`, `mist-blue`, `pale-paddy`): the default `--c1`/`--c2`/`--c3`, which is also the opening tone.
- **Project tones** (`tone-sage`, `tone-clay`, `tone-paddy`, `tone-stone`, `tone-mist`): the lead colour of each project's three-colour field. The same colours fill that project's index swatch. Every tone triple is pale (OKLCH lightness about 91–95%) with chroma at or below about 0.04.

### Named Rules
**The Field Carries Colour Rule.** Colour lives in the blurred lights, the index swatches and the translucent surfaces. Type is always ink or soft ink, never a tone.

**The Analogous Tone Rule.** A new section declares a `data-tone` triple of pale, low-chroma, neighbouring hues. Only the closing section goes dark, using `data-dark`.

**The One Eucalyptus Rule.** The accent appears only at dot, caret and selection scale. If it shows up as a fill or as text, it has stopped being an accent.

## Typography

**Display Font:** Onest Variable (with Onest, system-ui, sans-serif)
**Body Font:** Onest Variable
**Label/Mono Font:** Onest Variable. Dates use `tabular-nums`, not a second face.

**Character:** One humanist grotesque, run light. Weight and size create the hierarchy, and stylistic set `ss01` is on throughout.

### Hierarchy
- **Display** (300, `clamp(3rem, 8.4vw, 6rem)`, 1, -0.04em): used only for the name in the first viewport. The contact heading (`clamp(2.6rem, 7vw, 5.5rem)`, 300) and the email link (`clamp(1.5rem, 4.4vw, 3.6rem)`, 300, -0.03em) are its sibling scale.
- **Headline** (320, `clamp(2rem, 4.2vw, 3.5rem)`, 1.08, -0.03em, balanced wrapping): section and project headings.
- **Lead** (350, `clamp(1.2rem, 1.9vw, 1.55rem)`, 1.5): the about line in soft ink, limited to 34ch. The publication quote sits near this size at 420.
- **Title** (420, `clamp(1.05rem, 1.6vw, 1.25rem)`): index row titles. Timeline roles use 480 at 1.1rem.
- **Body** (380, 1.0625rem, 1.7): project prose at most 62ch wide, mixed 88% ink into base.
- **Label** (0.85–0.95rem): metadata, dates, captions and nav, in soft ink and sentence case.

### Named Rules
**The One Face Rule.** Onest Variable is the only face. Hierarchy comes from weight (300–520) and size, never from a second family.

**The Sentence Case Rule.** No uppercase and no letter-spaced caps anywhere. Letter-spacing only tightens (0 to -0.04em) as size grows.

## Layout

The page is a single column of full-height sections with a page gutter of `clamp(1.25rem, 5vw, 5rem)`. A fixed 4.25rem header (3.75rem below 640px) fades out at its bottom edge through a blurred, masked gradient of the base colour.

The opening section is at least 100svh tall, with its content anchored to the bottom. Project sections use a two-column grid, `minmax(12rem, 3fr) 8fr`, with metadata and tags on the left and prose on the right (prose at most 42rem). Block padding is `clamp(6rem, 18vh, 11rem)`. The experience section is one column at most 60rem wide. The contact section is at least 92svh and also bottom-anchored.

At 860px and below, project columns stack, with the metadata moved below the prose, and timeline rows collapse to one column. At 640px and below, the nav keeps only Contact and index metadata is hidden.

## Elevation & Depth

Depth comes from atmosphere, not lift. The field sits at `z-index: -1` behind everything: three 70vmax circles with radial gradients fading out by 68%, blurred 70px at 0.95 opacity. Surfaces above the field are translucent white (38–42%) with an inset 1px ink ring at 7–14%. The header uses a 10px backdrop blur.

### Shadow Vocabulary
- **Hairline ring** (`box-shadow: inset 0 0 0 1px rgb(28 43 39 / .07–.14)`): an edge for the tag pills, the paper panel and the swatches, in place of borders.
- **Paper drop** (`box-shadow: 0 18px 40px -28px rgb(28 43 39 / .25)`): the only outer shadow, under the publication panel.
- **Breathing halo** (an animated `0 0 0 0` to `0 0 0 6px` eucalyptus ring, 3.6s): the status dot only.

### Named Rules
**The Frosted, Not Lifted Rule.** Surfaces are translucent and ringed, not stacked. One soft ambient drop under the paper is the system's full ration of shadow.

## Shapes

The shapes are soft and round. Tags are full pills (999px), the paper panel has gently rounded corners (18px), and dots and swatches are circles. Structural division uses 1px hairlines instead of containers. The focus ring is a 1.5px currentColor outline offset 5px with a 4px radius.

## Components

### Navigation
- **Style:** the name mark in ink at 520 on the left, with section links in soft ink at 450 and 0.95rem.
- **Current:** the link turns ink and a 4px currentColor dot scales in 0.45rem below it (0.5s ease). ScrollTrigger sets `aria-current`.
- **Mobile:** only Contact remains.

### Project Index (signature)
- **Style:** an ordered list between hairlines. Each row is a grid of swatch, title and metadata, with 1.05rem of block padding.
- **Swatch:** a 14px circle with a radial gradient of the project's first two tone colours and a hairline ring.
- **Hover:** the row indents 0.6rem and the swatch scales to 1.5 (0.6s ease).

### Tag Pills
- **Style:** 0.8rem soft-ink text on 42% white, with a pill radius and an 8% inset ring. Tags are display-only and have no states.

### Paper Panel
- **Style:** 38% white with an 18px radius, the hairline ring and the paper drop. A balanced 420-weight quote sits above a soft-ink caption.

### Timeline
- **Style:** rows divided by hairlines in a `minmax(8rem, 12rem) 1fr` grid. Dates use tabular numerals in soft ink; roles are 480-weight ink.

### Email Link
- **Style:** display-scale, 300-weight text. A 1px currentColor underline grows from 0 to 100% width on hover and focus (0.8s ease).

### The Field and Tone Blend (signature)
- Three `.glow` lights inside the fixed `.field` read `--c1`/`--c2`/`--c3`.
- When a `[data-tone]` section crosses 55% of the viewport, GSAP tweens those three variables together with `--base`/`--ink`/`--ink-2`/`--hair` on `:root` (1.8s, `sine.inOut`, overwrite). Sections with `data-dark` get the night set; all others get the light set.
- The lights drift (±18% x, ±14% y, scale 0.9–1.15) over `22 + 5i` seconds, as yoyo loops.

### Motion and review flags
- **Opening:** the name settles word by word out of an 8px blur and a 14px rise (1.8s, `power3.out`). The header, the about lead, the status line and the index rows follow, and the lights fade in over 3s.
- **Reveals:** headings marked `data-reveal` settle the same way when they reach 88% of the viewport, once.
- **Reduced motion:** there is no drift, opening or reveal, and smooth scrolling is off. Tone changes still apply, compressed to 0.3s.
- **`?still`:** the `js` class is never set. The field is hidden and each section paints its own static `--section-bg` gradient. This is the same state a no-script visitor gets.
- **`?end`:** the opening timeline jumps to its final frame for capture.

## Do's and Don'ts

### Do:
- **Do** give every new section a `data-tone` triple of pale, analogous colours (OKLCH L about 91–95%, C ≤ about 0.04), and a matching static `--section-bg` for `?still`.
- **Do** change colour by tweening the `:root` variables. Never repaint individual elements.
- **Do** set type in Onest Variable at 300–520 in sentence case, tightening tracking as size grows.
- **Do** divide content with 1px hairlines (`--hair`). Reserve translucent ringed surfaces for content that is a document, like the paper.
- **Do** ease everything (`cubic-bezier(0.22, 1, 0.36, 1)` for UI, `sine.inOut` for the field) and keep durations at 0.4s or longer.

### Don't:
- **Don't** add a second typeface or uppercase, letter-spaced labels.
- **Don't** colour text with a tone or the accent. Colour belongs to the field.
- **Don't** introduce saturated or complementary tones. They break the blend.
- **Don't** wrap content in bordered cards or add outer shadows beyond the single paper drop.
- **Don't** add motion that snaps, bounces or runs under reduced motion.

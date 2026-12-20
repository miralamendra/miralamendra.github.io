# Design

**Idea:** two dark panels. The left one is a quiet drawing made of fine lines that holds four useful things. The right one is a
wheel of projects, with a large picture for each. The layout began from quynh.moe, chosen by the user; the drawing, the clock,
the picture change, the content and the code are Miral's own.

## The left panel
A stream of 116 fine lines falls from the top and closes into a ring around the words. It has a depth of field: near lines are
sharp and bright, far lines are soft, cool and dark. No orange in it. Four items take turns by themselves and the lines reshape for each:
1. Quote for the day, from eight checked quotes in `src/data/panel.ts`.
2. What Miral is working on now.
3. The year: five arcs for how much of this year, month, day, hour and minute has gone, with a running percentage and countdown.
4. Contact.
A small pause button in the corner stops the turns; the clock keeps running. A click or a swipe moves to the next item.
Code: `src/components/Panel.astro`, `src/scripts/panel/`.

## Paths
The menu has four links: Work, Index, Research, About. Work is the homepage wheel, eleven stops: the profile, then ten
projects. Index lists all 38 projects by subject. Research gathers the current study and the paper. About ends with contact.
A project page opens from its picture, ends with the next project, and closes back to the same place on the wheel.

## Colour
| Token | Value | Use |
|---|---|---|
| ground, panel | `#1f1d1c` `#0b0a0a` | the page behind the panels, the panels |
| cream | `#fff0e2` | text on dark |
| orange | `#ff6a1a` | focus rings, link hovers, small marks on the About portrait |
| sheets | one pale colour per project, in `work.ts` | the left panel of a project page |

## Pictures
Every picture belongs to one world, taken from colour infrared photography: living plants are magenta, pink, violet and
orange, sea and sky are cobalt, built things are cream and yellow. The colour means something, so credits say so.
- Maps become models: forest, growth, land cover, streets and the campus are built in Blender from the project's own data.
- Films, drawings and screenshots are recoloured into the same range. Their content is not changed.
- The portrait is the smiling graduation photograph, sharp, with fine film grain, contour lines that follow its outline and
  three callouts. The headshot is the same photograph. No other photograph of Miral is used, and the face is never altered.
- Fine grain on the portrait, no blur. No drawn characters.
- Elephants appear once, on the Shared ground page.

## Type
Inter (optical size on, tight tracking) for everything, including labels and numbers (500, 14px, sentence case). No second typeface.

## Motion
- First visit: the pictures arrive as a pile, straighten into a column, and the profile opens. About three seconds, once.
- The pictures and the names are drawn from one number, so they always agree. The next picture is drawn up over the last one.
- Between pages the picture stays and the left sheet is drawn up over the old one (cross-document view transitions).
- With reduced motion everything is simply there. Without scripts the wheel is a list.

## Rules
- The middle of the wheel and the menu always have a dark backing, so text stays readable on any picture. Maps carry no text.
- No hints or extra controls. The pause button and the year clock are there because the user asked for them.
- Plain, specific copy. Team work is always called team work. Proposals and simulations are called that.

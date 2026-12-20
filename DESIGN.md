# Design

**Idea:** two dark panels. The left one is a quiet drawing made of fine lines that holds four useful things. The right one is nine
pictures: eight projects around the portrait. The layout began from quynh.moe, chosen by the user; the drawing, the clock,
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
Chosen by the user from sixteen working layouts (`layouts/`, design 7, outside this repository). The menu has two links, Work and About.
- **Homepage:** three by three. Eight projects in a fixed order with the portrait in the middle, which opens About. Each picture
  carries its title and what it is in plain words (`plain` in `work.ts`). Pointing at one gives it the room, the others make way.
- **Project page:** the same nine, small, stand at the foot of the left sheet, so any project is one click away. The current one
  is outlined and named; pointing at another says its name. The page also ends with the next project.
- **Phone:** the nine come under the drawing, and every project ends with the list of all projects.
- Smaller studies belong to the web maps page and are reached from there.
- Old addresses `/work/`, `/research/` and `/publication/` lead on to the pages that replaced them.
- The left panel of the homepage holds only the drawing, one sentence and the pause button. Nothing else goes there.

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
- Final maps keep the colours they were made in (`public/art/m/`). They stand on their own ground, dark or white, with a
  legend or colour scale beneath. Only the opening picture of a project follows the infrared world.
- Maps that show change play in place while on screen (`src/scripts/seq.js`): a wipe for before and after, a fade for hours
  and layers. Choosing a step stops them. With reduced motion they do not play.
- Maps become models: forest, growth, land cover, streets and the university are built in Blender from the project's own data.
- Drawings used as opening pictures are recoloured into the same range. Posters, screenshots and films on the design and
  web map pages keep their own colours.
- The portrait is the smiling graduation photograph, sharp, with fine film grain, contour lines that follow its outline and
  three callouts. The headshot is the same photograph. No other photograph of Miral is used, and the face is never altered.
- Fine grain on the portrait, no blur. No drawn characters.
- Opening pictures of maps are reliefs on real terrain (SRTM), with low warm light, a real sea and film grain. No flat slabs, no hard-cut edges, the whole island always in frame and clear of text.
- A map, its years and its key always fit the window together (`--room` in `site.css`). Never set `max-height` on a map: it squashes it.
- Sheets stay warm: peach, cream, rose. No pale blue or lavender.
- Maps switch quickly: about a second per step, the next map drawn in behind a soft moving edge, a pill on the chosen step. Several maps of one place become tabs on one large map, not a row of small ones.
- Pictures inside a tile keep rounded corners of their own. No rules between facts or list items: space separates them.
- Elephants appear on the human–wildlife coexistence page and in the SCREEN posters on the Design page.

## Type
Inter (optical size on, tight tracking) for everything, including labels and numbers (500, 12px, sentence case); body 14px, titles 36 to 66px, measured against quynh.moe. No second typeface.

## Motion
- First visit: the portrait fills the right side, then the other eight open around it. About two seconds, once, not on phones.
- The grid itself moves when a picture is pointed at; nothing is covered.
- Between pages the picture that was pressed becomes the opening picture, and goes back to its place on closing, and the left sheet is drawn up over the old one (cross-document view transitions).
- With reduced motion everything is simply there. Without scripts the nine are plain links.

## Rules
- Names on pictures and the menu always have a dark backing, so text stays readable on any picture. Maps carry no text.
- No hints or extra controls. The pause button and the year clock are there because the user asked for them.
- Plain, specific copy. Team work is always called team work. Proposals and simulations are called that.

## Not shown
- The elephant study is funded and unreleased: no methods, results, title or sponsor.
- The thesis is going to a journal: no accuracy figures, weights or full method.
- The conflict maps never show single incidents or village names.

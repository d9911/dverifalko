# Design: a house cut in two

Apply this design to the interface I describe next. If I have not described one yet, ask me what to build. Keep the existing behaviour and texts of the project; change only the presentation. Source: https://doors.d9911.org/

## Idea

The first screen is a painted house cut in two: a street on the left, a room on the right, and the same thing (here, a door) seen from both sides. The thing is alive: one press and it opens, and somebody looks out. The main choice of the page repaints the whole house.

## Colours

Every main colour has its own pair of walls, always from different parts of the colour wheel:

| Main colour | Street | Room |
| --- | --- | --- |
| `#fddcd7` | `#2b8f8a` | `#f4b740` |
| `#fbfbf8` | `#e8603c` | `#3a5f9e` |
| `#c3c9d1` | `#f2b632` | `#b8436b` |
| `#e2b144` | `#3557b0` | `#e79db0` |
| `#2a2d38` | `#ef8fa0` | `#58ae9c` |
| `#cf3a30` | `#7cc3a2` | `#f0cf8e` |

- Controls lie on white with 7% of the street colour. Ink `#141a3a`, quiet text `#474d6b`, main action and plates `#1b3fae` with white.
- By night the street is 38% of its colour in `#0d1338`, the room is 62% of its colour in `#2a1740`, controls lie on `#11173a` with 9% of the street. Ink `#f3f4ff`, quiet text `#bcc2e2`, main action `#ffd166` with dark ink. The lamp above the door is lit.

## Drawing

- Flat SVG without gradients and textures. The only shadow is one hard, pale shape beside the frame. One unit is one centimetre, so a cat, a plant and an umbrella show the true size of the door.
- Walls have a darker lower part 58 units high with a light edge. The room has wallpaper of wide soft stripes.
- The frame is thin, 4.5 units, with rounded upper corners; panels and steps have small radii, outlines are pale. Nothing in the drawing has a heavy black contour.
- Light and depth come from transparent dark blue, `rgb(12 16 48)` at 7 to 30%.

## Typography

- Unbounded for the plates and one heading; Onest for everything else. Both are SIL OFL with Latin and Cyrillic; host them with the project.
- Name `clamp(1.15rem, min(3.6vw, 6svh), 3.25rem)` at weight 700, introduction 1.35 to 1.75rem, group titles 1.125rem, body 1rem. Sentence case.

## Layout

- Wide screen: the house takes the free width and the full height and stays in place; a column of controls 24 to 32rem wide scrolls beside it and lies over the house like a sheet of paper with corners of 28px.
- Phone: the house takes 54% of the height, has lower corners of 24px and stays on top while the controls scroll.
- Two enamel plates hang on the street wall: a rectangular one with the name, an oval one with the main number of the page. Both are blue with a thin white line inside the edge and soft corners.
- Two modes share the page: a wide segmented switch at the top of the controls. In the working mode the column of controls grows to 46% of the width and the drawing shows sizes on dark labels instead of the lamp.
- Yes and no are switches 52 by 30px with a round handle; by night the handle of the theme switch becomes a moon. Lists are custom: a button with a chevron and a panel with corners of 16px, rows of 44px and a tick at the chosen one. No native select boxes.
- Lines of a calculation are plain rows with a thin line below: name, small note, amount on the right in tabular figures.
- Statistics hang as three small oval enamel plates, the same as the main number, with a quiet caption below each.
- Buttons have a thin line of 1.5px and corners of 14px.
- Six residents stand in small arched doorways. A stranger is a pale silhouette; after the visit it gets its colours, and the last visitor has a ring.
- Groups of controls are separated by space, not by cards. A colour is chosen on a small door; the name of the chosen colour stands next to the title of the group.

## Motion

- A press: three short shakes, then the leaf turns on its hinge in 0.7s with a small overshoot and a visitor rises from below.
- Walls are repainted in 0.6s. Nothing moves by itself. Reduced motion switches all of it off.

## Accessibility

- Text contrast of at least 4.5:1 by day and by night, targets of 44px, visible focus.
- Colours are ordinary radio buttons with names. Lists work with arrows, Home, End, letters, Enter and Escape. Both drawings have a text name. The price is announced when it changes.

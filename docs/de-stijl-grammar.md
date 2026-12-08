# De Stijl — era design grammar

An original interface interpretation of Dutch neoplasticism, 1917–1931. Historical works were studied as grammar. None are reproduced. The family uses bundled OFL fonts, pure CSS rectangles, and the existing Groovster components. It adds no runtime dependency, image service, or remote font.

## Sources

- Theo van Doesburg, *De Stijl* magazine, Leiden, from October 1917, and the 1918 manifesto: a demand for universal balance against individual, curved, and baroque form.
- Piet Mondrian, *Neo-Plasticism* (1920) and the Paris essays of the early 1920s: only the horizontal and the vertical; the non-colors black, white, and gray; the primaries red, yellow, and blue as planes; equilibrium of unequal opposites rather than symmetry.
- Gerrit Rietveld, Red Blue chair (1918, primary paint about 1923) and the Schröder House, Utrecht, 1924, with Truus Schröder. Members run past the joint. Planes slide. The corner can open. Color marks a member; it does not paint every surface.
- Van Doesburg’s 1919 alphabet: letters built on a square module from horizontal and vertical strokes only.
- Van Doesburg and Cornelis van Eesteren, the 1923 architectural studies shown with Léonce Rosenberg: space as intersecting planes, still orthogonal in the neoplastic position.
- Mondrian left the group in 1925 when van Doesburg’s Elementarism introduced the diagonal. That break is recorded here and is not shipped as a dialect. A diagonal family would collapse into Futurism.

## Grammar

The page is a field, not a stack of boxed cards.

- Asymmetric balance: a large white plane is held by a small red plane and a heavy vertical, not by mirroring.
- Intersecting members: one vertical and one horizontal cross off-center. Their weights differ. The vertical stops before the bottom edge.
- Rectangles only. The relationship is the gap between them, which is active ground.
- Negative space is the largest plane. It is paper in light mode and night ground in dark mode.
- Primary color is a plane with area. Yellow is never a hairline and never small text. Red and blue may be edges only when they stay dark enough to read as structure.
- Black (light mode) or the inverted light member (dark mode) is the structure. Components do not share one thick frame. A raised card has a heavy top and a thin side. An outline card is an L. A flat card is a gray plane with no line. A field is a bottom member only. A dialog is a heavy top and a hairline side, open on the other two edges.
- The page itself is an open corner: a thick left member and a thinner top member, with the right and bottom edges left open.
- Type is a rectangle. Display is uppercase Josefin Sans, tightly leaded, set on a short measure so the words stack as a block. Labels are tracked capitals. Body copy stays sentence case at 1rem. Josefin Sans still has curves in O, C, and S; it is an interpretive stand-in, not a claim to be van Doesburg’s alphabet. Figures use IBM Plex Mono.
- Hierarchy is size of plane and weight of line, then size of type. Color does not encode rank by itself.
- Motion is a state change only. Nothing slides on a diagonal, lifts, or shines.

## What this is not

- Bauhaus uses the circle, the square, and the triangle as elementary stickers locked to a spine, and lowercase display. De Stijl has no circle and no triangle, and the display is a capital block.
- Swiss International uses an equal modular column, one red accent, and optical grotesque type. De Stijl refuses the equal column. Several line weights cross, and more than one primary plane is structural.
- Futurism uses the diagonal, compression, and the sense of speed. De Stijl is orthogonal and at rest. Dynamic equilibrium is balance of unequal still parts.

The composition has to survive grayscale. Black members stay black. Yellow is the light plane, red the middle plane, blue the dark plane. Removing hue leaves the unequal rectangles and the open corner.

## Fidelity, mode, density

Costume, the default, is the full field: crossing members, gray, red, yellow, and blue. Standard keeps the cross and one red plane. Whisper keeps a hairline cross and the rectilinear type, and takes the color planes away. Light is paper and black members. Dark inverts the members to light lines on a night ground and keeps the same primaries, adjusted so text pairs still pass. Compact thins the members and shortens the hero. It does not shrink body type below 1rem. There is no dialect. Elementarism is a different thesis, and palette variants would be arbitrary.

## Reference applications

Three sites share one component architecture and the canonical hero tree (backdrop, stage, panel). The dashboard omits the hero and uses a masthead member instead.

- `demos/reference/stijlhuis` — a fictional architecture exhibition.
- `demos/reference/plane-member` — a fictional furniture workshop. Checkout copy says nothing is charged.
- `demos/reference/atelier-ledger` — a dense studio board. It defaults to whisper and compact, and the switches still reach costume and comfortable.

Run `pnpm gen && pnpm test:destijl`. The browser test covers five widths, two modes, and three bands, and checks that the page does not scroll sideways. Contrast is the token check. The demos are fictional and do not transact.

# Constructivist — era design grammar

An original web interpretation of early twentieth-century Constructivist graphic construction, approximately 1919–1934. Museum works were studied. None are copied, traced, or redistributed. The family uses already-bundled OFL fonts, original local SVG, existing Groovster components, and no remote runtime.

## What was studied

| Reference | Source | What the grammar takes | What it refuses |
| --- | --- | --- | --- |
| El Lissitzky, *Proun 19D*, 1920 or 1921 | [MoMA 79040](https://www.moma.org/collection/works/79040) | Floating planes in a large neutral field; the picture is a station between surface and structure | Axonometric cubes, collage materials, and any utopian slogan |
| El Lissitzky, *Proun Composition*, c. 1922 | [MoMA 36682](https://www.moma.org/collection/works/36682) | A few hard shapes and a lot of untouched paper | The drawing itself |
| Liubov Popova, *Painterly Architectonic*, 1917 | [MoMA 78444](https://www.moma.org/collection/works/78444) | Overlapping unequal planes, diagonals under tension, shapes that read as built parts | The red-triangle motif and any portrait of the artist |
| Aleksandr Rodchenko, *Spatial Construction no. 12*, c. 1920 | [MoMA 81043](https://www.moma.org/collection/works/81043) | A circle cut into a construction; concentric geometry that occupies space | The hanging sculpture, aluminum paint, and later propaganda commissions |
| Rodchenko and Popova line constructions | [Tate Papers: The Grid as a Checkpoint of Modernity](https://www.tate.org.uk/research/tate-papers/12/the-grid-as-a-checkpoint-of-modernity) | Rules of unequal weight that cross, including diagonals | The political reading of the grid |
| De Stijl / Neo-Plasticism | [Tate: De Stijl](https://www.tate.org.uk/art/art-terms/d/de-stijl), [Tate: Neo-plasticism](https://www.tate.org.uk/art/art-terms/n/neo-plasticism) | Asymmetric balance, used only as the contrast case | Horizontal and vertical lines only; primary-color rectangles in equilibrium |

Photomontage, as practiced by Rodchenko and Gustav Klutsis, contributes the circular crop. The crop here holds original geometry. It does not hold a photograph, a face, a crowd, or a caption.

## How this is not Futurist, Bauhaus, or De Stijl

The difference is the construction, not the red.

| | Constructivist | Futurist, in this system | Bauhaus, in this system | De Stijl |
| --- | --- | --- | --- | --- |
| Organizing move | One diagonal beam crossed by one orthogonal bar | Repeated speed wedges and a mechanical disc | Red square, blue circle, and yellow triangle locked to one spine | Horizontal and vertical only |
| Depth | A second opaque plane, including a disc behind the aperture | Hard offset shadow (`3px 3px 0`) | A second plane of flat color, no blur | No shadow and no overlap that implies depth |
| Type | Wide block letters (Archivo Black), tight leading, a short measure, labels horizontal | Condensed uppercase (Oswald) with open tracking | Geometric lowercase display | Orthogonal, often in the rectangles |
| Controls | Square, with a circle only where it is an aperture: switch thumb, avatar, hero crop | Square thumb in a nearly square track | Square thumb and square track | Square or not at all; no diagonal beam |
| Empty field | A reserved void large enough to be a shape | A compact technical grid | Forms cropped by the sheet edge | The rectangles fill the field toward equilibrium |
| Picture | Original SVG in a circle, or none | Gear and speed lines | Elementary solids | None |
| Dialects | Same palette. Spatial, typographic, and montage change the drawing | Mechanical, typographic, and aero also shift color | No dialect | Not a Groovster family |

Futurist diagonals are repeated streaks that stand for speed. The Constructivist diagonal is a single beam that organizes the page. Bauhaus color is a triad of elementary forms. This family uses ink, paper, and one red, and still reads as Constructivist if the red is covered. De Stijl, in Mondrian's neo-plasticism, excludes the diagonal; Van Doesburg's later diagonals were the break with that rule, not a license to copy it. This family keeps the diagonal and does not use the primary rectangle grid.

## Dialects, bands, modes, density

- **Spatial** (default): beam, crossing bar, one aperture, void.
- **Typographic**: no picture. A spine, one short bar, and a heavier type block in a wider void.
- **Montage**: a hatched field and a different aperture. The hatch is a surface, not a photograph.

Costume draws the full construction. Standard keeps the beams and hides the aperture illustration. Whisper keeps block titles and one rule. Light and dark use the same roles. Compact lowers the title size and the beam weight; body type stays at the component size. Below 720px the aperture leaves the corner and sits in the flow so it cannot cover the title.

## Files

- Spec: `spec/eras/constructivist/era.spec.json`
- Tokens: `spec/tokens/tier1|tier2/constructivist.{light,dark}.tokens.json`
- Drawings: `spec/eras/constructivist/assets/spatial.svg` and `montage.svg`
- CSS source: `tools/gen/src/constructivist-decorators.js` (emitted into the era stylesheet by `pnpm gen`)
- Sites: `demos/constructivist/sheet` (journal), `assembly` (event), `press` (compact desk)

Do not rotate a label to follow the beam. Do not clip a control. Do not add a star, fist, flag, slogan, or portrait.

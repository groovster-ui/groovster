# Cross-platform design workflow

Use design-language.json as the portable artistic contract. Existing era CSS, markup and recipes remain the web reference implementation, not a requirement for other targets.

1. Identify the era, dialect, fidelity, target platform, interaction model, viewport and task density.
2. Read only the common rules and selected era entry. Use the existing era export for resolved palette, fonts and preview when available.
3. Inspect the target's supported theme API and version before implementation. Do not modify application logic to achieve a skin.
4. Map semantic roles (background, surface, text, muted text, primary action, selection, focus, warning, error) to the target's native tokens. Preserve hierarchy and accessible states.
5. Translate geometry, ornament, typography and layout into supported primitives. If unsupported, prefer simpler native equivalents; record deviations. Use ornament in framing and focal areas, not dense control surfaces.
6. Render representative states, inspect at target resolution, check contrast, focus, navigation and overflow, and revise. Record artifacts and limitations.

| Target | Translation | Acceptance |
| --- | --- | --- |
| Web | Existing CSS and recipes; semantic HTML | Responsive layout, keyboard, contrast |
| Cinnamon | Theme CSS and supported GTK/Shell conventions; verify version | Panel, menu, window and focus states; rollback |
| RetroDECK / ES-DE | Version-compatible theme XML, licensed fonts and assets | Controller navigation, game list, system view, readable metadata |
| Arcane | Supported theme controls or documented CSS override; do not assume arbitrary theme injection | Container status and actions remain distinguishable; upgrade and rollback path |
| Home Assistant | Supported theme YAML and dashboard configuration, optional documented card styling | Mobile and desktop; states, alerts and controls remain clear |

Do not assume a target supports web CSS, gradients, custom fonts or arbitrary layout. Do not ship unauthorized artwork. Never report a successful install or visual validation without evidence.

## Fidelity

Whisper: preserve type, palette, geometry and restrained accents. Standard: add signature motifs to framing. Costume: use expressive composition on low-density screens; never sacrifice operational readability. Native widgets may require a lower fidelity than marketing surfaces.

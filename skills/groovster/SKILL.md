---
name: groovster
description: >-
  Apply an artistic design language to any existing or new visual interface.
  Reskin React, HTML, desktop applications, gaming frontends, dashboards,
  and other platforms without replacing their components or architecture.
  Use for Art Deco, Art Nouveau, Bauhaus, Swiss, Memphis, mid-century,
  Victorian, and other Groovster eras. No runtime library is required.
---

# Groovster design intelligence

The product is artistic knowledge, not software components. Keep the target's
framework, components, behavior, data and architecture. Do not install a
Groovster component package, add React to a non-React project, or replace
existing controls merely to apply an era.

## Workflow

1. Inspect the target: framework and theme API, existing tokens, typography,
   layout, navigation, states, accessibility, and representative screenshots.
   Establish a baseline and identify the smallest safe styling boundary.
2. Select the requested era, dialect and fidelity. Default to standard for
   expressive interfaces and whisper for dense operational surfaces. Use the
   selected fidelity and dialect rather than blindly repeating generic motifs.
3. Read only the common rules and selected era in `design-language.json`.
   If available, use the selected `design.json` context export for canonical
   axes, dialect descriptions, fonts and constraints. Read `platforms.md`
   only for platform adaptation. If a dialect is selected, read its entry under `dialects`: its overrides and prohibitions supersede conflicting parent-era guidance. Never interpret base tokens as resolved dialect values. Do not load the entire component catalog.
4. Translate artistic relationships into the target's existing semantic
   roles. Set palette, display/body type, edge geometry, elevation, spacing,
   focal ornament and interaction states. Establish a coherent hierarchy
   across views before styling individual controls.
5. Implement through the target's own theme API, CSS variables, native styling,
   or local assets. In React, prefer existing theme providers, style overrides,
   design tokens and current components. In native apps, use supported theme
   facilities. For a new interface, choose the user's requested stack.
6. Preserve behavior, public APIs, event handlers, routes, data, keyboard or
   controller access, and readable status indicators. Do not rewrite application
   logic or import a second component system unless specifically requested.
7. Render representative views at real target sizes, compare to the baseline,
   inspect visual hierarchy, restraint, fidelity, contrast, focus, overflow
   and interaction states. Iterate. Record unsupported features and evidence.
8. Report what was changed and how to revert it. Do not claim visual or runtime
   verification without observed evidence.

## Choosing context

Use the era IDs in `design-language.json`. The complete canonical metadata is
available from the repository's design context export. The three fidelity bands
are whisper, standard and costume. Mode, dialect and fidelity are independent.

## Optional legacy web references

Only when the user explicitly requests the Groovster web implementation, read
`references/recipes.txt`, one selected recipe and the required component notes.
The legacy CSS, custom elements, React wrappers and demo markup are examples,
not requirements or canonical design knowledge. Do not copy their HTML into
an unrelated application by default. Existing legacy integrations may continue
to use their documented contracts.

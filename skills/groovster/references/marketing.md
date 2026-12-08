GENERATED FILE — do not edit. Source: spec/recipes/. Run: pnpm gen

# Marketing site (marketing)
A campaign page with a hero, a few claims, quotes, and a fictional sign-up. It is not a catalog and it charges nothing.
Category: Product or campaign landing page
Eras: swiss. Also: deco, memphis, neon, groovy, neutral, bauhaus. Avoid: none.
Fidelity: page costume; forms standard; data whisper. Costume on the hero. Claims and the sign-up stay in the body face.
Sections: hero, claims, quotes, signup. Optional: none.
Components: link, button, card, text-field, alert. Optional: none.
Layout: Hero, then a wrapping row of claim cards, then quotes, then one sign-up form.
Responsive (800px): Stack the claim cards and the sign-up. Do not shrink body text below 1rem.
Type: Display face on the hero title only. Body face on claims, quotes, and the sign-up.
Spacing: Generous gap under the hero. Even gaps between claim cards.
Density: comfortable.
Interactions: The sign-up confirms on the page and states that no list is contacted.
A11y: One h1 in the hero. The sign-up field has a visible label.
Ornament: Hero stage and panel so costume eras have a place to draw. Avoid: Display type on the sign-up. A second hero below the fold.
Deviations: neon|deco|mcm-atomic: Keep .ew-hero__stage and .ew-hero__panel in the hero. Do not rebuild the claims as a poster.
Demo: demos/recipes/marketing/index.html (swiss, light, costume).
Same HTML for every era. Set data-era, data-mode, and data-fidelity-band on the root.
Read references/llms/<id>.md per component. Hero: references/hero.md unless whisper. Do not open anatomy.md.

import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Button, EraRoot, Tabs } from '@groovster/react';

function Demo() {
  const [era, setEra] = useState('deco');
  const [mode, setMode] = useState('light');
  const [fidelity, setFidelity] = useState('costume');
  const [density, setDensity] = useState('comfortable');

  function onClick(event) {
    const button = event.target.closest?.('button');
    if (!button) return;
    if (button.dataset.setEra) setEra(button.dataset.setEra);
    if (button.dataset.setMode) setMode(button.dataset.setMode);
    if (button.dataset.setFidelity) setFidelity(button.dataset.setFidelity);
    if (button.dataset.setDensity) setDensity(button.dataset.setDensity);
    if (button.dataset.openDialog) {
      const dialog = document.getElementById(button.dataset.openDialog);
      if (dialog && !dialog.open) dialog.showModal();
    }
  }

  return (
    <EraRoot era={era} mode={mode} fidelityBand={fidelity} data-density={density} onClick={onClick}>
      <div>
        <button type="button" className="ew-button" data-set-era="deco">Deco</button>
        <button type="button" className="ew-button" data-set-era="neon">Neon</button>
        <button type="button" className="ew-button" data-set-mode="light">Light</button>
        <button type="button" className="ew-button" data-set-mode="dark">Dark</button>
        <button type="button" className="ew-button" data-set-fidelity="costume">Costume</button>
        <button type="button" className="ew-button" data-set-fidelity="whisper">Whisper</button>
        <button type="button" className="ew-button" data-set-density="comfortable">Comfortable</button>
        <button type="button" className="ew-button" data-set-density="compact">Compact</button>
        <button type="button" className="ew-button" data-open-dialog="notes">Note</button>
      </div>
      <section className="ew-hero">
        <div className="ew-hero__backdrop" aria-hidden="true" />
        <div className="ew-hero__stage" aria-hidden="true" />
        <div className="ew-hero__panel">
          <div className="ew-hero__rays" aria-hidden="true" />
          <div className="ew-hero__content">
            <div className="ew-hero__fan" aria-hidden="true" />
            <p className="ew-script">React</p>
            <h1 className="ew-hero__title">Groovster</h1>
            <p className="ew-hero__subtitle">Same markup, React wrappers.</p>
          </div>
        </div>
      </section>
      <Tabs>
        <div role="tablist" aria-label="Plans">
          <button type="button" role="tab" id="t-basic" aria-selected="true" aria-controls="p-basic">Basic</button>
          <button type="button" role="tab" id="t-pro" aria-selected="false" aria-controls="p-pro" tabIndex={-1}>Pro</button>
        </div>
        <div role="tabpanel" id="p-basic" aria-labelledby="t-basic">Basic plan</div>
        <div role="tabpanel" id="p-pro" aria-labelledby="t-pro" hidden>Pro plan</div>
      </Tabs>
      <article className="ew-card">
        <div className="ew-card__body"><p>Packed CSS and elements, bundled with the React peer.</p></div>
      </article>
      <Button type="button">Save</Button>
      <dialog className="ew-dialog" id="notes">
        <form method="dialog">
          <p>Fictional note. No payment is processed.</p>
          <button type="submit" className="ew-button">Close</button>
        </form>
      </dialog>
    </EraRoot>
  );
}

createRoot(document.getElementById('app')).render(<Demo />);

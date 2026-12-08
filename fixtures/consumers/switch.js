const root = document.querySelector('.ew-root');

document.addEventListener('click', (event) => {
  const target = event.target;
  const button = target && target.closest ? target.closest('button') : null;
  if (!button || !root) return;
  if (button.dataset.setEra) root.dataset.era = button.dataset.setEra;
  if (button.dataset.setMode) root.dataset.mode = button.dataset.setMode;
  if (button.dataset.setFidelity) root.dataset.fidelityBand = button.dataset.setFidelity;
  if (button.dataset.setDensity) root.dataset.density = button.dataset.setDensity;
  if (button.dataset.openDialog) {
    const dialog = document.getElementById(button.dataset.openDialog);
    if (dialog && typeof dialog.showModal === 'function' && !dialog.open) dialog.showModal();
  }
});

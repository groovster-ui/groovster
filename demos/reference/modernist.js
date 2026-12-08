const root=document.querySelector('[data-era]');
const { announce: say, bindSkinChanges } = window.GroovsterDemo;
const labels = { mode: 'Mode', fidelityBand: 'Fidelity' };
bindSkinChanges(root, [['[data-mode-switch]', 'mode'], ['[data-band-switch]', 'fidelityBand']], (key, value) => {
  say(labels[key] + ' changed to ' + value);
});
document.querySelector('[data-filter]')?.addEventListener('input',e=>{const term=e.target.value.toLowerCase();document.querySelectorAll('[data-filterable]').forEach(node=>{node.hidden=!node.textContent.toLowerCase().includes(term)})});
document.querySelector('[data-subscribe]')?.addEventListener('submit',e=>{e.preventDefault();const field=e.currentTarget.querySelector('input');if(field.checkValidity()){say('Subscribed locally: '+field.value);e.currentTarget.reset()}});
document.querySelectorAll('[data-resolve]').forEach(btn=>btn.addEventListener('click',()=>{const row=btn.closest('tr');row.querySelector('[data-status]').textContent='Resolved';btn.disabled=true;say('Issue resolved')}));
let cart=0;document.querySelectorAll('[data-buy]').forEach(btn=>btn.addEventListener('click',()=>{cart+=Number(btn.dataset.buy);document.querySelector('[data-cart]').textContent=cart.toLocaleString('en-US',{style:'currency',currency:'USD'});say('Cart updated')}));
document.querySelector('[data-tickets]')?.addEventListener('input',e=>{document.querySelector('[data-cart]').textContent=(Number(e.target.value||0)*18).toLocaleString('en-US',{style:'currency',currency:'USD'})});

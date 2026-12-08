const root = document.querySelector("[data-era]");
const params = new URLSearchParams(location.search);
const fields = [
  ["mode", "data-mode", "[data-mode-switch]"],
  ["band", "data-fidelity-band", "[data-band-switch]"],
  ["dialect", "data-dialect", "[data-dialect-switch]"],
  ["density", "data-density", "[data-density-switch]"],
];

for (const [key, attr, selector] of fields) {
  const fromUrl = params.get(key);
  if (fromUrl) root.setAttribute(attr, fromUrl);
  const control = document.querySelector(selector);
  if (!control) continue;
  control.value = root.getAttribute(attr) || control.value;
  control.addEventListener("change", () => {
    root.setAttribute(attr, control.value);
  });
}

document.querySelectorAll("form[data-fictional]").forEach((form) => {
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const alert = document.querySelector(form.getAttribute("data-alert"));
    if (alert) alert.hidden = false;
    const dialog = document.querySelector(form.getAttribute("data-dialog"));
    if (dialog && typeof dialog.showModal === "function") dialog.showModal();
  });
});

const holdInputs = document.querySelectorAll('input[name="hold"]');
const ticketCount = document.querySelector("[data-tickets]");
const ticketTotal = document.querySelector("[data-ticket-total]");
const prices = { day: 24, evening: 16, pass: 40 };
function renderTickets() {
  if (!holdInputs.length || !ticketCount || !ticketTotal) return;
  const picked = document.querySelector('input[name="hold"]:checked');
  const count = Math.max(1, Number(ticketCount.value) || 1);
  const amount = (prices[picked ? picked.value : "day"] || 0) * count;
  ticketTotal.textContent = "$" + amount.toFixed(2);
}
holdInputs.forEach((input) => input.addEventListener("change", renderTickets));
ticketCount?.addEventListener("input", renderTickets);
renderTickets();

const queue = document.querySelector("[data-queue]");
const status = document.querySelector("[data-status]");
const queueLive = document.querySelector("[data-queue-live]");
function renderQueue() {
  if (!queue) return;
  const q = queue.value.trim().toLowerCase();
  const wanted = status?.value || "all";
  let n = 0;
  document.querySelectorAll("[data-row]").forEach((row) => {
    const ok = (!q || row.textContent.toLowerCase().includes(q)) && (wanted === "all" || row.getAttribute("data-status") === wanted);
    row.toggleAttribute("data-hide", !ok);
    if (ok) n += 1;
  });
  if (queueLive) queueLive.textContent = n === 1 ? "1 job in view" : n + " jobs in view";
}
queue?.addEventListener("input", renderQueue);
status?.addEventListener("change", renderQueue);

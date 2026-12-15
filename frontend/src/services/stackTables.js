// Phones cannot show wide tables without sideways scrolling, which hides status and action buttons.
// Tables marked `stack-table` become labelled cards under 640px (see index.css).
// This copies each column heading onto its cells so the CSS can print it as a label.
function label(table) {
  const heads = [...table.querySelectorAll('thead th')].map(th => th.textContent.trim());
  for (const row of table.querySelectorAll('tbody tr')) {
    const cells = [...row.children];
    if (cells.length !== heads.length) continue;
    cells.forEach((cell, i) => { if (cell.dataset.label !== heads[i]) cell.dataset.label = heads[i]; });
  }
}

export function installStackTables() {
  let queued = false;
  const run = () => {
    queued = false;
    document.querySelectorAll('table.stack-table').forEach(label);
  };
  new MutationObserver(() => {
    if (!queued) { queued = true; requestAnimationFrame(run); }
  }).observe(document.body, { childList: true, subtree: true });
  run();
}

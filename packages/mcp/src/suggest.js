/** Rank catalog ids by edit distance. Used to keep error replies short. */

function editDistance(a, b) {
  const row = Array.from({ length: b.length + 1 }, (_, index) => index);
  for (let i = 1; i <= a.length; i += 1) {
    let previous = row[0];
    row[0] = i;
    for (let j = 1; j <= b.length; j += 1) {
      const current = row[j];
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      row[j] = Math.min(previous + cost, row[j] + 1, row[j - 1] + 1);
      previous = current;
    }
  }
  return row[b.length];
}

export function nearest(needle, choices, limit = 4) {
  const query = String(needle || '').toLowerCase();
  return choices
    .map((choice) => ({ choice, distance: editDistance(query, String(choice).toLowerCase()) }))
    .sort((a, b) => a.distance - b.distance || String(a.choice).localeCompare(String(b.choice)))
    .slice(0, limit)
    .map((item) => item.choice);
}

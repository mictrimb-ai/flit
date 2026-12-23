// The first ten draws also make up the first of the hundred sets below.
// Reusing the trace lets learners connect one observation to the whole experiment.
export function setsOfTen(sequence) {
  if (typeof sequence !== 'string' || !/^[01]{1000}$/.test(sequence)) throw Error('Need 1,000 draws.')
  const counts = Array(11).fill(0)
  const sets = []
  for (let i = 0; i < sequence.length; i += 10) {
    const sample = sequence.slice(i, i + 10)
    const gold = sample.split('1').length - 1
    counts[gold]++
    sets.push({ sample, gold })
  }
  return { sets, counts }
}

export function prediction(guess) {
  return `<label class="predict-ten"><span>Gold in the first 10?<small>Take a guess if you like.</small></span>
 <select data-predict aria-label="Predicted gold in the first ten draws"><option value="">Skip</option>${Array.from({ length: 11 }, (_, i) => `<option value="${i}" ${guess === i ? 'selected' : ''}>${i} gold</option>`).join('')}</select></label>`
}
function tokens(series) {
  return `<div class="first-draws" aria-hidden="true">${Array.from(series, (v) => (v === '1' ? '<span class="token-gold">★</span>' : '<span>☾</span>')).join('')}</div>`
}
export function collectionOfSets(sequence, guess) {
  const { sets, counts } = setsOfTen(sequence)
  const first = sets[0]
  const peak = Math.max(...counts)
  const k = guess ?? 3
  const mean = sets.reduce((total, set) => total + set.gold, 0) / sets.length
  const highlights = `<p class="set-summary">${k !== 3 ? `Exactly 3 gold appeared in ${counts[3]} sets. ` : ''}This run averaged <b>${mean} gold</b> per set. The expected count of 3 describes an average over many sets. Any one set can differ.</p>`
  const label = guess === undefined ? 'First 10 draws' : `You predicted ${guess} gold`
  const bars = counts
    .map(
      (n, i) =>
        `<span class="set-bin${i === k ? ' picked' : ''}"><span class="set-column"><b>${n}</b><i style="height:${(n / peak) * 78}%"></i></span><span>${i}</span></span>`,
    )
    .join('')
  return `<div class="ten-observation">
 <div class="ten-head"><span>${label}</span><strong>${first.gold} gold in 10</strong></div>
 ${tokens(first.sample)}
 <details class="set-results"><summary>Explore 100 sets of 10</summary>
 <p>Split the same 1,000 draws into sets of 10. Each bar counts sets.</p>
 <div class="sets-plot" role="img" aria-label="Sets by number of gold tokens. ${counts.map((n, i) => `${i} gold in ${n} sets`).join('. ')}.">${bars}</div>
 <div class="sets-axis">Gold tokens per set</div>
 <div class="sets-stat"><b>${counts[k]} in 100</b> ${guess === undefined ? 'sets had exactly 3 gold' : `sets matched your prediction of ${guess}`}</div>
 ${highlights}
 </details></div>`
}

import { e } from './ui.js'

// Describe the visible givens and ask for just one missing label. Resolve
// built-ins by stable mask key so earlier backups also have a text version.
const questions = {
  cell: {
    'cell-wall': 'Which rigid outer layer surrounds the thin membrane of this plant cell?',
    nucleus: 'Which round structure contains most of the genetic material in the plant cell?',
    chloroplast: 'Which green organelle uses light energy to produce sugars?',
    vacuole: 'Which large, fluid-filled compartment occupies most of this mature plant cell?',
  },
  meeting: {
    speed:
      'Two trains approach each other at 8 and 12 km/h. How many kilometres of the gap close in one hour?',
    hours:
      'Trains initially 60 km apart approach each other at 8 and 12 km/h. How long until they meet?',
  },
  window: {
    low: 'For whole numbers x with 2 ≤ x < 7, which is the smallest allowed number?',
    high: 'For whole numbers x with 2 ≤ x < 7, which is the largest allowed number?',
    count: 'How many whole numbers x satisfy 2 ≤ x < 7?',
  },
  growth: {
    points:
      'The share of visitors who buy rose from 20% to 30%. How many percentage points did it rise?',
    relative:
      'The share of visitors who buy rose from 20% to 30%. What was the relative percentage increase?',
  },
  blend: {
    juice: 'What volume of pure juice is in 10 litres of a 32% juice drink?',
    strong:
      'Mix a 20% drink with a 50% drink to make 10 litres at 32% juice. How many litres of the stronger drink do you need?',
  },
  twoPaths: {
    viaA: 'Half of all visitors take route A. Of those, one quarter win. What fraction of all visitors take A and win?',
    viaB: 'Half of all visitors take route B. Of those, half win. What fraction of all visitors take B and win?',
    total:
      'Half take route A and one quarter of them win. The other half take route B and half of them win. What fraction of all visitors win?',
  },
  falseFlags: {
    true: 'A scanner flags 50% of 10 winning tickets and 10% of 150 losing tickets. How many winners does it flag?',
    false:
      'A scanner flags 50% of 10 winning tickets and 10% of 150 losing tickets. How many losses does it flag?',
    share:
      'A scanner flags 50% of 10 winning tickets and 10% of 150 losing tickets. What percentage of the flagged tickets are losses?',
  },
  starpath: {
    first:
      'A bag holds three stars and two moons. What is the chance of a star on the first random draw?',
    second:
      'From three stars and two moons, you kept a star out. What fraction of the remaining tokens are stars?',
    both: 'Draw twice at random from three stars and two moons without replacement. What is the chance both draws are stars?',
  },
  terms: {
    start: 'A rail fare in dollars is 3 + 4r, where r counts rides. What does the 3 represent?',
    rate: 'A rail fare in dollars is 3 + 4r, where r counts rides. What does the 4 represent?',
    input: 'A total fare in dollars is 3 + 4r. The ride price is $4. What does r represent?',
  },
  crossing: {
    horizontal:
      'Two fares in dollars are 3 + 4r and 15 + 2r. At what ride count r do the lines intersect?',
    vertical:
      'Two fares in dollars are 3 + 4r and 15 + 2r for r rides. What price do both charge at the intersection?',
  },
  mix: {
    ratio:
      'Five equal scoops contain two scoops of juice and three of water. What is the ratio of juice to water?',
    share:
      'Five equal scoops contain two scoops of juice and three of water. What fraction of the whole is juice?',
  },
  discount: {
    sale: 'A $50 price falls by 20%. What is the price immediately after the cut?',
    end: 'A $50 price falls by 20% and then rises by 20% of its reduced price. What is the final price?',
  },
}

export const maskPrompt = (sample, mask) =>
  mask?.textPrompt?.trim() ?? questions[sample]?.[mask?.key] ?? ''
export const imageQuestion = (note, member) =>
  maskPrompt(
    note.sample,
    note.masks.find((m) => m.key === member),
  )

export function textVersion(prompt, study = false) {
  if (!prompt) return ''
  return `<details class="image-text"><summary>Text version</summary><p ${study ? 'id="diagram-question"' : ''}>${e(prompt)}</p></details>`
}

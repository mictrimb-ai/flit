// Labels and masks share one 800 × 360 drawing surface. Only built-in drawings
// can supply SVG. A backup may select a drawing by name but never supply its markup.
const text = (x, y, value, size = 26, fill = '#283659', weight = 620) =>
  `<text x="${x}" y="${y}" fill="${fill}" font-size="${size}" font-weight="${weight}" text-anchor="middle">${value}</text>`
const rect = (x, y, w, h, c, r = 12) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`
const line = (d, c = '#7f8caf', w = 3) =>
  `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`
const dot = (x, y, c) =>
  `<circle cx="${x}" cy="${y}" r="7" fill="${c}" stroke="white" stroke-width="2"/>`
const many = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('')
const navy = '#283659',
  purple = '#5437cb',
  green = '#127054',
  blue = '#2b5cbe',
  red = '#b23255'
const drawings = {
  meeting: {
    prompt: 'Two trains run towards each other. What value belongs in the highlighted box?',
    body:
      text(400, 46, 'Straight track  ·  60 km apart', 29) +
      line('M85 165 H715', '#c9d4ed', 13) +
      many(15, (i) => line(`M${92 + 44 * i} 151 v28`, '#b2bfde', 5)) +
      line('M66 121 H282 M258 100 L282 121 L258 142', blue, 9) +
      line('M734 121 H518 M542 100 L518 121 L542 142', green, 9) +
      text(174, 98, '8 km/h', 26, blue) +
      text(626, 98, '12 km/h', 26, green) +
      text(337, 115, 'Meet', 24) +
      dot(337, 165, purple) +
      text(210, 231, 'Gap closed per hour', 25) +
      text(590, 231, 'Time to meet', 25),
    boxes: [
      [
        'speed',
        96,
        254,
        228,
        '20 km',
        'Each train covers part of the gap.',
        'In one hour the first train covers 8 km and the other covers 12 km toward it. Together they close 20 km.',
      ],
      [
        'hours',
        476,
        254,
        228,
        '3 hours',
        'How far does the gap shrink in one hour?',
        'They close 20 km each hour. A 60 km gap therefore closes in 60 ÷ 20 = 3 hours.',
      ],
    ],
  },
  window: {
    prompt: 'Only whole numbers count. Which value fits the highlighted part of this interval?',
    body:
      text(400, 51, 'Whole numbers with 2 ≤ x &lt; 7', 30) +
      line('M57 126 H743') +
      line('M156 126 H651', purple, 9) +
      many(8, (i) => line(`M${57 + 99 * i} 115 v22`, navy, 3) + text(57 + 99 * i, 174, i + 1, 23)) +
      '<circle cx="156" cy="126" r="13" fill="#5437cb"/><circle cx="651" cy="126" r="11" stroke="#5437cb" stroke-width="5" fill="white"/>' +
      text(145, 237, 'Smallest', 26) +
      text(400, 237, 'Largest', 26) +
      text(655, 237, 'How many?', 26),
    boxes: [
      [
        'low',
        56,
        258,
        178,
        '2',
        'What does the solid endpoint mean?',
        'The symbol ≤ allows equality. A filled circle includes its endpoint.',
      ],
      [
        'high',
        311,
        258,
        178,
        '6',
        'Is the right endpoint included?',
        'The strict upper bound excludes 7, so 6 is the last whole number allowed.',
      ],
      [
        'count',
        566,
        258,
        178,
        '5',
        'Count both allowed endpoints.',
        'The allowed choices are 2, 3, 4, 5 and 6. Counting inclusively gives 6 − 2 + 1 = 5.',
      ],
    ],
  },
  growth: {
    prompt: 'A share rises from 20% to 30%. What change belongs in the highlighted box?',
    body:
      text(400, 45, 'Share of visitors who buy', 29) +
      many(
        2,
        (i) =>
          text(98, 102 + 65 * i, i ? 'After' : 'Before', 23) +
          rect(182, 73 + 65 * i, 454, 38, '#e1e6f3', 7) +
          rect(182, 73 + 65 * i, i ? 136.2 : 90.8, 38, i ? green : blue, 7) +
          text(697, 102 + 65 * i, i ? '30%' : '20%', 25, i ? green : blue),
      ) +
      text(215, 234, 'Percentage points', 24) +
      text(585, 234, 'Relative increase', 24),
    boxes: [
      [
        'points',
        104,
        257,
        222,
        '10',
        'Subtract the two percentages.',
        'The share rose from 20% to 30%. Subtraction gives a gap of ten percentage points.',
      ],
      [
        'relative',
        474,
        257,
        222,
        '50%',
        'Use the original share as the base.',
        'Divide the 10-point gain by the original 20 points. The relative increase is 10/20 = 50%.',
      ],
    ],
  },
  blend: {
    prompt: 'Mix the two drinks to make the batch shown. What volume belongs in the highlighted box?',
    body:
      text(400, 43, 'Make 10 L of a 32% juice drink', 29) +
      many(
        2,
        (i) =>
          rect(62 + i * 389, 79, 287, 97, i ? '#d5eee9' : '#dedffa') +
          text(205 + i * 389, 118, i ? 'Strong mix' : 'Weak mix', 23, i ? green : purple) +
          text(205 + i * 389, 154, i ? '50% juice' : '20% juice', 27, i ? green : purple),
      ) +
      text(400, 138, '+', 36) +
      text(205, 235, 'Pure juice in 10 L', 24) +
      text(594, 235, 'Strong mix needed', 24),
    boxes: [
      [
        'juice',
        95,
        255,
        220,
        '3.2 L',
        'What is 32% of the target batch?',
        'Multiply the target volume by the target share. The drink must hold 10 × 0.32 = 3.2 L of pure juice.',
      ],
      [
        'strong',
        484,
        255,
        220,
        '4 L',
        'Begin with ten litres of weak mix.',
        'Ten litres of weak mix give 2 L of juice. Switching one litre to strong mix adds 0.3 L. An extra 1.2 L takes four switches.',
      ],
    ],
  },
  twoPaths: {
    prompt: 'Each visitor takes exactly one route. What is the highlighted probability of winning?',
    body:
      text(400, 42, 'Two routes to a prize', 29) +
      line('M122 135 L188 90 H414 M122 135 L188 184 H414', '#b6bedb', 4) +
      dot(122, 135, purple) +
      text(65, 143, 'Start', 21) +
      rect(168, 62, 277, 57, '#dfeafe') +
      rect(168, 155, 277, 57, '#def5ed') +
      text(306, 99, 'A  1/2  ×  win  1/4', 24, blue) +
      text(306, 192, 'B  1/2  ×  win  1/2', 24, green) +
      line('M445 90 H555 M445 184 H555', '#b6bedb', 3) +
      text(273, 296, 'Win by either route', 26),
    boxes: [
      [
        'viaA',
        550,
        62,
        191,
        '1/8',
        'Multiply the two probabilities for A.',
        'Half take route A. One quarter of that half wins. The joint probability is 1/2 × 1/4 = 1/8.',
      ],
      [
        'viaB',
        550,
        155,
        191,
        '1/4',
        'Multiply the two probabilities for B.',
        'Half take route B and half of those win. The joint probability is 1/2 × 1/2 = 1/4.',
      ],
      [
        'total',
        550,
        259,
        191,
        '3/8',
        'The two winning paths cannot occur together.',
        'The paths are mutually exclusive. Add 1/8 and 1/4 to get 3/8.',
      ],
    ],
  },
  falseFlags: {
    prompt: 'A scanner flags some tickets. What belongs in the highlighted box?',
    body:
      text(400, 44, 'Which flagged tickets were losses?', 28) +
      text(219, 98, '10 winners', 25, green) +
      text(581, 98, '150 losses', 25, red) +
      rect(71, 115, 296, 61, '#dff6ed') +
      rect(433, 115, 296, 61, '#ffe5ed') +
      text(219, 154, '50% flagged', 25, green) +
      text(581, 154, '10% flagged', 25, red) +
      text(145, 235, 'True flags', 24) +
      text(400, 235, 'False flags', 24) +
      text(655, 235, 'False share', 24),
    boxes: [
      [
        'true',
        56,
        257,
        178,
        '5',
        'Use the winners as your base.',
        'Half of the ten winners trigger a flag.',
      ],
      [
        'false',
        311,
        257,
        178,
        '15',
        'Use the losses as your base.',
        'A tenth of 150 losses is 15. The larger pool of losses produces more flags despite a lower flag rate.',
      ],
      [
        'share',
        566,
        257,
        178,
        '75%',
        'Look only at the flagged tickets.',
        'There are 5 true and 15 false flags. The 15 false flags are 15/20 = 75% of all flagged tickets.',
      ],
    ],
  },
  starpath: {
    prompt: 'What probability belongs at the highlighted step on the two-star path?',
    body:
      text(400, 48, '3 stars and 2 moons  ·  Keep the first draw out', 27) +
      text(139, 115, 'First star', 24, blue) +
      text(531, 115, 'Second star, given the first', 24, green) +
      rect(49, 134, 180, 90, '#d9eaff') +
      rect(441, 134, 180, 90, '#d8f5e8') +
      text(335, 190, '×', 48) +
      line('M139 224 V284 H308 M531 224 V284 H492') +
      text(400, 341, 'Two stars in a row', 23, navy),
    boxes: [
      [
        'first',
        63,
        150,
        152,
        '3/5',
        'Count the stars before either draw.',
        'Three of the five original tokens are stars.',
      ],
      [
        'second',
        455,
        150,
        152,
        '2/4',
        'Remove one star from the original bag.',
        'After one star leaves, two of the four remaining tokens are stars. This simplifies to 1/2.',
      ],
      [
        'both',
        308,
        255,
        184,
        '3/10',
        'Multiply the probabilities along this path.',
        'The first star has chance 3/5. Then the second has chance 2/4. The product 6/20 simplifies to 3/10.',
      ],
    ],
  },
  terms: {
    prompt: 'In this fare rule, what does the highlighted term represent?',
    body:
      text(400, 48, 'Fare in dollars  ·  r counts rides', 26) +
      rect(143, 85, 140, 97, '#e6e1ff') +
      rect(354, 85, 140, 97, '#d8f5e8') +
      rect(518, 85, 140, 97, '#d9eaff') +
      text(213, 152, '3', 58, purple) +
      text(319, 151, '+', 50) +
      text(424, 152, '4', 58, green) +
      text(588, 151, 'r', 58, blue) +
      line('M213 195V214H166V232 M424 195V233 M588 195V214H658V232'),
    boxes: [
      [
        'start',
        45,
        244,
        242,
        'Starting fee',
        'Try a day without any trips.',
        'The $3 term is paid once. Set r to zero and only this amount remains.',
      ],
      [
        'rate',
        314,
        244,
        220,
        'Cost per ride',
        'Compare r rides with r + 1 rides.',
        'Each extra ride adds $4. This is the slope, measured in dollars per ride.',
      ],
      [
        'input',
        550,
        244,
        216,
        'Ride count',
        'Which quantity does the rider choose?',
        'The variable r counts rides. Multiplying it by dollars per ride gives the variable part of the bill.',
      ],
    ],
  },
  crossing: {
    prompt: 'What value belongs at the highlighted end of the dotted guide?',
    body:
      rect(103, 22, 439, 275, '#fff') +
      many(
        11,
        (i) =>
          line(`M${109 + i * 42} 28V290`, '#e0e6ef', 1.6) +
          (i !== 6 ? text(109 + i * 42, 328, i, 20) : ''),
      ) +
      many(
        6,
        (i) =>
          line(`M109 ${290 - 52 * i}H529`, '#e0e6ef', 1.6) +
          (i === 3 ? '' : text(80, 297 - 52 * i, i * 10, 19)),
      ) +
      line('M109 28V290H530') +
      line('M109 274.4L529 66.4', green, 5) +
      line('M109 212L529 108', blue, 5) +
      '<path d="M109 149.6H361V290" stroke="#5941bd" stroke-width="3.2" stroke-dasharray="7 6" fill="none"/>' +
      dot(361, 149.6, purple) +
      text(653, 65, 'Fare in $', 26, navy, 740) +
      text(650, 119, '3 + 4r', 28, green) +
      text(650, 161, '15 + 2r', 28, blue) +
      text(649, 241, 'r = rides', 24) +
      text(649, 279, 'at the tie', 21, '#63708a'),
    boxes: [
      [
        'horizontal',
        327,
        296,
        68,
        '6',
        'Read the horizontal axis at the tie.',
        'The starting gap is $12. It closes by $2 per ride, so the lines meet after 6 rides.',
      ],
      [
        'vertical',
        9,
        118,
        78,
        '27',
        'Follow the crossing left to the price axis.',
        'Both totals are $27. Check that 3 + 4 × 6 and 15 + 2 × 6 agree.',
      ],
    ],
  },
  mix: {
    prompt: 'Read the recipe. What belongs in the highlighted label?',
    body:
      text(400, 46, 'Five equal scoops', 28) +
      many(
        5,
        (i) =>
          rect(61 + i * 137, 84, 125, 93, i < 2 ? '#fcdbe2' : '#d8e9ff') +
          text(123 + i * 137, 139, i < 2 ? 'Juice' : 'Water', 25, i < 2 ? red : blue),
      ) +
      text(229, 227, 'Juice to water', 24) +
      text(570, 227, 'Juice as a share of all', 24) +
      line('M400 205V313', '#d6deee', 2),
    boxes: [
      [
        'ratio',
        145,
        247,
        168,
        '2 : 3',
        'Compare the two ingredients in the named order.',
        'There are two juice scoops for every three water scoops. Swapping the order changes the meaning.',
      ],
      [
        'share',
        487,
        247,
        166,
        '2/5',
        'How many scoops fill the whole jug?',
        'Include both ingredients in the denominator. Two juice scoops out of five total give 2/5, or 40%.',
      ],
    ],
  },
  discount: {
    prompt: 'The price falls 20%, then rises 20%. Find the highlighted amount.',
    body:
      text(400, 47, 'One price, two changes', 28) +
      rect(70, 90, 160, 58, '#ede7ff') +
      text(150, 130, '$50', 31, purple) +
      line('M248 119H300 M290 109L300 119L290 129 M499 119H551 M541 109L551 119L541 129') +
      text(274, 98, '−20%', 22, red) +
      text(525, 98, '+20%', 22, green) +
      many(
        3,
        (i) =>
          rect(73 + 250 * i, 177, 154, 115, '#e4e9f4') +
          rect(73 + 250 * i, [177, 200, 181.6][i], 154, [115, 92, 110.4][i], [purple, red, green][i]) +
          text(150 + 250 * i, 329, ['Original', 'After cut', 'After rise'][i], 22),
      ),
    boxes: [
      [
        'sale',
        320,
        88,
        160,
        '$40',
        'How much of the original price remains?',
        'A 20% cut takes $10 off $50. The new base for the next percentage is $40.',
      ],
      [
        'end',
        570,
        88,
        160,
        '$48',
        'Which price is the base for the increase?',
        '20% of $40 is $8. The price rises to $48. An equal percentage applied to a smaller base moves fewer dollars.',
      ],
    ],
  },
}
export const recallSamples = Object.keys(drawings)
export function diagramNote(sample) {
  const { prompt, boxes } = drawings[sample]
  return {
    type: 'image',
    sample,
    prompt,
    note: '',
    hideAll: true,
    masks: boxes.map(([key, x, y, w, label, hint, explanation]) => ({
      key,
      x: x / 800,
      y: y / 360,
      w: w / 800,
      h: 58 / 360,
      label,
      hint,
      explanation,
    })),
  }
}
const images = new Map()
export function recallImage(sample) {
  if (!images.has(sample)) {
    const { body, boxes } = drawings[sample]
    const labels = boxes
      .map(
        ([, x, y, w, label]) =>
          rect(x, y, w, 58, '#eae5ff', 10) + text(x + w / 2, y + 38, label, 25, purple),
      )
      .join('')
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 360" width="800" height="360" font-family="system-ui, sans-serif">${rect(0, 0, 800, 360, '#f5f8fe', 16)}${body}${labels}</svg>`
    images.set(sample, 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg))
  }
  return images.get(sample)
}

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

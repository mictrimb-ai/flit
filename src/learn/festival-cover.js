import { path, circle, rect, group, gradient, many, poster, evergreen } from './drawing.js'

const night = '#202447',
  lilac = '#635293',
  peach = '#ffb06f',
  sun = '#fff4b8'
const ring = (r, color, width) =>
  `<circle r="${r}" fill="none" stroke="${color}" stroke-width="${width}"/>`
export const fairWheel = (x = 453, y = 142) => {
  const cabin = (i) =>
    group(
      'translate(0 -100) rotate(' + -i * 30 + ')',
      rect(-2, -5, 4, 10, night) +
        rect(-11, 1, 22, 22, night, 6) +
        rect(-8, 5, 16, 10, sun, 2) +
        rect(-11, 14, 22, 8, ['#f36854', '#41a9b0', '#e6a642'][i % 3], 4) +
        rect(-1, 4, 2, 11, night),
    )
  return group(
    `translate(${x} ${y})`,
    many(12, (i) =>
      group(
        `rotate(${i * 30})`,
        path('M-2 0 -1-100 1-100 2 0Z', night) +
          '<path d="M0-100L43-75L0-58L-43-75Z" fill="none" stroke="#523973" stroke-width="1.5"/>',
      ),
    ) +
      ring(100, night, 4) +
      ring(88, night, 6) +
      ring(59, '#674078', 4) +
      many(72, (i) => group(`rotate(${5 * i})`, circle(0, -88, 1.85, i % 3 ? sun : peach))) +
      many(36, (i) => group(`rotate(${10 * i})`, circle(0, -59, 1.7, sun))) +
      many(12, (i) => group(`rotate(${i * 30})`, cabin(i))) +
      path('M-5 0 -71 142H-52L2 6 52 142H71L6 0Z', night) +
      path('M-6 0 -63 142H-59L0 3 59 142H63L6 0Z', '#f98c61') +
      circle(0, 0, 19, night) +
      circle(0, 0, 14, '#df5864') +
      path('M0-12 3-4 12-4 5 2 8 10 0 6 -8 10 -5 2 -12-4 -3-4Z', sun),
  )
}
export const tent = (x, y, k, color) =>
  group(
    `translate(${x} ${y}) scale(${k})`,
    rect(-55, -58, 110, 58, '#673867') +
      rect(-2, -122, 4, 56, night) +
      path('M0-123 39-117 24-112 33-107 0-107Z', color) +
      rect(-46, -51, 92, 40, peach, 2) +
      many(3, (i) => rect(-37 + i * 26, -45, 20, 28, sun, 1)) +
      path('M-64-56Q-13-75 0-101Q13-75 64-56Z', color) +
      path('M-38-56Q-8-76 0-101L-15-56ZM38-56Q8-76 0-101L15-56Z', sun) +
      rect(-64, -56, 128, 7, night, 2) +
      many(12, (i) => circle(-55 + 10 * i, -53, 1.8, sun)) +
      rect(-59, -15, 118, 7, color) +
      rect(-57, -8, 114, 9, night),
  )
const lanterns = (x, y, k, angle) =>
  group(
    `translate(${x} ${y}) rotate(${angle}) scale(${k})`,
    '<path d="M0 0Q144 68 288 0" stroke="#28325b" fill="none" stroke-width="3"/>' +
      many(9, (i) => {
        const r = (i + 1) / 10
        return group(
          `translate(${288 * r} ${136 * r * (1 - r)}) rotate(${-angle})`,
          rect(-2, 0, 4, 10, night) +
            circle(0, 15, 7, i % 2 ? '#ff9b56' : sun) +
            circle(-2, 13, 2, '#fff5d1'),
        )
      }),
  )
export function festival() {
  return poster(
    '<defs>' +
      gradient('fair-sky', ['#3f4b98', '#9477c5', '#fe9a8d', '#ffd98d']) +
      gradient('fair-lake', ['#8064b0', '#344382']) +
      '</defs>' +
      rect(0, 0, 740, 340, 'url(#fair-sky)') +
      many(51, (i) =>
        circle(24 + ((i * 109) % 716), (i * 43 + 7) % 151, i % 5 === 1 ? 2 : 0.9, '#ffe3b7'),
      ) +
      circle(305, 103, 42, '#ffdbb1') +
      circle(316, 88, 39, '#8b76be') +
      path(
        'M106 143 174 133H225L249 140 279 139 297 145H126ZM545 159 574 151 603 151 631 136 681 138 690 145 741 143V159Z',
        '#f8b4bc',
      ) +
      path(
        'M0 211 180 198 230 159 301 191 368 147 446 178 481 140 579 193 629 154 711 183 742 177V285H0Z',
        lilac,
      ) +
      path('M0 211 142 171 222 230 355 173 438 214 510 176 622 216 713 158 740 165V291H0Z', '#484a84') +
      many(56, (i) => evergreen(i * 16, 266 + 10 * Math.sin(i), 40 + ((i * 9) % 36), '#373966')) +
      rect(0, 271, 740, 80, 'url(#fair-lake)') +
      many(89, (i) =>
        rect(
          6 + ((i * 71) % 731),
          274 + ((i * 17) % 69),
          6 + ((i * 53) % 39),
          2,
          i % 3 === 0 ? '#d091bf' : '#8d82c3',
          2,
        ),
      ) +
      many(4, (i) =>
        many(8, (j) =>
          rect(
            309 + i * 90 + 8 * Math.sin(j * 4),
            282 + j * 7,
            (10 - j) * 3,
            2.4,
            j < 4 ? '#feb57e' : '#a789c5',
            3,
          ),
        ),
      ) +
      fairWheel() +
      tent(315, 273, 0.96, '#e34f66') +
      tent(224, 279, 0.76, '#279eac') +
      tent(604, 272, 1.34, '#f04e64') +
      lanterns(254, 152, 0.66, 15) +
      lanterns(489, 181, 0.75, -15) +
      rect(0, 270, 740, 10, night) +
      many(33, (i) => circle(15 + 22 * i, 273, 1.9, sun)) +
      many(10, (i) => evergreen(612 + i * 18, 363 - i * 5, 63 + i * 11, night)) +
      many(8, (i) => evergreen(125 + i * 23, 341 - i * 1.8, 128 - i * 9, night)) +
      path('M0 275Q172 264 316 340H0ZM568 340Q667 288 741 280V340Z', night) +
      lanterns(554, -24, 1.07, 15) +
      lanterns(62, -16, 1, 12),
  )
}

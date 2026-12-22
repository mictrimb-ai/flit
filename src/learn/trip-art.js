import { circle as dot, path, group, rect, many, gradient, poster, evergreen } from './drawing.js'
const stroke = (d, c, w = 3) =>
  `<path d="${d}" fill="none" stroke="${c}" stroke-linecap="round" stroke-linejoin="round" stroke-width="${w}"/>`
const move = (x, y, body) => group('translate(' + x + ' ' + y + ')', body)
const sky = (name, colors) =>
  `<defs>${gradient('trip-' + name, colors)}</defs>` + rect(0, 0, 740, 340, 'url(#trip-' + name + ')')
const windows = (x, y, n, w, h, spacing, color) =>
  many(n, (i) => rect(x + i * spacing, y, w, h, color, 1))
const navy = '#111c46',
  mist = '#cdddf3',
  cream = '#fff0c7'
const pineRow = (n, x, y, gap, min, c) =>
  many(n, (i) => evergreen(x + i * gap, y + ((i * 13) % 14), min + ((i * 29) % 53), c))
const stars = many(86, (i) =>
  dot(
    (i * 89 + 23 * i * i) % 743,
    (i * 137 + 7 * i * i) % 182,
    0.8 + (i % 4) * 0.4,
    i % 3 ? '#ffeec4' : '#bccaff',
  ),
)
const glint = (x, y) => move(x, y, path('M0 -10 Q1 -1 8 0Q1 1 0 11Q-1 1-8 0Q-1-1 0-10', '#fffde3'))
function dome() {
  const deep = '#202654',
    snow = '#e5e8fc',
    ice = '#93a4d3'
  const telescope = group(
    'translate(442 128) rotate(-32)',
    rect(-5, -13, 119, 26, deep, 3) +
      rect(0, -11, 106, 16, '#8090c6', 2) +
      rect(0, -10, 106, 6, ice) +
      rect(101, -17, 13, 34, navy, 2) +
      rect(105, -17, 5, 33, '#f0916c') +
      rect(115, -12, 3, 24, '#88e4f2'),
  )
  return poster(
    sky('dome', ['#131a4b', '#554595', '#dd899e', '#ffdba4']) +
      stars +
      dot(172, 97, 48, '#ffffff12') +
      path('M175 56A39 39 0 1 0 209 118A36 36 0 0 1 175 56', cream) +
      stroke('M257 106L291 86L316 102L331 71L371 57', '#abb5ef', 1) +
      [
        [257, 106],
        [291, 86],
        [316, 102],
        [331, 71],
        [371, 57],
      ]
        .map(([x, y]) => dot(x, y, 2.7, '#fcf0c6'))
        .join('') +
      glint(109, 40) +
      glint(588, 49) +
      glint(239, 154) +
      glint(333, 70) +
      path('M632 104L679 70L635 106Z', '#d8edf9') +
      dot(632, 105, 2.4, cream) +
      path(
        'M0 194L61 179 119 205 214 152 307 210 341 184 428 220 591 150 642 171 710 143 740 163V340H0Z',
        '#625884',
      ) +
      path(
        'M175 174L214 152L251 175L223 165L211 174L205 166Z M530 176L591 150L629 166L598 162L577 173L582 164Z',
        '#c9bbcf',
      ) +
      path(
        'M0 215L68 160 160 230 239 190 295 223 362 207 435 224 550 208 654 188 740 207V340H0Z',
        '#3c4274',
      ) +
      pineRow(29, -10, 289, 27, 41, '#2a315f') +
      path('M0 275Q143 330 289 251Q481 212 740 264V340H0Z', deep) +
      rect(301, 210, 107, 37, ice) +
      rect(305, 211, 94, 9, '#6975ab') +
      rect(291, 205, 112, 8, deep, 2) +
      windows(313, 226, 6, 7, 11, 13, cream) +
      rect(365, 173, 161, 77, ice) +
      rect(365, 174, 67, 76, snow) +
      rect(476, 174, 50, 76, '#6573aa') +
      rect(365, 178, 161, 16, '#484e8c') +
      path('M361 170A85 85 0 0 1 531 170Z', snow) +
      path('M416 170Q411 93 447 85A85 85 0 0 1 531 170Z', ice) +
      stroke('M446 86Q394 87 387 170 M446 86Q477 91 486 170', '#7d90bf', 2) +
      path('M441 84Q478 85 481 92Q515 122 515 172H466Q472 116 441 84', deep) +
      telescope +
      path('M485 94Q531 114 531 169H517Q515 119 485 94', '#bbc7ec') +
      rect(354, 167, 183, 14, deep, 3) +
      rect(355, 167, 182, 5, '#7483bb', 2) +
      windows(379, 202, 7, 12, 17, 20, deep) +
      windows(381, 204, 7, 8, 12, 20, '#ffd691') +
      rect(435, 225, 22, 25, deep, 3) +
      rect(439, 229, 14, 20, '#ffbc78') +
      rect(444, 229, 2, 20, deep) +
      stroke('M339 249H550', navy, 6) +
      path('M0 304Q202 326 332 252L595 251Q667 248 740 214V340H0Z', navy) +
      path(
        'M438 252H457C496 262 415 282 474 294Q517 307 495 340H423C483 308 363 302 421 275Q469 254 438 252',
        '#495385',
      ) +
      many(6, (i) => rect(410 + i * 6, 260 + i * 9, 3, 2, cream)) +
      pineRow(8, 0, 328, 34, 54, navy) +
      pineRow(6, 569, 274, 32, 65, navy) +
      evergreen(278, 304, 124, navy) +
      evergreen(76, 343, 188, '#0b1436') +
      evergreen(659, 353, 191, '#0b1436'),
  )
}
const gull = (x, y, k = 1) =>
  group(
    `translate(${x} ${y}) scale(${k})`,
    path('M-19 -6Q-4 -6 0 4Q6 -7 19 -6Q4 -1 0 11Q-6 -2 -19 -6', '#1b4964'),
  )
const cloud = (x, y, k = 1) =>
  group(
    `translate(${x} ${y}) scale(${k})`,
    path('M0 0Q11-13 26-8Q50-49 83-21Q115-42 127-8Q145-11 158 0Z', '#fff8e1'),
  )
function island() {
  const ocean = '#176494',
    red = '#db4d41',
    cliff = '#21516a',
    white = '#fff9df'
  return poster(
    sky('island', ['#69bdd7', '#bce4df', '#ffefc7']) +
      dot(250, 103, 63, '#fff3bc') +
      cloud(97, 121, 0.98) +
      cloud(509, 87, 1.38) +
      cloud(-30, 55, 1.13) +
      gull(154, 78, 0.8) +
      gull(189, 58, 0.64) +
      gull(219, 82, 0.49) +
      gull(344, 125, 0.65) +
      path('M0 183L67 152 120 181 153 170 207 200 345 187 461 193 658 144 740 162V240H0Z', '#7fb5bc') +
      rect(0, 196, 740, 144, '#2589ac') +
      many(39, (i) =>
        rect(
          (i * 83) % 731,
          200 + ((i * 19) % 140),
          11 + ((i * 7) % 68),
          2 + (i % 2),
          i % 3 ? '#70c8ca' : ocean,
          1,
        ),
      ) +
      many(12, (i) => rect(165 + ((i * 73) % 74), 200 + 6 * i, 16 + ((i * 7) % 54), 3, '#f7e8af', 2)) +
      path('M345 261L406 228L462 216L507 179L650 207L740 239V340H520Z', cliff) +
      path(
        'M298 290L340 253L397 240L441 232L475 196L491 231L533 227L524 266L567 281L534 340H379Z',
        '#32758a',
      ) +
      path('M384 255L451 238L427 268L449 271L430 310L389 283L329 286Z', '#194765') +
      path('M405 224Q450 162 539 180Q654 170 740 216V257L586 238L511 204Z', '#397c61') +
      path('M391 234Q433 202 516 186L728 211L740 283L596 227L477 209Z', '#83b65d') +
      rect(535, 154, 73, 38, white) +
      rect(580, 153, 28, 40, '#b9d7ce') +
      path('M527 159L551 132H592L613 159Z', red) +
      rect(546, 166, 12, 26, cliff) +
      windows(568, 168, 2, 10, 12, 19, cliff) +
      path('M454 195L470 81H507L524 195Z', white) +
      path('M489 81H507L524 195H503Z', '#c9ded6') +
      path('M465 111H511L515 136H462Z M457 168H520L524 195H454Z', red) +
      rect(459, 77, 58, 10, cliff, 2) +
      rect(467, 47, 42, 31, navy) +
      rect(472, 51, 32, 22, '#ffc666') +
      stroke('M481 49V78 M495 49V78 M488 43V17 M458 78V63H518V78 M466 63V79M510 63V79', cliff, 3) +
      path('M460 49L488 25L516 49Z', red) +
      dot(488, 24, 4, cliff) +
      rect(481, 93, 10, 13, cliff, 4) +
      rect(482, 145, 10, 13, cliff, 4) +
      group(
        'translate(189 244)',
        path('M-42 0H48L36 15H-29Z', white) +
          rect(-36, 2, 75, 4, red) +
          stroke('M0-81V1', cliff, 3) +
          path('M-4-76V-6H-37Z', white) +
          path('M5-56L37-8H5Z', '#ffe2aa') +
          path('M0-81H21L0-71Z', red),
      ) +
      stroke('M92 263Q155 259 210 265 M147 271H242 M191 279H222', white, 3) +
      path('M0 293Q81 260 131 308Q233 276 309 296L417 314V340H0Z', '#146e90') +
      path('M219 340L318 300L417 333L551 264L639 232L740 246V340Z', '#113c53') +
      many(14, (i) =>
        dot(512 + i * 21, 293 - 40 * Math.sin(i / 5), 22 + (i % 3) * 9, i % 2 ? '#245f54' : '#174d4b'),
      ) +
      many(28, (i) =>
        dot(491 + ((i * 61) % 281), 279 + ((i * 7) % 52), 2 + (i % 4), i % 3 ? '#ffba5f' : white),
      ),
  )
}
const tree = (x, y, k, color, leaf) =>
  group(
    `translate(${x} ${y}) scale(${k})`,
    rect(-5, -90, 10, 90, color) +
      dot(-19, -83, 38, leaf) +
      dot(28, -90, 35, leaf) +
      dot(0, -120, 44, leaf) +
      stroke('M0-48L-18-80 M0-76L21-100', color, 5),
  )
const speaker = move(
  0,
  0,
  rect(0, 0, 46, 74, navy, 4) +
    dot(23, 18, 9, '#425174') +
    dot(23, 49, 17, '#495780') +
    dot(23, 49, 9, navy),
)
const lights = (x, y, dir) =>
  group(
    `translate(${x} ${y}) scale(${dir} 1)`,
    stroke('M0 0Q100 85 260 0', navy, 3) +
      many(13, (i) => {
        const a = i / 13
        return move(
          200 * a + 60 * a * a,
          170 * a * (1 - a),
          rect(-2, 0, 4, 10, navy) + dot(0, 13, 5, i % 2 ? '#fcf2b0' : '#ff9b78'),
        )
      }),
  )
function park() {
  const red = '#d5504a',
    night = '#233656',
    g = '#1f554d',
    yellow = '#ffc955',
    gold = '#fff4a5'
  const stage = move(
    371,
    226,
    path('M-188 8A188 188 0 0 1 188 8Z', night) +
      many(11, (i) =>
        group('rotate(' + (15 * i - 75) + ')', rect(-4, -174, 8, 40, i % 2 ? red : '#ffa16d', 4)),
      ) +
      path('M-159 2A159 159 0 0 1 159 2Z', red) +
      path('M-143 3A143 143 0 0 1 143 3Z', '#ee7957') +
      path('M-128 2A128 128 0 0 1 128 2Z', '#9a4361') +
      stroke('M-173 8A173 173 0 0 1 173 8', yellow, 4) +
      many(23, (i) => group('rotate(' + (8 * i - 88) + ')', dot(0, -149, 4, cream))) +
      path('M-64-94 L-138 0H-43Z M64-94L121 0H48Z', '#ffd59945') +
      many(5, (i) => group('rotate(' + i * 72 + ') translate(0 -81)', dot(0, 0, 6, yellow))) +
      move(-184, -65, speaker) +
      move(139, -65, speaker) +
      stroke('M-92-68V4 M-104 5L-92-6L-79 5 M-92-68L-65-75', night, 4) +
      stroke('M-66-75L-56-76', cream, 7) +
      stroke('M-51-55V6M55-54V5 M-25 -39V3 M26 -36V4', night, 4) +
      rect(-72, -58, 44, 6, yellow, 3) +
      rect(37, -57, 39, 6, yellow, 3) +
      rect(-35, -52, 30, 18, '#1b7381', 3) +
      rect(3, -51, 29, 16, '#248c91', 3) +
      dot(0, -18, 30, night) +
      dot(0, -18, 26, cream) +
      move(0, -18, path('M0-18L5-5L19-5L8 4L12 18L0 10L-13 18L-8 4L-19-5L-5-5Z', red)) +
      group(
        'translate(88 -26) rotate(18)',
        rect(-3, -47, 6, 55, night) +
          rect(-6, -55, 12, 16, night, 4) +
          dot(0, -6, 13, yellow) +
          dot(0, 12, 16, yellow) +
          dot(0, 0, 6, night),
      ) +
      rect(-203, 8, 406, 23, navy) +
      rect(-213, 8, 426, 8, cream, 2) +
      windows(-192, 21, 33, 5, 5, 12, yellow),
  )
  return poster(
    sky('park', ['#ff8d7c', '#ffd899', '#fff9c9']) +
      dot(561, 119, 57, gold) +
      cloud(122, 98, 1.05) +
      cloud(581, 111, 0.85) +
      path('M0 168Q115 118 242 157Q330 119 426 187Q585 112 740 157V340H0Z', '#6a9577') +
      many(11, (i) =>
        tree(i * 75, 247 + (i % 2) * 20, 0.56 + (i % 4) * 0.03, g, i % 2 ? '#3e795a' : '#5a8962'),
      ) +
      path('M0 231Q259 259 544 231L740 212V340H0Z', '#628558') +
      tree(109, 265, 1.15, night, '#195354') +
      tree(635, 265, 1.15, night, '#25565a') +
      tree(60, 275, 1.69, navy, '#194347') +
      tree(710, 275, 1.71, navy, '#173c44') +
      stage +
      lights(-23, 90, 1) +
      lights(763, 90, -1) +
      many(23, (i) => {
        const x = (i * 137) % 761
        const y = 273 + ((i * 17) % 42)
        return move(x, y, dot(0, 0, 13 + (i % 5), night) + rect(-24, 13, 48, 75, night, 22))
      }) +
      many(13, (i) =>
        move(i * 63, 309 + ((i * 11) % 21), dot(0, 0, 19, navy) + rect(-30, 14, 60, 50, navy, 24)),
      ) +
      stroke('M184 327L165 260 M206 327L218 270 M547 313L568 254', navy, 12) +
      dot(165, 253, 10, navy) +
      dot(219, 264, 9, navy) +
      dot(568, 249, 10, navy),
  )
}
const art = { dome, island, park }
const cache = new Map()
export function scene(id) {
  if (!cache.has(id)) cache.set(id, art[id]())
  return cache.get(id)
}

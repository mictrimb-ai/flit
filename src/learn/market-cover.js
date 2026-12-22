import { circle, path, group, rect, many, gradient, poster } from './drawing.js'

const green = '#185948',
  red = '#cc2d49',
  light = '#ffefc7',
  navy = '#482649'
export function cherries(x, y, k = 1) {
  const leaf = path('M1-20Q20-38 34-11Q18-7 1-20', green)
  const fruit = (x, c) =>
    circle(x, 0, 11, c) +
    circle(x - 4, -3.5, 2.7, '#ffa48b') +
    path(`M${x - 6} 8q12 2 16-11q3 11-9 14q-5 1-7-3`, '#a5193d')
  return group(
    `translate(${x} ${y}) scale(${k})`,
    leaf +
      `<path d="M-12 0Q1-9 1-26Q5-8 13 1" fill="none" stroke="${green}" stroke-width="2.7"/>` +
      fruit(-12, red) +
      fruit(12, '#ef3c48'),
  )
}
const hill = (height, color) =>
  path(
    `M0 ${height}Q170 ${height - 100} 292 ${height - 42}T550 ${height - 60}Q651 ${height - 90} 740 ${height - 45}V340H0Z`,
    color,
  )
const tree = (x, y, k) =>
  group(
    `translate(${x} ${y}) scale(${k})`,
    rect(-5, 0, 10, 94, '#79503d') +
      path('M0 63 -27 17 0 47 38 14 5 61Z', '#79503d') +
      circle(0, 0, 46, '#326d52') +
      circle(28, -22, 35, '#4a9152') +
      circle(-30, -18, 37, '#62a557') +
      circle(0, -46, 42, '#87b852') +
      many(10, (i) =>
        circle(Math.sin(i * 5) * 39, -61 + ((i * 23) % 90), 4.3, i % 2 ? '#f9974d' : '#f25646'),
      ),
  )
const drink = (x, y, k = 1) =>
  group(
    `translate(${x} ${y}) scale(${k})`,
    path('M-19-55H19L14 0H-14Z', '#f6f9ed') +
      path('M-16-43H16L12-3H-12Z', '#df3651') +
      path('M-15-39H15L14-30H-14Z', '#f87864') +
      path('M-7-20 5-75H9L-3-20Z', '#3e8b73') +
      rect(-15, -48, 30, 8, '#ffbd80', 4) +
      path('M-13-37H-10L-7-8H-10Z', '#ffc699') +
      circle(13, -52, 8, '#f73544'),
  )
const carafe = group(
  'translate(405 235)',
  `<path d="M-19-62Q-66-80-45-32L-19-17" fill="none" stroke="#f9f5d9" stroke-width="8"/>` +
    path('M-26-83H38L26-67Q27-46 32-24Q35 1 23 1H-22Q-33 0-31-24L-25-67Z', '#fff4d4') +
    path('M-23-60H23L28-13Q29-3 18-3H-17Q-29-2-27-18Z', '#da3450') +
    rect(-22, -62, 45, 9, '#ef6a59', 3) +
    path('M-18-72 -11-71 -15-13 -22-14Z', '#ffb894') +
    circle(8, -36, 9, '#ea4c48') +
    circle(10, -24, 5, '#ff9768'),
)
export function market() {
  const canopy = many(11, (i) => {
    const a = 250 + i * 34,
      b = 285 + 28 * i
    return (
      path(`M${b} 36h28L${a + 34} 100h-34Z`, i % 2 ? '#fff1ca' : '#f8554e') +
      path(`M${a} 100h34v9a17 17 0 0 1-34 0Z`, i % 2 ? '#ffda99' : '#d53447')
    )
  })
  const crate = group(
    'translate(560 233)',
    many(5, (i) => cherries(12 * i - 26, -16 - (i % 2) * 10, 0.72)) +
      rect(-43, -15, 86, 15, '#cc7644', 2) +
      rect(-43, -8, 86, 3, '#994332'),
  )
  const sky =
    '<defs>' +
    gradient('market-sky', ['#f3ac9a', '#ffe5bd', '#fff5df']) +
    '</defs>' +
    rect(0, 0, 740, 340, 'url(#market-sky)') +
    circle(249, 96, 65, '#fff4c5') +
    path(
      'M0 109H84Q102 82 146 88Q165 57 188 92Q210 91 228 107ZM580 63Q602 49 643 50Q668 24 692 44Q720 34 744 37V65Z',
      '#fff4e3',
    )
  const field =
    hill(222, '#bcbe76') +
    hill(271, '#91af65') +
    many(12, (i) => tree(i * 71, 172 + ((i * 13) % 22), 0.55 + ((i * 5) % 4) * 0.085)) +
    path('M0 278Q292 210 740 240V340H0Z', '#edc577') +
    path('M0 326Q322 220 562 272L740 323V340H0Z', '#ffe8ac') +
    tree(151, 195, 1.14) +
    tree(659, 199, 1.27) +
    tree(725, 162, 1.85)
  const stall =
    [276, 578].map((x) => rect(x, 85, 18, 164, '#99513b') + rect(x, 101, 6, 149, '#ee9250')).join('') +
    rect(272, 239, 332, 111, '#a34535') +
    many(14, (i) => rect(275 + i * 23.5, 247, 22, 120, '#da7845')) +
    rect(263, 231, 351, 16, '#ffb665', 4) +
    rect(259, 231, 359, 7, '#ffce87', 2) +
    rect(270, 245, 337, 7, '#b95539') +
    rect(285, 30, 308, 9, '#962d39', 4) +
    canopy +
    rect(249, 98, 376, 5, '#ac3f3d') +
    circle(438, 74, 41, '#a42237') +
    circle(438, 71, 40, light) +
    cherries(436, 83, 1.18) +
    carafe +
    drink(471, 232, 1.14) +
    drink(510, 232, 0.86) +
    crate +
    drink(331, 232, 0.7)
  const badge = group(
    'translate(434 298)',
    rect(-91, -33, 182, 66, '#8c392f', 9) +
      rect(-86, -29, 172, 57, '#21534c', 7) +
      cherries(-52, 8, 0.85) +
      many(3, (i) => rect(-18, -16 + 13 * i, [75, 54, 85][i], 5, '#f9d393', 2.5)),
  )
  const foliage =
    many(22, (i) =>
      circle(
        i * 44,
        348 + 25 * Math.sin(i * 3) ** 2,
        21 + 16 * Math.sin(i * 6) ** 2,
        i % 2 ? '#43814a' : '#35664a',
      ),
    ) +
    path('M700 340Q676 261 655 287Q665 325 684 336Q672 302 606 311Q615 346 678 349Z', green) +
    cherries(642, 323, 1.6) +
    cherries(178, 317, 1.15) +
    cherries(218, 333, 1.48)
  return poster(sky + field + stall + badge + foliage)
}

// Original vector covers. Every gradient is local to its illustration.
export const circle = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`
export const path = (d, fill) => `<path d="${d}" fill="${fill}"/>`
export const group = (t, body) => `<g transform="${t}">${body}</g>`
export const rect = (x, y, w, h, c, r = 0) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`
export const many = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('')
export const gradient = (id, colors) =>
  `<linearGradient id="${id}" x1="0" x2="0" y1="0" y2="1">${colors.map((c, i) => `<stop offset="${i / (colors.length - 1)}" stop-color="${c}"/>`).join('')}</linearGradient>`
export const poster = (body, box = '0 0 740 340') =>
  `<svg viewBox="${box}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" preserveAspectRatio="xMidYMid slice">${body}</svg>`
export const evergreen = (x, y, h, c) =>
  group(
    `translate(${x} ${y}) scale(${h / 100})`,
    path(
      'M0-100 -14-63 -8-65 -21-42 -12-44 -27-15 -4-17 -4 1 4 1 4-17 26-15 13-45 20-43 9-67 15-63Z',
      c,
    ),
  )
const smoke = (x, y, k) =>
  group(
    `translate(${x} ${y}) scale(${k})`,
    path(
      'M-31 4Q-37-10-22-13C-21-30 6-34 15-17Q36-26 41-11Q54-10 51 1C48 9 41 13 25 9Q19 21 0 12Q-23 21-31 4',
      '#fff8e7',
    ),
  )
export function locomotive() {
  const navy = '#1f2a49',
    shade = '#101b35',
    red = '#e75534',
    darkRed = '#a4312b',
    cream = '#ffdf9f',
    gold = '#ffb653'
  const wheel = (x, r) =>
    circle(x, -r - 1, r + 2, shade) +
    circle(x, -r - 1, r - 1, '#d55b3b') +
    circle(x, -r - 1, r - 4, navy) +
    many(6, (i) =>
      group(
        'rotate(' + i * 30 + ' ' + x + ' ' + (-r - 1) + ')',
        rect(x - 0.95, -2 * r + 1, 1.9, r * 2 - 4, '#e87546'),
      ),
    ) +
    circle(x, -r - 1, 4, gold)
  const wagon = (x, body) =>
    group(
      'translate(' + x + ' 0)',
      rect(-9, -19, 28, 5, navy) +
        rect(0, -67, 155, 48, body, 4) +
        rect(3, -63, 149, 24, '#ffc882', 1) +
        rect(1, -37, 153, 3, '#ffcb7a') +
        rect(0, -28, 155, 6, '#9c3e2d') +
        many(
          9,
          (i) =>
            rect(8 + i * 15.8, -61, 12, 18, navy, 2) +
            path('M' + (9 + i * 15.8) + ' -59h10l-9 12Z', '#45728c'),
        ) +
        rect(-3, -73, 161, 9, navy, 4) +
        rect(1, -74, 151, 3, '#495372', 1) +
        rect(-3, -22, 161, 8, shade, 2) +
        rect(68, -79, 16, 6, navy) +
        [15, 39, 118, 142].map((x) => wheel(x, 8)).join(''),
    )
  return (
    wagon(207, red) +
    wagon(372, '#d84b2e') +
    wagon(537, red) +
    path('M22-18 0 0H35V-20Z', darkRed) +
    path('M22-18 0 0H7L29-18Z', red) +
    rect(16, -30, 184, 16, navy, 3) +
    rect(17, -34, 185, 8, red, 2) +
    rect(24, -65, 118, 30, navy, 4) +
    path('M27-56H135V-61H31Z', '#485879') +
    rect(18, -68, 10, 36, shade, 4) +
    rect(30, -72, 12, 8, shade) +
    circle(36, -75, 7, navy) +
    circle(34, -77, 5, '#ffe78e') +
    rect(48, -86, 16, 22, navy) +
    path('M46-80 40-95H73L67-80Z', shade) +
    rect(40, -97, 33, 5, red, 1) +
    rect(45, -84, 22, 4, gold, 1) +
    rect(85, -81, 18, 22, navy, 8) +
    rect(84, -73, 20, 4, red) +
    rect(107, -76, 14, 10, gold, 5) +
    many(3, (i) => rect(43 + i * 34, -65, 4, 30, '#ffc275')) +
    rect(132, -91, 60, 62, red, 2) +
    rect(129, -39, 66, 6, cream) +
    rect(132, -91, 60, 5, darkRed) +
    rect(140, -81, 19, 28, navy, 3) +
    rect(164, -81, 19, 28, navy, 3) +
    rect(142, -79, 14, 24, '#ffcf7e', 2) +
    path('M122-91Q125-104 144-104H180Q198-102 201-91Z', navy) +
    rect(122, -94, 80, 4, shade) +
    wheel(35, 9) +
    wheel(71, 16) +
    wheel(116, 16) +
    wheel(161, 16) +
    rect(68, -15, 96, 5, '#beaba1', 2) +
    circle(71, -13, 3, cream) +
    circle(161, -13, 3, cream)
  )
}
function rail() {
  const pine = '#133f54',
    lake = '#78c5d4'
  const body =
    '<defs>' +
    gradient('railsky', ['#8dc9ef', '#dbe9f7', '#fff5dc']) +
    gradient('railwater', ['#91cee1', '#74b9cd']) +
    '</defs>' +
    rect(0, 0, 740, 340, 'url(#railsky)') +
    circle(446, 98, 66, '#fff5dc') +
    path(
      'M34 101H111Q128 88 161 92Q176 71 204 82Q234 60 251 90L318 96H280L265 101ZM580 56Q631 51 644 39Q666 27 684 41Q708 21 735 33L763 52Z M366 121H398L407 119H462V123H366Z',
      '#fff8ee',
    ) +
    path(
      'M115 200 282 73 307 96 319 95 360 121 405 110 440 127 480 97 529 47 552 69 567 72 635 142 652 126 745 77V257H112Z',
      '#96aaca',
    ) +
    path(
      'M129 184 282 73 255 130 279 112 266 145ZM528 48 550 69 567 72 635 142 597 121 568 107 580 128 537 102 554 124 509 115Z',
      '#6989b1',
    ) +
    path(
      'M233 110 282 73 308 96 319 95 341 112 312 107 318 118 300 109 295 116 281 96 274 111 273 101 252 117 255 107ZM482 96 529 47 552 69 567 72 594 100 553 81 562 98 537 86 525 72 514 91 514 80 497 102 502 90Z',
      '#ecf4f7',
    ) +
    path(
      'M0 165 81 127 113 135 147 105 163 104 196 134 262 145 330 189 391 156 444 175 547 126 610 146 670 116 760 100V276H0Z',
      '#7497ba',
    ) +
    path(
      'M0 152 78 131 172 186 247 169 285 178 389 217 446 178 510 183 585 140 641 113 684 130 734 89 751 264H0Z',
      '#5588a2',
    ) +
    path('M30 175 109 150 256 208 388 231 528 183 616 180 740 146V277H0Z', '#497c8d') +
    many(120, (i) =>
      evergreen(i * 6.3, 244 - 43 * Math.sin(i / 12) ** 2, 12 + (11 * ((i * 23) % 19)) / 19, '#427a83'),
    ) +
    rect(0, 233, 740, 107, 'url(#railwater)') +
    many(46, (i) =>
      rect(
        (i * 137) % 738,
        239 + ((i * 31) % 99),
        17 + ((i * 13) % 65),
        1.4,
        i % 3 === 0 ? '#aedae6' : '#e9f7f8',
        1,
      ),
    ) +
    path('M0 229Q81 165 192 210L307 268 70 331H0ZM576 246 740 172V340H597L488 291Z', '#2b776e') +
    many(19, (i) => evergreen(541 + i * 12, 258 - i * 1.95, 40 + ((i * 47) % 42), '#275b66')) +
    path(
      'M0 215H755V350H0V215 M64 350H177V313A56.5 56.5 0 0 0 64 313V350 M204 350H317V313A56.5 56.5 0 0 0 204 313V350 M344 350H457V313A56.5 56.5 0 0 0 344 313V350 M484 350H597V313A56.5 56.5 0 0 0 484 313V350 M624 350H737V313A56.5 56.5 0 0 0 624 313V350',
      '#263f57',
    ) +
    many(5, (i) =>
      group(
        `translate(${i * 140 + 48} 0)`,
        path('M0 350V312A67 67 0 0 1 134 312V350H128V312A61 61 0 0 0 6 312V350Z', '#a88472') +
          path('M6 351H0V312A67 67 0 0 1 134 312V350H128V313A61 61 0 0 0 6 312Z', '#527084'),
      ),
    ) +
    rect(0, 233, 740, 7, '#172e48') +
    rect(0, 221, 740, 7, '#df9672') +
    many(32, (i) => rect(10 + i * 23, 212, 12, 5, '#633842')) +
    many(10, (i) => smoke(349 + i * 24, 141 - 31 * Math.log(1 + i) - i * 3.4, 0.28 + i * 0.077)) +
    group('translate(308 211) scale(.73)', locomotive()) +
    rect(0, 211, 740, 4, '#16283b') +
    path('M0 199Q93 180 169 240L220 252 279 294 337 305 412 340H0Z', '#296466') +
    many(24, (i) => evergreen(i * 13 + 27, 213 + i * 6, 32 + ((29 * i) % 41), '#174957')) +
    path('M0 176Q89 174 144 237Q219 251 286 335L344 340H0ZM531 340Q616 293 663 260L740 221V340Z', pine) +
    many(12, (i) =>
      evergreen(655 + i * 9, 289 - i * 4, 73 + (61 * ((i * 19) % 7)) / 7 + (i > 7 ? 25 : 0), pine),
    ) +
    many(10, (i) => evergreen(596 + i * 16, 341 - i * 4, 35 + ((67 * i) % 88), '#102d44')) +
    [
      [238, 320, 151],
      [304, 359, 110],
      [176, 327, 159],
      [270, 347, 108],
      [705, 306, 202],
      [648, 340, 115],
    ]
      .map(([x, y, h]) => evergreen(x, y, h, '#102d44'))
      .join('') +
    many(3, (i) =>
      group(
        `translate(${341 + i * 19} ${43 + Math.sin(i * 5) * 12})`,
        path('M-9-2Q-3-4 0 0Q2-4 10-3Q4-1 0 3Q-2 0-9-2', '#2e4b71'),
      ),
    )
  return poster(body)
}
const covers = { rail }
const cache = new Map()
export function cover(id) {
  if (!cache.has(id)) cache.set(id, covers[id]())
  return cache.get(id)
}

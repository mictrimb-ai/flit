// Original vector illustrations. The same seed keeps the landscape still across reviews.
const path = (d, c) => '<path d="' + d + '" fill="' + c + '"/>'
const dot = (x, y, r, c) => '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + c + '"/>'
const svg = (vb, inside, attr = '') =>
  '<svg viewBox="' +
  vb +
  '" ' +
  attr +
  ' xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
  inside +
  '</svg>'
export const bird = svg(
  '0 0 42 42',
  path('M1 6Q0 4 3 5L28 12 35 9Q38 8 41 12L36 13 29 23 8 37 16 22Z', '#6748f3') +
    path('M1 5 28 12 16 22Z', '#987cff') +
    path('M7 16 19 19 28 12 21 28Z', '#5030d4') +
    path('M16 22 28 12 22 27 8 37Z', '#7758ff'),
)
export function badge(style) {
  const images = {
    globe: [
      '#e2eaff',
      dot(24, 24, 17, '#4886f6') +
        path(
          'M8 19 12 14 17 13 17 10 24 7 27 9 23 14 24 17 20 19 16 18 15 21 19 24 24 24 28 28 24 33 22 39 20 36 18 30 15 27 15 24 10 22Z M31 11 36 12 39 18 35 20 31 17 29 21 33 23 39 23 41 27 37 33 33 30 32 26 28 24 27 20 30 16Z',
          '#63d2bb',
        ) +
        path('M9 31Q26 42 41 23A17 17 0 0 1 9 31', '#23239a22'),
    ],
    sun: [
      '#fff0ce',
      dot(28, 18, 10, '#ffb834') +
        path('M6 30Q14 17 24 24T42 21Q44 34 33 39L15 39Z', '#ff935e') +
        path('M7 28Q13 32 25 29T41 31Q39 42 24 42T7 28', '#ed6752') +
        path('M10 27 24 18 37 27 34 27 34 36 13 36 13 27Z', '#fff7df') +
        path('M9 27 24 16 38 27 34 27 24 21 13 28Z', '#d54834') +
        path('M21 36V31A3 3 0 0 1 27 31V36Z', '#ae4942'),
    ],
    leaf: [
      '#dff6eb',
      path('M14 34Q3 15 36 7Q44 39 14 34', '#26b984') +
        path('M14 34 36 7Q44 39 14 34', '#11936f') +
        '<path d="M9 40 31 14M17 31 16 23M22 25 31 24" stroke="#dff6eb" stroke-width="2.2" stroke-linecap="round"/>',
    ],
    palette: [
      '#ffe3e9',
      path('M8 25A16 16 0 1 1 39 28Q36 33 30 30Q24 29 25 36Q24 42 16 38T8 25', '#ed846c') +
        dot(15, 24, 3.5, '#fae5c2') +
        dot(20, 16, 3.5, '#fdca38') +
        dot(29, 16, 3.5, '#f1f1ff') +
        dot(34, 24, 3.5, '#5777d8') +
        dot(18, 32, 3, '#ffdbe9'),
    ],
    moon: ['#eaebff', path('M27 7A17 17 0 1 0 41 30Q19 35 27 7', '#8661f1') + dot(35, 16, 4, '#b693fb')],
    star: ['#ffedcd', path('M24 6 30 17 42 20 33 28 35 41 24 35 13 41 15 28 6 20 18 17Z', '#f1a12a')],
    book: [
      '#e3ecfe',
      path('M7 11Q16 9 24 14 32 9 41 11V36Q31 34 24 39 17 34 7 36Z', '#5885e9') +
        path('M24 14Q32 9 41 11V36Q31 34 24 39Z', '#3057ba'),
    ],
    music: [
      '#ffe2ed',
      path('M17 31V12L37 7V30H33V16L21 19V33Z', '#e35693') +
        dot(15, 34, 6, '#e35693') +
        dot(31, 30, 6, '#e35693'),
    ],
  }
  const [bg, drawing] = images[style] || images.book
  return svg(
    '0 0 48 48',
    '<rect width="48" height="48" rx="13" fill="' + bg + '"/>' + drawing,
    'class="badge"',
  )
}
const grad = (id, a, b) =>
  '<linearGradient id="' +
  id +
  '" x2="0" y2="1"><stop stop-color="' +
  a +
  '"/><stop offset="1" stop-color="' +
  b +
  '"/></linearGradient>'
function scene(kind) {
  let seed = 31
  const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  const many = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('')
  const group = (transform, data) => '<g transform="' + transform + '">' + data + '</g>'
  const defs =
    '<defs>' +
    grad('sky', '#98cfea', '#ffe7d0') +
    grad('water', '#80c1df', '#d4e3f1') +
    grad('peak', '#24487b', '#7c92b4') +
    grad('pine', '#275975', '#172d51') +
    grad('sand', '#fec789', '#d56e49') +
    grad('jungle', '#82c7ad', '#2b827a') +
    '</defs>'
  const clouds =
    path(
      'M-10 76H34Q53 57 86 68Q104 30 154 67Q179 52 209 75L290 80Q298 86 264 86H0M634 95H742Q773 62 806 83Q866 27 928 78L1010 68V106H651Q622 106 634 95 M100 122Q170 119 180 109Q199 97 217 107Q237 79 269 106L290 108L321 118Z',
      '#fff6e7',
    ) + path('M34 101H139L106 106H40ZM575 65H674L640 68H566ZM720 128H882L840 134H766Z', '#fff7e7')
  const birds = many(5, (i) =>
    group(
      'translate(' +
        (244 + rand() * 115) +
        ' ' +
        (28 + rand() * 42) +
        ') scale(' +
        (0.6 + rand() * 0.56) +
        ')',
      path('M-10-3Q-3-4 0 0Q3-5 11-5Q5-3 0 3Z', '#2d5374'),
    ),
  )
  const forest = (fn, color, n = 100, scale = 1) =>
    path(
      'M-4 360 ' +
        many(n, (i) => 'L' + ((i * 1005) / (n - 1) - 2) + ' ' + fn((i * 1005) / (n - 1) - 2)) +
        'V361Z',
      color,
    ) +
    many(n, (i) => {
      const x = (i * 1010) / n - 3,
        y = fn(x),
        w = (6 + rand() * 9) * scale,
        h = w * (1.7 + rand())
      return path(
        'M' +
          (x - w) +
          ' ' +
          (y + 7) +
          'l' +
          w * 0.5 +
          ' ' +
          -h * 0.55 +
          'h' +
          -w * 0.26 +
          'l' +
          w * 0.55 +
          ' ' +
          -h * 0.35 +
          'h' +
          -w * 0.19 +
          'l' +
          w * 0.4 +
          ' ' +
          -h * 0.5 +
          ' ' +
          w * 0.4 +
          ' ' +
          h * 0.5 +
          'h' +
          -w * 0.19 +
          'l' +
          w * 0.55 +
          ' ' +
          h * 0.35 +
          'h' +
          -w * 0.26 +
          'l' +
          w * 0.5 +
          ' ' +
          h * 0.55 +
          'Z',
        color,
      )
    })
  const water =
    path('M0 240H1000V360H0Z', 'url(#water)') +
    many(85, (i) => {
      const x = rand() * 1000,
        y = 244 + rand() * 118
      return path(
        'M' + x + ' ' + y + 'l' + (rand() * 83 + 8) + ' 0 -20 ' + (rand() * 2 + 1) + 'Z',
        i % 4 === 0 ? '#479bc0' : '#eaf7f9',
      )
    })
  const pagoda = group(
    'translate(811 59)',
    path('M-2 40 0-4 3 40Z', '#152d47') +
      many(6, (i) => dot(0, 18 + 4 * i, i * 0.45 + 1.6, '#27354a')) +
      many(5, (i) =>
        group(
          'translate(0 ' + (35 + i * 30) + ') scale(' + (0.82 + i * 0.118) + ')',
          path('M-27 14H27V49H-27Z', '#a43526') +
            path('M0 14H27V53H0Z', '#642932') +
            path('M-26 31H-21V40H-26ZM-17 31H-12V40H-17ZM-9 31H-4V40H-9Z', '#ffb878') +
            path('M-32 25H32V30H-32Z', '#ed5737') +
            path('M-49 11Q-29 21 0-3Q25 19 48 11L40 22H-40Z', '#142c47') +
            path('M-49 11Q-29 21 0-3L-23 19Z', '#476884') +
            path('M-45 19H44L31 23H-33Z', '#fd8c54'),
        ),
      ),
  )
  const sakura = (x, y, r) =>
    group(
      'translate(' + x + ' ' + y + ')',
      many(12, () =>
        dot(
          (rand() - 0.5) * r * 3,
          (rand() - 0.5) * r * 1.5,
          r * (rand() * 0.65 + 0.3),
          ['#d7627f', '#ef88a0', '#faadb6', '#f790a5'][Math.floor(rand() * 4)],
        ),
      ) +
        many(16, () =>
          dot(
            (rand() - 0.5) * r * 3,
            (rand() - 0.8) * r * 1.5,
            r * (rand() * 0.4 + 0.1),
            rand() > 0.5 ? '#ffd3c5' : '#ffbcc2',
          ),
        ),
    )
  const tree =
    path(
      'M-4 164Q32 85 90 62L174 63 114 54 144 42 225 16 200 15 243 0 169 8 104 41 44 56 33-10H16L25 72-10 88Z',
      '#4a354e',
    ) +
    many(27, (i) => sakura(i * 9, 75 - i * 3.5 + rand() * 39 - 43, 8 + rand() * 18)) +
    many(10, (i) => sakura(15 + rand() * 136, rand() * 42, 19))
  const hills =
    path(
      'M0 208 80 178 105 187 146 164 286 202 487 172 614 208 721 159 745 161 825 130 1000 168V298H0Z',
      '#8da8c2',
    ) +
    path(
      'M0 192 108 198 166 176 204 187 222 192 260 192 364 216 584 203 766 188 868 163 1000 194V296H0Z',
      '#7197b6',
    )
  const lakeTop =
    forest((x) => 229 - 25 * Math.cos(x / 150) ** 2 - 5 * Math.sin(x / 90), '#50799b', 145, 0.32) + water
  const fg =
    path('M0 253Q80 236 229 252L328 282H0M1000 234L770 238 678 261 598 265 671 269H1000Z', '#396786') +
    forest((x) => Math.min(372, 234 + x * 0.5, 172 + (1000 - x) * 0.69), 'url(#pine)', 80, 1.3)
  const sail = (x, y, s) =>
    group(
      'translate(' + x + ' ' + y + ') scale(' + s + ')',
      path('M-1-39V-5H-22Z M2-32 14-5H2Z', '#fffbef') +
        path('M-24-3H18L12 1H-18Z M-1-42H1V0H-1Z', '#34536a'),
    )
  let drawing = path('M0 0H1000V360H0Z', 'url(#sky)') + dot(676, 103, 61, '#ff8873') + clouds
  if (kind === 'fuji') {
    drawing +=
      path('M101 218Q315 179 434 70L445 68 454 60 476 64 499 62 515 66Q627 161 875 221Z', 'url(#peak)') +
      path(
        'M218 205Q365 160 445 72L382 162 399 150 375 170 407 154 345 191 395 176 370 196Z',
        '#3b6193',
      ) +
      path('M484 69 515 66Q627 161 875 221L681 194 581 153 608 175 531 123 538 139Z', '#b2b8d0') +
      path(
        'M319 151Q388 115 434 70L445 68 454 60 476 64 499 62 515 66Q561 108 624 139L574 126 583 137 540 116 568 153 528 121 519 126 499 103 508 130 492 120 478 150 475 116 462 127 459 108 424 150 439 116 407 140 417 122 363 157 391 130Z',
        '#fffcf1',
      ) +
      path(
        'M319 151Q388 115 434 70L445 68 454 60 472 64 433 94 448 91 418 121 414 117 363 157 391 130Z M449 115 468 80 461 111 479 99 475 116 462 127 459 108 424 150Z',
        '#d3e2f1',
      ) +
      path('M527 86Q569 110 625 140L574 126 583 137 540 116 568 153 545 134Z', '#ffded2')
    drawing +=
      hills +
      birds +
      lakeTop +
      path('M329 241H637L487 339Z', '#688fbb55') +
      path(
        'M633 243H701L658 248 699 253 623 259 710 266 635 272 673 289 623 293 678 312 652 315 632 319 642 304 621 292 627 281 574 271 636 264 601 255Z',
        '#ffebca88',
      ) +
      sail(382, 291, 0.76) +
      sail(536, 265, 0.41) +
      pagoda +
      fg +
      tree +
      many(16, (i) => sakura(768 + i * 17, 270 - Math.sin(i / 2) * 21 - rand() * 54, 11 + rand() * 15)) +
      many(16, (i) => sakura(i * 15, 300 + rand() * 40 + i * 2, 19 + rand() * 18)) +
      many(20, (i) =>
        group(
          'translate(' + rand() * 350 + ' ' + (60 + rand() * 220) + ') rotate(' + rand() * 180 + ')',
          path('M0 0Q7-4 10 0Q5 4 0 0', '#ffbac5'),
        ),
      )
  } else if (kind === 'desert') {
    drawing +=
      birds +
      path('M0 172Q183 117 427 210T1000 169V360H0Z', '#f2b270') +
      path('M0 245Q273 156 415 223T1000 186V361H0Z', 'url(#sand)') +
      path(
        'M-10 185Q126 248 353 220Q216 236 36 316L0 290M506 312Q850 113 1010 189L1000 338Z',
        '#fddb9d',
      ) +
      path('M0 323Q266 262 484 310T1000 242V361H0Z', '#dc8051') +
      many(4, (i) =>
        group(
          'translate(' + (370 + i * 54) + ' ' + (269 + i * 5) + ')',
          path(
            'M0 1 8-14Q12-25 16-21L24-18Q34-28 38-11L43 4 38 4 34-7H14L11 3 7 3 8-6 0 6ZM4-11Q-3-6-2-28L-8-30-6-34 0-34 6-14Z',
            '#643544',
          ),
        ),
      ) +
      path('M0 336Q169 252 467 361H0Z M578 361Q907 200 1000 220V360Z', '#a24d3e')
  } else if (kind === 'river') {
    drawing +=
      birds +
      hills +
      forest((x) => 192 - 20 * Math.sin(x / 50), '#398787', 180, 0.8) +
      path('M0 193H1000V361H0Z', 'url(#jungle)') +
      path(
        'M680 194Q244 204 613 224Q868 248 592 267Q348 294 532 310L750 360H206Q143 293 532 266Q805 239 552 227Q266 203 680 194Z',
        '#afe6ec',
      ) +
      forest((x) => Math.min(440, 170 + x, 110 + (1000 - x)), '#135563', 100, 1.6) +
      many(60, (i) =>
        dot(rand() * 1000, 330 + rand() * 120, 23 + rand() * 33, i % 2 ? '#194151' : '#14686f'),
      )
  } else {
    drawing +=
      birds + hills + lakeTop + sail(571, 290, 0.9) + sail(512, 269, 0.56) + sail(380, 262, 0.4) + fg
  }
  return svg('0 0 1000 360', defs + drawing, 'class="scene" preserveAspectRatio="xMidYMid slice"')
}
const art = new Map()
export function landscape(kind) {
  if (!art.has(kind)) art.set(kind, scene(kind))
  return art.get(kind)
}

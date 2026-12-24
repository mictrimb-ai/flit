import { circle, rect, group, path, many, evergreen, gradient } from '../learn/drawing.js'
import { locomotive } from '../learn/posters.js'
import { cherries } from '../learn/market-cover.js'
import { fairWheel, tent } from '../learn/festival-cover.js'
import { bird } from '../art.js'

// One spread, three course worlds. The contour of the open pages is shared
// by the book block and the foreground hills to keep the edges aligned.
const ink = '#302966'
const pages = 'M50 303Q193 272 326 347Q455 270 608 295'
const line = (d, c, w = 2, attrs = '') =>
  `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" ${attrs}/>`
const at = (x, y, s, body) => group(`translate(${x} ${y}) scale(${s})`, body)
const star = (x, y, s, c = '#ffaf40') =>
  at(x, y, s, path('M0-13Q1-2 10 0Q1 2 0 13Q-2 2 -10 0Q-2-2 0-13', c))
const cloud = (x, y, s) =>
  at(x, y, s, path('M-60 6Q-57 0-35 0Q-28-17-11-10C-6-41 41-37 39-10Q60-16 67-2L87 0 91 6Z', '#fff'))
function book() {
  const leaf = pages + 'L546 214Q430 200 326 249Q213 196 117 214Z'
  return (
    `<ellipse cx="330" cy="377" rx="288" ry="22" fill="url(#page-shadow)" />` +
    line('M38 340Q200 312 304 380Q326 402 348 380Q454 313 622 332', ink, 16) +
    line('M38 335Q190 305 305 374Q326 393 348 374Q456 302 622 327', '#6249eb', 14) +
    path(pages + 'L608 327Q462 309 326 380Q188 312 50 334Z', '#cecaf1') +
    path('M50 303Q193 272 326 347V380Q188 312 50 334Z', '#e2e2f9') +
    many(5, (i) =>
      group(`translate(0 ${i * 5 + 3})`, line(pages, i % 2 ? '#bab6ec' : '#fffbff', i % 2 ? 1 : 2)),
    ) +
    line(pages, '#fff', 4) +
    path(leaf, '#fffdf5') +
    path('M176 311l29 5-21 46-9-15-20 6Z', '#e63b56') +
    path('M176 311l29 5-3 7-29-6Z', '#bd2952')
  )
}
function cherriesTree(x, y, s) {
  const trunk = '#8d4143'
  return at(
    x,
    y,
    s,
    path('M-5 0L-2-64H3L7 0Z', trunk) +
      line('M0-21L-24-52M1-33L23-57', trunk, 4) +
      circle(1, -66, 31, '#c34560') +
      circle(-23, -51, 22, '#df4760') +
      circle(24, -57, 22, '#ea5260') +
      circle(0, -75, 27, '#fa6463') +
      circle(-22, -62, 18, '#ff7c6d') +
      circle(17, -67, 13, '#ff7463') +
      many(13, (i) =>
        circle(
          25 * Math.sin(i * 4),
          -90 + ((i * 21) % 50),
          i % 3 ? 3 : 5,
          i % 3 ? '#ffa782' : '#e74951',
        ),
      ),
  )
}
function stall() {
  const cream = '#fff1bb'
  return at(
    407,
    267,
    0.85,
    rect(-46, -65, 92, 66, '#ab4b40', 2) +
      rect(-38, -60, 76, 37, '#763551') +
      rect(-50, -5, 100, 7, '#793847') +
      rect(-45, -26, 90, 20, '#ffa44d') +
      rect(-53, -29, 106, 7, cream, 2) +
      many(3, (i) => cherries(-24 + i * 24, -33, 0.48)) +
      many(8, (i) => {
        const col = i % 2 ? '#f34b54' : cream,
          x = -58 + i * 14.5
        const left = -46 + i * 11.5
        return path(`M${left}-83h11.5L${x + 14.5}-58H${x}Z`, col) + rect(x, -62, 14.6, 14, col, 6)
      }) +
      circle(0, -82, 19, cream) +
      cherries(0, -79, 0.58),
  )
}
function hills() {
  return (
    path(
      'M69 258L122 181 155 194 207 132 228 148 274 86 313 134 326 132 377 183 436 153 590 263Z',
      '#a39de2',
    ) +
    path('M199 211L274 86 301 157 335 175 386 204Z', '#8180cd') +
    path('M275 86L313 134 326 132 387 191 354 174 330 152 293 152Z', '#696ac0') +
    path(
      'M203 179L274 86 313 134 327 132 359 165 319 148 311 157 282 123 286 146 263 133 236 163 242 144Z',
      '#fffefa',
    ) +
    path('M82 239L170 137 249 220Z', '#6a87c4') +
    path('M128 185L170 137 208 178 181 163 182 173 166 161 150 175 153 166Z', '#f8f8ff') +
    path('M94 239Q201 143 327 223Q456 135 565 211L592 280H77Z', '#3a8b98') +
    path('M92 231Q226 165 334 234Q479 169 564 223L595 277H71Z', '#52b797') +
    many(13, (i) => evergreen(123 + i * 15, 222, 26 + ((i * 11) % 23), i % 2 ? '#327f80' : '#206876')) +
    at(479, 163, 0.62, fairWheel(0, 0)) +
    tent(530, 249, 0.69, '#f95555') +
    tent(469, 246, 0.42, '#3488ab') +
    path(
      'M89 245Q194 212 258 237Q402 196 484 247Q531 226 577 241L610 293Q455 264 326 341Q202 269 50 296Z',
      '#96cd68',
    ) +
    path(
      'M118 263C223 196 282 263 343 231Q351 222 411 232C318 230 363 253 307 255C364 265 283 301 339 334L326 341Q302 329 272 319C253 292 317 273 285 268Z',
      '#62c7dc',
    ) +
    path('M296 273Q303 266 311 270Q268 302 308 332L276 320Q264 296 296 273', '#379fc4') +
    line('M305 281h20M286 295h17M305 307h16M323 261h7', '#d3fffb', 2)
  )
}
function viaduct() {
  return group(
    'translate(77 215)',
    many(5, (i) =>
      group(
        `translate(${i * 49} 0)`,
        path('M0 38V3H49V38H44V34A19.5 19.5 0 0 0 5 34V38Z', '#33376a') +
          path('M0 35V3H49V35H46V32A21 21 0 0 0 4 32V35Z', '#59598d'),
      ),
    ) +
      rect(0, 3, 245, 5, '#f2955e') +
      rect(0, 0, 245, 4, ink) +
      group('translate(32 0) scale(.303)', locomotive()) +
      many(8, (i) => circle(124 + 10 * i, -38 - Math.log(i + 1) * 13, 4 + i * 0.84, '#fffdf5')),
  )
}
function meadow() {
  return (
    path(
      'M51 294Q85 241 104 238Q202 226 283 260Q174 231 123 275Q193 239 261 262L263 314Q145 270 51 294Z',
      '#4aab75',
    ) +
    path('M326 341Q399 232 576 242L610 293Q455 264 326 341Z', '#70bb63') +
    path('M343 325C380 275 496 315 414 263L422 262Q504 289 435 300L384 315Z', '#ffe19a') +
    path('M51 294Q108 245 184 251Q241 251 276 320Q156 270 51 294Z', '#23866e') +
    path('M69 281Q117 245 228 281Q161 239 100 258Z', '#54ae75') +
    path('M460 276Q548 240 610 293Q513 280 456 296Q505 267 539 265Z', '#17816b') +
    cherriesTree(349, 257, 0.74) +
    cherriesTree(566, 266, 0.78) +
    cherriesTree(534, 282, 0.42) +
    stall() +
    [
      [83, 283, 64],
      [101, 280, 90],
      [137, 285, 57],
      [163, 283, 48],
      [221, 296, 32],
      [183, 287, 28],
      [579, 286, 55],
      [248, 305, 46],
    ]
      .map(([x, y, h], i) => evergreen(x, y, h, i % 3 ? '#145569' : '#153954'))
      .join('') +
    many(15, (i) =>
      circle(118 + ((i * 29) % 115), 269 + (i % 5) * 5, 1 + (i % 2), i % 3 ? '#ffe78b' : '#fff'),
    ) +
    many(20, (i) =>
      circle(443 + ((i * 31) % 106), 266 + ((i * 17) % 16), 1 + (i % 2), i % 3 ? '#ffdf7d' : '#fff'),
    ) +
    path('M326 248L327 345 317 331Z', '#23345326')
  )
}
function scene() {
  return `<svg aria-hidden="true" viewBox="0 0 660 420" xmlns="http://www.w3.org/2000/svg">
 <defs>${gradient('morning-halo', ['#cdc7ff', '#f5edff'])}<radialGradient id="page-shadow"><stop stop-color="#796bd2" stop-opacity=".4"/><stop offset="1" stop-color="#8d7fd8" stop-opacity="0"/></radialGradient></defs>
 ${
   circle(333, 204, 170, 'url(#morning-halo)') +
   circle(338, 142, 64, '#ffbe5a') +
   circle(338, 142, 52, '#ffd883') +
   cloud(209, 107, 0.56) +
   cloud(430, 116, 0.72) +
   cloud(533, 83, 0.45) +
   cloud(113, 167, 0.42) +
   line(
     'M65 183C4 108 99 49 151 86C195 119 146 141 137 101C125 35 271 9 355 71',
     '#8871e8',
     2.8,
     'stroke-dasharray="5 8"',
   ) +
   star(92, 117, 0.9) +
   star(188, 51, 0.65, '#8163f9') +
   star(590, 147, 0.88, '#977afa') +
   star(569, 129, 0.48) +
   star(472, 53, 0.72) +
   book() +
   hills() +
   viaduct() +
   meadow()
 }
 <g transform="translate(336 15) rotate(-8 62 42)"><g class="paper-bird"><svg x="0" y="0" width="101" height="101">${bird}</svg></g></g>
 </svg>`
}
export const world = scene()

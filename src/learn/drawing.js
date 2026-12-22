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

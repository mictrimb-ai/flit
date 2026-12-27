// Parse a deliberately small algebra language. A pair [m,b] means m·x + b.
// Products of two variable terms, variable divisors and arbitrary code are outside the grammar.
const invalid = () => {
  throw Error('Use numbers, parentheses and the requested variable.')
}
const finite = (pair) => (pair.every((n) => Number.isFinite(n) && Math.abs(n) < 1e12) ? pair : invalid())
export function parseExpression(value, variable = '') {
  let text = String(value).trim().toLowerCase()
  if (!text || text.length > 140) invalid()
  // Only normalize standalone fractions. Normalizing all input turns 1½ into
  // 11/2 and 2² into 22, both valid expressions with the wrong meaning.
  if (/^[+−-]?(?:[¼½¾⅐-⅞]|[⁰¹²³⁴-⁹]+[⁄∕/][₀-₉]+)$/.test(text)) text = text.normalize('NFKC')
  text = text
    .replace(/[０-９]/g, (d) => d.normalize('NFKC'))
    .replace(/[−–—]/g, '-')
    .replace(/[×·⋅]/g, '*')
    .replace(/[÷⁄∕／]/g, '/')
    .replace(/\$/g, '')
  if (/^\d{1,3}(,\d{3})+(\.\d+)?$/.test(text)) text = text.replaceAll(',', '')
  if (/\d\s+\d/.test(text)) invalid()
  text = text.replace(/\s+/g, '')
  let pos = 0
  const variableName = variable.toLowerCase()
  const take = (t) => text[pos] === t && (pos++, true)
  const expression = () => {
    let a = term()
    while (pos < text.length && (text[pos] === '+' || text[pos] === '-')) {
      const sign = text[pos++] === '+' ? 1 : -1,
        b = term()
      a = finite([a[0] + sign * b[0], a[1] + sign * b[1]])
    }
    return a
  }
  const term = () => {
    let a = factor()
    while (pos < text.length) {
      if (take('/')) {
        const b = factor()
        if (b[0]) invalid()
        if (!b[1])
          throw new RangeError('The denominator can’t be zero. Check the bottom of the fraction.')
        a = finite([a[0] / b[1], a[1] / b[1]])
      } else if (take('*') || text[pos] === '(' || text[pos] === variableName) {
        const b = factor()
        if (a[0] && b[0]) invalid()
        a = finite([a[0] * b[1] + a[1] * b[0], a[1] * b[1]])
      } else break
    }
    return a
  }
  const factor = () => {
    let a
    if (take('-')) {
      const [x, b] = factor()
      return [-x, -b]
    }
    if (take('+')) return factor()
    if (take('(')) {
      a = expression()
      if (!take(')')) invalid()
    } else if (variableName && take(variableName)) a = [1, 0]
    else {
      const match = text.slice(pos).match(/^(?:\d+(?:\.\d*)?|\.\d+)/)
      if (!match) invalid()
      pos += match[0].length
      a = [0, Number(match[0])]
    }
    if (take('^')) {
      const exp = factor()
      if (a[0] || exp[0] || !Number.isInteger(exp[1]) || Math.abs(exp[1]) > 20) invalid()
      a = [0, a[1] ** exp[1]]
    }
    return finite(a)
  }
  const pair = expression()
  if (pos !== text.length) invalid()
  return pair
}
const approx = (x, y, tol = 1e-8) => Math.abs(x - y) <= Math.max(tol, Math.abs(y) * 1e-10)
export const word = (s) =>
  s
    .trim()
    .toLowerCase()
    .replace(/[’‘]/g, "'")
    .replace(/\s+/g, ' ')
    .replace(/[.?!]+$/, '')
export const money = (n) =>
  '$' +
  Number(n.toFixed(2)).toLocaleString('en-US', {
    minimumFractionDigits: Number.isInteger(n) ? 0 : 2,
    maximumFractionDigits: 2,
  })
export const fmt = (n) => Number(n.toFixed(5)).toString()
export const num = (label, target, unit = '', opts = {}) => ({
  type: 'number',
  label,
  target,
  unit,
  ...opts,
})
export const phrase = (label, answer, ...other) => ({
  type: 'word',
  label,
  answer,
  accept: [answer, ...other],
})
export const linear = (label, variable, m, b) => ({ type: 'linear', label, variable, m, b })
export const explain = (label, answer) => ({ type: 'explain', label, answer })
export function pretty(field) {
  if (field.answer) return field.answer
  if (field.type === 'linear') {
    const { variable: v, m, b } = field
    return (
      [
        b && fmt(b),
        m &&
          (b ? (m < 0 ? '− ' : '+ ') : m < 0 ? '−' : '') +
            (Math.abs(m) === 1 ? '' : fmt(Math.abs(m))) +
            v,
      ]
        .filter(Boolean)
        .join(' ') || '0'
    )
  }
  const value = fmt(field.target)
  return field.unit === '$'
    ? money(field.target)
    : value + (!field.unit ? '' : field.unit === '%' ? '%' : ' ' + field.unit)
}
export function check(field, entry) {
  const value = String(entry ?? '').trim()
  if (!value) return { ok: false, message: 'No answer yet.' }
  switch (field.type) {
    case 'word':
      return { ok: field.accept.some((v) => word(v) === word(value)) }
    case 'explain':
      return { ok: null, message: 'Compare your explanation with the key idea.' }
    default:
      break
  }
  try {
    if (field.type === 'linear') {
      const assignment = value.match(/^([a-z])\s*=\s*/i)
      if (assignment?.[1].toLowerCase() === field.variable.toLowerCase()) invalid()
      const [m, b] = parseExpression(
        assignment ? value.slice(assignment[0].length) : value,
        field.variable,
      )
      if (approx(m, field.m) && approx(b, field.b)) return { ok: true }
      if (approx(b, field.m) && approx(m, field.b))
        return {
          ok: false,
          message: 'The starting value and the rate have traded places. Try the input 0.',
        }
      return {
        ok: false,
        message: approx(b, field.b)
          ? 'The starting value works. Check what changes in one step.'
          : 'Check the value when ' + field.variable + ' is zero.',
      }
    }
    let cleaned = value
    if (field.unit && field.unit !== '$' && field.unit !== '%') {
      const endings = [field.unit, field.unit.replace(/s$/, '')]
      for (const suffix of endings) {
        if (cleaned.toLowerCase().endsWith(suffix.toLowerCase())) {
          cleaned = cleaned.slice(0, -suffix.length)
          break
        }
      }
    }
    const percent = /%$/.test(cleaned)
    if (percent) cleaned = cleaned.slice(0, -1)
    const [, raw] = parseExpression(cleaned)
    const n = percent && field.unit !== '%' ? raw / 100 : raw
    if (approx(n, field.target, field.tolerance)) return { ok: true }
    const miss = field.traps?.find(([v]) => approx(n, v))
    return { ok: false, message: miss?.[1] }
  } catch (error) {
    if (error instanceof RangeError) return { ok: false, invalid: true, message: error.message }
    return {
      ok: false,
      invalid: true,
      message:
        field.type === 'linear'
          ? 'Type only the expression, using ' + field.variable + ' for the unknown.'
          : 'Use a number, decimal or fraction, with no extra text.',
    }
  }
}

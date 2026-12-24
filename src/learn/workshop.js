// Advanced lessons each pair a method with a transfer problem. Reserve a
// separate set of values for the walk-through, even on the first visit.
import { num } from './answers.js'
import { fraction } from './probability.js'

export const chance = (label, a, b, traps = []) =>
  num(label, a / b, '', { answer: fraction(a, b), traps })
export function question(body, fields, hint, setup, solve, why) {
  return { body, fields: [fields].flat(), hint, steps: [setup, solve], why }
}
export function skill(key, label, title, meaning, build) {
  return {
    key,
    label,
    title,
    meaning,
    example: build(8, 11, 0),
    make: (seed) => build(2 + (seed % 5), 3 + ((3 * seed + 1) % 7), seed),
  }
}
export function unit(title, teaser, lead, rule, card, a, b) {
  const insight = rule.replace(/\[([^\]]+)\]/g, '$1')
  const text = rule.replace(/\[([^\]]+)\]/g, '{{c1::$1}}')
  return { title, teaser, lead, insight, card, text, parts: [a, b] }
}
export function buildLevel(base, level, { description, requires, finish, units, links }) {
  const id = base.id + '-' + level.toLowerCase()
  const c = {
    id,
    base: base.id,
    title: base.title,
    subject: base.subject,
    level,
    time: level === 'Hard' ? 45 : 35,
    description,
    requires,
    finish,
    lessons: [],
    skills: {},
    concepts: {},
    links,
    core: [],
    notes: {},
  }
  for (const { parts, title, teaser, lead, insight, text, card } of units) {
    const lesson = parts[0].key
    const skills = parts.map((p) => p.key)
    c.lessons.push({
      id: lesson,
      title,
      teaser,
      lead,
      insight,
      skills,
      model: 'workshop',
      range: [0, 3],
      instruction:
        'Try the example in your head first. Reveal one step at a time, then try it with new numbers.',
      example: parts[0].example,
    })
    for (const { key, label, title, meaning, make } of parts) {
      c.skills[key] = { title, make }
      c.concepts[key] = [label, meaning]
    }
    c.core.push([...card, insight])
    c.notes[lesson] = { rule: { type: 'cloze', text, note: parts[1].meaning, together: false } }
  }
  return c
}

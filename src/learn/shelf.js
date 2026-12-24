import { courseDeck } from './decks.js'
import { cover } from './posters.js'
import { catalog, allCourses, preferred } from './catalog.js'
import { e, count, btn } from '../ui.js'
import { icon as I } from '../icons.js'
export function shelf(db, current) {
  const linked = allCourses.filter((c) => courseDeck(db, c))
  const empty = db.decks.length === 0
  if (!empty && !linked.length) return ''
  const courses = empty ? catalog.map((c) => preferred(db, c)) : linked
  return `<section class="course-shelf" aria-label="Course decks">
 ${empty ? '<h2>Your library starts with a course</h2><p>Start a lesson to add its level’s deck. You can also create or import your own cards.</p>' : ''}
 <div class="shelf-grid">${courses
   .map((c) => {
     const d = courseDeck(db, c)
     return `<button class="panel shelf-tile course-${c.base ?? c.id}" ${d ? `data-act="filter-deck" data-id="${d.id}" aria-pressed="${d.id === current}"` : `data-learn="choose" data-key="${c.id}"`}>
   <span class="tile-art">${cover(c.base ?? c.id)}</span>
   <span><strong>${e(c.title)}</strong><small>${c.level} · ${d ? count(db.cards.filter((card) => card.deck === d.id).length) : 'View course'}</small>${d && !d.name.startsWith(c.title + ' · ') ? `<small>${e(d.name)}</small>` : ''}</span>
   ${I(d ? (current === d.id ? 'Check' : 'Layers') : 'ArrowUpRight', 17)}</button>`
   })
   .join('')}</div></section>`
}
export function deckPanel(db, c, t) {
  const d = courseDeck(db, c)
  if (!d && !t.deckId && !t.attempts && !t.run) return ''
  return `<section class="panel block review-panel course-deck"><div class="row"><h2>Course deck</h2>${I('Layers', 22)}</div>
 <p>${d ? e(d.name) + ' · ' + count(db.cards.filter((card) => card.deck === d.id).length) : 'Add the six core cards for this level to your library.'}</p>
 ${d ? btn('deck', 'Study deck', 'Play', 'secondary', `data-id="${d.id}"`) : '<button data-learn="add-deck" class="secondary">Add course deck</button>'}</section>`
}

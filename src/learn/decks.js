import { makeCard, uid } from '../engine.js'

// Each level has one short retrieval prompt per lesson. These stay separate
// from linked, optional notes and never change a problem's course result.
const core = {
  rail: [
    [
      'A pass charges $5 up front and $2 per trip. What does a customer pay for zero trips?',
      '$5',
      'The fixed fee is paid even when no trips are taken.',
    ],
    [
      'What does the 7 mean in a taxi fare of 3 + 7d dollars for d miles?',
      '$7 per mile',
      'Each extra mile adds $7. The $3 is charged only once.',
    ],
    [
      'What operation undoes the + 9 in 4x + 9 = 21?',
      'Subtract 9 from both sides.',
      'The same change preserves equality. Then 4x = 12.',
    ],
    [
      'Two price lines cross at (5, 28). Trips are horizontal. What do both plans cost at five trips?',
      '$28',
      'The vertical coordinate gives the common price.',
    ],
    [
      'Two plans charge $3 per ride. One costs $6 more to join. When will it catch up?',
      'Never',
      'The gap stays at $6 because each ride adds the same amount to both totals.',
    ],
    [
      'Plan B becomes cheaper after a tie at 6 rides. What is the first whole number of rides for which B saves money?',
      '7',
      'At six rides neither plan saves money. The first strict saving comes one ride later.',
    ],
  ],
  market: [
    [
      'A mix is 2 parts juice and 5 parts water. What fraction is juice?',
      '2/7',
      'Use all seven parts as the denominator.',
    ],
    [
      'A recipe uses 4 scoops of juice and 6 of water. You triple the juice. How many scoops of water keep the taste the same?',
      '18',
      'Multiply both quantities by the same factor.',
    ],
    [
      'Three litres cost $12. What is the price per litre?',
      '$4',
      'Divide the total price by the number of litres.',
    ],
    [
      'What fraction in simplest form equals 35%?',
      '7/20',
      'Start with 35/100 and divide both parts by 5.',
    ],
    [
      'A price falls by 15%. What multiplier gives the new price?',
      '0.85',
      'You still pay 85% of the original price.',
    ],
    [
      'A stall takes in $80 and spends $50. What is the profit?',
      '$30',
      'Revenue is the full $80. Subtract the costs to get profit.',
    ],
  ],
  festival: [
    [
      'Five of eight equal sectors are blue. What is the chance of blue on a fair spin?',
      '5/8',
      'Each sector is equally likely, and five count as blue.',
    ],
    [
      'What is the chance of missing a prize if the chance of winning is 35%?',
      '65%',
      'Missing and winning account for all possible outcomes.',
    ],
    [
      'There are 3 colours and 4 shapes. How many different badges use one of each?',
      '12',
      'Each colour can go with any of the four shapes.',
    ],
    [
      'A bag holds 2 red and 3 blue tokens. You keep one red. What fraction of the remaining bag is red?',
      '1/4',
      'Both the red count and the total decrease by one.',
    ],
    [
      'Gold has a 30% chance per independent draw. How many gold tokens do you expect in 20 draws?',
      '6',
      'Multiply 20 by 0.30. Individual runs can differ.',
    ],
    [
      'Which event is the complement of winning at least once?',
      'Winning zero times',
      'All remaining outcomes include one or more wins.',
    ],
  ],
}
export function courseDeck(db, c) {
  const id = db.learning?.tracks?.[c.id]?.deckId
  return db.decks.find((d) => d.id === id)
}
export function enroll(db, c, t, explicit = false) {
  if (!t || c.trip || (!explicit && t.deckId)) return
  if (courseDeck(db, c)) return
  const rows = c.core ?? core[c.id]
  if (!rows?.length) return
  const base = c.title + ' · ' + c.level
  let name = base
  const names = new Set(db.decks.map((d) => d.name.toLowerCase()))
  for (let n = 2; names.has(name.toLowerCase()); n++) name = base + ' (' + n + ')'
  const deck = {
    id: uid(),
    name,
    style: { rail: 'book', market: 'leaf', festival: 'star' }[c.base ?? c.id],
  }
  db.decks.push(deck)
  t.deckId = deck.id
  rows.forEach(([question, answer, note], i) => {
    const card = makeCard(deck.id, question, answer, '', note)
    card.coreLesson = c.lessons[i].id
    db.cards.push(card)
  })
  if (!db.current) db.current = deck.id
  return deck
}

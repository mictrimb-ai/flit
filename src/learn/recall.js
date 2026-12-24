import { makeCard, uid } from '../engine.js'
import { noteRows, upsertNote } from '../notes.js'
import { focusedId, extraNotes } from './practice-notes.js'
import { diagramNote } from './recall-art.js'
import { track } from './state.js'

// A source is a whole editable note. Its generated prompts are kept together.
const single = (q, a, h, note, alt = []) => ({ type: 'basic', q, a, h, note, alt })
const blanks = (text, note, together = false) => ({ type: 'cloze', text, note, together })
const sources = {
  festival: {
    wheel: {
      count: single(
        'A fair spinner has 12 equal sectors. Three are gold and nine are blue. What is the chance of gold?',
        '1/4',
        'Count individual sectors.',
        'Three of the twelve equally likely outcomes are gold. The fraction 3/12 simplifies to 1/4.',
        ['3/12', '25%', '0.25'],
      ),
      assumption: single(
        'Two colours appear on a fair spinner. What must be true for each to have a 50% chance?',
        'Each colour must cover half the wheel.',
        'Consider the size of each region.',
        'A fair spinner is equally likely to point in any direction. Two colours can cover unequal angles.',
      ),
    },
    tickets: {
      distinct: blanks(
        'On tickets 1 to 12, the numbers that are both even and multiples of 3 are {{c1::6 and 12}}. The number of tickets meeting at least one rule is {{c2::8}}.',
        'There are six even numbers and four multiples of three. Subtract the two shared numbers once to get 6 + 4 − 2 = 8 winners.',
        true,
      ),
      complement: single(
        'A draw has a 3/8 chance of a prize. What is the chance of leaving empty-handed?',
        '5/8',
        'Every draw either wins or misses.',
        'The two probabilities sum to 1. Subtract 3/8 from 8/8.',
        ['0.625', '62.5%'],
      ),
    },
    badges: {
      pairs: blanks(
        'A badge machine chooses one of four colours and one of three shapes uniformly and independently. It makes {{c1::12}} distinct pairs. The chance of one specified pair is {{c2::1/12}}.',
        'Each colour has three possible shapes. A single design occupies one of the 4 × 3 equally likely cells.',
      ),
      independent: single(
        'Badge colour and shape are independent. The machine makes a star 40% of the time. Given a blue badge, what is the chance of a star?',
        '40%',
        'What does seeing the colour tell you about shape?',
        'Independence means the chance of a star stays the same when you learn the colour.',
        ['0.4', '2/5'],
      ),
    },
    bag: {
      path: diagramNote('starpath'),
      replacement: single(
        'A bag holds three stars and two moons. You draw a star, return it and mix. What is the chance of a second star?',
        '3/5',
        'Count the tokens just before the second draw.',
        'Putting the star back restores all five tokens, including all three stars.',
        ['0.6', '60%'],
      ),
    },
    trials: {
      compare: blanks(
        'With a 30% chance of gold per draw, 50 draws give an expected count of {{c1::15}}. If 12 are gold, the observed percentage is {{c2::24%}}.',
        'Expected count uses the model, 50 × 0.30. Observed percentage uses the tally, 12 divided by 50.',
        true,
      ),
      streak: single(
        'A fair coin lands heads five times in a row. If flips are independent, what is the chance of tails on the sixth?',
        '1/2',
        'Did the coin change?',
        'Independence means the earlier results leave the next probability unchanged. A streak can continue.',
        ['0.5', '50%'],
      ),
    },
    booth: {
      any: blanks(
        'Each of two independent plays has a 1/4 chance of a win. The chance of losing both is {{c1::9/16}}. The chance of at least one win is {{c2::7/16}}.',
        'Each miss has probability 3/4. Multiply for two misses, then subtract that product from 1 to include every way to win.',
        true,
      ),
      stock: single(
        'You expect to award 30 prizes across 100 independent plays with a 30% win probability. Why could 30 prizes run out?',
        'The actual number of wins can exceed the average.',
        'Could the 31st visitor also win?',
        'The expected count is the average over many such events. It gives no upper bound on demand at one event.',
      ),
    },
  },
  rail: {
    receipt: {
      bill: blanks(
        'A gym charges a fixed fee plus a constant rate. Two visits cost $19 and four cost $29. The fee is {{c1::$9}} and each visit adds {{c2::$5}}.',
        'Two extra visits add $10, so the rate is $5 per visit. Remove twice that from $19 to find the $9 fee.',
        true,
      ),
      extra: single(
        'A pass costs $11 plus $3 per trip. How much more do 8 trips cost than 5?',
        '$9',
        'Compare only the extra trips.',
        'Three extra trips cost 3 × $3. Both totals include $11, so the fixed fee cancels.',
        ['9', '9 dollars'],
      ),
    },
    name: {
      terms: diagramNote('terms'),
      rule: single(
        'A bike rental costs $6 up front and $4 per hour. Write the total cost in dollars for h hours.',
        '6 + 4h',
        'Check the cost at h = 0.',
        'The fee is paid once. Only the hourly charge is multiplied by h. The same expression can be written 4h + 6.',
        ['4h + 6', '4h+6', '6+4h'],
      ),
    },
    balance: {
      undo: blanks(
        'To solve 5 + 3x = 26, first subtract {{c1::5}} from both sides. Then divide both sides by {{c2::3}}.',
        'The first step leaves 3x = 21. The second gives x = 7. Check that 5 + 3 × 7 = 26.',
        true,
      ),
      why: single(
        'Why can you subtract 7 from both sides of an equation?',
        'Equal amounts stay equal when both lose 7.',
        'Picture a balanced scale.',
        'If the starting amounts are equal, their difference is zero. The matching subtractions keep that difference at zero.',
      ),
    },
    cross: {
      graph: diagramNote('crossing'),
      coordinates: single(
        'Two price lines meet at (8, 39). The horizontal axis counts trips and the vertical axis shows dollars. What does the point mean?',
        'Both plans cost $39 for 8 trips.',
        'Read each coordinate with its unit.',
        'The crossing means both rules give the same price at the same input. Both plans tie at that point.',
      ),
    },
    limits: {
      parallel: blanks(
        'Two straight lines with equal slopes and different intercepts meet {{c1::nowhere}}. With equal slopes and equal intercepts, they share {{c2::every point}}.',
        'Equal slopes keep the vertical gap constant. If the gap starts at zero, both equations describe the same line.',
      ),
      switch: single(
        'Pass B starts more expensive and saves $2 per ride compared with A. The totals tie at 7 rides. When is B first strictly cheaper?',
        '8 rides',
        'Only whole rides count.',
        'At 7 rides the difference is zero. At the next ride, B wins by $2. If the crossing were 7.5, the first whole ride above it would also be 8.',
        ['8'],
      ),
    },
    call: {
      reconstruct: blanks(
        'A linear bill is $19 for 3 trips and $31 for 6 trips. The rate is {{c1::$4}} per trip. The initial fee is {{c2::$7}}.',
        'Three extra trips cost $12, giving $4 per trip. Remove 3 × $4 from the first bill to recover the $7 fee.',
        true,
      ),
      choice: single(
        'A costs $6 + $4 per trip. B costs $18 + $2 per trip. Which plan wins at 5 trips, and by how much?',
        'A saves $2.',
        'Calculate both totals for exactly 5 trips.',
        'A costs $26. B costs $28. The plans tie at 6 trips, so the lower rate starts winning only after that.',
        ['A by $2', 'A, $2'],
      ),
    },
  },
  market: {
    parts: {
      mix: diagramNote('mix'),
      reverse: single(
        'A recipe uses juice and water in a 3 to 5 ratio. How many water scoops go with 12 juice scoops?',
        '20 scoops',
        'Find the multiplier from 3 to 12.',
        'Four times as much juice requires four times as much water. The ratio stays 3 to 5.',
        ['20'],
      ),
    },
    scale: {
      pitcher: blanks(
        'Juice and water are mixed 2 to 3 by volume. In 750 mL of drink, there are {{c1::300 mL}} of juice and {{c2::450 mL}} of water.',
        'Five equal parts fill the pitcher. Each part is 750 ÷ 5 = 150 mL. Use two for juice and three for water.',
        true,
      ),
      add: single(
        'A 2-to-3 mix becomes 3-to-4 after one scoop is added to each ingredient. Why does the taste change?',
        'The two ingredients grew by different factors.',
        'Compare new amount divided by old amount for each ingredient.',
        'The juice grew by a factor of 3/2 and the water by 4/3. To preserve a ratio, multiply both amounts by the same positive factor.',
      ),
    },
    rates: {
      unit: blanks(
        'To compare juice prices in dollars per litre, divide the {{c1::cost in dollars}} by the {{c2::volume in litres}}.',
        'The word “per” names the denominator. For example, $9 ÷ 6 L gives $1.50 per litre.',
      ),
      packs: single(
        'You need at least 17 bottles. A sealed pack of 6 costs $9. What is the smallest possible bill?',
        '$27',
        'Check whether two packs would cover the order.',
        'Two packs give only 12 bottles. Three packs give 18 bottles for $27. A proportional bill for 17 single bottles is unavailable.',
        ['27', '27 dollars'],
      ),
    },
    hundred: {
      share: blanks(
        'A 400 mL drink contains 120 mL of juice. Juice makes up {{c1::30%}} of the drink. The remaining volume is {{c2::280 mL}}.',
        '120 ÷ 400 = 0.30. Multiply the share by 100 to get 30%. Subtract 120 mL from the whole to find what remains.',
      ),
      recover: single(
        'A count of 24 represents 15% of a crowd. How many people are in the whole crowd?',
        '160',
        'What count represents 1%?',
        'Divide 24 by 0.15. Equivalently, each 1% represents 1.6 people on average, so 100% represents 160.',
        ['160 people'],
      ),
    },
    discount: {
      prices: diagramNote('discount'),
      reverse: single(
        'A $60 sale price already includes 25% off. What was the original price?',
        '$80',
        'What fraction of the old price remains?',
        'The sale price is 75% of the original. Divide $60 by 0.75. Adding 25% to the sale price would apply that percentage to a smaller base.',
        ['80', '80 dollars'],
      ),
    },
    fair: {
      revenue: blanks(
        'A stand sells 50 cups for $3 each. Revenue is {{c1::$150}}. With $90 in total costs, profit is {{c2::$60}}.',
        'Revenue is money received from sales. Profit is what remains after all costs. A larger crowd alone cannot guarantee a higher profit.',
      ),
      replace: single(
        'A full 500 mL drink is 30% juice. How much water must you replace with pure juice to reach 40%?',
        '50 mL',
        'Hold the full volume fixed.',
        'The original 150 mL of juice must become 200 mL. Replace 50 mL of water with juice. Pouring extra juice on top changes the denominator.',
        ['50', '50mL'],
      ),
    },
  },
}
export function availableNotes(db, c, lessonId = '') {
  const t = track(db, c)
  const existing = new Map()
  for (const card of db.cards) {
    const origin = card.group ? db.notes[card.group]?.courseSource : card.courseSource
    if (origin) existing.set(origin, card.deck)
  }
  return c.lessons
    .filter((l) => t.done[l.id] && (!lessonId || l.id === lessonId))
    .flatMap((l) =>
      Object.entries({ ...(c.notes?.[l.id] ?? sources[c.id]?.[l.id]), ...extraNotes(c, l) }).map(
        ([id, note]) => {
          const key = [c.id, l.id, id].join('-')
          const rows = note.type === 'basic' ? [note] : noteRows(note)
          return { lesson: l, key, note, rows, saved: existing.get(key) }
        },
      ),
    )
}
export function addLessonCards(db, c, deck, selection) {
  const selected = new Set(selection)
  const newNotes = availableNotes(db, c).filter((n) => selected.has(n.key) && !n.saved)
  if (!newNotes.length) return 0
  if (!db.decks.some((d) => d.id === deck.id)) db.decks.push(deck)
  let count = 0
  for (const { note, key, rows } of newNotes) {
    const source = { ...structuredClone(note), courseSource: key }
    if (note.type === 'basic') {
      const { q, a, h, note: why, alt } = source
      db.cards.push({ ...makeCard(deck.id, q, a, h, why), courseSource: key, alt })
    } else upsertNote(db, deck.id, uid(), source, null, makeCard)
    count += rows.length
  }
  if (!db.current) db.current = deck.id
  return count
}

// One linked source can support more than one skill. Prioritise missed
// ideas and keep the choice short even after a long mixed review.
export function suggestions(db, c) {
  const r = track(db, c).run
  if (!r || r.stage !== 'report' || c.trip) return []
  const results = r.outcomes.filter((o) => o.rating < 3).sort((a, b) => a.rating - b.rating)
  if (!results.length) return []
  const available = new Map(
    availableNotes(db, c)
      .filter((n) => !n.saved)
      .map((n) => [n.key, n]),
  )
  const picks = new Map()
  for (const { key, rating } of results) {
    const lesson = c.lessons.find((l) => l.skills.includes(key))
    const id = [c.id, lesson.id, focusedId(c, key)].join('-')
    const entry = available.get(id)
    if (!entry || (!picks.has(id) && picks.size >= 3)) continue
    if (!picks.has(id)) picks.set(id, { ...entry, reasons: [] })
    picks.get(id).reasons.push({ key, rating, title: c.skills[key].title })
  }
  return [...picks.values()]
}

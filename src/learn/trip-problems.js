// Each decision maps to a completed lesson. The name of the method only
// appears after an attempt. Keep the decision keys stable across releases.
import { num, phrase, linear, explain, money } from './answers.js'
import { fraction } from './probability.js'
const problem = (place, course, lesson, title, make) => ({ place, course, lesson, title, make })
const chance = (label, n, d, traps = []) => num(label, n / d, '', { answer: fraction(n, d), traps })
const pick = (list, z) => list[z % list.length]

const places = [
  {
    id: 'dome',
    title: 'Night at the observatory',
    tag: 'High in the mountains',
    blurb: 'Set up the telescope and welcome the first visitors before the clouds roll in.',
  },
  {
    id: 'island',
    title: 'The lighthouse run',
    tag: 'Off the coast',
    blurb: 'Plan the crossing, land supplies and inspect the signal lights before dark.',
  },
  {
    id: 'park',
    title: 'Music in the park',
    tag: 'Backstage',
    blurb: 'Bring an outdoor concert to life, from the first delivery to the last encore.',
  },
]
export const decisions = {
  dome: problem('dome', 'rail', 'receipt', 'The turning dome', (z) => {
    const speed = 3 + (z % 5),
      start = 12 + ((z * 7) % 26),
      first = start + 2 * speed,
      second = start + 5 * speed
    return {
      body: `Two minutes after the dome starts turning, its dial reads ${first}°. At five minutes it reads ${second}°. The dial increases at a constant rate. What did it read at the start?`,
      fields: [
        num('Initial reading', start, '°', {
          traps: [[first, 'That reading already includes two minutes of motion.']],
        }),
      ],
      hint: 'Use the gap between the two observations to find one minute of movement.',
      steps: [
        `In three minutes the dial advances ${second - first}°. Each minute adds ${speed}°.`,
        `Go back two minutes from the first reading. ${first} − 2 × ${speed} = ${start}°.`,
      ],
      why: 'The starting angle plays the same role as the fixed part of a bill.',
    }
  }),
  filter: problem('dome', 'market', 'parts', 'The red light', (z) => {
    const red = 2 + (z % 4),
      clear = red + 1 + (z % 3)
    return {
      body: `For a red light filter, the workshop combines ${red} equal scoops of red tint and ${clear} of clear resin. What fraction of the finished mix is red tint?`,
      fields: [
        chance('Red share', red, red + clear, [
          [red / clear, 'That compares tint with clear resin. What is the whole mixture?'],
        ]),
      ],
      hint: 'Draw one box for each scoop, including the clear ones.',
      steps: [
        `The filter contains ${red} + ${clear} = ${red + clear} equal scoops.`,
        `Red fills ${red} scoops, so its share of the whole is ${fraction(red, red + clear)}.`,
      ],
      why: 'A ratio between two ingredients changes when one side of the comparison becomes the whole.',
    }
  }),
  target: problem('dome', 'festival', 'wheel', 'First object of the night', (z) => {
    const galaxies = 4 + (z % 5),
      clouds = 3 + ((z * 3) % 4),
      clusters = 5 + ((z * 5) % 8),
      n = galaxies + clouds + clusters
    return {
      body: `A computer chooses one object uniformly from the observing list. It contains ${galaxies} galaxies, ${clouds} nebulae and ${clusters} star clusters, with no repeats. What is the chance of a galaxy?`,
      fields: [
        chance('Galaxy', galaxies, n, [
          [1 / 3, 'The computer chooses individual objects. How large is each group?'],
        ]),
      ],
      hint: 'Count the entries the computer can select.',
      steps: [
        `The list has ${galaxies} + ${clouds} + ${clusters} = ${n} objects.`,
        `There are ${galaxies} galaxies, so the chance is ${fraction(galaxies, n)}.`,
      ],
      why: 'Object types can have different chances even when every individual object is equally likely.',
    }
  }),
  camera: problem('dome', 'rail', 'balance', 'A gap in the clouds', (z) => {
    const focus = 4 + (z % 5),
      frames = 3 + ((z * 3) % 5),
      length = 4 + ((z * 5) % 8),
      total = focus + frames * length
    return {
      body: `Clouds arrive in ${total} minutes. Focusing takes ${focus} minutes once. You want ${frames} identical exposures with no gaps. How long can each exposure last if you use every minute?`,
      fields: [
        num('Each exposure', length, 'minutes', {
          traps: [[total / frames, 'The camera needs time to focus before the first exposure.']],
        }),
      ],
      hint: 'Which part of the available time is shared between all the exposures?',
      steps: [
        `After focusing, ${total} − ${focus} = ${total - focus} minutes remain.`,
        `Share those minutes equally. ${total - focus} ÷ ${frames} = ${length} minutes per exposure.`,
      ],
      why: `Check the entire schedule. ${focus} + ${frames} × ${length} = ${total} minutes.`,
    }
  }),
  seats: problem('dome', 'market', 'hundred', 'A full viewing deck', (z) => {
    const total = 40 + 20 * (z % 6),
      p = pick([25, 40, 60, 75, 80], z),
      booked = (total * p) / 100
    return {
      body: `There are ${booked} reservations. A sign says that ${p}% of the seats on the viewing deck are booked. How many seats are still available?`,
      fields: [
        num('Seats available', total - booked, 'seats', {
          traps: [[total, 'That is the entire deck. Some seats are already booked.']],
        }),
      ],
      hint: 'First work out how many seats there would be at 100%.',
      steps: [
        `${booked} seats represent ${p}%. The whole deck holds ${booked} × 100 / ${p} = ${total} seats.`,
        `Remove the reserved seats. ${total} − ${booked} = ${total - booked} remain.`,
      ],
      why: 'The percentage is measured against capacity, which is the unknown whole.',
    }
  }),
  skies: problem('dome', 'festival', 'trials', 'The forecast', (z) => {
    const n = 10 * (3 + (z % 6)),
      p = 10 * (4 + (z % 4)),
      expected = (n * p) / 100,
      clear = expected + (z % 2 ? 1 : -1) * (2 + (z % 4))
    return {
      body: `The local model assigns a ${p}% chance of clear skies to each of ${n} nights. The log shows ${clear} clear nights. Find the expected count and the fraction of nights that were actually clear.`,
      fields: [
        num('Expected count', expected, 'nights'),
        chance('Observed share', clear, n, [
          [p / 100, 'That share comes from the forecast. Use the log for this answer.'],
        ]),
      ],
      hint: 'Keep the model and the recorded observations separate.',
      steps: [
        `The expected count is ${n} × ${p}/100 = ${expected} nights.`,
        `The log records ${clear} out of ${n}, a share of ${fraction(clear, n)}.`,
      ],
      why: 'Even an accurate probability model allows the actual count to vary.',
    }
  }),

  tide: problem('island', 'rail', 'name', 'At the landing', (z) => {
    const base = 140 + 5 * (z % 9),
      drop = 2 + ((z * 3) % 7)
    return {
      body: `A tide gauge reads ${base} cm. Over the next ten minutes the water level drops ${drop} cm each minute. Write an expression for the reading in centimetres after t minutes in this interval.`,
      fields: [linear('Reading in cm', 't', -drop, base)],
      hint: 'At t = 0 the reading must be the starting depth. Think about the sign of each change.',
      steps: [
        `Losing ${drop} cm per minute means a change of −${drop}t after t minutes.`,
        `Add that change to the starting reading. The depth is ${base} − ${drop}t.`,
      ],
      why: 'A falling measurement gives a negative rate. The model only describes the stated interval.',
    }
  }),
  chart: problem('island', 'market', 'scale', 'The coastal chart', (z) => {
    const factor = 2 + (z % 4),
      len = 3 + (z % 3),
      target = 7 + ((z * 3) % 5)
    return {
      body: `On the lighthouse chart, ${len} cm represents ${factor * len} km. Your route measures ${target} cm on this chart. How long is the actual route?`,
      fields: [num('Route length', target * factor, 'km')],
      hint: 'What distance does a single centimetre represent?',
      steps: [
        `One chart centimetre represents ${len * factor} ÷ ${len} = ${factor} km.`,
        `The route measures ${target} cm, so it represents ${target} × ${factor} = ${target * factor} km.`,
      ],
      why: 'Every measured length uses the same scale factor.',
    }
  }),
  signals: problem('island', 'festival', 'tickets', 'Signals at sea', (z) => {
    const both = 2 + (z % 3),
      red = both + 3 + (z % 4),
      flash = both + 4 + ((z * 2) % 5),
      lit = red + flash - both,
      n = lit + 5 + (z % 6)
    return {
      body: `Of ${n} buoys, ${red} are red and ${flash} flash at night. Exactly ${both} are red and flash. Pick one buoy uniformly for inspection. What is the probability it is red, flashes, or both?`,
      fields: [
        chance('Inspection probability', lit, n, [
          [(red + flash) / n, 'Count each buoy once, even if it has two features.'],
        ]),
      ],
      hint: 'Which buoys show up on both lists?',
      steps: [
        `Adding the list sizes gives ${red + flash}. This counts ${both} buoys twice.`,
        `Remove one copy of each shared buoy. ${lit} out of ${n} qualify, with probability ${fraction(lit, n)}.`,
      ],
      why: 'One buoy can have both properties. One inspection can pick it only once.',
    }
  }),
  boats: problem('island', 'rail', 'cross', 'Two crews', (z) => {
    const slow = 4 + (z % 4),
      extra = 2 + ((z * 3) % 4),
      hours = 2 + (z % 3),
      lead = extra * hours
    return {
      body: `A survey boat is ${lead} km ahead. Both boats follow the same long route at constant speeds. The survey boat moves at ${slow} km/h, and the supply boat behind it travels at ${slow + extra} km/h. How long until they draw level?`,
      fields: [
        num('Time from now', hours, 'hours', {
          traps: [[lead / (slow + extra), 'The survey boat is still moving. Track the shrinking gap.']],
        }),
      ],
      hint: 'How much of the lead disappears each hour?',
      steps: [
        `The supply boat gains ${slow + extra} − ${slow} = ${extra} km every hour.`,
        `The ${lead} km lead vanishes in ${lead} ÷ ${extra} = ${hours} hours.`,
      ],
      why: `They meet ${hours * (slow + extra)} km from the supply boat’s starting point. Both distance rules give this same value.`,
    }
  }),
  crates: problem('island', 'market', 'rates', 'Load the supply boat', (z) => {
    const size = 5 + (z % 5),
      k = 3 + (z % 5),
      extra = 1 + (z % (size - 1)),
      need = size * k + extra
    return {
      body: `The station needs ${need} spare lamps. A sealed crate holds ${size} lamps and you must order whole crates. Find the smallest order and the number of spare lamps beyond the request.`,
      fields: [
        num('Crates', k + 1, 'crates', {
          traps: [[k, `This only delivers ${k * size} lamps. Check the request again.`]],
        }),
        num('Extra lamps', size - extra, 'lamps'),
      ],
      hint: 'Decide whether the last few lamps will need their own crate.',
      steps: [
        `${k} crates deliver ${k * size} lamps, which falls ${extra} short. Order ${k + 1} crates.`,
        `The delivery has ${(k + 1) * size} lamps. Subtract ${need} to find ${size - extra} extra.`,
      ],
      why: 'Rounding up is appropriate when every lamp is required and the package size is fixed.',
    }
  }),
  spares: problem('island', 'festival', 'bag', 'The beacon inspection', (z) => {
    const old = 3 + (z % 4),
      fresh = 4 + ((z * 3) % 5),
      total = old + fresh
    return {
      body: `A case contains ${old} used batteries and ${fresh} new ones. A technician picks two distinct batteries uniformly at random. What is the probability both are new? Explain what changes after a new one is picked first.`,
      fields: [
        chance('Two new batteries', fresh * (fresh - 1), total * (total - 1), [
          [
            (fresh / total) ** 2,
            'That keeps the original mix for both picks. One battery has left the case.',
          ],
        ]),
        explain(
          'Explain the second pick',
          'One fewer new battery remains, and the total is also down by one.',
        ),
      ],
      hint: 'Picture the contents of the case after one new battery is set aside.',
      steps: [
        `The first pick has chance ${fresh}/${total} of being new. After that success, ${fresh - 1} new ones remain among ${total - 1} batteries.`,
        `Multiply along this path. ${fresh}/${total} × ${fresh - 1}/${total - 1} = ${fraction(fresh * (fresh - 1), total * (total - 1))}.`,
      ],
      why: 'A second pick from a changed supply requires a new denominator.',
    }
  }),

  queue: problem('park', 'rail', 'limits', 'The entry gates', (z) => {
    const slow = 5 + (z % 5),
      extra = 2 + (z % 4),
      tie = 4 + ((z * 3) % 7),
      lead = tie * extra
    return {
      body: `Gate A has admitted ${lead} people. Gate B has just opened. From now on A admits ${slow} people at the end of each minute and B admits ${slow + extra}. After how many whole minutes will B first have admitted more people in total?`,
      fields: [
        num('Minutes from now', tie + 1, 'minutes', {
          traps: [[tie, 'The counts are equal then. When does B move ahead?']],
        }),
      ],
      hint: 'Find when the counts are equal, then return to the exact wording of the question.',
      steps: [
        `B gains ${extra} people per minute. Closing the ${lead}-person gap takes ${tie} minutes.`,
        `At that time both have admitted ${tie * (slow + extra)} people. B first takes the lead one minute later, at ${tie + 1} minutes.`,
      ],
      why: 'A tie satisfies equality. Getting ahead requires a strict inequality.',
    }
  }),
  rental: problem('park', 'market', 'discount', 'The equipment quote', (z) => {
    const price = 100 * (2 + (z % 8)),
      p = pick([10, 20, 30, 40], z),
      lower = (price * (100 - p)) / 100,
      final = (lower * (100 + p)) / 100
    return {
      body: `The sound crew quotes ${money(price)}. You get a ${p}% discount, then pay a last-minute surcharge of ${p}% on the reduced amount. What will the crew bill you?`,
      fields: [
        num('Final bill', final, '$', {
          traps: [[price, 'Which amount is used to calculate the surcharge?']],
        }),
      ],
      hint: 'Write down the price after the first change before finding the second.',
      steps: [
        `The discount takes ${money(price - lower)} off, leaving ${money(lower)}.`,
        `The surcharge adds ${money(final - lower)} to that smaller amount. The bill is ${money(final)}.`,
      ],
      why: 'Equal percentage changes in opposite directions use different starting amounts.',
    }
  }),
  song: problem('park', 'festival', 'badges', 'The opening act', (z) => {
    const singers = 3 + (z % 5),
      songs = 4 + ((z * 3) % 5)
    return {
      body: `A computer picks one of ${singers} singers uniformly, then independently picks one of ${songs} songs uniformly. Mira is one of the singers and “June” is on the list. What is the chance that Mira sings “June”?`,
      fields: [chance('Chance of this pairing', 1, singers * songs)],
      hint: 'Count how many different opening acts could appear on the program.',
      steps: [
        `Every singer can get any of the ${songs} songs. There are ${singers} × ${songs} = ${singers * songs} pairs.`,
        `With uniform, independent choices all pairs have the same chance. One is Mira singing “June”, so the chance is 1/${singers * songs}.`,
      ],
      why: 'Independence means that choosing the singer leaves the song probabilities unchanged.',
    }
  }),
  printing: problem('park', 'rail', 'call', 'The poster order', (z) => {
    const fee = 8 + (z % 7),
      rate = 3 + ((z * 3) % 5),
      flat = fee + 5 + ((z * 7) % 18),
      first = fee + rate * 2,
      second = fee + rate * 5,
      qty = 7 + ((z * 5) % 6),
      A = fee + qty * rate,
      B = flat + qty * (rate - 2)
    // Avoid a tie so the single choice is always well defined.
    const adjusted = B === A ? flat + 1 : flat,
      actual = adjusted + qty * (rate - 2),
      winner = A < actual ? 'A' : 'B'
    return {
      body: `Printer A charges a setup fee plus a constant price per poster. Two cost ${money(first)} and five cost ${money(second)}. Printer B charges ${money(adjusted)} plus ${money(rate - 2)} per poster. Which printer costs less for ${qty} posters, and how much would you save?`,
      fields: [
        phrase('Printer', winner, 'Printer ' + winner),
        num('Savings', Math.abs(A - actual), '$'),
      ],
      hint: 'Use the two invoices from A to find the cost of three additional posters.',
      steps: [
        `A charges (${money(second)} − ${money(first)}) ÷ 3 = ${money(rate)} per poster. The setup fee is ${money(first)} − 2 × ${money(rate)} = ${money(fee)}.`,
        `For ${qty} posters, A costs ${money(A)} and B costs ${money(actual)}. Choose ${winner} and save ${money(Math.abs(A - actual))}.`,
      ],
      why: 'Compare full bills for the quantity you need. A lower unit cost can come with a higher setup fee.',
    }
  }),
  drinks: problem('park', 'market', 'fair', 'Refill station', (z) => {
    const equal = 4 + (z % 4),
      people = equal * (7 + (z % 6)) + 1 + (z % (equal - 1)),
      size = 250 * equal,
      bottles = Math.ceil(people / equal)
    return {
      body: `At the break, ${people} guests each want a 250 mL cup of lemonade. Bottles hold ${size} mL each. You can pour freely between cups without spilling. What is the smallest number of whole bottles to open, and how much lemonade will remain?`,
      fields: [
        num('Bottles', bottles, 'bottles'),
        num('Left over', size * bottles - 250 * people, 'mL'),
      ],
      hint: 'Compute the total volume needed and compare it with a whole number of bottles.',
      steps: [
        `Serving everyone takes ${people} × 250 = ${people * 250} mL. ${bottles - 1} bottles give just ${size * (bottles - 1)} mL, so open ${bottles}.`,
        `That supplies ${size * bottles} mL. Subtract ${people * 250} to get ${size * bottles - 250 * people} mL left over.`,
      ],
      why: 'The order has to cover the last partially used bottle.',
    }
  }),
  encore: problem('park', 'festival', 'booth', 'The encore', (z) => {
    const n = 3 + (z % 6),
      wins = 2 * n - 1
    return {
      body: `The band takes two independent audience requests. Each time a random selector chooses uniformly from ${n} songs, including “North Star”. Repeats are allowed. What is the probability of hearing “North Star” at least once?`,
      fields: [
        chance('At least one play', wins, n * n, [
          [
            2 / n,
            'Two winning requests overlap. Adding the individual chances includes that overlap twice.',
          ],
          [(n - 1) ** 2 / (n * n), 'That gives the chance of missing the song both times.'],
        ]),
      ],
      hint: 'Find the one kind of outcome where the audience never hears the song.',
      steps: [
        `One miss has probability ${n - 1}/${n}. Both miss with probability ${(n - 1) ** 2}/${n * n}.`,
        `Subtract from 1. The probability of hearing the song at least once is ${fraction(wins, n * n)}.`,
      ],
      why: 'This includes the double play exactly once.',
    }
  }),
}
export const trips = places.map((place) => ({
  ...place,
  trip: true,
  lessons: [],
  skills: Object.fromEntries(Object.entries(decisions).filter(([, item]) => item.place === place.id)),
}))

export function readyFor(db, spec) {
  return !!db.learning?.tracks?.[spec.course]?.done?.[spec.lesson]
}

export function route(db, trip) {
  const history = db.learning?.trips?.[trip.id]?.skills ?? {}
  const all = Object.keys(trip.skills)
  const available = all.filter((k) => readyFor(db, trip.skills[k]))
  const seen = available.filter((k) => history[k])
  // New settings first, then a second look at errors, then the oldest solved items.
  const groupOf = (k) => (!history[k] ? 0 : history[k].last < 3 ? 1 : 2)
  const candidates = [...available].sort(
    (a, b) => groupOf(a) - groupOf(b) || (history[a]?.at ?? 0) - (history[b]?.at ?? 0),
  )
  const items = []
  while (items.length < 3 && candidates.length) {
    const last = decisions[items.at(-1)]?.course
    const pos = candidates.findIndex(
      (k) => groupOf(k) === groupOf(candidates[0]) && decisions[k].course !== last,
    )
    items.push(...candidates.splice(Math.max(pos, 0), 1))
  }
  return {
    items,
    total: all.length,
    unlocked: available.length,
    seen: seen.length,
    first: seen.filter((k) => history[k].debut === 3).length,
    independent: seen.filter((k) => history[k].last === 3).length,
  }
}

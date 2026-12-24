import { num, phrase, linear, explain, money as $, fmt } from './answers.js'
const pick = (items, z) => items[z % items.length]
const skill = (title, make) => ({ title, make })
const stories = [
  ['rail pass', 'ride', 'rides'],
  ['bike rental', 'hour', 'hours'],
  ['art studio', 'visit', 'visits'],
  ['climbing pass', 'session', 'sessions'],
  ['ferry pass', 'crossing', 'crossings'],
  ['print shop', 'poster', 'posters'],
]
function fare(z, offset = 0) {
  const [place, unit, plural] = pick(stories, z + offset)
  const fee = 3 + ((z * 5 + offset) % 13),
    m = 2 + ((z * 3 + 2 + offset) % 7),
    x = 3 + ((2 * z + offset) % 9)
  const b = fee === m ? fee + 1 : fee
  const bill = b + m * x
  return {
    place,
    unit,
    plural,
    b,
    m,
    x,
    bill,
    terms: `The ${place} charges ${$(b)} up front plus ${$(m)} per ${unit}.`,
  }
}
function offers(z, fraction = false) {
  const [place, unit, plural] = pick(stories, z + 1)
  const m = 1 + (z % 5),
    d = 2 + 2 * (z % 3),
    h = 4 + ((z * 3) % 7),
    a = 4 + ((z * 7) % 13)
  const b = a + d * h + (fraction ? d / 2 : 0)
  return {
    place,
    unit,
    plural,
    low: m,
    high: m + d,
    a,
    b,
    d,
    h,
    first: h + 1,
    at: h + (fraction ? 0.5 : 0),
    terms: `At the ${place} counter, plan A costs ${$(a)} up front plus ${$(m + d)} per ${unit}. Plan B costs ${$(b)} up front plus ${$(m)} per ${unit}.`,
  }
}
const intercept = (b, m) =>
  `The starting fee is ${$(b)}. Each extra unit adds ${$(m)}, so the cost changes by ${$(m)} per step.`
export const equations = {
  id: 'rail',
  title: 'Linear equations',
  subject: 'Mathematics',
  level: 'Beginner',
  time: 30,
  description:
    'Find the best rail pass. Turn prices into equations, trace two lines and discover where they meet.',
  requires: 'You can add, subtract, multiply and divide whole numbers. No algebra needed.',
  finish: 'Compare two offers, find their break-even point and explain which one wins.',
  lessons: [
    {
      id: 'receipt',
      title: 'Read the receipt',
      teaser: 'Separate the starting fee from the cost per ride.',
      lead: 'You’re at the ticket office. Green costs $3 to buy and $4 per ride. Blue costs $15 to buy and $2 per ride. Your friend says Blue is always cheaper. What would you ask before you agree?',
      model: 'fares',
      instruction: 'Try 0 rides, then 1, then 8. Watch which parts of the receipts change.',
      insight:
        'The missing information is how often you’ll ride. Green starts $12 cheaper, but every ride eats $2 of that advantage.',
      skills: ['fixed', 'change', 'total'],
    },
    {
      id: 'name',
      title: 'Name the unknown',
      teaser: 'Translate a story into a table and an expression.',
      lead: 'You could print a receipt for every ride count. A single letter lets you write all those receipts at once.',
      model: 'expression',
      instruction: 'Change r, the number of rides. Find the two amounts that stay fixed in the rule.',
      insight:
        'In 3 + 4r, the 3 is dollars paid once, the 4 is dollars per ride and r counts rides. Multiplication is implied between 4 and r.',
      skills: ['read', 'write', 'recover'],
    },
    {
      id: 'balance',
      title: 'Work backwards',
      teaser: 'Undo the operations on both sides of an equation.',
      lead: 'You find a Green receipt for $31, but the ride count is smudged. The receipt and the rule describe the same amount of money. Keep both sides equal as you uncover the missing count.',
      model: 'balance',
      instruction: 'Step through the solution. Predict what will be left before taking each step.',
      insight:
        'An equation is a balance. Matching operations keep equal amounts equal. To check a solution, put it back in the original story.',
      skills: ['inverse', 'solve', 'diagnose'],
    },
    {
      id: 'cross',
      title: 'Spot the crossing',
      teaser: 'See the same answer in an equation and on a graph.',
      lead: 'The lower fare per ride helps only after enough trips. How many rides make the two passes cost exactly the same?',
      model: 'cross',
      instruction:
        'Trace both lines at the same ride count. Find the point where the two dots coincide.',
      insight:
        'At six rides both passes cost $27. The crossing has two coordinates. The first counts rides, the second gives the common price.',
      skills: ['equal', 'point', 'switch'],
    },
    {
      id: 'limits',
      title: 'Challenge the rule',
      teaser: 'Handle fractional crossings and lines that never meet.',
      lead: 'The next station prices passes differently. A graph can cross between two whole rides, or the lines might never cross at all.',
      model: 'edges',
      instruction:
        'Switch between fare sheets. A dotted line extends the model between real ticket counts.',
      insight:
        'A tie answers a different question from a strict saving. Compare actual whole-number choices, especially near a fractional boundary.',
      skills: ['fraction', 'parallel', 'coincide'],
    },
    {
      id: 'call',
      title: 'Make the call',
      teaser: 'Take the method somewhere new and defend a decision.',
      lead: 'The sign over the counter has disappeared. This time you’ll have to reconstruct the rule from receipts, advise a visitor and challenge a misleading claim.',
      model: 'recap',
      instruction:
        'Before you reveal the checklist, explain how you would compare two prices from scratch.',
      insight:
        'A defensible recommendation includes both formulas, a boundary and a check in the units of the question.',
      skills: ['table', 'transfer', 'report'],
    },
  ],
  skills: {
    fixed: skill('Spot the fixed charge', (z) => {
      const f = fare(z)
      return {
        body: `${f.terms} You pay to sign up, but use zero ${f.plural}. What is the bill?`,
        fields: [
          num('Total charged', f.b, '$', {
            traps: [
              [0, 'Only the repeated part is zero. You still paid to sign up.'],
              [f.m, 'That is the price of one additional ' + f.unit + '.'],
            ],
          }),
        ],
        hint: 'Cross out every charge that depends on using the service.',
        steps: [
          `At zero ${f.plural}, the variable charge is ${$(f.m)} × 0 = $0.`,
          `The ${$(f.b)} sign-up fee still applies. The total is ${$(f.b)}.`,
        ],
        why: 'Testing an input of zero isolates a starting amount.',
      }
    }),
    change: skill('Find the rate of change', (z) => {
      const f = fare(z, 2),
        steps = 3 + (z % 3)
      return {
        body: `${f.terms} You increase your booking from ${f.x} to ${f.x + steps} ${f.plural}. By how much does the cost increase?`,
        fields: [
          num('Extra cost', f.m * steps, '$', {
            traps: [
              [
                f.b + f.m * steps,
                'The sign-up fee was already paid. It cancels when you compare the bills.',
              ],
            ],
          }),
        ],
        hint: 'How many extra units are you using?',
        steps: [
          `${f.x + steps} − ${f.x} = ${steps} extra ${f.plural}.`,
          `The increase is ${steps} × ${$(f.m)} = ${$(steps * f.m)}.`,
          `Check by subtracting the totals. ${$(f.bill + f.m * steps)} − ${$(f.bill)} = ${$(steps * f.m)}.`,
        ],
        why: 'The fixed fee appears in both totals, so it contributes nothing to the change.',
      }
    }),
    total: skill('Build a complete bill', (z) => {
      const f = fare(z, 1)
      return {
        body: `${f.terms} Find the charge for ${f.x} ${f.plural}, including the fee.`,
        fields: [
          num('Total cost', f.bill, '$', {
            traps: [
              [f.m * f.x, 'You found the usage charge. What did you pay up front?'],
              [(f.b + f.m) * f.x, 'The starting fee is paid only once.'],
            ],
          }),
        ],
        hint: 'Write down the one-time amount separately from the repeated part.',
        steps: [
          `${f.x} × ${$(f.m)} = ${$(f.x * f.m)} for usage.`,
          `Add ${$(f.b)} once. ${$(f.x * f.m)} + ${$(f.b)} = ${$(f.bill)}.`,
        ],
        why: intercept(f.b, f.m),
      }
    }),
    read: skill('Read an expression', (z) => {
      const f = fare(z, 4)
      return {
        body: `A bill for x ${f.plural} is ${f.b} + ${f.m}x dollars. Which number tells you how much an extra ${f.unit} costs? What does the other number mean?`,
        fields: [
          num('Cost per extra ' + f.unit, f.m, '$'),
          explain('Explain the other number', `${$(f.b)} is paid once, even at zero ${f.plural}.`),
        ],
        hint: 'Compare a bill for one unit with a bill for zero units.',
        steps: [
          `At x = 0, the bill is ${$(f.b)}. At x = 1, it is ${$(f.b + f.m)}.`,
          `The difference is ${$(f.m)}. Each increment adds another ${$(f.m)}.`,
        ],
        why: 'Your explanation should distinguish a one-time amount from a rate.',
      }
    }),
    write: skill('Write a linear rule', (z) => {
      const f = fare(z, 1)
      return {
        body: `${f.terms} Let x be the number of ${f.plural}. Write one expression for the total cost in dollars.`,
        fields: [linear('Total as an expression in x', 'x', f.m, f.b)],
        hint: 'Which charge must be multiplied by the number of units?',
        steps: [
          `The rate applies x times. This gives ${f.m}x.`,
          `Add the starting fee to get ${f.b} + ${f.m}x.`,
          `A check at x = 2 gives ${$(f.b + 2 * f.m)}.`,
        ],
        why: 'Swapping the order of the two terms is fine. Swapping their roles changes the bill.',
      }
    }),
    recover: skill('Recover a missing fee', (z) => {
      const f = fare(z, 2)
      return {
        body: `Your ${f.place} bill for ${f.x} ${f.plural} is ${$(f.bill)}. Each ${f.unit} costs ${$(f.m)}. What is the fixed fee, and how would you write the bill for x ${f.plural}?`,
        fields: [num('Starting fee', f.b, '$'), linear('Total for x units', 'x', f.m, f.b)],
        hint: 'Remove the known repeated charges first.',
        steps: [
          `Usage costs ${f.x} × ${$(f.m)} = ${$(f.m * f.x)}.`,
          `The fixed amount is ${$(f.bill)} − ${$(f.m * f.x)} = ${$(f.b)}.`,
          `For any x, the cost is ${f.b} + ${f.m}x dollars.`,
        ],
      }
    }),
    inverse: skill('Keep both sides equal', (z) => {
      const f = fare(z, 3)
      return {
        body: `In ${f.b} + ${f.m}x = ${f.bill}, remove the constant on the left. What number remains on the right? Explain why you may do this.`,
        fields: [
          num('Right side after subtracting', f.bill - f.b),
          explain('Reason', `Subtracting ${f.b} from both equal quantities keeps their values equal.`),
        ],
        hint: 'Imagine taking the same weight off two balanced pans.',
        steps: [
          `Subtract ${f.b} from the left to leave ${f.m}x.`,
          `Do the same on the right. ${f.bill} − ${f.b} = ${f.bill - f.b}.`,
          `The new equation is ${f.m}x = ${f.bill - f.b}.`,
        ],
      }
    }),
    solve: skill('Solve and check', (z) => {
      const f = fare(z, 4)
      return {
        body: `${f.terms} Your bill came to ${$(f.bill)}. How many ${f.plural} did you use?`,
        fields: [
          num('Number of ' + f.plural, f.x, f.plural, {
            traps: [
              [f.bill / f.m, 'Take off the starting fee before dividing.'],
              [f.bill - f.b, 'You have found the usage charge, in dollars. Convert it into units.'],
            ],
          }),
        ],
        hint: 'Undo the last charge you added when building the bill.',
        steps: [
          `Set ${f.b} + ${f.m}x = ${f.bill}.`,
          `Subtract ${f.b} on both sides. ${f.m}x = ${f.bill - f.b}.`,
          `Divide both sides by ${f.m} to get x = ${f.x}.`,
          `Check that ${f.b} + ${f.m} × ${f.x} = ${f.bill}.`,
        ],
      }
    }),
    diagnose: skill('Repair a mistaken solution', (z) => {
      const f = fare(z, 1)
      return {
        body: `Sam solves ${f.m}x + ${f.b} = ${f.bill} by dividing ${f.bill} by ${f.m} and then subtracting ${f.b}. Explain the mistake and find x.`,
        fields: [
          num('Correct x', f.x),
          explain(
            'What went wrong?',
            `If you divide first, every term must be divided by ${f.m}, including ${f.b}. Sam left that term unchanged.`,
          ),
        ],
        hint: 'Imagine a fraction bar under the entire left side.',
        steps: [
          `Undo the addition first. ${f.m}x = ${f.bill} − ${f.b} = ${f.bill - f.b}.`,
          `Then divide. x = ${f.bill - f.b} ÷ ${f.m} = ${f.x}.`,
        ],
        why: 'Dividing first can also work if you divide the whole equation.',
      }
    }),
    equal: skill('Solve for a tie', (z) => {
      const f = offers(z)
      return {
        body: `${f.terms} At how many ${f.plural} are the prices equal?`,
        fields: [num('Count at the tie', f.at, f.plural)],
        hint: 'How much extra does B cost at the start? How quickly does it catch up?',
        steps: [
          `Set ${f.a} + ${f.high}x = ${f.b} + ${f.low}x.`,
          `Subtract ${f.low}x and ${f.a} from both sides. ${f.d}x = ${f.b - f.a}.`,
          `Divide to find x = ${f.at}. Both cost ${$(f.a + f.high * f.at)}.`,
        ],
      }
    }),
    point: skill('Read an intersection', (z) => {
      const f = offers(z + 2),
        cost = f.a + f.high * f.at
      return {
        body: `On a graph of price versus quantity, two straight lines follow y = ${f.a} + ${f.high}x and y = ${f.b} + ${f.low}x. Give both coordinates of their intersection.`,
        fields: [num('Quantity x', f.at), num('Price y', cost, '$')],
        hint: 'The same x must give the same y in both rules.',
        steps: [
          `Subtracting the two rules gives ${f.d}x = ${f.b - f.a}. So x = ${f.at}.`,
          `Use either equation. y = ${f.a} + ${f.high} × ${f.at} = ${cost}.`,
          `The intersection is (${f.at}, ${cost}).`,
        ],
      }
    }),
    switch: skill('Separate a tie from a saving', (z) => {
      const f = offers(z + 1)
      return {
        body: `${f.terms} What is the first whole number of ${f.plural} for which B costs strictly less?`,
        fields: [
          num('First count with a saving', f.first, f.plural, {
            traps: [[f.at, 'That is the tie. At what count does B first win?']],
          }),
        ],
        hint: 'The words “strictly less” matter. Compare the prices near the tie.',
        steps: [
          `The extra fee is ${$(f.b - f.a)}. B saves ${$(f.d)} per ${f.unit}.`,
          `${f.b - f.a} ÷ ${f.d} = ${f.at}, which is a tie.`,
          `At ${f.first} ${f.plural}, A costs ${$(f.a + f.high * f.first)} and B costs ${$(f.b + f.low * f.first)}. B is now cheaper.`,
        ],
      }
    }),
    fraction: skill('Choose a whole-number boundary', (z) => {
      const f = offers(z + 3, true)
      return {
        body: `${f.terms} Billing uses whole ${f.plural}. Find the crossing of the lines, then the first actual count for which B is cheaper.`,
        fields: [num('Crossing on the graph', f.at), num('First real count where B wins', f.first)],
        hint: 'Draw a number line around the crossing. Which real purchase falls just to its right?',
        steps: [
          `B starts ${$(f.b - f.a)} higher and catches up at ${$(f.d)} per ${f.unit}.`,
          `The lines cross at ${f.b - f.a} ÷ ${f.d} = ${f.at}.`,
          `At ${f.h}, A is cheaper by ${$(f.d / 2)}. At ${f.first}, B is cheaper by ${$(f.d / 2)}.`,
        ],
        why: 'The mathematical crossing can lie between two allowed choices.',
      }
    }),
    parallel: skill('Reason about equal rates', (z) => {
      const f = offers(z + 1)
      return {
        body: `Plan A costs ${$(f.a)} plus ${$(f.low)} per trip. Plan B costs ${$(f.b)} plus the same ${$(f.low)} per trip. How many points do their lines share, and why?`,
        fields: [
          num('Number of intersections', 0),
          explain(
            'Explain the gap',
            `Both totals increase by the same amount, so the initial ${$(f.b - f.a)} difference never closes.`,
          ),
        ],
        checkpoint: num('How much more does B cost after 5 trips?', f.b - f.a, '$', {
          help: 'Subtract the starting fees. The cost of five trips is the same for both.',
        }),
        hint: 'What happens when you remove the variable part from both rules?',
        steps: [
          `Set ${f.a} + ${f.low}x = ${f.b} + ${f.low}x.`,
          `Subtract ${f.low}x. That would require ${f.a} = ${f.b}, which is impossible.`,
        ],
        why: 'Two different starting values with the same rate give parallel lines.',
      }
    }),
    coincide: skill('Spot equivalent rules', (z) => {
      const a = 2 + (z % 4),
        b = 3 + (z % 6)
      return {
        body: `Two rules are y = ${a}(x + ${b}) and y = ${a}x + ${a * b}. How many real x-values give equal results? Explain your reasoning.`,
        fields: [
          phrase(
            'Number of solutions',
            'Infinitely many',
            'infinite',
            'all',
            'infinity',
            'all real numbers',
            'every value',
            '∞',
            'all real values',
            'every real number',
          ),
          explain(
            'Show the relationship',
            `Distributing ${a} gives ${a}x + ${a * b}, so both expressions describe the same line.`,
          ),
        ],
        checkpoint: num('What value do both rules give at x = 2?', a * (b + 2), '', {
          help: `Replace x by 2. Add ${b} first, then multiply by ${a}.`,
          reason: `At x = 2, both give ${a} × (2 + ${b}) = ${a * (2 + b)}. One example checks the arithmetic. Expanding proves it for every x.`,
        }),
        hint: 'Expand the brackets before attempting to isolate x.',
        steps: [
          `Multiply each term in the parentheses by ${a}.`,
          `The two sides become identical, so any real x works.`,
        ],
        why: 'An identity holds everywhere in its domain.',
      }
    }),
    table: skill('Reconstruct a hidden price list', (z) => {
      const f = fare(z, 1),
        add = 3 + (z % 3)
      return {
        body: `The ${f.place} has a fixed fee and a constant rate. You pay ${$(f.bill)} for ${f.x} ${f.plural} and ${$(f.bill + f.m * add)} for ${f.x + add} ${f.plural}. Recover its pricing rule.`,
        fields: [
          num('Charge per ' + f.unit, f.m, '$'),
          num('Fixed fee', f.b, '$'),
          linear('Price for x units', 'x', f.m, f.b),
        ],
        hint: 'Compare the increase in total price with the increase in usage.',
        steps: [
          `The cost rises by ${$(f.m * add)} for ${add} more ${f.plural}.`,
          `${f.m * add} ÷ ${add} = ${f.m} dollars per ${f.unit}.`,
          `The fixed fee is ${$(f.bill)} − ${f.x} × ${$(f.m)} = ${$(f.b)}.`,
          `The price in dollars is ${f.b} + ${f.m}x.`,
        ],
      }
    }),
    transfer: skill('Compare two unseen offers', (z) => {
      const f = offers(z + 4, z % 2 === 0)
      return {
        body: `A community workshop offers two plans. The first is ${$(f.a)} to join and ${$(f.high)} per class. The other is ${$(f.b)} to join and ${$(f.low)} per class. At what whole class count does the second become strictly cheaper? Use x for classes.`,
        fields: [
          linear('First plan', 'x', f.high, f.a),
          linear('Second plan', 'x', f.low, f.b),
          num('First class count with a saving', f.first),
        ],
        hint: 'Compare the difference at sign-up with the saving per class.',
        steps: [
          `The plans cost ${f.a} + ${f.high}x and ${f.b} + ${f.low}x dollars.`,
          `The second plan catches up when ${f.d}x = ${f.b - f.a}. Thus x = ${f.at}.`,
          `At ${f.first - 1} classes, the second plan is ${f.at === f.h ? 'tied' : 'more expensive'}. At ${f.first} it costs ${$(f.b + f.low * f.first)} instead of ${$(f.a + f.high * f.first)}.`,
        ],
      }
    }),
    report: skill('Defend a recommendation', (z) => {
      const fee = 3 + (z % 8),
        base = fee + 12 + (z % 5) * 2,
        r = 2 + (z % 3),
        tie = (base - fee) / 2
      return {
        body: `Back at the station, Green is ${$(fee)} plus ${$(r + 2)} per ride. Blue is ${$(base)} plus ${$(r)} per ride. Your friend still thinks Blue is always cheaper. Give a recommendation for ${tie - 2} rides and ${tie + 3} rides and explain when it changes.`,
        fields: [
          phrase('At ' + (tie - 2) + ' rides', 'Green', 'green pass', 'the green pass'),
          phrase('At ' + (tie + 3) + ' rides', 'Blue', 'blue pass', 'the blue pass'),
          explain(
            'Defend your decision',
            `Green starts ${$(base - fee)} cheaper. Blue closes the gap by $2 per ride. They tie at ${tie} rides. Green wins below that count and Blue wins above it.`,
          ),
        ],
        checkpoint: num('At how many rides do the passes tie?', tie, 'rides', {
          help: 'Find the difference between the fees. Divide by the saving on each ride.',
        }),
        hint: 'Test both sides of the point where the totals agree.',
        steps: [tie - 2, tie, tie + 3].map(
          (n) => `${n} rides → Green ${$(fee + n * (r + 2))}, Blue ${$(base + n * r)}.`,
        ),
        why: 'You’ve turned a pricing decision into two equations, found the crossing and checked the recommendation.',
      }
    }),
  },
}

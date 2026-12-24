import { diagramNote } from './recall-art.js'

// A short transfer problem for an idea that the lesson's other prompts
// do not exercise directly. Keep the reason on the answer side.
function fill(text, note) {
  return { type: 'cloze', text: text.replace(/\[([^\]]+)\]/g, '{{c1::$1}}'), note, together: false }
}
const practice = {
  rail: {
    recover: fill(
      'A gym charges a fixed fee plus $3 per visit. Five visits cost $24. The fixed fee is [$9].',
      'Five visits use $15 of the total. The remaining $9 is the starting fee.',
    ),
    diagnose: fill(
      'To divide 4x + 12 = 28 by 4, the left side becomes [x + 3].',
      'Divide every term by 4. The right side becomes 7, so the equivalent equation is x + 3 = 7.',
    ),
    switch: fill(
      'A and B tie after 8 rides. Each further ride costs $1 less with B. The first whole ride count where B is cheaper is [9].',
      'At the tie, both plans still cost the same. B saves its first dollar on ride 9.',
    ),
  },
  market: {
    factor: fill(
      'A recipe uses 200 mL juice for 300 mL water. With 450 mL water, keep the taste by using [300 mL] juice.',
      'The water amount grew by a factor of 1.5. Multiply the juice amount by 1.5 as well.',
    ),
    amount: fill(
      'In a 300 mL drink that is 15% juice, the juice volume is [45 mL].',
      'Ten percent of 300 mL is 30 mL. Another five percent adds 15 mL.',
    ),
    order: fill(
      'A stall needs 3.2 litres of juice. It buys whole 750 mL bottles. The minimum order is [5] bottles.',
      'Four bottles hold 3,000 mL, short of 3,200 mL. Five bottles hold 3,750 mL.',
    ),
  },
  festival: {
    cascade: fill(
      'Two independent spinners land on gold with chances 1/3 and 3/5. The chance both hit gold is [1/5] in lowest terms.',
      'Independence lets you multiply the shares. The product is 3/15, or 1/5.',
    ),
    different: fill(
      'A bag has 2 red and 2 blue tokens. Draw two at random without replacement. The chance of different colours is [2/3] in lowest terms.',
      'After either first colour, two of the three remaining tokens have the other colour.',
    ),
    build: fill(
      'A fair wheel has 20 equal sectors. For a 3/5 chance of gold, paint [12] sectors gold.',
      'Each fifth is four sectors. Three fifths takes 3 × 4 = 12 sectors.',
    ),
    choose: fill(
      'A fair wheel wins on 3 of 5 equal sectors. Another wins on 7 of 10. The better chance is higher by [1/10] as a fraction.',
      'Write 3/5 as 6/10 before subtracting. The gap is one winning sector per ten equal sectors.',
    ),
  },
  'rail-intermediate': {
    origin: fill(
      'A delivery costs $19 for 4 km at $3 per km plus a flat fee. The flat fee is [$7].',
      'Four kilometres cost $12. Subtract that amount from $19 to find the charge at zero distance.',
    ),
    zero: fill(
      'A 36 L tank loses 4 L per hour. At a constant rate it reaches zero after [9] hours.',
      'Set the remaining amount 36 − 4t equal to zero, then divide 36 by 4.',
    ),
    fractional: fill(
      'Multiply every term of x/2 + 3 = 8 by 2. The new left side is [x + 6].',
      'Doubling clears the denominator and doubles the constant. The right side becomes 16.',
    ),
    brackets: fill(
      'Four identical lunches, each with a $2 drink, cost $36 together. One lunch without the drink costs [$7].',
      'Each complete meal costs $9. Subtract the $2 drink from that one meal.',
    ),
    oppose: diagramNote('meeting'),
    floor: fill(
      'A coach holds 12 passengers. With 37 passengers, the fewest coaches needed is [4].',
      'Three coaches fit 36 people. The last passenger needs another coach.',
    ),
  },
  'rail-hard': {
    substitute: fill(
      'There are 9 vehicles. If b of them are bikes, the number of other vehicles is [9 − b].',
      'The two counts add to 9. This expression replaces the second unknown in a wheel-count equation.',
    ),
    scale: fill(
      'To eliminate 6y using 2x + 3y = 11, double this equation. Its new right side is [22].',
      'Doubling gives 4x + 6y = 22. Scale the total along with both coefficients.',
    ),
    consistent: fill(
      'If x + 2y = 7, the only compatible total for 3x + 6y is [21].',
      'All quantities tripled. A different total would contradict the first receipt.',
    ),
    invert: fill(
      'Parking costs $4 per hour for the first 3 hours, then $2 per hour. A bill of $18 covers [6] hours.',
      'The first three hours use $12. The remaining $6 buys three more hours.',
    ),
    strict: diagramNote('window'),
    capacity: fill(
      'There are 24 seats and 3 must stay empty. At $5 net per occupied seat, the highest net total is [$105].',
      'Only 21 seats can earn money. Multiply that binding limit by $5 per seat.',
    ),
  },
  'market-intermediate': {
    freight: fill(
      'Six identical bags cost $24 in total before a $6 delivery fee. The delivered cost per bag is [$5].',
      'Spread the one-time fee over the whole order. Divide $30 by six bags.',
    ),
    gross: fill(
      'After trimming, 80% of each shipment is usable. To get 12 kg usable, order [15 kg].',
      'The usable amount is 0.8 times the shipment. Divide 12 by 0.8 to recover the shipment.',
    ),
    inclusive: fill(
      'A $66 invoice includes a 10% fee on the base price. The fee is [$6].',
      'The invoice is 110% of the base. Divide $66 by 1.10, then subtract the $60 base.',
    ),
    factor: fill(
      'A price multiplier of 0.88 represents a decrease of [12%].',
      'The price retains 88% of its starting value. The missing 12% is the reduction.',
    ),
    relative: diagramNote('growth'),
    target: fill(
      'A stand keeps $3 per cup before a $12 stall fee. To earn $30 profit it must sell [14] cups.',
      'The cups must contribute $12 + $30 = $42. Each cup contributes $3.',
    ),
  },
  'market-hard': {
    recipe: diagramNote('blend'),
    water: fill(
      'A drink holds 1 L of pure juice in 4 L total. To dilute it to 20% juice, add [1 L] of water.',
      'One litre must be one fifth of the final 5 L. Only the extra litre is added.',
    ),
    retention: fill(
      'Two identical drain-and-refill rounds leave 64% of the original liquid. Each round kept [80%].',
      'The retained share multiplies twice. The positive square root of 0.64 is 0.8.',
    ),
    missing: fill(
      'There were 18 buyers among 80 visitors. Stall A had 8 buyers among 30. All others visited B only. B’s buyer rate was [20%].',
      'Subtract the counts first. B had 10 buyers among 50 visitors, or one fifth.',
    ),
    pricing: fill(
      'An item costs $36. For a gross margin of 25% of selling price, charge [$48].',
      'Cost is 75% of selling price. Divide $36 by 0.75. The $12 difference is 25% of $48.',
    ),
    promo: fill(
      'After fees and production a sale contributes $4. A campaign costs $50. It first covers its cost at [13] sales.',
      'Twelve sales pay $48. The next whole sale raises the contribution to $52.',
    ),
  },
  'festival-intermediate': {
    reverse: fill(
      'Among 10 gold and 20 blue badges, 4 gold badges show stars. Given a badge is gold, its chance of a star is [2/5] in lowest terms.',
      'The clue narrows the group to 10 gold badges. Four of those ten carry a star.',
    ),
    total: diagramNote('twoPaths'),
    same: fill(
      'There are 3 red and 2 blue tickets. A random unordered pair has [4] possible same-colour combinations.',
      'The three red tickets form three different pairs. The two blue ones form one more.',
    ),
    any: fill(
      'Two independent spins each win with probability 1/3. The chance of at least one win is [5/9] as a fraction.',
      'Both lose with probability (2/3)² = 4/9. Every remaining outcome has a win.',
    ),
    joint: fill(
      'Of 60 equally likely badges, 1/3 are red and 1/4 show a moon. If the traits are independent, [5] show both.',
      'Multiply the shares, then multiply by 60. Independence gives a joint share of 1/12.',
    ),
    net: fill(
      'Each $3 play pays a $10 prize with chance 1/5 and zero otherwise. Expected income for the booth per play is [$1].',
      'The booth collects $3 each time and pays an average of $2 in prizes.',
    ),
  },
  'festival-hard': {
    base: diagramNote('falseFlags'),
    infer: fill(
      'Gate A wins 60% of the time, B wins 20%. If the overall chance is 30%, the share using A is [25%].',
      'The combined rate lies 10 points above B on a 40-point gap. The weight on A is 10/40.',
    ),
    twice: fill(
      'In four plays, exactly two wins can occupy [6] different pairs of positions.',
      'There are four choices for the first marked position and three for the other. Divide by two because the same pair was counted in both orders.',
    ),
    ordered: fill(
      'Of 5 gold and 4 blue tokens, the first drawn was gold and stayed out. The chance the next is gold is [1/2] in lowest terms.',
      'Four gold tokens remain among eight. The first position is already known.',
    ),
    mean: fill(
      'Each independent try costs $2 and wins with probability 1/5. The mean cost through the first win is [$10].',
      'A mean of five tries includes the winning try. Multiply by the $2 cost of each try.',
    ),
    cap: fill(
      'Each play collects $5 and pays one prize with probability 1/4. For at least $2 expected profit, the largest prize is [$12].',
      'At most $3 per play can go to expected payout. The prize is paid one time in four on average, so divide $3 by 1/4.',
    ),
  },
}

// Some Beginner ideas share a linked note. A recommendation always selects
// the complete group and never selects the same group twice.
const match = {
  rail: {
    fixed: 'bill',
    change: 'extra',
    total: 'bill',
    read: 'terms',
    write: 'rule',
    inverse: 'why',
    solve: 'undo',
    equal: 'graph',
    point: 'coordinates',
    fraction: 'switch',
    parallel: 'parallel',
    coincide: 'parallel',
    table: 'reconstruct',
    transfer: 'choice',
    report: 'choice',
  },
  market: {
    whole: 'mix',
    ratio: 'reverse',
    fraction: 'mix',
    split: 'pitcher',
    repair: 'add',
    unit: 'unit',
    compare: 'unit',
    packs: 'packs',
    convert: 'share',
    undo: 'recover',
    sale: 'prices',
    original: 'reverse',
    bounce: 'prices',
    pitch: 'revenue',
    claim: 'replace',
  },
  festival: {
    share: 'count',
    labels: 'assumption',
    miss: 'complement',
    intersection: 'distinct',
    union: 'distinct',
    grid: 'pairs',
    exact: 'pairs',
    remaining: 'path',
    twice: 'replacement',
    expect: 'compare',
    observed: 'compare',
    streak: 'streak',
    onePlus: 'any',
    design: 'stock',
  },
}
export const focusedId = (c, skill) =>
  practice[c.id]?.[skill] ? 'apply-' + skill : (match[c.id]?.[skill] ?? 'rule')
export const extraNotes = (c, l) =>
  Object.fromEntries(
    l.skills.filter((k) => practice[c.id]?.[k]).map((k) => [focusedId(c, k), practice[c.id][k]]),
  )

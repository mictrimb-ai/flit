import { num, phrase, explain } from './answers.js'

function gcd(a, b) {
  while (b) [a, b] = [b, a % b]
  return a
}
export function fraction(a, b) {
  const g = gcd(a, b)
  return b === g ? String(a / g) : `${a / g}/${b / g}`
}
const probability = (label, a, b, traps = []) => num(label, a / b, '', { answer: fraction(a, b), traps })
const skill = (title, make) => ({ title, make })
const pick = (arr, i) => arr[i % arr.length]
function wheel(z) {
  const n = 8 + (z % 7),
    gold = 2 + ((z * 3 + 1) % (n - 3))
  return {
    n,
    gold,
    blue: n - gold,
    setup: `A fair spinner has ${n} equal sectors. ${gold} are gold and the rest are blue.`,
  }
}
function tokens(z) {
  const stars = 3 + (z % 5),
    moons = 2 + ((z * 3) % 7)
  return {
    stars,
    moons,
    n: stars + moons,
    setup: `A bag holds ${stars} stars and ${moons} moons. Draw two tokens at random, one after the other, mixing before each draw.`,
  }
}
const series = (limit, m) => Array.from({ length: Math.floor(limit / m) }, (_, i) => m * (i + 1))
const special = (z) => {
  const n = 12 + (z % 5) * 2,
    k = pick([3, 5, 3, 4], z),
    a = series(n, 2),
    b = series(n, k),
    both = b.filter((v) => v % 2 === 0)
  return {
    n,
    k,
    a,
    b,
    both,
    setup: `A ticket is chosen at random from tickets numbered 1 to ${n}. Every ticket has the same chance.`,
  }
}
const context = (z) => pick(['badges', 'lanterns', 'pennants', 'postcards'], z)
export const probabilityCourse = {
  id: 'festival',
  title: 'Probability',
  subject: 'Mathematics',
  level: 'Beginner',
  time: 40,
  description:
    'Design a booth for the lantern fair. Spin a wheel, trace possible outcomes and test a prediction over 1,000 draws.',
  requires:
    'You can multiply fractions and read a percentage. Enter exact chances as fractions, such as 2/7.',
  finish:
    'Build a simple probability model, test it against observations and explain when one draw changes the next.',
  lessons: [
    {
      id: 'wheel',
      title: 'A spin at sunset',
      teaser: 'Decide which outcomes are equally likely.',
      model: 'spinner',
      range: [1, 9],
      trial: true,
      lead: 'The fair opens at dusk. A wheel has ten equal sectors, with one small prize for gold. A visitor sees two colours and guesses the chance of gold is one half. Is that enough information?',
      instruction:
        'Set three gold sectors. Predict what might happen, then spin a few times. Change the wheel until the two colours are equally likely.',
      insight:
        'The wheel is fair across individual sectors. Count the sectors you want and divide by the total. Three gold sectors out of ten give a probability of 3/10, or 30%. A single spin still lands on just one sector.',
      skills: ['share', 'labels', 'build'],
    },
    {
      id: 'tickets',
      title: 'Only count a ticket once',
      teaser: 'Separate “and”, “or” and the chance of a miss.',
      model: 'tickets',
      range: [0, 3],
      lead: 'Tickets 1 through 12 are equally likely. A new rule offers one prize if your ticket is even or a multiple of three. Does a six win twice?',
      instruction:
        'Predict the highlighted numbers for each rule. Switch from “Both” to “Either” and look at tickets 6 and 12.',
      insight:
        '“Both” means the intersection. “Either” includes any ticket satisfying at least one rule. When adding the two counts, subtract the shared tickets once. The probability of a miss is 1 minus the chance of a win.',
      skills: ['miss', 'intersection', 'union'],
    },
    {
      id: 'badges',
      title: 'Map every possible badge',
      teaser: 'Find a path through two independent choices.',
      model: 'badges',
      range: [0, 3],
      lead: 'A machine gives each visitor one badge. It selects one of three colours uniformly and independently selects a star or a moon with equal probability. Can you tell how many different badges the machine can make?',
      instruction:
        'Use the grid to count all possible pairs. Try a single colour, then a single symbol, then require both.',
      insight:
        'There are 3 × 2 = 6 equally likely pairs. Each colour has two possible symbols. The probability of gold and star is 1/3 × 1/2 = 1/6. Independence means learning the colour leaves the symbol probabilities unchanged.',
      skills: ['grid', 'exact', 'cascade'],
    },
    {
      id: 'bag',
      title: 'Put it back or keep it?',
      teaser: 'Follow how the first draw can change the second.',
      model: 'bag',
      range: [0, 1],
      lead: 'Your booth has three star tokens and two moons. A prize needs two stars in a row. After the first star, compare returning it to the bag with keeping it out.',
      instruction:
        'Switch the rule. Watch the remaining stars and total tokens. Multiply the chances along the path to two stars.',
      insight:
        'With replacement and a fresh mix, a second star still has chance 3/5. Without replacement, after one star the chance falls to 2/4. The path rule still works. Multiply the first chance by the second chance given the first result.',
      skills: ['remaining', 'twice', 'different'],
    },
    {
      id: 'trials',
      title: 'Try it a thousand times',
      teaser: 'Compare a prediction with the results you actually see.',
      model: 'trials',
      range: [0, 3],
      trial: true,
      lead: 'Three of ten tokens are gold. After each draw the token goes back and the bag is mixed again. If 30% of the tokens are gold, should ten draws always include three gold results?',
      instruction:
        'Predict how many of the first 10 draws will be gold. Compare 10 draws with 1,000. How often do sets of 10 give exactly 3 gold?',
      insight:
        'Expected count is the number of trials times the chance per trial. The observed share is the actual count divided by trials. Larger independent samples tend to have less variation in the share. A longer run can still drift farther from 30% along the way.',
      skills: ['expect', 'observed', 'streak'],
    },
    {
      id: 'booth',
      title: 'Choose the closing attraction',
      teaser: 'Test a promise, compare rules and design a fair draw.',
      model: 'festivalFinal',
      range: [0, 3],
      lead: 'It’s time to choose a closing attraction. The organisers want a clear explanation of who wins, how often, and what the prize desk should expect.',
      instruction:
        'Explain your plan before revealing each step. For “at least one”, try finding the chance of no wins first.',
      insight:
        'For two independent plays, multiply the two miss probabilities and subtract that product from 1 to find the chance of at least one win. Expected counts help with planning, but actual demand may fall above or below them.',
      skills: ['choose', 'onePlus', 'design'],
    },
  ],
  skills: {
    share: skill('Find the chance of gold', (z) => {
      const { n, gold, blue, setup } = wheel(z)
      return {
        body: setup + ' What is the probability of gold on one spin? Give an exact fraction.',
        fields: [
          probability('Chance of gold', gold, n, [
            [gold / blue, 'The denominator must include gold sectors too.'],
          ]),
        ],
        hint: 'Each sector is one equally likely outcome.',
        steps: [
          `There are ${gold} winning sectors among ${n} positions.`,
          `The probability is ${gold}/${n}, which simplifies to ${fraction(gold, n)}.`,
        ],
      }
    }),
    labels: skill('Challenge a fifty-fifty claim', (z) => {
      const n = 10 + 2 * (z % 5),
        a = 2 + (z % 3)
      return {
        body: `A spinner has ${n} equal sectors. ${a} are red, the rest green. Kim says the chance of green is 1/2 because there are two colours. Find the chance and explain the error.`,
        fields: [
          probability('Chance of green', n - a, n),
          explain(
            'Why does the colour count mislead?',
            `Each sector is equally likely. Green covers ${n - a} sectors and red covers only ${a}, so the two colours have different chances.`,
          ),
        ],
        hint: 'What does the wheel select uniformly?',
        steps: [
          `There are ${n} − ${a} = ${n - a} green sectors.`,
          `The probability is ${fraction(n - a, n)}. More than half of the sectors are green.`,
        ],
      }
    }),
    build: skill('Design a spinner', (z) => {
      const den = pick([5, 4, 7, 8, 6], z),
        numr = pick([2, 3, 3, 5, 1], z),
        k = 2 + (z % 4)
      return {
        body: `A fair spinner has ${k * den} equal sectors. How many must be gold to give a chance of ${numr}/${den} on one spin?`,
        fields: [num('Gold sectors', k * numr, 'sectors')],
        hint: 'What factor scales the denominator to the size of the wheel?',
        steps: [
          `The wheel is ${k} times as large as the denominator ${den}.`,
          `Scale the numerator as well. ${numr} × ${k} = ${k * numr} gold sectors.`,
        ],
      }
    }),
    miss: skill('Use the complement', (z) => {
      const { n, blue, gold, setup } = wheel(z + 3)
      return {
        body: setup + ' You win on blue. What is the probability of no prize?',
        fields: [
          probability('Chance of a miss', gold, n, [[blue / n, 'That is the chance of winning.']]),
        ],
        hint: 'Winning and missing cover every possible outcome once.',
        steps: [
          `Blue occupies ${blue} of the ${n} sectors.`,
          `Subtract that share from 1. The chance of no prize is 1 − ${blue}/${n} = ${fraction(gold, n)}.`,
        ],
      }
    }),
    intersection: skill('Find the overlap', (z) => {
      const { n, k, both, setup } = special(z)
      return {
        body: `${setup} What is the chance the number is both even and a multiple of ${k}?`,
        fields: [probability('Chance of both', both.length, n)],
        hint: 'List multiples of ' + k + ' first, then check which are even.',
        steps: [
          `The multiples of ${k} are ${series(n, k).join(', ')}.`,
          `Those meeting both rules are ${both.join(', ')}. The chance is ${fraction(both.length, n)}.`,
        ],
      }
    }),
    union: skill('Combine two ways to win', (z) => {
      const { n, k, a, b, both, setup } = special(z + 1),
        w = a.length + b.length - both.length
      return {
        body: `${setup} You win one prize for an even number or a multiple of ${k}, including numbers satisfying both. What is the chance of winning?`,
        fields: [
          probability('Chance of a prize', w, n, [
            [
              (a.length + b.length) / n,
              'Some tickets were counted twice. Remove one copy of each shared number.',
            ],
          ]),
        ],
        hint: 'Make one list for each rule. Which numbers occur in both?',
        steps: [
          `There are ${a.length} even numbers and ${b.length} multiples of ${k}.`,
          `The overlap is ${both.join(', ')}. Count ${a.length} + ${b.length} − ${both.length} = ${w} distinct winners.`,
          `The probability is ${fraction(w, n)}.`,
        ],
      }
    }),
    grid: skill('Count combinations', (z) => {
      const m = 3 + (z % 4),
        n = 2 + ((z * 3) % 4)
      return {
        body: `A stall offers ${m} colours and ${n} symbols for its ${context(z)}. Every colour can go with every symbol. How many distinct colour-symbol pairs are possible?`,
        fields: [
          num('Distinct pairs', m * n, 'pairs', {
            traps: [[m + n, 'Each colour gets a complete set of symbols.']],
          }),
        ],
        hint: 'Draw a row for each colour and one column per symbol.',
        steps: [
          `Every one of the ${m} colours can be paired with ${n} symbols.`,
          `The grid has ${m} × ${n} = ${m * n} cells.`,
        ],
      }
    }),
    exact: skill('Pick one exact design', (z) => {
      const m = 3 + (z % 4),
        n = 2 + ((z + 2) % 4)
      return {
        body: `A machine makes ${context(z + 1)}. It chooses one of ${m} colours, including blue, then one of ${n} symbols, including a moon. Both choices are uniform and independent. What is the chance of a blue moon?`,
        fields: [probability('Chance of a blue moon', 1, m * n)],
        hint: 'Count the cells containing both target features.',
        steps: [
          `One colour in ${m} is blue. One symbol in ${n} is a moon.`,
          `The chance of that exact pair is 1/${m} × 1/${n} = 1/${m * n}.`,
        ],
      }
    }),
    cascade: skill('Combine independent chances', (z) => {
      const a = 2 + (z % 3),
        b = a + 3 + (z % 4),
        c = 2 + ((z + 1) % 3),
        d = c + 4 + (z % 5)
      return {
        body: `Two independent wheels each have equal sectors. The first has ${a} gold sectors out of ${b}. The second has ${c} gold sectors out of ${d}. What is the probability both land on gold?`,
        fields: [probability('Two gold results', a * c, b * d)],
        hint: 'Every result on the first wheel has the same set of possible partners on the second.',
        steps: [
          `There are ${b} × ${d} = ${b * d} equally likely pairs. ${a} × ${c} = ${a * c} pairs have two gold results.`,
          `The chance is ${a}/${b} × ${c}/${d} = ${fraction(a * c, b * d)}.`,
        ],
      }
    }),

    remaining: skill('Update the bag', (z) => {
      const { n, stars, setup } = tokens(z)
      return {
        body: `${setup} You drew a star first and kept it out. Given that result, what is the chance the second token is a star?`,
        fields: [
          probability('Second star, given the first', stars - 1, n - 1, [
            [stars / n, 'Check both the number of stars and the total after the first draw.'],
          ]),
        ],
        hint: 'The first draw has already happened. Count only what is still in the bag.',
        steps: [
          `${stars - 1} stars remain among ${n - 1} tokens.`,
          `The conditional probability is ${fraction(stars - 1, n - 1)}. The first star is already known, so its probability is not a factor here.`,
        ],
      }
    }),
    twice: skill('Compare two rules', (z) => {
      const { n, stars: a, setup } = tokens(z + 1)
      return {
        body: `${setup} Find the probability of two stars if you return the first token, then if you keep it out.`,
        fields: [
          probability('With replacement', a * a, n * n),
          probability('Without replacement', a * (a - 1), n * (n - 1)),
        ],
        hint: 'Write the chance of a first star once. What is the next chance on each path?',
        steps: [
          `Return it. Both chances are ${a}/${n}, so the product is ${fraction(a * a, n * n)}.`,
          `Keep it. The second chance after a star becomes ${a - 1}/${n - 1}. Multiply by ${a}/${n} to get ${fraction(a * (a - 1), n * (n - 1))}.`,
        ],
      }
    }),
    different: skill('Allow either order', (z) => {
      const { n, stars: a, moons: b, setup } = tokens(z + 2)
      return {
        body: `${setup} You keep the first token out. What is the probability of one moon and one star in either order?`,
        fields: [
          probability('One of each', 2 * a * b, n * (n - 1), [
            [(a * b) / (n * (n - 1)), 'That is just one of the two possible orders.'],
          ]),
        ],
        hint: 'Make a path starting with a moon and a second path starting with a star.',
        steps: [
          `Moon then star has probability ${b}/${n} × ${a}/${n - 1} = ${fraction(a * b, n * (n - 1))}.`,
          `Star then moon has the same probability. The two orders cannot happen together, so add them to get ${fraction(2 * a * b, n * (n - 1))}.`,
        ],
      }
    }),
    expect: skill('Predict the prize count', (z) => {
      const n = 5 + (z % 6),
        a = 2 + (z % 3),
        k = 7 + (z % 9)
      return {
        body: `For each of ${n * k} visitors, the chance of a prize is ${fraction(a, n)}. Each visitor plays once. How many prizes do you expect to give out? Is this number guaranteed?`,
        fields: [
          num('Expected prizes', a * k, 'prizes'),
          explain(
            'Explain the prediction',
            'It is an average over repeated fairs with these chances. The actual number of winners can be higher or lower.',
          ),
        ],
        hint: 'Multiply the number of opportunities by the chance at each one.',
        steps: [
          `For every ${n} visitors you expect ${a} prizes on average.`,
          `The expected count is ${n * k} × ${fraction(a, n)} = ${a * k}. A single fair may differ.`,
        ],
      }
    }),
    observed: skill('Measure what happened', (z) => {
      const n = 20 + 10 * (z % 7),
        w = 3 + (z % 10)
      return {
        body: `A game advertises a 40% chance of gold. During ${n} independent plays, gold appeared ${w} times. What fraction of the plays actually gave gold?`,
        fields: [
          probability('Observed share', w, n, [
            [0.4, 'Use the results from the fair for the observed share.'],
          ]),
        ],
        hint: 'Separate what the sign says from what the tally records.',
        steps: [
          `The tally shows ${w} out of ${n}. Divide the number of gold results by the number of plays.`,
          `The observed fraction is ${fraction(w, n)}. The advertised chance is a prediction about the process.`,
        ],
      }
    }),
    streak: skill('Look past a streak', (z) => {
      const { n, gold, setup } = wheel(z + 2)
      return {
        body: `${setup} The last ${3 + (z % 6)} spins all landed on blue. Spins are independent. Find the chance of gold next and explain whether a win is due.`,
        fields: [
          probability('Gold on the next spin', gold, n),
          explain(
            'Does the streak matter?',
            'The earlier spins leave the wheel unchanged. Independence means their outcomes do not change the next spin’s probability.',
          ),
        ],
        hint: 'What, if anything, changed on the physical wheel?',
        steps: [
          `There are still ${gold} gold sectors out of ${n}.`,
          `The next probability stays ${fraction(gold, n)}. A long-run tendency does not force a particular short-run correction.`,
        ],
      }
    }),
    choose: skill('Compare the booths', (z) => {
      const a = 3 + (z % 4),
        b = a + 3 + (z % 3),
        c = a + 2,
        d = b + pick([2, 6], z)
      const first = a * d > b * c,
        letter = first ? 'A' : 'B'
      return {
        body: `Booth A has ${a} winning tickets out of ${b}. Booth B has ${c} winners out of ${d}. Each booth draws one ticket uniformly. Which offers a higher chance, and by what exact fraction of a full chance?`,
        fields: [
          phrase('Better booth', letter, 'Booth ' + letter),
          probability('Difference in probabilities', Math.abs(a * d - b * c), b * d),
        ],
        hint: 'Compare both fractions over the common denominator ' + b * d + '.',
        steps: [
          `A has probability ${a}/${b} = ${a * d}/${b * d}. B has probability ${c}/${d} = ${c * b}/${d * b}.`,
          `Booth ${letter} has more winning shares. Subtract to find a gap of ${fraction(Math.abs(a * d - b * c), b * d)}.`,
        ],
      }
    }),
    onePlus: skill('Find at least one win', (z) => {
      const a = 2 + (z % 3),
        n = a + 3 + (z % 5),
        miss = n - a
      return {
        body: `One spin gives a prize with probability ${fraction(a, n)}. You get two independent spins. What is the probability of at least one prize?`,
        fields: [
          probability('One prize or more', n * n - miss * miss, n * n, [
            [(2 * a) / n, 'Adding the two win probabilities counts a double win twice.'],
            [(miss * miss) / (n * n), 'That is the probability of no wins.'],
          ]),
        ],
        hint: 'Which single sequence of results gives no prize?',
        steps: [
          `The chance of a miss on one spin is ${fraction(miss, n)}.`,
          `Two misses have probability ${miss}/${n} × ${miss}/${n} = ${fraction(miss * miss, n * n)}.`,
          `All other sequences have at least one win. Subtract from 1 to get ${fraction(n * n - miss * miss, n * n)}.`,
        ],
      }
    }),
    design: skill('Advise the prize desk', (z) => {
      const a = 2 + (z % 3),
        n = 7 + (z % 4),
        k = 3 + (z % 5),
        visits = 14 + (z % 9)
      return {
        body: `The organisers want a win probability of ${fraction(a, n)}. You have ${n * k} equally likely sectors and expect ${n * visits} visitors to spin once each, independently. Choose the number of winning sectors and forecast the prizes. Why might stocking exactly the forecast leave people disappointed?`,
        fields: [
          num('Winning sectors', a * k, 'sectors'),
          num('Expected prizes', a * visits, 'prizes'),
          explain(
            'Explain the stock risk',
            'The forecast is an average. Since more visitors than expected can win, a stock equal to the average can run out.',
          ),
        ],
        hint: 'Use the same fraction twice, once for sectors and once for visitors.',
        steps: [
          `Set ${n * k} × ${fraction(a, n)} = ${a * k} winning sectors.`,
          `Expect ${n * visits} × ${fraction(a, n)} = ${a * visits} prizes. This is below the maximum of ${n * visits}.`,
        ],
        why: 'A probability model guides planning. Choosing a safety margin also needs a decision about how often a shortage is acceptable.',
      }
    }),
  },
}

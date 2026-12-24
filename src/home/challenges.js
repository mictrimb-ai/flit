// Small experiments have no scheduler record. The same model drives the
// comparison, caption, scoring and slider at every setting.
const decision = (a, b) => (a === b ? 2 : a > b ? 0 : 1)
const rides = (n) => n + (n === 1 ? ' ride' : ' rides')
export const challenges = [
  {
    id: 'rail',
    title: 'The rail pass',
    question: 'Which pass costs less for 4 rides?',
    names: ['Express', 'Local', 'Same price'],
    knob: 'Number of rides',
    start: 4,
    max: 8,
    answerText: 'Express costs $2 less.',
    change: (n) => `What if you took ${rides(n)}?`,
    why: 'Express starts $6 higher, but saves $2 per ride. After 3 rides you’ve recovered the fee. Every ride after that saves you $2.',
    model(n) {
      const left = 6 + 2 * n,
        right = 4 * n
      return {
        answer: decision(right, left),
        labels: ['$6 fee + $2 per ride', 'No fee + $4 per ride'],
        values: [`$6 + ${n} × $2 = $${left}`, `${n} × $4 = $${right}`],
        result:
          left === right
            ? 'Both passes cost $12 for 3 rides.'
            : `For ${rides(n)}, ${this.names[decision(right, left)]} saves you $${Math.abs(left - right)}.`,
      }
    },
  },
  {
    id: 'market',
    title: 'The cherry stand',
    question: 'Which drink has a higher share of cherry syrup?',
    names: ['Drink A', 'Drink B', 'Same share'],
    knob: 'Cups of water in B',
    start: 5,
    max: 9,
    answerText: 'Drink A has more syrup per cup.',
    change: (n) => `What if Drink B had ${n} ${n === 1 ? 'cup' : 'cups'} of water?`,
    why: 'Drink A is half syrup. Drink B has more syrup, but it also has more water. Just 3 of its 8 cups are syrup, less than half.',
    model(n) {
      const total = 3 + n
      const answer = decision(total, 6)
      return {
        answer,
        labels: ['2 cups syrup + 2 cups water', `3 cups syrup + ${n} ${n === 1 ? 'cup' : 'cups'} water`],
        values: [
          '2 / 4 = 50%',
          `3 / ${total} ${3000 % total ? '≈' : '='} ${Math.round(3000 / total) / 10}%`,
        ],
        result:
          answer === 2
            ? 'Both are half syrup. Different sizes, same taste.'
            : this.names[answer] + ' has the higher share of syrup.',
      }
    },
  },
  {
    id: 'festival',
    title: 'The lucky wheel',
    question: 'Which fair spinner is more likely to land on gold?',
    names: ['Wheel A', 'Wheel B', 'Same chance'],
    knob: 'Gold sections on A',
    start: 3,
    max: 7,
    answerText: 'Wheel B gives you better odds.',
    change: (n) => `What if ${n} of Wheel A’s 8 sections ${n === 1 ? 'was' : 'were'} gold?`,
    why: 'Each section on a wheel is equally likely. Wheel B is half gold, the same as 4 of 8 sections. Wheel A has just 3 of 8.',
    model(n) {
      const answer = decision(n, 4)
      return {
        answer,
        labels: [`${n} of 8 sections gold`, '2 of 4 sections gold'],
        values: [`${n} / 8 = ${(100 * n) / 8}%`, '2 / 4 = 50%'],
        result:
          answer === 2
            ? 'Both wheels give you a 50% chance.'
            : this.names[answer] + ' gives you the better chance of gold.',
      }
    },
  },
]

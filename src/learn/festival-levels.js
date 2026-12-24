import { num, money as $ } from './answers.js'
import { fraction as f } from './probability.js'
import { unit, skill as s, question as q, chance } from './workshop.js'

export const festivalIntermediate = {
  description:
    'Audit the lantern fair. Use clues to narrow a sample space, trace two-step draws and decide what a prize is worth.',
  requires:
    'You can multiply fractions and find a complement. Use exact fractions for chances such as 2/7.',
  finish:
    'Calculate a conditional chance, recognise dependence and price a game from its average payout.',
  units: [
    unit(
      'Inside the lantern tent',
      'Shrink the sample space after a clue.',
      'Every visitor has a badge, but you can see only one side of it. When you learn its shape, which badges can you cross off?',
      'For the chance of gold given a star, divide the gold-star count by the number of [stars].',
      [
        'A display has 12 stars. Four stars are red. A uniformly chosen piece is a star. What is the chance it is red?',
        '1/3',
      ],
      s(
        'condition',
        'Given a clue',
        'Choose the right denominator',
        'A condition restricts the possible cases to those consistent with the information given.',
        (a, b) =>
          q(
            `A box holds ${a + b} star badges and ${b} circles. Exactly ${a} stars are gold. A uniformly drawn badge is a star. What is the chance it is gold?`,
            chance('Gold given star', a, a + b, [
              [a / (a + 2 * b), 'The clue rules out circles. Count only stars in the denominator.'],
            ]),
            'Remove the circles before counting.',
            `The clue leaves ${a + b} stars, each equally likely.`,
            `Of these, ${a} are gold. The chance is ${f(a, a + b)}.`,
            'The number of circles cannot affect this answer once the badge is known to be a star.',
          ),
      ),
      s(
        'reverse',
        'Other way',
        'Reverse the condition',
        'Reversing a conditional question keeps the intersection but usually changes the denominator.',
        (a, b) =>
          q(
            `There are ${a + b} stars and ${a + 2 * b} gold badges. Exactly ${a} badges are both. A uniformly selected badge is gold. What is the chance it is a star?`,
            chance('Star given gold', a, a + 2 * b),
            'Which property is already known?',
            `Keep all ${a + 2 * b} gold badges. ${a} of them are stars.`,
            `Divide to get ${f(a, a + 2 * b)}.`,
            `The reverse question, gold given star, would use ${a + b} as the denominator.`,
          ),
      ),
    ),
    unit(
      'Follow the branches',
      'Multiply along a path and add alternatives.',
      'Two gates lead to different prize drums. The gate choice affects the chance of winning, so sketch the two paths before combining them.',
      'To find the chance of one complete path, [multiply] the branch probabilities along that path.',
      [
        'A visitor chooses Gate A with chance 1/3 and wins there with chance 3/5. What is the chance of choosing A and winning?',
        '1/5',
      ],
      s(
        'path',
        'One path',
        'Trace two events in order',
        'The second probability on a branch is conditional on having reached it.',
        (a, b) =>
          q(
            `A fair spinner sends ${a} of its ${a + b} equal sectors to Gate A. At A, a fresh fair draw wins on 2 of 5 tickets. What is the chance a visitor goes through A and wins?`,
            chance('Through A and win', 2 * a, 5 * (a + b)),
            'Both events must occur in sequence.',
            `The chance of reaching A is ${f(a, a + b)}. Given A, the chance of winning is 2/5.`,
            `Multiply ${a}/${a + b} × 2/5 = ${f(2 * a, 5 * (a + b))}.`,
            'The joint event cannot be more likely than reaching A.',
          ),
      ),
      s(
        'total',
        'All paths',
        'Combine exclusive routes',
        'Add joint probabilities across disjoint routes that cover every way to win.',
        (a, b) =>
          q(
            `Gate A is chosen with chance ${a}/${a + b}, otherwise B is chosen. A wins half the time, B one quarter. What is the overall chance of winning?`,
            chance('Win at either gate', 2 * a + b, 4 * (a + b)),
            'Find the chance of each winning path before adding.',
            `A contributes ${a}/${a + b} × 1/2. B contributes ${b}/${a + b} × 1/4.`,
            `Add with denominator ${4 * (a + b)} to get (${2 * a} + ${b})/${4 * (a + b)} = ${f(2 * a + b, 4 * (a + b))}.`,
            'The result must lie between one quarter and one half.',
          ),
      ),
    ),
    unit(
      'The last raffle ticket',
      'Count unordered pairs without losing a path.',
      'Two tickets come out together. A volunteer lists the orders and gets twice as many pairs as another volunteer. Can both counts be useful?',
      'For a pair of distinct tickets, counting both orders counts the same unordered pair [twice].',
      ['How many different unordered pairs can you choose from 6 distinct tickets?', '15'],
      s(
        'pairs',
        'Pairs',
        'Count pairs without order',
        'Divide the number of ordered pairs of distinct items by two to remove reversed duplicates.',
        (a, b) =>
          q(
            `There are ${a + b} distinct tickets. Two different tickets will share a prize, with no first or second place. How many possible winning pairs are there?`,
            num('Possible pairs', ((a + b) * (a + b - 1)) / 2),
            'Count two positions, then account for the reversed order.',
            `There are ${a + b} first choices and ${a + b - 1} remaining choices.`,
            `Each pair appears twice. ${a + b} × ${a + b - 1} ÷ 2 = ${((a + b) * (a + b - 1)) / 2}.`,
            'This division works because two different tickets can appear in exactly two orders.',
          ),
      ),
      s(
        'same',
        'Same colour',
        'Count favourable pairs',
        'Disjoint pair types can be counted separately when they use the same sample space.',
        (a, b) => {
          const good = (a * (a - 1) + b * (b - 1)) / 2,
            n = ((a + b) * (a + b - 1)) / 2
          return q(
            `Choose two distinct lanterns uniformly from ${a} red and ${b} blue lanterns. What is the chance the colours match?`,
            chance('Matching colours', good, n),
            'Count red-red pairs and blue-blue pairs.',
            `There are ${(a * (a - 1)) / 2} red pairs and ${(b * (b - 1)) / 2} blue pairs. That is ${good} matching pairs.`,
            `The full set contains ${n} pairs. The chance is ${f(good, n)}.`,
            `The other ${a * b} pairs have one lantern of each colour. Together these counts make ${n}.`,
          )
        },
      ),
    ),
    unit(
      'Three chances at dusk',
      'Use the complement across independent plays.',
      'The booth offers three tries. “At least one” includes a win on two or even all three tries. Count the only way to leave empty-handed.',
      'The complement of at least one win is [zero wins].',
      [
        'You win each independent game with probability 1/2. What is the chance of winning at least once in 3 games?',
        '7/8',
      ],
      s(
        'none',
        'No wins',
        'Calculate a run of losses',
        'For independent trials, the chance of all losses is the product of their loss probabilities.',
        (a, b) =>
          q(
            `A fair wheel has ${a} winning sectors among ${a + b} equal sectors. Spin independently twice. What is the chance of losing both times?`,
            chance('Two losses', b * b, (a + b) ** 2),
            'Use the losing sectors on each spin.',
            `A loss has probability ${f(b, a + b)}.`,
            `Multiply ${b}/${a + b} by itself to get ${f(b * b, (a + b) ** 2)}.`,
            'This multiplication needs independent spins with the same chance of losing.',
          ),
      ),
      s(
        'any',
        'At least one',
        'Find a chance across three tries',
        'Compute the excluded case of zero wins, then subtract it from one.',
        (a, b) =>
          q(
            `Each independent turn wins with chance 1/${a}. What is the chance of at least one win in three turns?`,
            chance('At least one win', a ** 3 - (a - 1) ** 3, a ** 3),
            'Find the chance of losing three times.',
            `All losses have chance (${a - 1}/${a})³ = ${f((a - 1) ** 3, a ** 3)}.`,
            `Subtract from 1 to get ${f(a ** 3 - (a - 1) ** 3, a ** 3)}.`,
            'Adding single-turn chances would count overlapping ways to win more than once.',
          ),
      ),
    ),
    unit(
      'A drum with a memory',
      'Test whether a first result changes the next.',
      'A token is sometimes returned to the drum, sometimes kept. The first draw looks identical under both rules. The second can reveal which rule was used.',
      'Two events with positive probabilities are independent if learning that the first happened leaves the probability of the second [unchanged].',
      [
        'A bag contains 2 red and 3 blue tokens. After a red is removed, what is the chance the next draw is red?',
        '1/4',
      ],
      s(
        'depend',
        'Changed odds',
        'Calculate the effect of removal',
        'With no replacement, removing a winner reduces both the winning count and the total.',
        (a, b) =>
          q(
            `A bag holds ${a} gold and ${b} grey tokens. The first token is gold and stays out. By how much has the probability of gold on the next uniform draw fallen from its initial value?`,
            chance('Drop in probability', b, (a + b) * (a + b - 1)),
            'Subtract the new probability from the original.',
            `Initially the chance was ${a}/${a + b}. It is now ${a - 1}/${a + b - 1}.`,
            `Subtract the second fraction from the first to get ${f(b, (a + b) * (a + b - 1))}.`,
            'The drop in the chance after observing a gold token rules out independence.',
          ),
      ),
      s(
        'joint',
        'Joint test',
        'Predict overlap under independence',
        'Under independence, the product of marginal probabilities equals the joint probability.',
        (a, b) =>
          q(
            `Among ${10 * b} badges, ${2 * b} have stripes and ${5 * a} have stars. A badge is drawn uniformly. If the two features are independent, how many badges must have both?`,
            num('Badges with both', a),
            'Which fraction of all badges has stripes? Apply it to the stars.',
            `The striped share is ${2 * b}/${10 * b} = 1/5. Independence requires the same share among star badges.`,
            `One fifth of ${5 * a} is ${a}.`,
            `With ${a} overlaps, the striped fraction among the stars is exactly 1/5.`,
          ),
      ),
    ),
    unit(
      'Set a fair price',
      'Compare an expected payout with the entry fee.',
      'A large prize draws a crowd. Before ordering more prizes, decide what the game costs the booth per visitor on average.',
      'In a fair game for a risk-neutral player, the entry price equals the [expected payout].',
      [
        'A wheel pays $12 with chance 1/4 and $0 otherwise. What entry fee gives a zero expected net gain?',
        '$3',
      ],
      s(
        'expected',
        'Mean payout',
        'Weight two different payouts',
        'Expected value is the sum of each possible payout times its probability.',
        (a, b) =>
          q(
            `A game pays ${$(4 * a)} with probability 1/4, ${$(2 * b)} with probability 1/2 and $0 otherwise. What is the expected payout?`,
            num('Expected payout', a + b, '$'),
            'Weight each prize by its chance. Include the zero outcome.',
            `The first prize contributes ${$(4 * a)} ÷ 4 = ${$(a)}. The other contributes ${$(2 * b)} ÷ 2 = ${$(b)}.`,
            `The mean payout is ${$(a + b)}.`,
            'An expected value describes the long-run average and may never be an individual prize.',
          ),
      ),
      s(
        'net',
        'Net value',
        'Price a game for the booth',
        'An entry fee is collected every time. Subtract the expected prize cost to get expected net income.',
        (a, b) =>
          q(
            `The booth pays ${$(5 * b)} on one fifth of plays and nothing otherwise. It wants average net income of ${$(a)} per play before other costs. What entry fee should it charge?`,
            num('Entry fee', a + b, '$'),
            'Add the planned surplus to the average prize cost.',
            `The expected prize cost is ${$(5 * b)} ÷ 5 = ${$(b)} per play.`,
            `The fee must be ${$(b)} + ${$(a)} = ${$(a + b)}.`,
            'A short run of large prizes can still cost the booth money.',
          ),
      ),
    ),
  ],
  links: [
    ['condition', 'path', 'The second branch is conditioned on the first choice.'],
    [
      'reverse',
      'total',
      'All paths to the observed event supply the denominator for a reversed question.',
    ],
    ['total', 'same', 'Two same-colour outcomes are mutually exclusive routes to a match.'],
    ['pairs', 'depend', 'The second position has one fewer option after a ticket is removed.'],
    ['path', 'none', 'A sequence of losses is one path through a tree.'],
    ['any', 'joint', 'Independence justifies multiplying the chances of separate losses.'],
    ['condition', 'depend', 'A new condition can change both counts in a probability.'],
    ['total', 'expected', 'The probabilities of exclusive prize paths become weights for their values.'],
    ['any', 'net', 'For one prize per visitor, the relevant chance is at least one winning turn.'],
  ],
}

export const festivalHard = {
  description:
    'Investigate a prize scanner, estimate rare winning streaks and design a game that can afford its own jackpot.',
  requires:
    'You can follow conditional branches, count pairs and compute expectations. Answer probabilities with exact fractions.',
  finish:
    'Reverse an observed clue, count repeated outcomes and use expected value to set a safe prize budget.',
  units: [
    unit(
      'The scanner goes off',
      'Reverse a clue using actual counts.',
      'A scanner beeps on every winning ticket. It also beeps on some losing tickets. A visitor hears a beep and announces a sure win. What did they overlook?',
      'The chance a flagged ticket wins is true flags divided by [all flags], including false alarms.',
      [
        'A scanner flags 8 winners and 12 losers. A flagged ticket is chosen uniformly. What is the chance it won?',
        '2/5',
      ],
      s(
        'flags',
        'False flags',
        'Count true and false alarms',
        'An observed flag narrows the sample space to both real hits and false positives.',
        (a, b) =>
          q(
            `Of ${10 * (a + b)} tickets, ${a} win. A scanner flags all winners and ${b} losers. Choose a flagged ticket uniformly. What is the chance it wins?`,
            chance('Win given flag', a, a + b),
            'Build the pile of flagged tickets before counting winners.',
            `There are ${a} true flags and ${b} false flags. The flagged pile has ${a + b} tickets.`,
            `The winning share is ${a}/${a + b} = ${f(a, a + b)}.`,
            'Detecting every winner gives perfect sensitivity, but a flagged ticket can still lose.',
          ),
      ),
      s(
        'base',
        'Base rate',
        'Account for a rare outcome',
        'A small false-alarm rate on a large pool can produce more flags than a high hit rate on a small pool.',
        (a, b) =>
          q(
            `A print run has ${5 * a} winning tickets and ${100 * b} losing tickets. The scanner flags exactly 80% of winners and 5% of losers. A random flagged ticket is inspected. What is the chance it loses?`,
            chance('Loss given flag', 5 * b, 4 * a + 5 * b),
            'Apply each rate to its own pool.',
            `It flags ${4 * a} winners and ${5 * b} losers.`,
            `Among ${4 * a + 5 * b} flags, ${5 * b} lose. The chance is ${f(5 * b, 4 * a + 5 * b)}.`,
            'Dividing 5 by 85 would ignore how many tickets belong to each pool.',
          ),
      ),
    ),
    unit(
      'Which gate sent the winner?',
      'Reverse a probability tree.',
      'Only the winning ticket reaches the prize desk. The colour stamp has washed off. Infer the route by comparing the winning traffic through each gate.',
      'For the chance of Gate A given a win, divide the probability of Gate A and a win by the [total win probability].',
      [
        'A and B are equally likely. A wins 1/2 the time and B wins 1/4 the time. Given a win, what is the chance of A?',
        '2/3',
      ],
      s(
        'bayes',
        'Trace back',
        'Find a route after a win',
        'Bayes’ rule compares the weight of a selected route with all routes yielding the observation.',
        (a, b) =>
          q(
            `Gate A takes ${a}/${a + b} of visitors. The rest use B. A wins with chance 1/2 and B with chance 1/3. Given a randomly chosen visitor won, what is the chance they came through A?`,
            chance('A given win', 3 * a, 3 * a + 2 * b),
            'Use a common denominator for both winning paths.',
            `Out of ${6 * (a + b)} expected visits, A contributes ${3 * a} expected wins and B contributes ${2 * b}.`,
            `A’s share of winners is ${3 * a}/${3 * a + 2 * b} = ${f(3 * a, 3 * a + 2 * b)}.`,
            'Conditioning on winning increases the weight of A because its success rate is higher.',
          ),
      ),
      s(
        'infer',
        'Hidden mix',
        'Infer the gate mix from a total',
        'Write the combined chance as a weighted average and solve for the unknown weight.',
        (a, b) =>
          q(
            `At A the win rate is 60%, at B it is 20%. Visitors use exactly one gate. The overall chance of winning is ${20 + 4 * a}%. What percentage of visitors use A?`,
            num('Use A', 10 * a, '%'),
            'Compare the actual win rate with the all-B rate.',
            `If x is the fraction using A, the rate in percent is 60x + 20(1 − x) = 20 + 40x.`,
            `Solving 20 + 40x = ${20 + 4 * a} gives x = ${a}/10. That means ${10 * a}%.`,
            'The share is between zero and one because the observed rate lies between the gate rates.',
          ),
      ),
    ),
    unit(
      'One light in three',
      'Count the possible positions of a win.',
      'A bonus pays only for a specific number of wins. The order is unimportant for the payout but essential when counting paths.',
      'In three independent trials, exactly one success can occupy [three] different positions.',
      ['A fair coin is tossed three independent times. What is the chance of exactly one head?', '3/8'],
      s(
        'once',
        'One win',
        'Count exactly one success',
        'For a specified success count, add the probabilities of the mutually exclusive arrangements.',
        (a, b) =>
          q(
            `Each of three independent spins wins with chance 1/${a}. Find the probability of exactly one win.`,
            chance('Exactly one', 3 * (a - 1) ** 2, a ** 3),
            'Count win-loss-loss and its two rearrangements.',
            `One specified order has chance (1/${a}) × (${a - 1}/${a})² = ${f((a - 1) ** 2, a ** 3)}.`,
            `There are three positions for the win. Multiply by 3 to get ${f(3 * (a - 1) ** 2, a ** 3)}.`,
            'Winning twice would count for “at least one” and is excluded here.',
          ),
      ),
      s(
        'twice',
        'Two wins',
        'Choose two winning positions',
        'Every choice of two positions in four creates a distinct two-win path with equal probability.',
        (a, b) =>
          q(
            `Play four independent games. Each has win probability 1/${b}. What is the chance of exactly two wins?`,
            chance('Exactly two', 6 * (b - 1) ** 2, b ** 4),
            'Choose the winning positions, then weight that pattern.',
            `There are 4 × 3 ÷ 2 = 6 choices of two winning positions.`,
            `Each has chance (1/${b})² × (${b - 1}/${b})². Multiply by 6 to get ${f(6 * (b - 1) ** 2, b ** 4)}.`,
            'Once the winning positions are chosen, the losing positions are fixed.',
          ),
      ),
    ),
    unit(
      'A clue after two draws',
      'Restrict the possible pairs.',
      'A helper draws two covered tokens and says truthfully whether at least one is gold. Hearing “yes” differs from seeing a gold in a particular position.',
      'Given at least one gold in a pair, exclude pairs containing [no gold] before computing the conditional probability.',
      [
        'Two fair coins are tossed independently. Given at least one head, what is the chance of two heads?',
        '1/3',
      ],
      s(
        'restrict',
        'Filter pairs',
        'Use a clue about the whole pair',
        'When a clue describes the pair, filter whole pairs before renormalising.',
        (a, b) => {
          const gg = (a * (a - 1)) / 2,
            mix = a * b
          return q(
            `Choose two distinct tokens uniformly from ${a} gold and ${b} silver. You learn that at least one is gold. What is the chance both are gold?`,
            chance('Both given at least one', gg, gg + mix),
            'Count gold-gold pairs and mixed pairs. Those are all the pairs consistent with the clue.',
            `There are ${gg} gold pairs and ${mix} mixed pairs.`,
            `Of ${gg + mix} eligible pairs, ${gg} have two golds. The chance is ${f(gg, gg + mix)}.`,
            'Treating one particular position as known gold would use a different set of possibilities.',
          )
        },
      ),
      s(
        'ordered',
        'First known',
        'Compare two forms of evidence',
        'Knowing the first position fixes one draw. The second is uniform among the remaining tokens.',
        (a, b) =>
          q(
            `Draw two tokens uniformly without replacement from ${a} gold and ${b} silver. The first is gold. Find the probability of two golds given this clue, then the probability of two golds before either draw.`,
            [
              chance('Given first gold', a - 1, a + b - 1),
              chance('Before either draw', a * (a - 1), (a + b) * (a + b - 1)),
            ],
            'For the second answer, include the chance of receiving the clue itself.',
            `After observing gold, ${a - 1} gold remain among ${a + b - 1} tokens. The chance is ${f(a - 1, a + b - 1)}.`,
            `Before drawing, multiply by ${a}/${a + b} to get ${f(a * (a - 1), (a + b) * (a + b - 1))}.`,
            'The unconditional event requires both gold draws, which makes it less likely than the remaining draw alone.',
          ),
      ),
    ),
    unit(
      'How long is the queue?',
      'Distinguish waiting time from a guarantee.',
      'The jackpot resets after every independent attempt. A long wait feels like evidence that the next player is due. Plan staffing from the actual distribution instead.',
      'With constant independent success probability p greater than zero, the mean number of trials through the first success is [1/p].',
      [
        'A game wins independently with probability 1/5. How many plays do you expect up to and including the first win?',
        '5',
      ],
      s(
        'wait',
        'First win',
        'Price a wait for the first win',
        'The first success on turn k requires k − 1 consecutive losses followed by a win.',
        (a, b) =>
          q(
            `Each independent play wins with chance 1/${a}. What is the chance the first win is on play four?`,
            chance('First win on play four', (a - 1) ** 3, a ** 4),
            'The specified path has three losses followed by one win.',
            `Three losses have chance (${a - 1}/${a})³.`,
            `Multiply by 1/${a} for the win. The result is ${f((a - 1) ** 3, a ** 4)}.`,
            'There is only one permitted order because the win has to be last.',
          ),
      ),
      s(
        'mean',
        'Mean wait',
        'Calculate expected total cost',
        'A constant cost per trial times the mean number of trials gives expected cost.',
        (a, b) =>
          q(
            `Each attempt costs ${$(a)} and independently wins with probability 1/${b}. You pay for every attempt including the winning one and play until a win. What is the expected total cost?`,
            num('Expected cost', a * b, '$'),
            'The mean wait is the reciprocal of the success probability.',
            `Writing E for the expected number of turns gives E = 1 + (${b - 1}/${b})E. A loss starts the wait again.`,
            `So E = ${b}. Multiply by ${$(a)} to get ${$(a * b)}.`,
            'The average gives no maximum. Some players can wait many more turns.',
          ),
      ),
    ),
    unit(
      'Approve the jackpot',
      'Budget for risk across a whole game.',
      'The organiser wants a two-stage prize. Before opening the doors, check how often a prize is really paid and how large it can be.',
      'A prize paid once for at least one win uses the probability of [at least one win] as its expected-value weight.',
      [
        'A game charges $3. A prize is paid with probability 1/4. What single prize would give zero expected profit?',
        '$12',
      ],
      s(
        'cap',
        'Prize cap',
        'Set a prize under a cost limit',
        'Divide the available expected payout by the complete winning probability to get a prize ceiling.',
        (a, b) =>
          q(
            `Entry costs ${$(a + 1)}. An independent qualifier succeeds with chance 1/${b}. Qualifiers then win a prize on a fair coin landing heads. All other outcomes pay nothing. What is the largest prize that leaves at least $1 expected profit per entry?`,
            num('Maximum prize', 2 * a * b, '$'),
            'Reserve the profit, then calculate the chance of reaching and winning the final.',
            `The prize probability is 1/${b} × 1/2 = 1/${2 * b}. The expected payout limit is ${$(a)}.`,
            `Divide ${$(a)} by 1/${2 * b} to get ${$(2 * a * b)}.`,
            `The mean payout is ${$(a)} per entry. A lucky run can still exceed a small cash reserve.`,
          ),
      ),
      s(
        'single',
        'One payout',
        'Audit a once-only prize',
        'A once-only award uses the probability of any win, whereas repeated prizes use the expected number of wins.',
        (a, b) =>
          q(
            `Each visitor gets two independent attempts, each winning with probability 1/${a}. A visitor who wins at least once receives ${$(a * a)} exactly once. For ${10 * b} visitors, find the expected total prize cost and the overestimate if you budgeted for every winning attempt.`,
            [num('Expected total', (2 * a - 1) * 10 * b, '$'), num('Overestimate', 10 * b, '$')],
            'Find the chance of no win. A double win triggers only one payout.',
            `The payout chance is 1 − (${a - 1}/${a})² = ${f(2 * a - 1, a * a)}. The mean cost is ${$(2 * a - 1)} per visitor, or ${$((2 * a - 1) * 10 * b)} overall.`,
            `Paying per win would cost 2 × ${$(a * a)} ÷ ${a} = ${$(2 * a)} per visitor. That is ${$(10 * b)} too much in total.`,
            'The excess corresponds to the second prize that a double winner never receives.',
          ),
      ),
    ),
  ],
  links: [
    [
      'flags',
      'bayes',
      'Flagged outcomes from competing sources form the denominator of the reversed chance.',
    ],
    ['base', 'infer', 'The starting proportions determine the weight of each conditional rate.'],
    ['bayes', 'restrict', 'In both cases, divide by the probability of the observed clue.'],
    [
      'once',
      'restrict',
      'Exactly one gold and two golds are the two cases left by an at-least-one clue.',
    ],
    [
      'twice',
      'ordered',
      'Counting positions alone works only after accounting for how earlier draws affect each path.',
    ],
    ['once', 'wait', 'Specifying the first success removes the choice of its position.'],
    ['ordered', 'wait', 'A specified order gives a single path rather than a sum over possible orders.'],
    ['bayes', 'cap', 'Joint branch probabilities tell the organiser which prizes are actually paid.'],
    ['mean', 'single', 'Both calculations weight the cost by how many times a payment occurs.'],
    ['twice', 'single', 'Double wins are exactly the cases in which a once-only rule saves a prize.'],
  ],
}

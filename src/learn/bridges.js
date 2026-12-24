// Each new lesson builds on one previously introduced idea. The older
// endpoint belongs to the preceding level, so repeated skill names are safe.
export const bridges = {
  'rail-intermediate': [
    [
      'change',
      'slope',
      'The cost per extra ride is a slope. The same calculation works when two observations are several rides apart.',
    ],
    ['fixed', 'origin', 'At zero rides a fixed charge remains. That is the vertical intercept.'],
    ['write', 'fall', 'A decreasing balance is a linear rule with a negative rate.'],
    ['change', 'units', 'A rate only has meaning when we know the size and unit of one step.'],
    ['read', 'expand', 'A number outside brackets multiplies every term in the group.'],
    ['equal', 'gap', 'A catch-up happens where the two distance rules have the same value.'],
    ['fraction', 'cap', 'A continuous boundary must be converted into a permitted whole count.'],
  ],
  'rail-hard': [
    ['origin', 'baseline', 'Both methods subtract a known starting cost to isolate what changes.'],
    ['gap', 'cancel', 'Subtracting two rules removes their shared terms and reveals a difference.'],
    [
      'slope',
      'consistent',
      'Two observations must agree with one rate when they describe the same proportional order.',
    ],
    [
      'expand',
      'piece',
      'Expanding the charge for extra units reveals the intercept of the second rule.',
    ],
    ['cap', 'window', 'A spending cap gives one end of an interval of possible decisions.'],
    ['floor', 'window', 'A minimum requirement gives the lower end of a feasible range.'],
    ['floor', 'margin', 'A target above break-even requires a minimum whole number of paid fares.'],
    [
      'cap',
      'capacity',
      'The largest affordable count and the largest available count can be different. Both constrain a decision.',
    ],
  ],
  'market-intermediate': [
    [
      'compare',
      'unitcost',
      'Expressing both prices per kilogram makes different package sizes comparable.',
    ],
    ['amount', 'yield', 'Usable weight is the original amount multiplied by the share kept.'],
    [
      'original',
      'reverse',
      'Recovering the price before a cut means dividing by the multiplier that remains.',
    ],
    [
      'bounce',
      'compound',
      'A second change acts on the result of the first, so their multipliers combine.',
    ],
    ['convert', 'points', 'A percentage-point change is a difference between two readings per hundred.'],
    ['pitch', 'profit', 'Sales revenue is the starting amount before costs are subtracted.'],
  ],
  'market-hard': [
    [
      'yield',
      'blend',
      'Find how much usable ingredient each source contributes before combining totals.',
    ],
    [
      'gross',
      'evaporate',
      'Recovering a total from a known part and share works at either stage of evaporation.',
    ],
    [
      'compound',
      'replace',
      'Successive draining steps keep a fraction of the previous amount, just like successive discounts.',
    ],
    [
      'relative',
      'pooled',
      'The base of each rate determines how much weight it contributes to a pooled result.',
    ],
    ['profit', 'margin', 'Gross profit becomes a margin when expressed as a share of sales.'],
    ['reverse', 'payout', 'Work backwards through each deduction by dividing by the fraction retained.'],
    [
      'target',
      'promo',
      'Recover the required number of sales from the amount each order contributes after charges.',
    ],
  ],
  'festival-intermediate': [
    [
      'share',
      'condition',
      'After a clue, recount favourable outcomes within the remaining possibilities.',
    ],
    [
      'cascade',
      'path',
      'Multiplying along a path still works when the next chance depends on the first event, if the conditional chance is used.',
    ],
    ['different', 'pairs', 'Two possible orders can describe one unordered pair.'],
    ['miss', 'none', 'Missing on every independent try multiplies the single-try loss probabilities.'],
    ['remaining', 'depend', 'Removing a token can change the chance of the next result.'],
    [
      'expect',
      'expected',
      'Replace the count of wins by prize amounts and weight each amount by its chance.',
    ],
  ],
  'festival-hard': [
    ['condition', 'flags', 'After an alarm, consider only flagged tickets, including false alarms.'],
    ['total', 'bayes', 'Add all winning paths before finding which share came through one gate.'],
    [
      'path',
      'once',
      'Exactly one success can occur on several distinct paths. Add their probabilities.',
    ],
    [
      'same',
      'restrict',
      'A clue about a pair rules out some pairs before the favourable cases are counted.',
    ],
    ['none', 'wait', 'A first win on a specified turn requires no wins before that turn.'],
    ['net', 'cap', 'Subtract the desired surplus from the entry fee to get the expected prize budget.'],
    [
      'any',
      'single',
      'A once-only prize uses the chance of at least one win, even when two wins are possible.',
    ],
  ],
}

// Labels, one-sentence explanations and cross-lesson relationships.
// Concepts in a lesson share its example. Additional connections link ideas
// across lessons only when there is an explicit mathematical relationship.
export const concepts = {
  rail: {
    fixed: ['Fixed cost', 'A starting fee is the value at zero trips. It does not grow with use.'],
    change: [
      'Unit rate',
      'Divide the change in cost by the change in trips to find the price of one extra trip.',
    ],
    total: ['Total cost', 'Combine one fixed fee with the rate times the number of trips.'],
    read: [
      'Terms',
      'The constant gives the starting value. The coefficient tells you the change per unit.',
    ],
    write: ['Linear rule', 'A single expression describes the bill for any number of trips.'],
    recover: ['Missing fee', 'Take the variable cost away from the total to recover the starting fee.'],
    inverse: ['Equality', 'Doing the same reversible operation to both sides preserves a balance.'],
    solve: [
      'Isolate x',
      'Undo the addition and multiplication. Check your result in the original rule.',
    ],
    diagnose: ['Error check', 'When dividing an equation, divide every term on both sides.'],
    equal: ['Break-even', 'To find a tie, set the two costs equal and solve for the shared input.'],
    point: ['Intersection', 'The intersection gives both the quantity and the common price.'],
    switch: [
      'First saving',
      'A tie is a boundary. Strictly cheaper means going past it in the right direction.',
    ],
    fraction: [
      'Whole trips',
      'When a boundary falls between rides, check the whole numbers on either side.',
    ],
    parallel: ['Parallel lines', 'Equal rates keep two different prices the same distance apart.'],
    coincide: ['Same line', 'With the same rate and starting value, two linear rules agree everywhere.'],
    table: ['Hidden rule', 'Find a rate from two bills. Use either bill to find the starting fee.'],
    transfer: ['Plan choice', 'Compare both start-up costs and rates over the range of likely trips.'],
    report: [
      'Justify a plan',
      'A useful recommendation names who saves before the tie, at the tie and beyond it.',
    ],
  },
  market: {
    whole: ['The whole', 'Add all the parts before describing a fraction of the drink.'],
    ratio: [
      'Ratio order',
      'A ratio names quantities in order. Reversing that order changes the recipe.',
    ],
    fraction: ['Juice share', 'Compare juice parts with all parts to get the fraction that is juice.'],
    factor: [
      'Scale factor',
      'Divide the target amount by the starting amount. Multiply every part by that number.',
    ],
    split: [
      'Equal parts',
      'Divide the target by the total number of parts to get the volume of one part.',
    ],
    repair: [
      'Mix strength',
      'Equal additions can change a recipe. Multiplying both quantities by the same factor preserves it.',
    ],
    unit: ['Unit price', 'Price per litre means total cost divided by litres.'],
    compare: ['Common unit', 'Compare offers in the same units before choosing.'],
    packs: [
      'Whole packs',
      'Round a minimum order up to enough complete packs, then compare the actual cost.',
    ],
    convert: ['Percent', 'A percent expresses a share in hundredths.'],
    amount: ['Find a part', 'Multiply the whole by the rate as a decimal to find the part.'],
    undo: ['Find the base', 'Divide a known part by its nonzero fractional share to get the whole.'],
    sale: ['Discount', 'Keep the fraction left after taking away the discount.'],
    original: ['Original price', 'Divide the reduced price by the fraction you paid.'],
    bounce: [
      'New base',
      'The second percentage acts on a changed amount. Equal opposite rates usually do not cancel.',
    ],
    order: [
      'Stock order',
      'Translate servings into total volume, ingredient requirements and whole packs.',
    ],
    pitch: [
      'Revenue',
      'The money taken in is price times quantity. A larger crowd can offset a lower price.',
    ],
    claim: [
      'True share',
      'With a fixed volume, replacing one ingredient with another changes the share without changing the whole.',
    ],
  },
  festival: {
    share: [
      'Favourable',
      'For equally likely outcomes, divide the favourable count by the total count.',
    ],
    labels: ['Equal chances', 'Two colours need equal area on a fair wheel to have equal chances.'],
    build: [
      'Wheel design',
      'Allocate equal sectors so the fraction of winning sectors equals the target probability.',
    ],
    miss: ['Complement', 'The chance of missing equals one minus the chance of winning.'],
    intersection: ['Overlap', 'Count only outcomes that meet both rules.'],
    union: ['Either rule', 'Combine both winning groups and subtract their overlap once.'],
    grid: ['Pair count', 'Each choice of colour can be matched with each shape. Multiply the counts.'],
    exact: ['One pair', 'For equally likely pairs, a particular pair occupies one cell of the grid.'],
    cascade: [
      'Same chance',
      'If the first result leaves the next chances unchanged, multiply the separate probabilities.',
    ],
    remaining: [
      'Remaining bag',
      'After keeping a token out, update both the number of winners and the total.',
    ],
    twice: [
      'Two draws',
      'Multiply the chance of a first result by the chance of the next result given the first.',
    ],
    different: [
      'Either order',
      'Add the probabilities of mutually exclusive paths, such as red then blue and blue then red.',
    ],
    expect: [
      'Expected count',
      'The expected count equals the number of draws times the chance per draw.',
    ],
    observed: [
      'Observed share',
      'Divide the actual number of wins by the number of trials. A different run can give a different share.',
    ],
    streak: ['Streaks', 'An independent draw keeps the same chance after any streak.'],
    choose: [
      'Better odds',
      'Compare winning fractions. A larger number of winning tickets alone can mislead.',
    ],
    onePlus: ['At least one', 'Subtract the probability of no wins from one.'],
    design: [
      'Prize supply',
      'Plan around the expected number of prizes and allow for variation in the observed count.',
    ],
  },
}
export const links = {
  rail: [
    ['fixed', 'read', 'The constant is the cost at zero trips.'],
    ['change', 'write', 'The unit rate becomes the coefficient of the trip count.'],
    ['total', 'recover', 'Subtract the variable cost from a total.'],
    ['recover', 'inverse', 'Subtracting the same cost on both sides keeps the equation true.'],
    ['write', 'solve', 'Set a rule equal to a known bill and solve for the unknown.'],
    ['solve', 'equal', 'A tie is one equation with two price rules.'],
    ['diagnose', 'point', 'Substitute an intersection into both rules to check it.'],
    ['switch', 'fraction', 'Check the next valid trip count after the boundary.'],
    ['point', 'parallel', 'Distinct parallel lines have no intersection.'],
    ['equal', 'coincide', 'Identical rules tie at every input.'],
    ['fraction', 'transfer', 'Real plans count whole trips.'],
    ['parallel', 'report', 'Equal rates can make one pass permanently cheaper.'],
    ['fixed', 'table', 'The hidden start is the cost before the first trip.'],
    ['change', 'table', 'Two rows determine the unit rate.'],
    ['read', 'coincide', 'Compare both the coefficient and the constant.'],
  ],
  market: [
    ['ratio', 'factor', 'Both parts of the ratio must scale together.'],
    ['whole', 'split', 'The amount per part depends on all the parts.'],
    ['fraction', 'repair', 'Check whether the fraction changed.'],
    ['factor', 'unit', 'Scaling cost and volume together preserves the unit price.'],
    ['split', 'packs', 'The ingredient quantity determines how many packs to buy.'],
    ['compare', 'convert', 'Percentages compare shares on a common scale.'],
    ['unit', 'amount', 'Both a unit price and a fraction multiply a base.'],
    ['convert', 'sale', 'A discount is given per hundred of the original price.'],
    ['undo', 'original', 'The price paid is a known part of the original price.'],
    ['amount', 'bounce', 'Calculate the second change from the new amount.'],
    ['sale', 'pitch', 'A lower selling price changes the revenue per cup.'],
    ['bounce', 'claim', 'Check which total a share refers to.'],
    ['packs', 'order', 'An order has to cover demand in whole containers.'],
    ['whole', 'order', 'Total demand comes from all servings together.'],
    ['fraction', 'claim', 'A sign should describe the actual juice fraction.'],
  ],
  festival: [
    ['share', 'miss', 'Winning and missing together cover the whole sample space.'],
    ['labels', 'intersection', 'Describe exactly which outcomes satisfy both labels.'],
    ['build', 'union', 'Both designs count every winning sector once.'],
    ['intersection', 'exact', 'One cell satisfies both a colour and a shape.'],
    ['union', 'grid', 'A grid shows each possible pair exactly once.'],
    ['grid', 'different', 'Two orders occupy different cells.'],
    ['exact', 'twice', 'A specific outcome can require two events in sequence.'],
    ['cascade', 'remaining', 'Removing a token can break independence.'],
    ['remaining', 'streak', 'With replacement the bag resets after each draw.'],
    ['twice', 'expect', 'Use the chance of two wins to predict counts across repeated rounds.'],
    ['expect', 'design', 'Multiply chance by plays to estimate prize demand.'],
    ['observed', 'choose', 'A short run can favour the booth with worse odds.'],
    ['miss', 'onePlus', 'Zero wins is the complement of one or more.'],
    ['share', 'choose', 'Compare proportions of winning outcomes.'],
    ['build', 'design', 'Sector counts determine the prize budget.'],
    ['cascade', 'streak', 'The next independent chance does not depend on the previous results.'],
  ],
}

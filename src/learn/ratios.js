import { num, phrase, explain, fmt, money as cash } from './answers.js'
const activity = (title, make) => ({ title, make })
const blend = (z) => {
  const [fruit, liquid] = [
    [2, 3],
    [3, 5],
    [1, 4],
    [3, 2],
    [1, 7],
    [7, 3],
    [1, 3],
    [3, 1],
  ][z % 8]
  const part = 40 + 10 * ((z * 3) % 9)
  const parts = fruit + liquid
  return {
    fruit,
    liquid,
    parts,
    part,
    total: parts * part,
    juice: fruit * part,
    water: liquid * part,
    recipe: `The stand uses ${fruit} ${fruit === 1 ? 'part' : 'parts'} cherry juice for every ${liquid} ${liquid === 1 ? 'part' : 'parts'} water, measured by volume.`,
  }
}
const deal = (z) => {
  const price = 20 + 10 * (z % 9),
    pct = [20, 25, 10, 15, 40, 30][z % 6]
  const saving = (price * pct) / 100
  return { price, pct, saving, sale: price - saving, kept: 100 - pct }
}
const boxes = (z) => {
  const quantity = 4 + (z % 6),
    cents = 25 * (2 + ((3 * z) % 7))
  return { quantity, cost: (quantity * cents) / 100, unit: cents / 100 }
}
const percent = (label, value, opts = {}) => num(label, value, '%', opts)
const dollars = (label, value, opts = {}) => num(label, value, '$', opts)
const label = (value, unit = 'mL') => fmt(value) + ' ' + unit
export const ratios = {
  id: 'market',
  title: 'Ratios & percentages',
  subject: 'Mathematics',
  level: 'Beginner',
  time: 35,
  description:
    'Run a cherry drink stand. Scale the recipe, compare suppliers and see through a misleading discount.',
  requires:
    'You can multiply and divide whole numbers. A fraction like 3/5 means three of five equal parts.',
  finish: 'Scale a recipe to any batch size, compare unit prices and work backwards through a discount.',
  lessons: [
    {
      id: 'parts',
      model: 'parts',
      range: [1, 6],
      title: 'Taste the ratio',
      teaser: 'Tell a part-to-part ratio from a share of the whole.',
      lead: 'The house recipe calls for two parts cherry juice to three parts water. A part is one measure. You can use any scoop if you use that same scoop for both ingredients. How much of the drink is cherry juice?',
      instruction: 'Change the number of batches. Count the cherry measures and all the measures.',
      insight:
        'Two to three compares juice with water. Two out of five compares juice with the whole drink. The colon in 2∶3 preserves the order of the ingredients.',
      skills: ['whole', 'ratio', 'fraction'],
    },
    {
      id: 'scale',
      model: 'scale',
      range: [1, 10],
      title: 'Fill a bigger pitcher',
      teaser: 'Scale both ingredients without changing the taste.',
      lead: 'A sample batch uses 200 mL of juice and 300 mL of water. The next order is for 750 mL. Adding 125 mL to each ingredient would give the right volume. Would it taste the same?',
      instruction:
        'Each step adds 125 mL to the pitcher. Find the 750 mL recipe and compare it with 325 mL of juice plus 425 mL of water.',
      insight:
        '750 ÷ 500 = 1.5, so both ingredients need to be multiplied by 1.5. That gives 300 mL of juice and 450 mL of water. Equal additions would change the ratio.',
      skills: ['factor', 'split', 'repair'],
    },
    {
      id: 'rates',
      model: 'suppliers',
      range: [1, 12],
      title: 'Read the small print',
      teaser: 'Compare different pack sizes in the same units.',
      lead: 'One supplier sells four bottles for $6. The other sells six for $8.10. A smaller bill can hide a higher price per bottle. Assume the bottles hold the same amount.',
      instruction:
        'Change the number of bottles. Compare the proportional costs and look for a count that both suppliers can sell in whole packs.',
      insight:
        'Divide the price by the bottle count to compare one bottle. Multiply by the required count to compare equal quantities. For whole packs, 12 bottles is the first positive count that both suppliers can fill exactly.',
      skills: ['unit', 'compare', 'packs'],
    },
    {
      id: 'hundred',
      model: 'hundred',
      range: [0, 20],
      title: 'Choose the whole',
      teaser: 'Connect a fraction to a percentage and recover a missing total.',
      lead: 'Your sign needs the percentage of real juice. Percent means per hundred. A jar can be any size, so first decide what will count as 100%.',
      instruction:
        'A pitcher holds 500 mL. Each of the 100 squares represents 5 mL. Set the juice amount to 200 mL, then to 300 mL.',
      insight:
        'For a share, divide the part by the whole and multiply by 100. Going backwards, a 40% share means 40/100 of the whole. If that share is 200 mL, the whole is 200 ÷ 0.40 = 500 mL.',
      skills: ['convert', 'amount', 'undo'],
    },
    {
      id: 'discount',
      model: 'discount',
      range: [0, 8],
      title: 'Unpick a promotion',
      teaser: 'Follow each percentage back to its reference amount.',
      lead: 'Your supplier cuts a $50 box price and later raises it by the same percentage. A friend says that brings you back to $50. Predict the result before you move the slider.',
      instruction:
        'Try a 20% discount and an equal percentage increase. Compare the dollars taken off with the dollars put back.',
      insight:
        'A 20% cut leaves 80% of $50, or $40. A 20% rise now adds $8, giving $48. To reverse a 20% discount exactly, divide the reduced price by 0.80.',
      skills: ['sale', 'original', 'bounce'],
    },
    {
      id: 'fair',
      model: 'fair',
      range: [0, 3],
      title: 'Open for business',
      teaser: 'Combine the recipe, a quote and a crowd estimate.',
      lead: 'The first customers are lining up. Decide how much juice to order, work out which promotion earns more, and defend the number on the sign.',
      instruction: 'Say each decision out loud before you uncover a possible approach.',
      insight:
        'Keep the unit alongside each calculation. Check the volume, the price per unit and the amount that represents 100% before accepting a claim.',
      skills: ['order', 'pitch', 'claim'],
    },
  ],
  skills: {
    whole: activity('Find the whole', (z) => {
      const f = blend(z)
      return {
        body: `${f.recipe} You make one batch with one full scoop per part. How many scoops make the complete batch?`,
        fields: [
          num('Scoops in the batch', f.parts, 'scoops', {
            traps: [[f.liquid, 'That counts the water alone. Count both ingredients.']],
          }),
        ],
        hint: 'Each number in the recipe counts a different ingredient.',
        steps: [
          `Use ${f.fruit} ${f.fruit === 1 ? 'scoop' : 'scoops'} for the juice and ${f.liquid} for the water.`,
          `The whole batch contains ${f.fruit} + ${f.liquid} = ${f.parts} scoops.`,
        ],
      }
    }),
    ratio: activity('Read the order', (z) => {
      const f = blend(z + 1)
      return {
        body: `A recipe card says “water to juice = ${f.liquid}∶${f.fruit}”. You pour ${label(f.water)} of water. How much juice should you add?`,
        fields: [num('Juice', f.juice, 'mL')],
        hint: 'Which ingredient is named first? Use its known amount to find one part.',
        steps: [
          `The ${f.liquid} water ${f.liquid === 1 ? 'part represents' : 'parts represent'} ${label(f.water)}.`,
          `One part is ${f.water} ÷ ${f.liquid} = ${label(f.part)}.`,
          `The juice needs ${f.fruit} × ${f.part} = ${label(f.juice)}.`,
        ],
      }
    }),
    fraction: activity('Describe the juice share', (z) => {
      const f = blend(z)
      return {
        body: `${f.recipe} What fraction of the finished drink is juice? Give a fraction or an exact decimal. Explain your denominator.`,
        fields: [
          num('Juice share', f.fruit / f.parts, '', {
            traps: [
              [
                f.fruit / f.liquid,
                'You divided by the water. The question asks for a share of the whole drink.',
              ],
            ],
          }),
          explain(
            'Why that denominator?',
            `There are ${f.parts} equal measures in total. The denominator includes the juice and the water.`,
          ),
        ],
        hint: 'Draw one box per part. Which boxes make up the total drink?',
        steps: [
          `One batch uses ${f.fruit} juice and ${f.liquid} water measures, making ${f.parts} in total.`,
          `The juice fraction is ${f.fruit}/${f.parts} = ${fmt(f.fruit / f.parts)}.`,
        ],
        why: 'A ratio between ingredients and a fraction of the finished drink answer different questions.',
      }
    }),
    factor: activity('Find the scale factor', (z) => {
      const f = blend(z + 3),
        k = [1.5, 2.5, 0.5, 3, 2, 1.25][z % 6]
      return {
        body: `A small order takes ${label(f.juice)} of juice and ${label(f.water)} of water. Your new order needs ${label(f.juice * k)} of juice at the same strength. What multiplier connects the orders, and how much water goes with the new order?`,
        fields: [num('Multiplier', k), num('Water needed', f.water * k, 'mL')],
        hint: 'Compare the new juice volume with the old juice volume.',
        steps: [
          `Divide new by old. ${f.juice * k} ÷ ${f.juice} = ${k}.`,
          `Multiply the other ingredient by the same number. ${f.water} × ${k} = ${label(f.water * k)}.`,
        ],
      }
    }),
    split: activity('Split a target volume', (z) => {
      const f = blend(z + 2)
      return {
        body: `${f.recipe} Prepare exactly ${label(f.total)}. How much of each ingredient goes in the pitcher?`,
        fields: [num('Cherry juice', f.juice, 'mL'), num('Water', f.water, 'mL')],
        hint: 'First find how many equal parts fill the pitcher.',
        steps: [
          `There are ${f.parts} parts, so each part is ${f.total} ÷ ${f.parts} = ${label(f.part)}.`,
          `Juice needs ${f.fruit} × ${f.part} = ${label(f.juice)}. Water needs ${f.liquid} × ${f.part} = ${label(f.water)}.`,
          `Check the sum. ${f.juice} + ${f.water} = ${label(f.total)}.`,
        ],
      }
    }),
    repair: activity('Correct a recipe', (z) => {
      const f = blend(z + 4),
        add = 20 * ((z % 5) + 1)
      const juice = f.juice + add,
        water = f.water + add
      return {
        body: `You start with ${label(f.juice)} juice and ${label(f.water)} water. A helper adds ${label(add)} of each. Has the juice share risen or fallen? Explain using the two original amounts.`,
        fields: [
          f.juice < f.water
            ? phrase('Direction', 'Risen', 'up', 'rise', 'increased', 'higher', 'increase')
            : phrase('Direction', 'Fallen', 'down', 'fall', 'decreased', 'lower', 'decrease'),
          explain(
            'What changed?',
            `Adding the same amount is a larger relative increase for the smaller ingredient. The mixture moves closer to half juice.`,
          ),
        ],
        hint: 'Check which ingredient received the larger multiplier.',
        steps: [
          `The new amounts are ${label(juice)} and ${label(water)}.`,
          `The old juice fraction was ${f.juice}/${f.total}. The new fraction is ${juice}/${juice + water}.`,
          `The share moved from ${fmt((100 * f.juice) / f.total)}% to about ${((100 * juice) / (juice + water)).toFixed(1)}%.`,
        ],
      }
    }),
    unit: activity('Find a unit price', (z) => {
      const f = boxes(z + 1)
      return {
        body: `${f.quantity} identical bottles cost ${cash(f.cost)}. There is no deposit. How much does each bottle cost?`,
        fields: [
          dollars('Price per bottle', f.unit, {
            traps: [
              [f.quantity / f.cost, 'That describes bottles per dollar. You need dollars per bottle.'],
            ],
          }),
        ],
        hint: 'Say the unit you need. Which quantity goes on top of the fraction?',
        steps: [
          `The bundle costs ${cash(f.cost)} for ${f.quantity} bottles.`,
          `Divide the dollars by the bottles. ${cash(f.cost)} ÷ ${f.quantity} = ${cash(f.unit)} per bottle.`,
        ],
      }
    }),
    compare: activity('Compare suppliers', (z) => {
      const a = boxes(z),
        q = a.quantity + 2,
        delta = [0.1, 0.15, 0.2, 0.05, 0.25][z % 5],
        u = a.unit + (z % 2 ? -delta : delta)
      return {
        body: `Vendor A sells ${a.quantity} cans for ${cash(a.cost)}. Vendor B sells ${q} identical cans for ${cash(u * q)}. Who charges less per can and by how much?`,
        fields: [
          phrase('Cheaper vendor', u < a.unit ? 'B' : 'A', u < a.unit ? 'Vendor B' : 'Vendor A'),
          dollars('Saving per can', delta),
        ],
        hint: 'Find the price of one can in each offer.',
        steps: [
          `A charges ${cash(a.cost)} ÷ ${a.quantity} = ${cash(a.unit)} each.`,
          `B charges ${cash(u * q)} ÷ ${q} = ${cash(u)} each.`,
          `The lower unit price saves ${cash(delta)} on each can.`,
        ],
      }
    }),
    packs: activity('Buy only whole packs', (z) => {
      const pack = 4 + (z % 5),
        price = 3 + ((3 * z) % 7),
        count = 3 + (z % 6),
        required = pack * count - (1 + (z % (pack - 1)))
      return {
        body: `You need at least ${required} bottles. Each sealed pack of ${pack} costs ${cash(price)}. What is the cheapest purchase that covers the order?`,
        fields: [
          num('Number of packs', count, 'packs'),
          dollars('Total purchase', price * count, {
            traps: [[(required * price) / pack, 'That price assumes you can split a pack.']],
          }),
        ],
        hint: 'How many bottles would you have with one fewer pack?',
        steps: [
          `${count - 1} packs give only ${pack * (count - 1)} bottles.`,
          `One more pack gives ${pack * count}, enough for ${required}.`,
          `Pay ${count} × ${cash(price)} = ${cash(count * price)}.`,
        ],
      }
    }),

    convert: activity('Turn a share into a percent', (z) => {
      const f = blend(z + 1),
        p = (100 * f.fruit) / f.parts
      return {
        body: `A jug contains ${label(f.juice)} of cherry juice and ${label(f.water)} of water. What percentage of the drink is juice?`,
        fields: [
          percent('Juice content', p, {
            traps: [
              [(100 * f.juice) / f.water, 'Use the total drink volume as the denominator.'],
              [p / 100, 'That is the share as a decimal. Express it per hundred.'],
            ],
          }),
        ],
        hint: 'Work out which volume represents 100%.',
        steps: [
          `The total volume is ${f.juice} + ${f.water} = ${label(f.total)}.`,
          `The juice share is ${f.juice} ÷ ${f.total} = ${fmt(p / 100)}.`,
          `Multiply by 100 to get ${p}%.`,
        ],
      }
    }),
    amount: activity('Find the amount in a share', (z) => {
      const total = 25 * (8 + 4 * (z % 5)),
        p = [35, 45, 60, 25, 15, 55][z % 6]
      return {
        body: `The supplier promises ${p}% real fruit juice by volume. How many millilitres of real juice should be in the ${label(total)} bottle?`,
        fields: [num('Real juice', (total * p) / 100, 'mL')],
        hint: 'The full bottle is 100%. How much does each 1% represent?',
        steps: [
          `One percent is ${total} ÷ 100 = ${total / 100} mL.`,
          `${p}% gives ${p} × ${total / 100} = ${label((total * p) / 100)}.`,
        ],
      }
    }),
    undo: activity('Recover the full volume', (z) => {
      const total = 200 + 100 * (z % 8),
        p = [30, 35, 45, 60, 15, 55][z % 6],
        juice = (total * p) / 100
      return {
        body: `A sealed bottle contains ${label(juice)} of juice. The label says juice is ${p}% of the drink. What is the full volume?`,
        fields: [
          num('Whole drink', total, 'mL', {
            traps: [
              [(juice * p) / 100, 'You took a percentage of the part. The full drink must be larger.'],
            ],
          }),
        ],
        hint: 'Find the volume for 1% before scaling to 100%.',
        steps: [
          `${label(juice)} represents ${p}%, so 1% is ${juice} ÷ ${p} = ${label(total / 100)}.`,
          `100% is ${total / 100} × 100 = ${label(total)}.`,
          `Check by multiplying ${total} by ${fmt(p / 100)}. You recover ${label(juice)}.`,
        ],
      }
    }),
    sale: activity('Price a discounted box', (z) => {
      const f = deal(z + 2)
      return {
        body: `A box of cups costs ${cash(f.price)} before a ${f.pct}% discount. Find the saving and the final price. Ignore tax.`,
        fields: [
          dollars('Saving', f.saving),
          dollars('Final price', f.sale, {
            traps: [[f.saving, 'That amount comes off the price. What remains?']],
          }),
        ],
        hint: 'Subtract the saving from the original price.',
        steps: [
          `The saving is ${cash(f.price)} × ${fmt(f.pct / 100)} = ${cash(f.saving)}.`,
          `Pay ${cash(f.price)} − ${cash(f.saving)} = ${cash(f.sale)}. The price is ${f.kept}% of the original.`,
        ],
      }
    }),
    original: activity('Find a missing original price', (z) => {
      const f = deal(z + 3)
      return {
        body: `A case costs ${cash(f.sale)} after ${f.pct}% off. The old label is missing. What did the case cost before the discount?`,
        fields: [
          dollars('Original price', f.price, {
            traps: [
              [
                f.sale * (1 + f.pct / 100),
                'Adding the same percentage starts from a smaller price. Undo the multiplier instead.',
              ],
            ],
          }),
        ],
        hint: 'What percentage of the old price is left?',
        steps: [
          `A ${f.pct}% discount leaves ${f.kept}%.`,
          `${fmt(f.kept / 100)} times the unknown price is ${cash(f.sale)}.`,
          `Divide by ${fmt(f.kept / 100)} to get ${cash(f.price)}. A ${cash(f.saving)} saving brings it back to ${cash(f.sale)}.`,
        ],
      }
    }),
    bounce: activity('Track two changing prices', (z) => {
      const p = [10, 20, 30, 15, 25, 35][z % 6],
        price = (2 + (z % 4)) * 20,
        lower = (price * (100 - p)) / 100,
        result = (lower * (100 + p)) / 100
      return {
        body: `A crate starts at ${cash(price)}. It falls ${p}%, then rises ${p}% from its new price. What is the final price? Explain why the changes have different dollar sizes.`,
        fields: [
          dollars('Final price', result, {
            traps: [[price, 'The second percentage acts on the reduced price.']],
          }),
          explain(
            'Compare the two changes',
            `The same percentage of the smaller second base gives a smaller dollar increase. It cannot recover all of the original cut.`,
          ),
        ],
        hint: 'Write down the intermediate price before applying the increase.',
        steps: [
          `The cut takes off ${cash(price - lower)}, leaving ${cash(lower)}.`,
          `The increase adds ${p}% of ${cash(lower)} = ${cash(result - lower)}.`,
          `You finish at ${cash(result)}, or ${cash(price - result)} below the start.`,
        ],
      }
    }),
    order: activity('Order enough juice', (z) => {
      const f = blend(z),
        n = 12 + (z % 7),
        volume = 250,
        juice = (volume * n * f.fruit) / f.parts,
        size = [750, 500, 400, 1000][z % 4],
        bottles = Math.ceil(juice / size)
      return {
        body: `${f.recipe} You expect to sell ${n} cups of ${label(volume)} each. Juice comes in sealed ${label(size)} bottles. With no waste or stock on hand, how much juice do you need and how many bottles must you buy?`,
        fields: [num('Juice needed', juice, 'mL'), num('Minimum bottle count', bottles, 'bottles')],
        hint: 'Find the volume of the drink, then the juice share. Check whether the last bottle needs to be full.',
        steps: [
          `${n} × ${volume} = ${label(n * volume)} of drink.`,
          `The juice is ${f.fruit}/${f.parts} of that, giving ${label(juice)}.`,
          `${bottles} bottles cover ${label(bottles * size)}. With one fewer you have only ${label((bottles - 1) * size)}.`,
        ],
      }
    }),
    pitch: activity('Choose a promotion', (z) => {
      const price = 3 + (z % 4),
        before = 40 + 10 * (z % 5),
        p = [20, 10, 25, 30][z % 4],
        q = [40, 5, 50, 20, 15, 30, 12, 70][z % 8],
        after = Math.round((before * (100 + q)) / 100)
      const regular = price * before,
        offer = ((price * (100 - p)) / 100) * after
      return {
        body: `You usually sell ${before} cups at ${cash(price)} each. With ${p}% off the price you expect to sell ${after} cups. Which plan brings in more revenue, regular or sale? By how much? Ignore costs and taxes.`,
        fields: [
          regular > offer
            ? phrase('Higher revenue', 'Regular', 'regular price', 'original', 'normal')
            : phrase('Higher revenue', 'Sale', 'discount', 'discounted', 'sale price'),
          dollars('Revenue difference', Math.abs(regular - offer)),
        ],
        hint: 'For each plan, multiply the price per cup by the number sold.',
        steps: [
          `Regular revenue is ${before} × ${cash(price)} = ${cash(regular)}.`,
          `On sale a cup costs ${cash((price * (100 - p)) / 100)}. Selling ${after} brings in ${cash(offer)}.`,
          `The difference is ${cash(Math.abs(regular - offer))}.`,
        ],
        why: 'Revenue is the money collected. A profit decision would also require the cost of making the drinks.',
      }
    }),
    claim: activity('Defend the number on the sign', (z) => {
      const f = blend(z + 3),
        volume = 400 + 80 * (z % 6),
        target = (100 * f.fruit) / f.parts,
        extra = 10 + 5 * (z % 3)
      const actual = (volume * target) / 100,
        goal = (volume * (target + extra)) / 100
      return {
        body: `${f.recipe} The sign promises ${target + extra}% juice. You can change the recipe while keeping the cup full at ${label(volume)}. How much water per cup should you replace with juice? Explain why adding that juice on top would give the wrong share.`,
        fields: [
          num('Water to replace', goal - actual, 'mL'),
          explain(
            'Explain the volume constraint',
            `Replacing water keeps the whole at ${label(volume)}. Adding juice without removing water makes the denominator larger and the resulting percentage too low.`,
          ),
        ],
        hint: 'Compare the required juice volumes for the same full cup.',
        steps: [
          `The recipe gives ${f.fruit}/${f.parts} = ${target}% juice, or ${label(actual)}.`,
          `The sign requires ${target + extra}% × ${label(volume)} = ${label(goal)}.`,
          `Replace ${label(goal - actual)} of water with juice. This raises the share by ${extra} percentage points while keeping the volume fixed.`,
        ],
      }
    }),
  },
}

import { num, money as $, fmt } from './answers.js'
import { fraction } from './probability.js'
import { unit, skill as s, question as q } from './workshop.js'

export const marketIntermediate = {
  description:
    'Take the cherry stand on tour. Compare suppliers, recover original prices and explain why a busy market can still lose money.',
  requires:
    'You can scale a recipe and convert a percentage to a decimal. Use the labelled units for each answer.',
  finish: 'Choose a supplier, reverse a price change and distinguish sales, cost and profit.',
  units: [
    unit(
      'Compare the crates',
      'Make unlike labels comparable.',
      'A supplier sells berries by the kilogram. Another quotes a price for a small punnet. You only have a minute before the truck leaves.',
      'To compare two offers fairly, first express both prices per [same unit] of usable product.',
      ['A 250 g pack costs $3. What is the price per kilogram?', '$12'],
      s(
        'unitcost',
        'Unit price',
        'Price a kilogram',
        'Scale both mass and cost by the same factor to preserve the rate.',
        (a, b) =>
          q(
            `A ${100 * a} g pack of cherries costs ${$((a * b) / 2)}. What is its price per kilogram?`,
            num('Per kilogram', 5 * b, '$'),
            'There are 1,000 grams in a kilogram.',
            `Each 100 g costs ${$((a * b) / 2)} ÷ ${a} = ${$(b / 2)}.`,
            `Ten such portions cost ${$(5 * b)} per kg.`,
            'A price per kilogram gives a common basis even if the shop only sells whole packs.',
          ),
      ),
      s(
        'freight',
        'Delivery',
        'Compare delivered costs',
        'Spread a one-time delivery fee across the full quantity before comparing unit costs.',
        (a, b) =>
          q(
            `Farm A wants ${$(b)} per kg plus ${$(2 * a)} delivery per order. Farm B delivers free at ${$(b + 1)} per kg. For ${4 * a} kg, how much cheaper is A in total?`,
            num('Total saving', 2 * a, '$'),
            'Compare the variable saving with the one-time fee.',
            `Farm A saves $1 per kg, or ${$(4 * a)} on the order before delivery.`,
            `After paying ${$(2 * a)} delivery, the saving is ${$(2 * a)}.`,
            `The totals are ${$(4 * a * b + 2 * a)} at A and ${$(4 * a * (b + 1))} at B.`,
          ),
      ),
    ),
    unit(
      'Count what survives',
      'Use the usable yield as the new whole.',
      'Some fruit arrives bruised. A cheap crate is expensive if much of its weight cannot go into a drink.',
      'If 15% of a shipment is discarded, the usable share of the original shipment is [85%].',
      ['A 20 kg crate has 10% waste. How many kilograms are usable?', '18 kg'],
      s(
        'yield',
        'Yield',
        'Find usable fruit',
        'The usable share and the waste share add to one.',
        (a, b) =>
          q(
            `A delivery weighs ${10 * b} kg. Sorting discards ${5 * a}% by mass. How many kilograms remain?`,
            num('Usable fruit', (b * (20 - a)) / 2, 'kg'),
            'Find the percentage kept before multiplying.',
            `The usable percentage is 100% − ${5 * a}% = ${100 - 5 * a}%.`,
            `Multiply ${10 * b} by ${fmt(1 - a / 20)} to get ${(b * (20 - a)) / 2} kg.`,
            `The usable ${(b * (20 - a)) / 2} kg and discarded ${(a * b) / 2} kg total ${10 * b} kg.`,
          ),
      ),
      s(
        'gross',
        'Gross weight',
        'Order enough before sorting',
        'Divide the required usable amount by the yield fraction to recover the gross amount.',
        (a, b) =>
          q(
            `You need ${a * b} kg of usable berries. Only 80% of the incoming weight can be used. How many kilograms must arrive?`,
            num('Incoming weight', a * b * 1.25, 'kg', {
              traps: [
                [a * b * 1.2, 'Waste is a share of the incoming weight. Divide by the fraction kept.'],
              ],
            }),
            'Which weight is 100%?',
            `Let w be the shipment. Then 0.8w = ${a * b}.`,
            `Divide by 0.8 to get ${a * b * 1.25} kg.`,
            `The discarded 20% is ${(a * b) / 4} kg, leaving ${a * b} kg as planned.`,
          ),
      ),
    ),
    unit(
      'Recover the price tag',
      'Undo a discount or an added charge.',
      'Rain has blurred the original signs. The sale prices survived. Can you reconstruct the prices used yesterday?',
      'To reverse a 25% discount, divide the current price by [0.75].',
      ['A basket costs $36 after 10% off. What was its original price?', '$40'],
      s(
        'reverse',
        'Undo a cut',
        'Recover the price before a sale',
        'The reduced price is a known fraction of the original price.',
        (a, b) =>
          q(
            `A gift box sells for ${$(b * (20 - a))} after a ${5 * a}% discount. What was its original price?`,
            num('Original price', 20 * b, '$'),
            'What fraction of the original price did the buyer pay?',
            `The buyer paid ${100 - 5 * a}%, so ${fmt(1 - a / 20)} times the original equals ${$(b * (20 - a))}.`,
            `Divide the sale price by ${fmt(1 - a / 20)} to get ${$(20 * b)}.`,
            `The discount was ${$(a * b)}. Taking this from ${$(20 * b)} reproduces the sale price.`,
          ),
      ),
      s(
        'inclusive',
        'Fee included',
        'Separate an included fee',
        'An added percentage is based on the pre-fee cost, so the final total exceeds 100% of that cost.',
        (a, b) =>
          q(
            `A supplier invoice totals ${$(a * (100 + b))}, including a ${b}% service charge on the original price. What is the service charge in dollars?`,
            num('Fee', a * b, '$'),
            'First recover the original, then subtract it from the invoice.',
            `The invoice represents ${100 + b}% of the base. Divide by ${fmt(1 + b / 100)} to get ${$(100 * a)}.`,
            `The fee is ${$(a * (100 + b))} − ${$(100 * a)} = ${$(a * b)}.`,
            'Calculating the stated percentage of the final bill would also charge a fee on the fee.',
          ),
      ),
    ),
    unit(
      'The second sticker',
      'Combine two changes in sequence.',
      'The market manager offers a discount, then the stall adds another. Each sticker acts on the amount showing at that moment.',
      'For successive percentage discounts, [multiply] the fractions of the price that remain.',
      ['A 20% discount is followed by 10% off the new price. What is the combined discount?', '28%'],
      s(
        'compound',
        'Two cuts',
        'Combine two discounts',
        'Each new discount acts on the remaining price. Multiply the retention factors.',
        (a, b) =>
          q(
            `A box starts at ${$(20 * b)}. Take ${5 * a}% off, then another 20% off the new price. What is the final price?`,
            num('Final price', b * (20 - a) * 0.8, '$'),
            'Track the amount left after each cut.',
            `The first sticker leaves ${$(20 * b)} × ${fmt(1 - a / 20)} = ${$(b * (20 - a))}.`,
            `The second leaves ${$(b * (20 - a))} × 0.8 = ${$(b * (20 - a) * 0.8)}.`,
            'Adding the two discount rates would give the second sticker too much weight.',
          ),
      ),
      s(
        'factor',
        'Net change',
        'Translate a multiplier back to a rate',
        'A final multiplier below one represents a decrease. Subtract it from one to get the lost share.',
        (a, b) =>
          q(
            `Sales volume rises by ${5 * a}% and then falls by ${5 * (a + 1)}% of the new amount. By what percentage is the final volume below the start?`,
            num('Decrease', 5 + (a * (a + 1)) / 4, '%'),
            'Imagine starting with 100 units. The second change uses a different base.',
            `Multiply ${fmt(1 + a / 20)} by ${fmt(1 - (a + 1) / 20)} to get ${fmt(((20 + a) * (19 - a)) / 400)}.`,
            `Subtract that multiplier from 1 and multiply by 100. The decrease is ${5 + (a * (a + 1)) / 4}%.`,
            'The second percentage acts on a larger amount, so the loss exceeds five percent.',
          ),
      ),
    ),
    unit(
      'Report the change',
      'Recognise two meanings of “up”.',
      'A sign claims the share of repeat customers is up by 10%. A colleague says 10 percentage points. The old report will settle the argument.',
      'Subtracting two percentages gives their difference in [percentage points].',
      ['The return rate rises from 20% to 25%. What is the relative increase?', '25%'],
      s(
        'points',
        'Point gap',
        'Measure a percentage-point shift',
        'A point difference is the new percentage minus the old one, without a division.',
        (a, b) =>
          q(
            `${5 * a}% of visitors bought a drink in May. In June the figure was ${5 * a + b}%. How many percentage points did it rise?`,
            num('Percentage points', b),
            'The question asks for a difference on the percentage scale.',
            `The two readings are ${5 * a}% and ${5 * a + b}%.`,
            `Subtract ${5 * a} from ${5 * a + b} to get ${b} percentage points.`,
            'A relative increase would compare this gap with the May figure.',
          ),
      ),
      s(
        'relative',
        'Relative rise',
        'Use the original rate as the base',
        'Relative change divides the gap by the original value.',
        (a, b) =>
          q(
            `The share of buyers who bring a cup rises from ${5 * b}% to ${5 * b + (a * b) / 2}%. What is the relative percentage increase in that share?`,
            num('Relative increase', 10 * a, '%'),
            'Divide the point gap by the old share.',
            `The share rises by ${(a * b) / 2} percentage points.`,
            `Divide ${(a * b) / 2} by ${5 * b} and multiply by 100 to get ${a * 10}%.`,
            `Multiplying ${5 * b}% by ${fmt(1 + a / 10)} gives ${5 * b + (a * b) / 2}%.`,
          ),
      ),
    ),
    unit(
      'Close the till',
      'Separate sales from profit.',
      'You sold more cups at a lower price. Count the money left after all costs before deciding whether to repeat the offer.',
      'To find profit from sales, subtract [all costs] from revenue.',
      [
        'You sell 40 cups for $3 each. Ingredients cost $1 per cup and rent is $30. What is the profit?',
        '$50',
      ],
      s(
        'profit',
        'Profit',
        'Account for one-time costs',
        'Revenue is all sales income. Profit is what remains after variable and fixed costs.',
        (a, b) =>
          q(
            `Sell ${10 * b} cups at ${$(a + 2)} each. Each costs ${$(a)} to make and the market fee is ${$(5 * b)} once. What profit remains?`,
            num('Profit', 15 * b, '$'),
            'Find the contribution per cup before subtracting rent.',
            `Each cup leaves ${$(a + 2)} − ${$(a)} = $2. The cups contribute ${$(20 * b)}.`,
            `Subtract ${$(5 * b)} to leave ${$(15 * b)}.`,
            `Revenue of ${$(10 * b * (a + 2))} also has to cover ${$(10 * a * b)} of ingredients.`,
          ),
      ),
      s(
        'target',
        'Sales goal',
        'Set a minimum sales target',
        'Cover the fixed fee and target profit with the contribution from each sale.',
        (a, b) =>
          q(
            `You earn ${$(a)} per cup after ingredients. Trading costs ${$(a * b)} for the day. How many cups must you sell to make at least ${$(a * b + 1)} profit?`,
            num('Minimum cups', 2 * b + 1),
            'Combine the fee and desired profit. A fraction of a cup cannot be sold.',
            `The cups must contribute at least ${$(2 * a * b + 1)}. ${2 * b} cups bring only ${$(2 * a * b)}.`,
            `Round up to ${2 * b + 1} cups.`,
            `This gives ${$(a * (b + 1))} profit. With one fewer cup the target would be missed by $1.`,
          ),
      ),
    ),
  ],
  links: [
    ['unitcost', 'yield', 'The usable mass determines the cost per usable kilogram.'],
    ['gross', 'reverse', 'Both work backwards by dividing by the fraction kept.'],
    ['freight', 'inclusive', 'Compare charges by checking which quantity each fee is based on.'],
    ['reverse', 'compound', 'A sequence of discounts can be reversed by dividing by each factor.'],
    ['factor', 'relative', 'Subtract one from a growth factor to obtain relative change.'],
    [
      'points',
      'reverse',
      'A change in a quoted discount rate alters the fraction of the original paid.',
    ],
    ['unitcost', 'profit', 'The cost per sale determines how much of the selling price is left.'],
    ['compound', 'profit', 'A discount changes revenue per sale while costs may stay fixed.'],
    [
      'relative',
      'target',
      'A relative growth goal translates the original sales count into a new target.',
    ],
  ],
}

export const marketHard = {
  description:
    'Manage a bottling line. Blend concentrates, investigate misleading averages and set a price that protects your profit after fees.',
  requires:
    'You can reverse a percentage change and follow a linear equation. Treat liquid volumes as additive.',
  finish:
    'Balance an ingredient, weight a rate by the right base and defend a profitable selling price.',
  units: [
    unit(
      'Two barrels, one recipe',
      'Mix strengths by balancing the juice.',
      'One barrel is weak and the other is strong. The sign promises exactly 30% juice. How much should you pour from each?',
      'For a blend, multiply each volume by its strength and add the amounts of [pure juice].',
      ['What is the juice percentage after mixing 2 L of 20% juice with 6 L of 60% juice?', '50%'],
      s(
        'blend',
        'Blend',
        'Weight a concentration',
        'A blend’s concentration is total pure ingredient divided by total volume.',
        (a, b) =>
          q(
            `Mix ${a} L of 20% juice with ${3 * a} L of ${20 + 4 * b}% juice. Find the final juice percentage.`,
            num('Juice share', 20 + 3 * b, '%'),
            'The second barrel supplies three quarters of the blend.',
            `The weights are 1/4 and 3/4. The stronger liquid is ${4 * b} points above 20%.`,
            `Add three quarters of ${4 * b} points to 20% to get ${20 + 3 * b}%.`,
            'The final strength lies closer to that of the larger barrel.',
          ),
      ),
      s(
        'recipe',
        'Mix target',
        'Reverse-engineer a blend',
        'Start with the weaker liquid. Every litre replaced by the stronger one adds the strength difference in pure juice.',
        (a, b) =>
          q(
            `Make ${4 * b} L of 30% juice using only 20% and 60% juice. How many litres of each are needed?`,
            [num('60% juice', b, 'L'), num('20% juice', 3 * b, 'L')],
            'Imagine starting with the full target volume at 20%.',
            `The blend needs ${fmt(0.4 * b)} L more pure juice than an all-20% batch. Each litre switched adds 0.4 L.`,
            `Switch ${fmt(0.4 * b)} ÷ 0.4 = ${b} L. The remaining ${3 * b} L is the weaker juice.`,
            `Pure juice totals ${fmt(0.6 * b)} + ${fmt(0.6 * b)} = ${fmt(1.2 * b)} L, exactly 30% of ${4 * b} L.`,
          ),
      ),
    ),
    unit(
      'Under the summer sun',
      'Change the total while conserving one ingredient.',
      'A syrup kettle loses water as it heats. Its sugar content stays fixed while its concentration rises. Which number can you trust throughout?',
      'When only water evaporates from syrup, the [mass of sugar] remains constant.',
      [
        'A 10 kg batch contains 20% sugar. Only water evaporates until 8 kg remain. What percentage is sugar now?',
        '25%',
      ],
      s(
        'evaporate',
        'Evaporate',
        'Track what stays behind',
        'Removing water changes total mass while leaving the mass of dissolved sugar intact.',
        (a, b) =>
          q(
            `A ${10 * b} kg batch is 20% sugar by mass. Only water evaporates. How many kilograms must evaporate for the syrup to reach 40% sugar?`,
            num('Water removed', 5 * b, 'kg'),
            'Find the unchanged mass of sugar, then the final total.',
            `The batch holds ${2 * b} kg sugar. At 40%, the final mass is ${2 * b} ÷ 0.4 = ${5 * b} kg.`,
            `The kettle lost ${10 * b} − ${5 * b} = ${5 * b} kg of water.`,
            'Doubling concentration here requires halving the mass because the sugar amount stays fixed.',
          ),
      ),
      s(
        'water',
        'Dilution',
        'Restore a recipe with water',
        'Adding pure water increases the denominator alone. Distinguish the new total from the amount added.',
        (a, b) =>
          q(
            `You have ${2 * a} L of 45% juice. How much pure water brings it to 30%?`,
            num('Water added', a, 'L'),
            'Only the liquid volume changes. First compute pure juice.',
            `Pure juice is 0.45 × ${2 * a} = ${fmt(0.9 * a)} L. The desired volume is ${fmt(0.9 * a)} ÷ 0.30 = ${3 * a} L.`,
            `Add ${3 * a} − ${2 * a} = ${a} L of water.`,
            `The new volume is ${3 * a} L, which includes the original liquid.`,
          ),
      ),
    ),
    unit(
      'The refill cycle',
      'Follow an ingredient through repeated replacement.',
      'The tasting team removes part of a well-stirred batch, refills it with water, then repeats. How much original concentrate survives?',
      'If one quarter of a uniform blend is removed and replaced with water twice, the fraction of original juice left is [9/16].',
      [
        'In each round, half a well-mixed tank is replaced with water. What fraction of the original syrup remains after 3 rounds?',
        '1/8',
      ],
      s(
        'replace',
        'Refill',
        'Track repeated dilution',
        'Every well-mixed removal takes out the same fraction of the ingredient as of the liquid.',
        (a, b) =>
          q(
            `A tank holds ${16 * a} L of pure juice. Twice, drain one quarter and replace it with water. Mix thoroughly before each drain. How many litres of pure juice remain in the tank?`,
            num('Pure juice remaining', 9 * a, 'L'),
            'Multiply the ingredient amount by the fraction that stays each time.',
            `After one refill, ${16 * a} × 3/4 = ${12 * a} L of original juice remains.`,
            `The second leaves ${12 * a} × 3/4 = ${9 * a} L.`,
            'Adding water restores the liquid volume. The second drain contains some of that water.',
          ),
      ),
      s(
        'retention',
        'Retention',
        'Infer a replacement fraction',
        'When the same fraction survives each round, two rounds square that fraction.',
        (a, b) => {
          const k = a + 1
          return q(
            `A tank starts with 100 L of pure juice. In each of two rounds the same fraction of the well-mixed liquid is replaced with water. ${k * k} L of pure juice remains. What percentage was replaced each round?`,
            num('Replaced per round', 100 - 10 * k, '%'),
            'Find the positive fraction that gives the observed share when squared.',
            `The retained fraction squared is ${k * k}/100, so the retained fraction is ${k}/10.`,
            `Each round kept ${10 * k}% of the juice and replaced ${100 - 10 * k}%.`,
            `Check the sequence of litres of pure juice. 100 → ${10 * k} → ${k * k}.`,
          )
        },
      ),
    ),
    unit(
      'The average that lied',
      'Combine groups with different sizes.',
      'A tiny stall reports a perfect day. The main stall served a much larger crowd. Averaging the two rates would give each stall equal weight.',
      'To pool a customer rate, divide total successes by the [total number of customers].',
      [
        'One stall sells to 8 of 10 visitors. A second sells to 30 of 90 visitors. What is the combined sales rate?',
        '38%',
      ],
      s(
        'pooled',
        'Pool rates',
        'Weight by group size',
        'A group’s contribution to an overall rate is proportional to its denominator.',
        (a, b) =>
          q(
            `Of ${10 * a} morning visitors, ${5 * a} buy. Of ${40 * a} afternoon visitors, ${4 * b} buy. What percentage of all visitors buy? Give an exact answer as a fraction if needed.`,
            num('Overall rate', ((5 * a + 4 * b) * 2) / a, '%', {
              answer: fraction((5 * a + 4 * b) * 2, a) + '%',
            }),
            'Combine both customer counts before dividing.',
            `There are ${5 * a + 4 * b} buyers among ${50 * a} visitors.`,
            `The percentage is 100 × ${5 * a + 4 * b} ÷ ${50 * a} = ${(5 * a + 4 * b) * 2}/${a} percent.`,
            'The afternoon has four times as many visitors and contributes four times as much weight.',
          ),
      ),
      s(
        'missing',
        'Missing rate',
        'Recover the hidden group',
        'Subtract known successes and known group size from the corresponding totals before dividing.',
        (a, b) =>
          q(
            `Across two stalls, ${(a + 2) * b} of ${20 * b} visitors buy. The first stall sells to ${2 * b} of ${10 * b} visitors. What is the buying rate at the second stall?`,
            num('Second stall', 10 * a, '%'),
            'Recover the buyer and visitor counts separately.',
            `The second stall has ${(a + 2) * b} − ${2 * b} = ${a * b} buyers and ${10 * b} visitors.`,
            `The share is ${a * b} ÷ ${10 * b} = ${10 * a}%.`,
            `The groups are equally large. Their rates of 20% and ${10 * a}% combine to ${10 + 5 * a}%.`,
          ),
      ),
    ),
    unit(
      'Whose percentage?',
      'Choose the right base for profit.',
      'A partner asks for a 20% margin. You mark up cost by 20%, then discover you promised more than you charged for.',
      'Markup divides profit by cost. Gross margin divides the same profit by [selling price].',
      ['A drink costs $6 and sells for $10. What is the gross margin?', '40%'],
      s(
        'margin',
        'Margin',
        'Compare markup and margin',
        'The same profit is a smaller percentage of a positive selling price than of the lower cost.',
        (a, b) =>
          q(
            `A case costs ${$(4 * b)} and sells for ${$((a + 4) * b)}. Find the markup on cost and the gross margin on sales.`,
            [
              num('Markup', 25 * a, '%'),
              num('Margin', (100 * a) / (a + 4), '%', { answer: fraction(100 * a, a + 4) + '%' }),
            ],
            'Use the same gross profit with two different denominators.',
            `Gross profit is ${$(a * b)}. Divide by the ${$(4 * b)} cost for a ${25 * a}% markup.`,
            `Divide by the ${$((a + 4) * b)} price for a gross margin of ${fraction(100 * a, a + 4)}%.`,
            'In each case the numerator is the same. Changing the reference amount changes the percentage.',
          ),
      ),
      s(
        'pricing',
        'Price target',
        'Price for a promised margin',
        'Cost occupies the share of price left after the target margin.',
        (a, b) =>
          q(
            `A tray costs ${$((20 - a) * b)}. You need a gross margin of ${5 * a}% of the selling price. What should you charge?`,
            num('Selling price', 20 * b, '$'),
            'What share of the selling price can cover cost?',
            `Cost must be ${100 - 5 * a}% of the selling price.`,
            `Divide ${$((20 - a) * b)} by ${fmt(1 - a / 20)} to get ${$(20 * b)}.`,
            `The difference is ${$(a * b)}, which is ${5 * a}% of the price.`,
          ),
      ),
    ),
    unit(
      'A platform deal',
      'Trace fees and discounts to the final payout.',
      'A delivery service promises more orders but takes a cut of each sale. A coupon changes both the amount customers pay and the fee. Can the stall afford the offer?',
      'A platform charging 10% of a discounted sale pays the seller [90%] of the amount the buyer pays.',
      [
        'A $50 item is discounted by 20%. The platform keeps 10% of the discounted price. What reaches the seller?',
        '$36',
      ],
      s(
        'payout',
        'Payout',
        'Work back from a net payout',
        'Discounts and fees stack as factors. Divide by their product to recover the list price.',
        (a, b) =>
          q(
            `A coupon takes 20% off. The platform keeps 10% of what buyers pay. What list price yields a payout of ${$(18 * b)} per sale?`,
            num('List price', 25 * b, '$'),
            'What fraction of the list price survives both steps?',
            `The payout factor is 0.8 × 0.9 = 0.72.`,
            `Divide ${$(18 * b)} by 0.72 to obtain ${$(25 * b)}.`,
            `The buyer pays ${$(20 * b)}, from which the platform keeps ${$(2 * b)}.`,
          ),
      ),
      s(
        'promo',
        'Promo goal',
        'Test a promotion against fixed costs',
        'A campaign breaks even when net contribution across all sales covers the one-time cost.',
        (a, b) =>
          q(
            `A ${$(10 * a)} box sells at 20% off. A platform keeps 25% of the discounted price. Making a box costs ${$(5 * a)}. The campaign fee is ${$(a * b + 1)} once. What is the minimum number of sales to cover all costs?`,
            num('Minimum sales', b + 1),
            'Find the profit on one sale before the campaign fee.',
            `The buyer pays ${$(8 * a)}. The stall receives ${$(6 * a)}, leaving ${$(a)} after production.`,
            `The first ${b} sales leave ${$(a * b)}, $1 short. It takes ${b + 1} sales.`,
            `At that point the stall keeps ${$(a - 1)} after all costs. Extra volume cannot rescue a negative per-sale contribution.`,
          ),
      ),
    ),
  ],
  links: [
    ['blend', 'evaporate', 'Both calculations start by finding how much pure ingredient is present.'],
    ['recipe', 'water', 'Dilution is the special case where the second liquid contains no juice.'],
    ['water', 'replace', 'Refilling with water dilutes only what is left after draining.'],
    ['retention', 'payout', 'Sequential percentage changes multiply their retained shares.'],
    [
      'blend',
      'pooled',
      'Volumes weight strengths in the same way that group sizes weight success rates.',
    ],
    [
      'missing',
      'pricing',
      'Subtract a known share from a total to understand the part still available.',
    ],
    ['pooled', 'margin', 'Choosing the wrong denominator changes the meaning of a rate.'],
    ['pricing', 'payout', 'Both problems work backwards from a known amount and a retained percentage.'],
    ['margin', 'promo', 'A platform fee cuts the amount of each sale available to cover costs.'],
  ],
}

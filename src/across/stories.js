import { fraction } from '../learn/probability.js'
import { money, num } from '../learn/answers.js'

// Each story joins two specific ideas the learner has tried. Keep the
// subjects out of the prompt so the learner can choose a method first.
export const stories = [
  {
    id: 'picnic',
    title: 'The picnic train',
    a: 'rail/total',
    b: 'market/whole',
    hint: 'Add both liquids, then apply the delivery charge once for each litre and the fee once for the order.',
    link: 'The whole drink sets the number of litres you pay to carry. Only the charge per litre repeats.',
    make(z) {
      const red = 2 + z,
        water = 4 + z,
        litres = red + water,
        fee = 3 + z,
        rate = 2 + (z % 3)
      return {
        body: `A picnic group mixes ${red} litres of cherry juice with ${water} litres of water. The railway charges ${money(fee)} per order plus ${money(rate)} per litre of the finished drink. How much will delivery cost?`,
        field: num('Delivery cost', fee + rate * litres, '$', {
          traps: [
            [fee + red * rate, 'The water travels too. The railway charges for the whole mixture.'],
            [rate * litres, 'Include the one-time order fee.'],
          ],
        }),
        steps: [
          `The whole drink is ${red} + ${water} = ${litres} litres.`,
          `One fee plus the charge for all ${litres} litres gives ${money(fee)} + ${litres} × ${money(rate)} = ${money(fee + litres * rate)}.`,
        ],
      }
    },
  },
  {
    id: 'parcel',
    title: 'The mystery parcel',
    a: 'market/fraction',
    b: 'festival/share',
    hint: 'Count the parcels you would be happy to draw, then count all the parcels you might draw.',
    link: 'The share of cherry parcels is also the chance of picking one because every parcel is equally likely.',
    make(z) {
      const cherry = 2 + z,
        lemon = 8 + z,
        total = cherry + lemon,
        answer = fraction(cherry, total)
      return {
        body: `A box holds ${cherry} cherry parcels and ${lemon} lemon parcels. A machine picks one parcel, giving each the same chance. What is the probability of getting cherry?`,
        field: num('Chance of cherry', cherry / total, '', {
          answer,
          traps: [[cherry / lemon, 'That compares cherry to lemon. Include both kinds in the total.']],
        }),
        steps: [
          `There are ${cherry} + ${lemon} = ${total} equally likely parcels.`,
          `Cherry accounts for ${cherry} of the ${total}. Its chance is ${answer}.`,
        ],
      }
    },
  },
  {
    id: 'paint',
    title: 'The sign painter',
    a: 'rail/fixed',
    b: 'festival/build',
    hint: 'Find the number of gold sections from the winning percentage. Remove the cost of painting them from the bill.',
    link: 'The chance determines the number of gold sections. Once you know their cost, the rest of the bill is fixed.',
    make(z) {
      const gold = 2 + z,
        price = 2 + (z % 2),
        fee = 5 + z,
        total = price * gold + fee
      return {
        body: `A painter divides a fair wheel into 10 equal sections. Gold wins with a ${gold * 10}% chance. The ${money(total)} bill consists of a setup fee plus ${money(price)} for each gold section. What is the setup fee?`,
        field: num('Setup fee', fee, '$', {
          traps: [[gold * price, 'That is the paint charge alone. Find what is left on the bill.']],
        }),
        steps: [
          `${gold * 10}% of 10 means ${gold} sections are gold. Painting them costs ${gold} × ${money(price)} = ${money(price * gold)}.`,
          `Remove that amount from the bill. The setup fee is ${money(total)} − ${money(price * gold)} = ${money(fee)}.`,
        ],
      }
    },
  },
  {
    id: 'courier',
    title: 'The courier’s quote',
    a: 'rail-intermediate/slope',
    b: 'market-intermediate/freight',
    hint: 'The order increases by three crates twice. Find the price of the second increase, then share the total across all eight.',
    link: 'The slope prices one extra crate. The average price also includes a share of the one-time fee.',
    make(z) {
      const rate = 3 + z,
        fee = 16 + 8 * z,
        first = fee + rate * 2,
        second = fee + rate * 5,
        total = fee + rate * 8
      return {
        body: `The same courier charges ${money(first)} to deliver 2 crates and ${money(second)} to deliver 5. The bill is a fixed fee plus a constant amount per crate. For one shipment of 8 crates, what is the average delivery cost per crate, including the fee?`,
        field: num('Cost per crate', total / 8, '$', {
          traps: [
            [rate, 'That is just the charge for an extra crate. The average includes the fixed fee.'],
            [total, 'That is the entire bill. Share it across eight crates.'],
          ],
        }),
        steps: [
          `Three more crates add ${money(second - first)}, or ${money(rate)} each. Adding three more again takes the bill to ${money(total)}.`,
          `Share the bill, including its fixed fee, across 8 crates. ${money(total)} ÷ 8 = ${money(total / 8)} per crate.`,
        ],
      }
    },
  },
  {
    id: 'orchard',
    title: 'The orchard gate',
    a: 'market-intermediate/yield',
    b: 'festival-intermediate/path',
    hint: 'Start with a harvest of 100. How many survive the first check, and what share of those go into gift boxes?',
    link: 'The second percentage uses only fruit that passed the first check. Following both branches multiplies the two shares.',
    make(z) {
      const waste = 10 + 5 * z,
        pass = 100 - waste,
        rate = 20 + 10 * (z % 4),
        pct = (pass * rate) / 100
      return {
        body: `The orchard rejects ${waste}% of its cherries. Of the cherries that pass, ${rate}% go into gift boxes. A cherry is chosen at random from the original harvest. What is the probability it goes into a gift box?`,
        field: num('Chance of a gift box', pct / 100, '', {
          answer: `${pct}%`,
          traps: [[rate / 100, 'That percentage applies only after the first check.']],
        }),
        steps: [
          `The usable share is 100% − ${waste}% = ${pass}%.`,
          `The chance of passing and then entering a gift box is ${pass}% × ${rate}% = ${pct}%.`,
        ],
      }
    },
  },
  {
    id: 'booth',
    title: 'The game booth',
    a: 'rail-intermediate/zero',
    b: 'festival-intermediate/net',
    hint: 'Calculate the average prize cost per play. How much of the entry fee remains to cover the rent?',
    link: 'Average income per play is the slope of expected profit. The point where that profit is zero is the expected break-even point.',
    make(z) {
      const payout = 4 * (2 + z),
        margin = 2 + (z % 3),
        entry = payout / 4 + margin,
        plays = 10 + 2 * z,
        fee = plays * margin
      return {
        body: `Renting a booth costs ${money(fee)}. Each play brings in ${money(entry)}. One play in four wins a ${money(payout)} prize on average, and all other plays pay nothing. How many plays make the expected profit exactly zero?`,
        field: num('Plays', plays, 'plays', {
          traps: [[fee / entry, 'Each play also creates a prize cost on average.']],
        }),
        steps: [
          `A play costs the booth ${money(payout)} × ¼ = ${money(payout / 4)} in expected prizes. It contributes ${money(entry)} − ${money(payout / 4)} = ${money(margin)} on average.`,
          `${money(fee)} ÷ ${money(margin)} gives ${plays} plays to break even in expectation. The actual number of wins can vary.`,
        ],
      }
    },
  },
  {
    id: 'licence',
    title: 'The night market',
    a: 'rail-hard/margin',
    b: 'market-hard/margin',
    hint: 'How many sales would cover the licence exactly? The first sale after that point earns a profit.',
    link: 'A percentage of selling price becomes dollars earned per sale. Covering a fixed cost is different from earning a positive profit.',
    make(z) {
      const margin = 2 + z,
        price = margin * 4,
        breakEven = 8 + z,
        fee = margin * breakEven
      return {
        body: `A stall sells boxes for ${money(price)} each. After the cost of each box, 25% of its selling price is left to cover a ${money(fee)} stall licence. There are no other costs. What is the smallest whole number of boxes that gives a strictly positive profit?`,
        field: num('Boxes', breakEven + 1, 'boxes', {
          traps: [[breakEven, 'That covers the licence exactly. Profit is still zero.']],
        }),
        steps: [
          `Each sale contributes 25% of ${money(price)}, or ${money(margin)}.`,
          `Selling ${breakEven} boxes covers ${money(fee)} exactly. One more gives a positive profit, so sell at least ${breakEven + 1}.`,
        ],
      }
    },
  },
  {
    id: 'lantern',
    title: 'The lantern workshop',
    a: 'market-hard/pooled',
    b: 'festival-hard/bayes',
    hint: 'Calculate the count of faults at each workshop. Compare the count for A with the total faulty stock.',
    link: 'Large workshops contribute more opportunities for faults. Once a fault is known, the relevant whole is the pool of faulty lanterns.',
    make(z) {
      const a = 2 + z,
        b = 8 + z,
        all = a + b
      return {
        body: `Workshop A made ${10 * a} lanterns and 10% are faulty. Workshop B made ${20 * b} lanterns and 5% are faulty. An inspector picks one faulty lantern uniformly at random from the combined faulty stock. What is the probability it came from A?`,
        field: num('Chance of A', a / all, '', {
          answer: fraction(a, all),
          traps: [
            [2 / 3, 'Those rates come from different batch sizes. Count the faulty lanterns first.'],
            [0.1, 'That is the chance of a fault given A. The question gives you the fault instead.'],
          ],
        }),
        steps: [
          `A supplies ${10 * a} × 10% = ${a} faults. B supplies ${20 * b} × 5% = ${b}.`,
          `Among ${all} faulty lanterns, ${a} came from A. The chance is ${fraction(a, all)}.`,
        ],
      }
    },
  },
  {
    id: 'finale',
    title: 'Tickets for the finale',
    a: 'rail-hard/capacity',
    b: 'festival-hard/cap',
    hint: 'What limits the number of ticket sales? Divide the payout budget by the expected number of winners.',
    link: 'Use the binding capacity to count entries. The expected number of winners determines how much the budget allows per prize.',
    make(z) {
      const people = 40 + 4 * z,
        limit = people + (z % 2 ? 0 : 8),
        tickets = people + (z % 2 ? 8 : 0),
        award = 6 + z,
        cost = (people / 4) * award
      return {
        body: `The final show has ${limit} seats and ${tickets} printed tickets. Sell as many as possible, at most one ticket per seat. Each sold ticket independently wins the same cash prize with probability ¼. What is the largest prize per winner if the expected total payout must be at most ${money(cost)}?`,
        field: num('Prize per winner', award, '$', {
          traps: [[cost / people, 'That is the budget per ticket. Only one in four wins on average.']],
        }),
        steps: [
          `The smaller limit is ${people} entries. At ¼ per entry the expected number of winners is ${people / 4}.`,
          `${money(cost)} ÷ ${people / 4} = ${money(award)} per winner. This caps the average payout, so an individual show can still cost more.`,
        ],
      }
    },
  },
]

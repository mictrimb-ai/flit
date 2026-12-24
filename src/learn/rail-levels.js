import { num, linear, money as $ } from './answers.js'
import { unit, skill as s, question as q } from './workshop.js'

export const railIntermediate = {
  description:
    'Join the dispatch desk. Recover missing rates, track a falling balance and test a timetable against a budget.',
  requires:
    'You can write a linear rule and solve a one-step equation. A rate may now be negative or fractional.',
  finish:
    'Rebuild a rule from two observations and decide which whole-number answers work in the real system.',
  units: [
    unit(
      'The missing price board',
      'Read a rate from two receipts.',
      'The station sign has blown down. Two riders have receipts for different distances. Can you recover the price of a kilometre without knowing the booking fee?',
      'With a fixed fee and a constant rate, divide the change in cost by the [change in distance] to recover the rate.',
      [
        'Two fares on the same line are $13 for 3 km and $25 for 7 km. With a fixed fee and constant rate, what does one more kilometre cost?',
        '$3',
      ],
      s(
        'slope',
        'Slope',
        'Find the fare per kilometre',
        'Slope measures the change in output for one more unit of input.',
        (a, b) =>
          q(
            `A taxi charges a fixed fee plus a rate per km. A 2 km ride costs ${$(b + 2 * a)}. A 7 km ride costs ${$(b + 7 * a)}. What is the rate?`,
            num('Price per km', a, '$'),
            'Subtract the two bills to cancel the fee.',
            `The extra 5 km cost ${$(b + 7 * a)} − ${$(b + 2 * a)} = ${$(5 * a)}.`,
            `Divide ${$(5 * a)} by 5 to get ${$(a)} per km.`,
            `At both distances, the fee left over is ${$(b)}.`,
          ),
      ),
      s(
        'origin',
        'Intercept',
        'Recover the flat fee',
        'The intercept is the value at zero. Subtract the cost of all units already used.',
        (a, b) =>
          q(
            `A courier charges a fixed fee and one rate per parcel. Four parcels cost ${$(4 * b + a)} and ten cost ${$(10 * b + a)}. Find the fixed fee.`,
            num('Fixed fee', a, '$'),
            'What do the six extra parcels cost?',
            `Each parcel costs (${$(10 * b + a)} − ${$(4 * b + a)}) ÷ 6 = ${$(b)}.`,
            `Subtract the cost of four parcels from the smaller bill. ${$(4 * b + a)} − ${$(4 * b)} = ${$(a)}.`,
            `Ten parcels plus that fee cost ${$(10 * b + a)}, exactly the second receipt.`,
          ),
      ),
    ),
    unit(
      'The last credit',
      'Use a rate that points down.',
      'At the depot, a prepaid card loses credit with each ride. The fare is positive. What sign must the change in the balance have?',
      'A balance starts above zero and falls by a fixed amount per ride. Its slope against ride count is [negative].',
      ['A card starts with $32 and loses $3 per trip. What is the balance after 6 trips?', '$14'],
      s(
        'fall',
        'Falling rate',
        'Write a decreasing rule',
        'A negative slope means each additional unit reduces the remaining amount.',
        (a, b) =>
          q(
            `A pass starts with ${$(a * b)} and spends ${$(a)} per ride. Write the remaining balance in dollars after r rides, before any top-up.`,
            linear('Balance', 'r', -a, a * b),
            'Start with the balance at zero rides.',
            `The cost of r rides is ${a}r dollars.`,
            `Subtract that cost from the starting amount to get ${a * b} − ${a}r.`,
            `At r = ${b}, the balance reaches zero. A plus sign would make it rise.`,
          ),
      ),
      s(
        'zero',
        'Zero point',
        'Find when the tank runs dry',
        'The horizontal intercept is the input at which a quantity reaches zero.',
        (a, b) =>
          q(
            `An engine uses ${b} litres per hour at a steady rate. After 2 hours it still has ${a * b} litres. How long after departure will the tank be empty?`,
            num('Total time', a + 2, 'hours'),
            'Find the remaining time, then place it on the original clock.',
            `The fuel left covers ${a * b} ÷ ${b} = ${a} more hours.`,
            `Add the first 2 hours to get ${a + 2} hours after departure.`,
            `Reporting only ${a} hours would start the clock at the fuel check.`,
          ),
      ),
    ),
    unit(
      'Half a minute matters',
      'Change rate units without changing the journey.',
      'The dashboard speaks in kilometres per hour, but the platform clock counts minutes. How can you compare them?',
      'To express a speed in kilometres per minute, [divide] the speed in kilometres per hour by 60.',
      ['A train travels at 90 km/h. How far does it go in 8 minutes at that speed?', '12 km'],
      s(
        'units',
        'Time units',
        'Convert a rate before using it',
        'Divide an hourly amount across 60 equal minutes before multiplying by minutes.',
        (a, b) =>
          q(
            `A shuttle runs at ${30 * a} km/h for ${2 * b} minutes at constant speed. How far does it go?`,
            num('Distance', a * b, 'km'),
            'Convert kilometres per hour to kilometres per minute.',
            `It covers ${30 * a} ÷ 60 = ${a / 2} km each minute.`,
            `In ${2 * b} minutes it covers ${a / 2} × ${2 * b} = ${a * b} km.`,
            'Using minutes directly with an hourly speed would exaggerate the distance by a factor of 60.',
          ),
      ),
      s(
        'fractional',
        'Half units',
        'Solve with a fractional rate',
        'Clearing a denominator means multiplying every term on both sides by that denominator.',
        (a, b) =>
          q(
            `A bicycle costs ${$(b)} to unlock plus $1.50 a minute. The total is ${$(b + 3 * a)}. How many minutes were billed?`,
            num('Rental time', 2 * a, 'minutes'),
            'Set the unlock fee aside before dividing by 1.5.',
            `The timed part costs ${$(b + 3 * a)} − ${$(b)} = ${$(3 * a)}.`,
            `Divide by 1.5, or multiply by 2 and divide by 3, to get ${2 * a} minutes.`,
            `Adding the fee back gives ${$(b)} + ${$(3 * a)} = ${$(b + 3 * a)}.`,
          ),
      ),
    ),
    unit(
      'One ticket, many riders',
      'Distribute a group charge correctly.',
      'A coach operator quotes a fare per person. A second operator quotes one charge for the entire party. Which costs repeat?',
      'In a group price of 4(x + 3), the $3 supplement is charged [four times].',
      [
        'A $5 tax applies to each of 3 tickets priced at x dollars. Write the full cost in expanded form.',
        '3x + 15',
      ],
      s(
        'expand',
        'Distribute',
        'Expand the full party fare',
        'A multiplier outside parentheses applies to every term inside.',
        (a, b) =>
          q(
            `Each of ${a} friends buys a ticket for x dollars plus a ${$(b)} seat fee. Write the full group cost in dollars.`,
            linear('Group cost', 'x', a, a * b),
            'Count both the base tickets and the seat fees.',
            `One person pays x + ${b}. The group pays ${a}(x + ${b}).`,
            `Expand to ${a}x + ${a * b}.`,
            `Even if the base ticket were free, all ${a} seat fees would remain.`,
          ),
      ),
      s(
        'brackets',
        'Group size',
        'Undo a grouped charge',
        'Divide by the group size before removing a per-person extra.',
        (a, b) =>
          q(
            `The total for ${b} identical lunches, each with a ${$(a)} drink and a sandwich, is ${$(b * (a + b + 1))}. How much is one sandwich?`,
            num('Sandwich price', b + 1, '$'),
            'First find the price of a single lunch.',
            `One lunch costs ${$(b * (a + b + 1))} ÷ ${b} = ${$(a + b + 1)}.`,
            `Remove the drink to get ${$(a + b + 1)} − ${$(a)} = ${$(b + 1)}.`,
            'Subtracting just one drink from the group total would leave the others in the bill.',
          ),
      ),
    ),
    unit(
      'The delayed express',
      'Solve with a moving target on both sides.',
      'A local train passes the station first. A faster express leaves later. The local train keeps moving during the chase.',
      'For two trains moving in the same direction at different speeds, the gap closes at the [difference] between their speeds when the faster train is behind.',
      [
        'A local train is 15 km ahead. An express gains 3 km on it every minute. When will it catch up?',
        '5 minutes',
      ],
      s(
        'gap',
        'Closing rate',
        'Time a same-direction chase',
        'Subtract the slower speed when two objects move the same way and the faster one trails.',
        (a, b) =>
          q(
            `A maintenance cart moves at ${b} m/s. A second cart starts ${a * (b + 1)} m behind at ${a + b} m/s in the same direction. How many seconds until it catches up?`,
            num('Chase time', b + 1, 'seconds'),
            'How much of the lead disappears each second?',
            `The lead shrinks by ${a + b} − ${b} = ${a} m every second.`,
            `The chase lasts ${a * (b + 1)} ÷ ${a} = ${b + 1} seconds.`,
            `The second cart travels ${(a + b) * (b + 1)} m while the first adds ${b * (b + 1)} m to its lead.`,
          ),
      ),
      s(
        'oppose',
        'Meet head-on',
        'Find a meeting point',
        'Opposing motions toward one another remove distance at the sum of their speeds.',
        (a, b) =>
          q(
            `Two walkers start ${(a + b) * 4} km apart at the same time. They walk toward each other at ${a} km/h and ${b} km/h. How far does the first walk before they meet?`,
            num('First walker’s distance', 4 * a, 'km'),
            'Use the sum of their speeds to find time, then use only the first speed.',
            `They close ${a + b} km each hour. Meeting takes ${(a + b) * 4} ÷ ${a + b} = 4 hours.`,
            `The first walker covers ${a} × 4 = ${4 * a} km.`,
            `The other covers ${4 * b} km, so together they cover the initial distance.`,
          ),
      ),
    ),
    unit(
      'The last possible departure',
      'Turn a boundary into a workable plan.',
      'The night train is nearly full. A booking must fit the budget and carry everyone. Rounding to the nearest integer can break either rule.',
      'A whole-number upper limit such as a spending cap rounds [down] when the exact boundary is fractional.',
      ['A group of 31 needs vans with 8 seats each. What is the minimum number of vans?', '4'],
      s(
        'cap',
        'Upper limit',
        'Keep a booking under budget',
        'Use the largest whole number that keeps the total at or below the limit.',
        (a, b) =>
          q(
            `A booking costs $7 once and ${$(b)} per traveller. You can spend at most ${$(7 + a * b + b - 1)}. How many people can travel?`,
            num('Maximum travellers', a),
            'Remove the booking fee. Can the leftover money buy a whole extra fare?',
            `After the fee, ${$(a * b + b - 1)} remains. ${a} tickets cost ${$(a * b)}.`,
            `The remaining ${$(b - 1)} is too little for one more. The maximum is ${a}.`,
            `For ${a + 1} people the bill would exceed the limit by $1.`,
          ),
      ),
      s(
        'floor',
        'Lower limit',
        'Cover a seat shortage',
        'Use the smallest whole number that reaches or exceeds the requirement.',
        (a, b) =>
          q(
            `A train needs seats for ${a * b + 13} passengers. There are 12 fixed seats and each extra carriage holds ${b} people. How many extra carriages are essential?`,
            num('Minimum carriages', a + 1),
            'Subtract the fixed seats before dividing.',
            `There are ${a * b + 1} people left. ${a} carriages seat only ${a * b}.`,
            `One person would still be standing, so book ${a + 1} carriages.`,
            `With that final carriage, ${b - 1} places are spare. An empty seat is allowed, a stranded passenger is not.`,
          ),
      ),
    ),
  ],
  links: [
    ['slope', 'fall', 'The change per step can be negative when the output falls.'],
    [
      'origin',
      'zero',
      'At the vertical intercept the input is zero. At the horizontal intercept the output is zero.',
    ],
    ['slope', 'units', 'Rate units tell you which quantity to divide by which.'],
    ['zero', 'fractional', 'To isolate time, divide the available amount by its rate of use.'],
    ['fractional', 'brackets', 'Both situations undo multiplication by dividing the matching total.'],
    ['expand', 'gap', 'Expanding and collecting terms can expose a difference of rates.'],
    ['units', 'oppose', 'Speeds need matching units before they can be added.'],
    ['origin', 'cap', 'Remove the fixed fee before calculating how many units fit.'],
    ['brackets', 'floor', 'Divide by group capacity, then consider any remainder.'],
  ],
}

export const railHard = {
  description:
    'Run the night line. Solve paired equations, audit ticket sales and choose a fare when prices change halfway through a journey.',
  requires:
    'You can expand brackets, compare two linear rules and work with signed rates. Use exact fractions if needed.',
  finish:
    'Solve a system, handle a change in pricing rules and check a decision against more than one constraint.',
  units: [
    unit(
      'The missing manifest',
      'Reconstruct two ticket counts.',
      'The late train sold out. A jammed printer left only the total number of tickets and the takings. Can those two numbers recover the missing counts?',
      'With two ticket prices and a fixed total count, divide the revenue above the all-cheap baseline by the [price difference] to count upgrades.',
      ['Ten tickets cost $4 or $7 each. Revenue is $49. How many $7 tickets sold?', '3'],
      s(
        'baseline',
        'Baseline',
        'Count the upgrades',
        'An all-low-price baseline turns a two-count problem into one unknown difference.',
        (a, b) =>
          q(
            `The night line sold ${a + b} tickets at $5 or $9. Total revenue was ${$(9 * a + 5 * b)}. Find both counts.`,
            [num('$9 tickets', a), num('$5 tickets', b)],
            'What would all the tickets cost at $5 each?',
            `An all-$5 train brings in ${$(5 * (a + b))}. The actual takings are ${$(4 * a)} higher.`,
            `Each upgrade adds $4, giving ${a} upgrades and ${a + b} − ${a} = ${b} cheaper tickets.`,
            `Check both totals. ${a} + ${b} = ${a + b} and 9 × ${a} + 5 × ${b} = ${9 * a + 5 * b}.`,
          ),
      ),
      s(
        'substitute',
        'Substitute',
        'Use one count inside another',
        'Replace one variable by an equal expression so that only one unknown remains.',
        (a, b) =>
          q(
            `A depot has ${a + b} vans. Small vans hold 6 parcels and large vans hold 10. Write total capacity in terms of the number s of small vans, then find s if the capacity is ${6 * a + 10 * b}.`,
            [linear('Capacity', 's', -4, 10 * (a + b)), num('Small vans', a)],
            'The number of large vans is the total minus s.',
            `Capacity is 6s + 10(${a + b} − s) = ${10 * (a + b)} − 4s.`,
            `Set this equal to ${6 * a + 10 * b}. Then 4s = ${4 * a}, so s = ${a}.`,
            `That leaves ${b} large vans. Their capacity plus ${a} × 6 matches the target.`,
          ),
      ),
    ),
    unit(
      'Two mystery fares',
      'Eliminate a shared charge.',
      'Lost fare labels make both the bike price and the rider price unknown. Compare two receipts that can be made to contain the same number of riders.',
      'To eliminate an unknown by subtracting two equations, first make its coefficients [equal].',
      [
        'Two tickets plus one bag cost $19. Two tickets plus three bags cost $29. What is the price per bag?',
        '$5',
      ],
      s(
        'cancel',
        'Eliminate',
        'Cancel a shared line item',
        'When the same number of an item appears on both bills, subtraction removes its cost.',
        (a, b) =>
          q(
            `Two riders and one bike cost ${$(2 * b + a)}. Two riders and four bikes cost ${$(2 * b + 4 * a)}. Find the prices per bike and per rider.`,
            [num('Bike', a, '$'), num('Rider', b, '$')],
            'Subtract the cheaper receipt from the dearer one.',
            `The difference is three bikes worth ${$(3 * a)}, so each bike costs ${$(a)}.`,
            `The first receipt leaves ${$(2 * b)} for two riders, or ${$(b)} each.`,
            `The larger bill is 2 × ${b} + 4 × ${a} = ${2 * b + 4 * a}.`,
          ),
      ),
      s(
        'scale',
        'Scale rows',
        'Match the coefficients',
        'Scale every term, including the total, to preserve equality before eliminating a variable.',
        (a, b) =>
          q(
            `A return ticket and two coffees cost ${$(2 * a + 2 * b)}. Three return tickets and four coffees cost ${$(6 * a + 4 * b)}. Find the price of one ticket.`,
            num('Return ticket', 2 * a, '$'),
            'Duplicate the first order so that both contain four coffees.',
            `Two copies of the first bill total ${$(4 * a + 4 * b)} for two tickets and four coffees.`,
            `The second bill is one ticket larger, so the ticket costs ${$(6 * a + 4 * b)} − ${$(4 * a + 4 * b)} = ${$(2 * a)}.`,
            `That leaves ${$(2 * b)} for two coffees in the first order. The same prices fit the second.`,
          ),
      ),
    ),
    unit(
      'A second timetable',
      'Measure what two reports can actually tell you.',
      'The second receipt looks useful. If it is just a multiple of the first, can it really pin down two prices?',
      'Two equations that describe the same line leave [infinitely many] real solutions.',
      ['If x + y = 8 and 2x + 2y = 17, how many solutions exist?', '0'],
      s(
        'consistent',
        'Conflict',
        'Spot an impossible receipt',
        'Proportional quantities with incompatible totals cannot have a common pair of prices.',
        (a, b) =>
          q(
            `A meal and two drinks cost ${$(a + 2 * b)}. A clerk records three meals and six drinks at ${$(3 * (a + 2 * b) + a)}. Prices are fixed. By how much must the second receipt fall to be consistent?`,
            num('Required reduction', a, '$'),
            'The second order is exactly three copies of the first.',
            `The expected charge is 3 × ${$(a + 2 * b)} = ${$(3 * (a + 2 * b))}.`,
            `Subtract it from ${$(3 * (a + 2 * b) + a)} to find the excess of ${$(a)}.`,
            'Correcting the total removes the contradiction. The two individual prices are still undetermined.',
          ),
      ),
      s(
        'free',
        'Free choice',
        'Build another valid solution',
        'A repeated equation removes no additional freedom. Choose one variable, then solve for the other.',
        (a, b) =>
          q(
            `A ticket plus two snacks costs ${$(2 * b + a + 4)}. Two tickets plus four snacks cost ${$(4 * b + 2 * a + 8)}. What ticket price fits a ${$(b)} snack? What ticket price fits a ${$(b + 1)} snack?`,
            [num('With the cheaper snack', a + 4, '$'), num('With the dearer snack', a + 2, '$')],
            'Use the first receipt twice. The second repeats it.',
            `With snacks at ${$(b)}, subtract ${$(2 * b)} to get ${$(a + 4)} for the ticket.`,
            `Increasing the snack price by $1 adds $2 per order, so the ticket falls to ${$(a + 2)}.`,
            'These distinct solutions both fit the two receipts. A different mix of items would supply new information.',
          ),
      ),
    ),
    unit(
      'Across the fare boundary',
      'Switch linear rules at the right point.',
      'Off-peak journeys become cheaper after a threshold. A tempting shortcut is to apply that lower fare to every kilometre. The operator only discounts the excess.',
      'When a lower rate starts beyond a threshold, apply it to [only the excess] and keep the full cost up to the threshold.',
      [
        'A taxi charges $3 per km for its first 4 km and $1 per km after that. What does a 7 km trip cost?',
        '$15',
      ],
      s(
        'piece',
        'Two rates',
        'Write a second pricing rule',
        'A piecewise rule uses one formula within each specified range.',
        (a, b) =>
          q(
            `A trip costs $5 per km for the first ${b} km and $2 per km after that. Write the cost for x ≥ ${b}, then price a ${b + a} km trip.`,
            [linear('Cost beyond the boundary', 'x', 2, 3 * b), num('Trip total', 5 * b + 2 * a, '$')],
            'Charge the lower rate on x minus the threshold.',
            `The first section costs ${$(5 * b)}. Add 2(x − ${b}) to get 2x + ${3 * b}.`,
            `At x = ${b + a}, this costs ${$(5 * b)} + ${$(2 * a)} = ${$(5 * b + 2 * a)}.`,
            `At exactly ${b} km, both formulas give ${$(5 * b)}. The bill does not jump.`,
          ),
      ),
      s(
        'invert',
        'Invert tiers',
        'Recover the distance from a bill',
        'Compare the bill with the cost at the boundary before choosing an inverse rule.',
        (a, b, z) => {
          const short = z % 2 === 1
          const cost = short ? 4 * a : 4 * (a + 1) + b
          return q(
            `A courier charges $4 per km for the first ${a + 1} km, then $1 per km. The bill was ${$(cost)}. How far did the courier go?`,
            num('Distance', short ? a : a + b + 1, 'km'),
            'What would a trip ending at the boundary cost?',
            `The first ${a + 1} km would cost ${$(4 * (a + 1))}. The bill is ${short ? 'below' : 'above'} that.`,
            short
              ? `All kilometres use the first rate. ${cost} ÷ 4 = ${a} km.`
              : `The extra ${$(b)} pays for ${b} km. The distance is ${a + 1} + ${b} = ${a + b + 1} km.`,
            'Check that the distance falls inside the range used for the calculation.',
          )
        },
      ),
    ),
    unit(
      'The moving window',
      'Combine a lower and an upper bound.',
      'The safety team needs supplies to arrive in a window. Leaving too early and too late both fail. How many whole-minute departures are possible?',
      'The feasible choices for two simultaneous limits lie in the [overlap] of their allowed ranges.',
      [
        'A job can start at any whole minute from minute 6 through minute 11, inclusive. How many choices are there?',
        '6',
      ],
      s(
        'window',
        'Overlap',
        'Find the feasible interval',
        'An input must satisfy all constraints. Keep the larger lower bound and smaller upper bound.',
        (a, b) =>
          q(
            `A van can leave at any whole minute from ${a} through ${a + b + 2}. The loading bay permits departures from ${a + 2} through ${a + b + 5}. Both ranges include their ends. How many departure times work?`,
            num('Departure times', b + 1),
            'Find the latest opening and earliest closing.',
            `The overlap runs from minute ${a + 2} to minute ${a + b + 2}.`,
            `Count both ends. ${a + b + 2} − ${a + 2} + 1 = ${b + 1}.`,
            'The difference counts spaces between minutes. There is one more departure time than spaces.',
          ),
      ),
      s(
        'strict',
        'Strict limit',
        'Handle a strict spending rule',
        'A strict inequality excludes the boundary even when it is a whole number.',
        (a, b) =>
          q(
            `A service charges ${$(b)} plus ${$(a)} per box. Policy requires the total to be strictly below ${$(b + a * (b + 1))}. At least 2 boxes must ship. How many whole-number box counts are allowed?`,
            num('Possible counts', b - 1),
            'Find the count that spends exactly the limit. Exclude it.',
            `Solving ${b} + ${a}x < ${b + a * (b + 1)} gives x < ${b + 1}.`,
            `Allowed counts run from 2 through ${b}. There are ${b} − 2 + 1 = ${b - 1} choices.`,
            `Sending ${b + 1} boxes would meet the cap exactly, which policy forbids.`,
          ),
      ),
    ),
    unit(
      'Keep the night line open',
      'Make a decision under several constraints.',
      'The last train has a limited number of seats. The operator must turn a profit, even after accounting for a cost that grows with each rider.',
      'To cover a fixed operating cost, each sale contributes its price minus its [variable cost].',
      [
        'Tickets sell for $10 and cost $4 per rider to serve. With a $48 fixed cost, how many riders break even?',
        '8',
      ],
      s(
        'margin',
        'Net per sale',
        'Find the first profitable load',
        'A positive profit requires total contribution to exceed the fixed cost.',
        (a, b) =>
          q(
            `A train costs ${$(a * b)} to run plus $3 per rider. Tickets sell for ${$(a + 3)}. What is the smallest whole number of riders that gives a positive profit?`,
            num('Riders', b + 1),
            'Find what remains from each ticket after serving a rider.',
            `Each rider contributes ${$(a)}. It takes ${b} riders just to cover ${$(a * b)}.`,
            `One further ticket brings the first profit, at ${b + 1} riders.`,
            `The extra rider contributes ${$(a)}. Breaking even gives zero profit.`,
          ),
      ),
      s(
        'capacity',
        'Capacity',
        'Maximise profit with reserved seats',
        'When each additional sale helps, use the largest count allowed by the binding constraint.',
        (a, b) =>
          q(
            `A train has ${a + 3 * b} seats. Keep ${a} seats free for staff. Demand exceeds capacity. Each paying rider brings $9 and costs $4 to serve. The trip also costs ${$(4 * b)} once. Find the best paying load and its profit.`,
            [num('Paying load', 3 * b), num('Profit', 11 * b, '$')],
            'Decide whether one more paying rider helps. How many seats can actually be sold?',
            `Each sale adds $5, so sell all ${a + 3 * b} − ${a} = ${3 * b} available seats.`,
            `Profit is 5 × ${3 * b} − ${4 * b} = ${$(11 * b)}.`,
            'Using the full seat count would break the reservation rule. A smaller load would give up positive contribution.',
          ),
      ),
    ),
  ],
  links: [
    ['baseline', 'cancel', 'Subtracting a baseline removes the part shared by two totals.'],
    ['substitute', 'free', 'Express one unknown using the other to see which choices remain.'],
    ['scale', 'consistent', 'Scaling exposes an inconsistent total when the quantities line up.'],
    [
      'cancel',
      'free',
      'If subtraction removes every variable and the totals match, it gives no new constraint.',
    ],
    ['substitute', 'piece', 'Replace the excess distance with total distance minus the threshold.'],
    ['invert', 'window', 'A valid solution has to belong to the interval for its rule.'],
    ['strict', 'margin', 'Positive profit excludes the exact break-even point.'],
    ['window', 'capacity', 'Seat limits narrow the range of feasible sales.'],
    ['baseline', 'margin', 'A per-unit difference changes the total by a fixed amount per sale.'],
  ],
}

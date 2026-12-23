import { test, expect, dialog, snapshot } from './helpers.js'

async function results(p) {
  const db = await snapshot(p)
  return db.learning.tracks.festival.run.model.results
}
const resume = async (p) => {
  await p.reload()
  await p.locator('.feature [data-learn=resume]').click()
}

test('a phone learner can switch courses, spin, resume the same outcome and resize the wheel', async ({
  app: p,
}) => {
  await p.setViewportSize({ width: 360, height: 760 })
  await p.locator('.feature [data-learn=browse]').click()
  await dialog(p).locator('.tile[data-key=festival]').click()
  await expect(p.locator('.feature h1')).toHaveText('Probability')
  await p.locator('.feature [data-learn=lesson]').click()
  const slider = p.getByRole('slider')
  await slider.fill('5')
  await expect(p.locator('.spin-panel strong')).toHaveText('5/10')
  const spin = p.locator('[data-trial]')
  await spin.click()
  await expect(spin).toBeFocused()
  await expect.poll(() => results(p)).toMatch(/^[0-9]$/)
  const digit = await results(p)
  const outcome = Number(digit) < 5 ? 'Gold star' : 'Blue moon'
  await expect(p.locator('.spin-label')).toHaveText(outcome)
  await resume(p)
  await expect(p.locator('.spin-label')).toHaveText(outcome)
  await expect(slider).toHaveValue('5')
  expect(await results(p)).toBe(digit)
  await slider.press('ArrowLeft')
  await expect(p.locator('.spin-label')).toHaveText('Ready to spin')
  await expect.poll(() => results(p)).toBeUndefined()
  expect(await p.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toEqual(0)
})

test('a longer sample reveals more of the same sequence and survives reopening', async ({ app: p }) => {
  await p.locator('.tile[data-key=festival]').click()
  await p.setViewportSize({ width: 320, height: 740 })
  await p.locator('.itinerary [data-key="4"]').click()
  const labels = await p.locator('.frequency text').evaluateAll((nodes) =>
    nodes.map((node) => {
      const bounds = node.getBoundingClientRect()
      const chart = node.ownerSVGElement.getBoundingClientRect()
      return bounds.left >= chart.left && bounds.right <= chart.right && bounds.height >= 11
    }),
  )
  expect(labels.length).toBeGreaterThan(0)
  expect(labels.every(Boolean)).toBe(true)
  const sample = p.locator('[data-trial]')
  const observed = p.locator('.frequency-labels span:last-child b')
  await expect(observed).toHaveText('—')
  await sample.click()
  await expect.poll(() => results(p)).toMatch(/^[01]{1000}$/)
  const sequence = await results(p)
  const label = (n) => {
    const wins = sequence.slice(0, n).split('1').length - 1
    return wins + ' · ' + Number(((100 * wins) / n).toFixed(1)) + '%'
  }
  await expect(observed).toHaveText(label(10))
  await p.locator('.lab-switch [data-move="3"]').click()
  await expect(observed).toHaveText(label(1000))
  await expect.poll(async () => (await snapshot(p)).learning.tracks.festival.run.model.v).toBe(3)
  await resume(p)
  await expect(observed).toHaveText(label(1000))
  expect(await results(p)).toBe(sequence)
  await p.locator('.lab-switch [data-move="0"]').click()
  await expect(observed).toHaveText(label(10))
  await expect(sample).toHaveText('Start a new run')
})

test('ticket overlaps, paired badges and replacement rules change the visible outcomes', async ({
  app: p,
}) => {
  await p.setViewportSize({ width: 320, height: 740 })
  await p.locator('.tile[data-key=festival]').click()
  const rule = (name) => p.locator('.lab-switch').getByRole('button', { name, exact: true }).click()
  const next = async (index) => {
    await p.locator('[data-learn=outline]').first().click()
    await p.locator('.itinerary [data-key="' + index + '"]').click()
    await dialog(p).locator('[type=submit]').click()
  }
  const result = p.locator('.lab-result')
  const tickets = p.locator('.stub-grid .on')
  await p.locator('.itinerary [data-key="1"]').click()
  await rule('Both')
  await expect(tickets).toHaveText(['6', '12'])
  await expect(result).toContainText('1/6')
  await rule('Either')
  await expect(tickets).toHaveText(['2', '3', '4', '6', '8', '9', '10', '12'])
  await expect(result).toContainText('2/3')
  await next(2)
  await rule('Star')
  await expect(p.locator('.pin-board .lit')).toHaveCount(3)
  await rule('Gold star')
  await expect(p.locator('.pin-board .lit')).toHaveText('Gold star')
  await expect(result).toContainText('1/6')
  await next(3)
  const bag = p.locator('.token-row').last()
  await rule('Keep it out')
  await expect(bag.getByRole('img')).toHaveCount(4)
  await expect(bag.getByRole('img', { name: 'Star' })).toHaveCount(2)
  await expect(result).toContainText('3/10')
  await rule('Return the first star')
  await expect(bag.getByRole('img')).toHaveCount(5)
  await expect(result).toContainText('9/25')
})
test('an optional prediction survives reload and the histogram groups the actual trace', async ({
  app: p,
}) => {
  await p.locator('.tile[data-key=festival]').click()
  await p.setViewportSize({ width: 320, height: 740 })
  await p.locator('.itinerary [data-key="4"]').click()
  const guess = p.locator('[data-predict]')
  await guess.selectOption('0')
  await resume(p)
  await expect(guess).toHaveValue('0')
  await p.locator('[data-trial]').click()
  await expect(p.locator('.ten-head')).toContainText('You predicted 0 gold')
  const series = await results(p)
  const groups = series.match(/.{10}/g)
  const gold = groups.map((group) => group.replaceAll('0', '').length)
  await expect(p.locator('.token-gold')).toHaveCount(gold[0])
  await p.locator('.set-results summary').click()
  const bins = gold.reduce((a, n) => {
    a[n]++
    return a
  }, Array(11).fill(0))
  const bars = p.locator('.set-column b')
  await expect(bars).toHaveText(bins.map(String))
  await expect(p.locator('.sets-stat b')).toHaveText(bins[0] + ' in 100')
  await p.locator('.lab-switch [data-move="3"]').click()
  await expect(bars.first()).toBeVisible()
  await expect(bars).toHaveText(bins.map(String))
  await expect(p.locator('.set-summary b')).toHaveText(gold.reduce((a, b) => a + b, 0) / 100 + ' gold')
  expect(await p.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
  await resume(p)
  await expect(p.locator('.ten-head')).toContainText('You predicted 0 gold')
  await expect(p.locator('.token-gold')).toHaveCount(gold[0])
  await p.locator('[data-trial]').click()
  await expect(guess).toHaveValue('0')
  await expect(p.locator('.ten-observation')).toHaveCount(0)
  await guess.selectOption('')
  await p.locator('[data-trial]').click()
  await expect(p.locator('.ten-head')).toContainText('First 10 draws')
  expect((await snapshot(p)).logs).toHaveLength(0)
})

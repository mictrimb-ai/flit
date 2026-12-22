import { starter } from '../../src/starter.js'
import { begin, track, mark, skipAttempt } from '../../src/learn/state.js'
import { test, expect, go, act, snapshot, restoreFixture } from './helpers.js'
import { catalog } from '../../src/learn/catalog.js'
import { pretty } from '../../src/learn/answers.js'

const learn = (p, action) => p.locator('[data-learn="' + action + '"]:visible').first()
async function solve(p, key, variant = 0) {
  const fields = catalog[0].skills[key].make(variant).fields
  for (const [i, f] of fields.entries()) await p.locator('#field-' + i).fill(pretty(f))
  await p.locator('#answer-form [type=submit]').click()
  await learn(p, 'accept').click()
}
test('a delayed skill check has its own status and practice never overwrites the scheduled log', async ({
  app: p,
}) => {
  await p.setViewportSize({ width: 320, height: 700 })
  const start = Date.UTC(2026, 0, 20, 12)
  await p.clock.setFixedTime(start)
  await p.locator('.feature [data-learn=lesson]').click()
  await learn(p, 'try').click()
  await solve(p, 'fixed')
  await learn(p, 'hint').click()
  await solve(p, 'change')
  await learn(p, 'show').click()
  await learn(p, 'skip').click()
  await learn(p, 'leave-report').click()
  const open = p.locator('.skill-list summary')
  await expect(open).toContainText('1 of 18 independent')
  await open.click()
  await expect(p.locator('.skill-entry.solo')).toHaveCount(1)
  await expect(p.locator('.skill-entry.help')).toHaveCount(1)
  await expect(p.locator('.skill-entry.miss')).toHaveCount(1)
  await p.clock.setFixedTime(start + 86400000)
  await p.locator('.skill-entry.solo button').press('Enter')
  await solve(p, 'fixed', 1)
  await learn(p, 'leave-report').click()
  await p.reload()
  await expect(open).toContainText('1 after a day')
  await open.click()
  await expect(p.locator('.skill-entry.again')).toHaveCount(1)
  expect(await p.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0)
  await go(p, 'Study')
  await act(p, 'reveal').click()
  await p.keyboard.press('2')
  await go(p, 'Progress')
  await expect(p.locator('.stat').nth(1)).toContainText('1 / 3')
  await expect(p.locator('.stat').nth(1)).toContainText('1 with help')
  await expect(p.locator('.stat').nth(2)).toContainText('1 / 1')
  expect((await snapshot(p)).logs).toHaveLength(4)
  expect(await p.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0)
})

test('the course summary offers the first unresolved skill even after every problem was deferred', async ({
  app: p,
}) => {
  const db = starter(),
    c = catalog[2]
  for (let i = 0; i < c.lessons.length; i++) {
    const r = begin(db, c, i)
    r.stage = 'question'
    for (let j = 0; j < r.items.length; j++) {
      mark(track(db, c), c, [], true)
      skipAttempt(db, c)
    }
  }
  await restoreFixture(p, db)
  await p.setViewportSize({ width: 320, height: 700 })
  await p.locator('.feature [data-learn=resume]').click()
  await expect(p.locator('h1')).toHaveText('All lessons explored')
  await expect(p.locator('.evidence-totals b')).toHaveText(['0 / 18', '0', '18'])
  expect(
    await p.locator('.finish-scene .backdrop').evaluate((el) => getComputedStyle(el).position),
  ).toBe('absolute')
  const button = p.getByRole('button', { name: 'Practice one skill' })
  await expect(button).toBeInViewport()
  await button.click()
  await expect(p.locator('.challenge')).toHaveText(c.skills.share.make(1).body)
  expect((await snapshot(p)).logs).toHaveLength(18)
})

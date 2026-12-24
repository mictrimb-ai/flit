import { test, expect, restoreFixture, snapshot } from './helpers.js'
import { complete, answer } from '../levels-fixture.js'
import { starter } from '../../src/starter.js'
import { catalog, levelsFor } from '../../src/learn/catalog.js'
import { begin, track } from '../../src/learn/state.js'
import { guidePlan } from '../../src/learn/coach.js'
import { pretty } from '../../src/learn/answers.js'

test('study, fill in and solve on a phone without recording the assisted steps', async ({ app: p }) => {
  test.setTimeout(60000)
  const c = catalog[0],
    db = complete(starter(), c, 0, 1)
  const { worked, partial, field } = guidePlan(c, 'fixed', 1)
  await restoreFixture(p, db)
  await p.setViewportSize({ width: 320, height: 720 })
  await p.locator('.mind-map summary').click()
  await p.locator('[data-concept="fixed"].bubble').click()
  await p.locator('.mind-info [data-learn=coach]').press('Enter')
  const title = p.locator('dialog h3'),
    next = p.locator('dialog [type=submit]')
  await expect(title).toBeFocused()
  await expect(p.locator('.guide-problem')).toHaveText(worked.body)
  await next.click()
  await expect(p.locator('.guide-problem')).toHaveText(partial.body)
  const input = p.locator('[name=step]')
  await expect(input).toBeFocused()
  await input.fill('-100')
  await input.press('Enter')
  await expect(p.locator('dialog #error')).not.toBeEmpty()
  expect(await p.locator('dialog').evaluate((d) => d.scrollWidth <= d.clientWidth)).toBe(true)
  await input.fill(pretty(field))
  await input.press('Enter')
  await expect(title).toHaveText('That step works')
  expect(track(await snapshot(p), c)).toEqual(track(db, c))
  await next.click()
  const actual = c.skills.fixed.make(1)
  await expect(p.locator('.challenge')).toHaveText(actual.body)
  await p.locator('#field-0').fill(pretty(actual.fields[0]))
  await p.locator('#answer-form [type=submit]').click()
  await p.locator('[data-learn=accept]').click()
  await expect(p.locator('.report')).toContainText('after guided practice')
  await p.locator('[data-learn=map]').click()
  await p.locator('.bubble[data-concept=fixed]').click()
  await expect(p.locator('.mind-record')).toContainText('After guided practice')
  await expect(p.locator('.mind-state')).toHaveText('Independent')
  const restored = await snapshot(p),
    v = track(restored, c).skills.fixed
  expect(v.seen).toBe(2)
  expect(v.independent).toBe(1)
  expect(v.s).toEqual(track(db, c).skills.fixed.s)
  expect(restored.logs).toEqual(db.logs)
})

test('open the guide from a miss, reveal or go back, and protect an earlier level draft', async ({
  app: p,
}) => {
  test.setTimeout(60000)
  const [c, m] = levelsFor(catalog[0])
  const db = complete(complete(starter(), c), m, 8, 4)
  const earlier = begin(db, c, 1)
  earlier.stage = 'question'
  earlier.draft = ['5', 'explain']
  earlier.scratch = 'Check both tables'
  begin(db, m, -1, 'practice', ['slope'])
  answer(db, m, false)
  await restoreFixture(p, db)
  await p.locator('.feature [data-learn=resume]').click()
  const go = p.locator('dialog [type=submit]')
  await p.locator('.outcomes [data-learn=coach]').click()
  await go.click()
  await p.locator('[data-guide=reveal]').click()
  await expect(p.locator('.guide h3')).toContainText('full solution')
  await p.locator('[data-guide=back]').click()
  await expect(p.locator('[name=step]')).toBeFocused()
  await p.keyboard.press('Escape')
  await p.locator('[data-learn=map]').click()
  await p.locator('[data-map-scope=all]').click()
  await p.locator('.bubble[data-concept="rail/fixed"]').click()
  await p.locator('.mind-info [data-learn=coach]').click()
  await expect(p.locator('dialog small')).toContainText('Beginner')
  await go.click()
  await p.locator('[data-guide=reveal]').click()
  await go.click()
  await expect(p.locator('dialog')).toContainText('unfinished round')
  await p.keyboard.press('Escape')
  const restored = await snapshot(p)
  expect(track(restored, c).run).toEqual(earlier)
  expect(track(restored, m).run).toEqual(track(db, m).run)
})

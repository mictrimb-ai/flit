import { test, expect, snapshot, restoreFixture, go, dialog } from './helpers.js'
import { starter } from '../../src/starter.js'
import { catalog, levelsFor } from '../../src/learn/catalog.js'
import { track } from '../../src/learn/state.js'
import { pretty } from '../../src/learn/answers.js'
import { complete } from '../levels-fixture.js'

const learn = (p, name) => p.locator('[data-learn="' + name + '"]:visible').first()
const tab = (p, c) => p.locator('.level-tab[data-key="' + c.id + '"]')
async function solve(p, c, key, seed = 0) {
  const q = c.skills[key].make(seed)
  await expect(p.locator('.challenge')).toHaveText(q.body)
  for (const [i, f] of q.fields.entries()) await p.locator('#field-' + i).fill(pretty(f))
  await p.locator('#answer-form [type=submit]').click()
  await learn(p, 'accept').click()
}
test('previewing a lock enrolls nobody, and an independent practice answer can open the next level', async ({
  app: p,
}) => {
  test.setTimeout(60000)
  const [c, m, h] = levelsFor(catalog[0])
  await p.setViewportSize({ width: 320, height: 740 })
  await tab(p, h).press('Enter')
  await expect(dialog(p)).toContainText('Unlock Hard')
  await expect(dialog(p).locator('li')).toHaveCount(6)
  await expect(dialog(p)).toContainText('0 / 8')
  await dialog(p).locator('[data-learn=level]').click()
  await expect(p.locator('.feature .level')).toContainText('Beginner')
  expect((await snapshot(p)).decks).toHaveLength(0)
  const db = complete(starter(), c, 11)
  await restoreFixture(p, db)
  await expect(p.locator('.level-target')).toContainText('11 / 12')
  await p.locator('.level-target [data-learn=single]').click()
  const key = c.lessons.flatMap((l) => l.skills)[11]
  await solve(p, c, key, 1)
  await expect(p.locator('.result-path')).toContainText('Intermediate unlocked')
  await p.locator('.result-path [data-learn=level]').click()
  await expect(p.locator('.feature .level')).toContainText('Intermediate')
  expect((await snapshot(p)).decks).toHaveLength(1)
  await p.locator('.feature [data-learn=lesson]').click()
  await p.locator('.example-tabs button').last().press('Enter')
  await expect(p.locator('.worked-answer')).toBeVisible()
  await learn(p, 'outline').last().click()
  await tab(p, c).click()
  await p.locator('.mind-map summary').click()
  await p.locator('.bubble[data-concept="' + key + '"]').click()
  await p.locator('.mind-info [data-learn=single]').click()
  await learn(p, 'show').click()
  await learn(p, 'skip').click()
  await learn(p, 'map').click()
  await expect(p.locator('.bubble[data-concept="' + key + '"]')).toHaveAccessibleName(/Revisit/)
  await expect(tab(p, m)).toContainText('Available')
  await tab(p, m).click()
  await p.reload()
  await expect(p.locator('.feature .level')).toContainText('Intermediate')
  await learn(p, 'resume').click()
  await expect(p.locator('.worked-answer')).toBeVisible()
  await learn(p, 'try').click()
  for (const k of m.lessons[0].skills) await solve(p, m, k)
  await expect(p.locator('.report')).toContainText('2 of 2')
  await learn(p, 'leave-report').click()
  await go(p, 'Library')
  await expect(p.locator('.shelf-tile')).toHaveCount(2)
  const current = await snapshot(p)
  expect(current.decks.map((d) => d.name)).toEqual([
    c.title + ' · Beginner',
    c.title + ' · Intermediate',
  ])
  expect(current.cards).toHaveLength(12)
  expect(current.logs).toHaveLength(db.logs.length + 2)
  expect(await p.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0)
})

for (const base of catalog) {
  test(
    'a restored hard level can be reached, practised and saved · ' + base.title,
    async ({ app: p }) => {
      test.setTimeout(60000)
      const [c, m, h] = levelsFor(base)
      const db = complete(complete(starter(), c), m, 8)
      await restoreFixture(p, db)
      await p.setViewportSize({ width: 360, height: 780 })
      await expect(p.locator('.level-target')).toContainText('Hard unlocked')
      await tab(p, h).click()
      await p.locator('.feature [data-learn=lesson]').click()
      await p.locator('.worked .link-button').click()
      await expect(p.locator('.worked-part')).toContainText(h.lessons[0].example.steps[0])
      await learn(p, 'try').click()
      for (const k of h.lessons[0].skills) await solve(p, h, k)
      await learn(p, 'map').click()
      await expect(p.locator('.bubble')).toHaveCount(2)
      await expect(p.locator('.mind-map>summary')).toContainText('2 concepts · 1 connection')
      await tab(p, m).click()
      await p.locator('.mind-map>summary').click()
      await expect(p.locator('.bubble')).toHaveCount(12)
      await tab(p, h).click()
      await go(p, 'Progress')
      await expect(p.locator('.track-row').filter({ hasText: base.title })).toHaveCount(3)
      await p.reload()
      await expect(p.locator('.feature .level')).toContainText('Hard')
      const after = await snapshot(p)
      expect(track(after, h).done[h.lessons[0].id].independent).toBe(2)
      expect(after.decks).toHaveLength(3)
      expect(await p.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0)
    },
  )
}

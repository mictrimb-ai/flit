import { test, expect, snapshot, restoreFixture } from './helpers.js'
import { catalog, levelsFor } from '../../src/learn/catalog.js'
import { starter } from '../../src/starter.js'
import { complete } from '../levels-fixture.js'
import { begin, track } from '../../src/learn/state.js'

test('an earlier idea opens the right practice without replacing the current lesson draft', async ({
  app: p,
}) => {
  test.setTimeout(60000)
  const [c, m, h] = levelsFor(catalog[0])
  const db = complete(complete(complete(starter(), c), m), h)
  const run = begin(db, h, 1)
  run.stage = 'question'
  run.draft = ['18', '']
  run.scratch = 'Keep my two receipts'
  await restoreFixture(p, db)
  await p.locator('.mind-map summary').click()
  await expect(p.locator('.bubble')).toHaveCount(12)
  await p.locator('[data-map-scope=all]').click()
  await expect(p.locator('.bubble')).toHaveCount(42)
  await expect(p.locator('.band-label')).toHaveText(['Beginner', 'Intermediate', 'Hard'])
  await p.locator('.bubble[data-concept="rail-intermediate/slope"]').click()
  await expect(p.locator('.mind-info h3')).toHaveText('Slope')
  await p.setViewportSize({ width: 320, height: 760 })
  await p.locator('.mind-links [data-concept="rail/change"]').press('Enter')
  await expect(p.locator('.mind-info h3')).toHaveText('Unit rate')
  await expect(p.locator('.mind-why b')).toContainText('Slope')
  await expect(p.locator('.mind-info')).toBeFocused()
  await p.locator('.mind-return').click()
  await expect(p.locator('.bubble[data-concept="rail/change"]')).toBeFocused()
  await expect(p.locator('.bubble[data-concept="rail/change"]')).toBeInViewport()
  await p.locator('.mind-info [data-learn=single]').click()
  await expect(p.locator('.challenge')).toHaveText(c.skills.change.make(1).body)
  await p.locator('.trail .back-link').click()
  await p.locator('.level-tab[data-key=rail-hard]').click()
  await p.locator('.feature [data-learn=resume]').click()
  await expect(p.locator('#scratch')).toHaveValue(run.scratch)
  await expect(p.locator('#field-0')).toHaveValue('18')
  const restored = await snapshot(p)
  expect(track(restored, c).run.items).toEqual(['change'])
  expect(track(restored, h).run).toEqual(run)
  expect(restored.logs).toEqual(db.logs)
})

import { test, expect, act, go, dialog, snapshot, restoreFixture } from './helpers.js'
import { starter as legacy } from '../legacy.js'

test('the library starts empty, and browsing, revisiting and deleting a course deck respect the learner', async ({
  app: p,
}) => {
  test.setTimeout(60000)
  await p.setViewportSize({ width: 375, height: 810 })
  await go(p, 'Library')
  await expect(p.locator('.shelf-tile')).toHaveCount(3)
  expect((await snapshot(p)).cards).toHaveLength(0)
  await p.locator('.shelf-tile[data-key=market]').click()
  expect((await snapshot(p)).decks).toHaveLength(0)
  await p.locator('.feature [data-learn=lesson]').click()
  await p.locator('[data-learn=outline]').first().click()
  await go(p, 'Study')
  await expect(p.locator('.deckpick')).toHaveText('Ratios & percentages · Beginner')
  await go(p, 'Library')
  await expect(p.locator('.item')).toHaveCount(6)
  await act(p, 'filter-deck').click()
  await act(p, 'manage').click()
  await act(p, 'delete-deck').click()
  await dialog(p).locator('[type=submit]').click()
  await p.reload()
  await p.locator('.feature [data-learn=resume]').click()
  await p.locator('[data-learn=outline]').first().click()
  expect((await snapshot(p)).decks).toHaveLength(0)
  await p.locator('[data-learn=add-deck]').click()
  await p.reload()
  expect((await snapshot(p)).cards).toHaveLength(6)
})
test('an older collection keeps its cards and a colliding deck name gets a distinct ID', async ({
  app: p,
}) => {
  const before = legacy()
  before.decks[0].name = 'Linear equations · Beginner'
  await restoreFixture(p, before)
  await p.locator('.feature [data-learn=lesson]').click()
  await p.reload()
  await p.locator('.feature [data-learn=resume]').click()
  await expect(p.locator('.lab')).toBeVisible()
  const after = await snapshot(p)
  expect(after.decks.slice(0, 4)).toEqual(before.decks)
  expect(after.cards.slice(0, before.cards.length)).toEqual(JSON.parse(JSON.stringify(before.cards)))
  expect(after.decks[4].name).toBe('Linear equations · Beginner (2)')
  expect(after.cards.length).toBe(before.cards.length + 6)
})

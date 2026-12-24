import { test, expect, go, snapshot, restoreFixture, act, dialog } from './helpers.js'
import { sample as quickProfile } from '../quick-fixture.js'
import { starter } from '../../src/starter.js'
import { makeCard } from '../../src/engine.js'
import { catalog } from '../../src/learn/catalog.js'
import { complete } from '../levels-fixture.js'
import { begin } from '../../src/learn/state.js'
import { trips, route } from '../../src/learn/trip-problems.js'

test.use({ launchSection: 'home' })
const [rail, market] = catalog
const sample = (p) => p.locator('[data-act=home-sample]')
const hero = (p) => p.locator('.welcome')
const fits = async (p) => {
  const extra = await p.evaluate(() =>
    [document.documentElement, ...document.querySelectorAll('.bar,nav,dialog[open],.home-course')]
      .filter((n) => n.scrollWidth > n.clientWidth + 1)
      .map((n) => n.className || n.tagName),
  )
  expect(extra).toEqual([])
}

test('Home presents all subjects and three private, unscored experiments on a phone', async ({
  app: p,
}) => {
  await p.setViewportSize({ width: 320, height: 680 })
  await expect(p).toHaveTitle('Flit · Home')
  await expect(p.locator('nav [aria-current]')).toHaveText('Home')
  await expect(p.locator('.home-course')).toHaveCount(3)
  const db = await snapshot(p)
  await act(p, 'explore').press('Enter')
  await expect(p.locator('#home-courses')).toBeFocused()
  await sample(p).press('Enter')
  const slider = p.getByRole('slider')
  for (const [i, name, value] of [
    [0, 'rail pass', '3'],
    [1, 'cherry stand', '3'],
    [2, 'lucky wheel', '4'],
  ]) {
    await expect(dialog(p)).toContainText(name)
    await expect(slider).toHaveCount(0)
    await expect(dialog(p).locator('h3')).toBeFocused()
    await p.locator('[data-answer="1"]').press('Enter')
    await expect(p.locator('.sample-feedback')).toBeFocused()
    await expect(p.locator('.sample-feedback')).toContainText(i === 2 ? 'Correct' : 'Look again')
    await slider.fill(value)
    await expect(p.locator('.sample-control [role=status]')).toContainText('Both')
    await slider.press('ArrowRight')
    await expect(slider).toBeFocused()
    await expect(p.locator('.sample-control [role=status]')).not.toContainText('Both')
    await fits(p)
    await p.locator('[data-another]').press('Enter')
  }
  await p.keyboard.press('Escape')
  await expect(sample(p)).toBeFocused()
  expect(await snapshot(p)).toEqual(db)
  await sample(p).click()
  await p.locator('[data-another]').click()
  await dialog(p).locator('[data-learn=choose]').click()
  await expect(dialog(p)).toHaveCount(0)
  await expect(p.locator('.feature h1')).toHaveText(market.title)
  await expect(p.locator('.feature h1')).toBeFocused()
  await p.locator('.brand').click()
  await expect(sample(p)).toBeVisible()
  const after = await snapshot(p)
  expect(after.decks).toHaveLength(0)
  expect(after.logs).toHaveLength(0)
  expect(after.cards).toHaveLength(0)
})
test('Home restores a draft even after browsing another outline, without duplicate enrollment', async ({
  app: p,
}) => {
  await p.locator('.home-course[data-key=rail]').click()
  await p.locator('.feature [data-learn=lesson]').click()
  await p.locator('.scratch summary').click()
  await p.locator('#scratch').fill('x = 3 < 4')
  await p.locator('[data-learn=try]').first().click()
  await p.locator('#field-0').fill('3')
  await p.locator('[data-learn=outline]').first().click()
  await go(p, 'Home')
  await p.locator('.home-course[data-key=market]').click()
  await expect(p.locator('.feature h1')).toHaveText(market.title)
  await p.reload()
  await expect(hero(p)).toContainText(rail.lessons[0].title)
  await hero(p).locator('[data-learn=home-resume]').click()
  await expect(p.locator('#field-0')).toHaveValue('3')
  await expect(p.locator('#scratch')).toHaveValue('x = 3 < 4')
  const db = await snapshot(p)
  expect(db.decks).toHaveLength(1)
  expect(db.learning.selected).toBe(rail.id)
})
test('recommendations open the next lesson, missing skill, level and field trip', async ({ app: p }) => {
  test.setTimeout(65000)
  async function load(db) {
    await restoreFixture(p, db)
    await go(p, 'Home')
  }
  await load(complete(starter(), rail, Infinity, 1))
  await hero(p).locator('[data-learn=home-next]').click()
  await expect(p.locator('main h1')).toContainText(rail.lessons[1].title)
  await p.locator('[data-learn=outline]').first().click()
  await load(complete(starter(), rail, 11))
  await hero(p).locator('[data-learn=home-practice]').click()
  await expect(p.locator('#field-0')).toBeVisible()
  await p.locator('[data-learn=outline]').first().click()
  await load(complete(starter(), rail))
  await hero(p).getByRole('button', { name: 'Explore Intermediate' }).click()
  await expect(p.locator('.feature .level')).toContainText('Intermediate')
  expect((await snapshot(p)).decks).toHaveLength(1)
  const db = complete(starter(), rail, Infinity, 1)
  const trip = trips.find((c) => route(db, c).items.length)
  begin(db, trip, -1, 'trip', route(db, trip).items)
  await load(db)
  await hero(p).locator('[data-learn=start-trip]').click()
  await expect(p.locator('#answer-form')).toBeVisible()
})
test('deck-only study uses text-safe names and keeps the five header destinations reachable', async ({
  app: p,
}) => {
  const db = starter()
  db.decks = [{ name: '<img src=x> & a long deck', id: 'custom', style: 'book' }]
  db.current = 'custom'
  db.cards = [makeCard('custom', 'What is one half of 8?', '4')]
  await restoreFixture(p, db)
  await go(p, 'Home')
  await expect(hero(p).locator('h1')).toHaveText(db.decks[0].name)
  await expect(hero(p).locator('img')).toHaveCount(0)
  for (const width of [320, 375, 510, 621, 760, 761, 901, 990, 991, 1181, 1360]) {
    await p.setViewportSize({ width, height: 760 })
    await fits(p)
    const widths = await p
      .locator('nav button')
      .evaluateAll((nodes) => nodes.map((n) => n.getBoundingClientRect().width))
    expect(widths.length).toBe(5)
    expect(Math.min(...widths)).toBeGreaterThan(40)
  }
  await hero(p).locator('[data-act=deck]').click()
  await expect(p.locator('.prompt h2')).toHaveText(db.cards[0].q)
})

test('a saved quick session outranks a new recommendation and restores the trip draft', async ({
  app: p,
}) => {
  await restoreFixture(p, quickProfile())
  await go(p, 'Home')
  await expect(hero(p)).toContainText('1 field decision · 1 course problem · 3 cards')
  await hero(p).locator('[data-act=quick-plan]').click()
  await expect(dialog(p).locator('.quick-choice')).toHaveCount(3)
  await p.keyboard.press('Escape')
  await hero(p).locator('[data-act=quick-next]').click()
  await p.locator('#field-0').fill('101')
  await p.locator('[data-learn=trips]').first().click()
  await p.reload()
  await hero(p).getByRole('button', { name: 'Continue session' }).click()
  await expect(p.locator('#field-0')).toHaveValue('101')
})

test('starting the cloze or diagram example from Home stays in the card editor', async ({ app: p }) => {
  await act(p, 'add').click()
  await dialog(p).locator('[data-kind=cloze]').click()
  await dialog(p).locator('#sample-cloze').click()
  await expect(p.locator('#cloze-text')).toHaveValue(/vertical intercept/)
  await expect(dialog(p).locator('.gap-preview')).toHaveCount(3)
  await dialog(p).locator('[data-kind=image]').click()
  await dialog(p).locator('#sample-image').click()
  await expect(p.locator('#mask-editor')).toBeVisible()
  await expect(dialog(p).locator('.sample')).toHaveCount(0)
})

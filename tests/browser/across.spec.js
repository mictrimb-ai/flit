import { test, expect, go, restoreFixture, snapshot, dialog } from './helpers.js'
import { starter } from '../../src/starter.js'
import { catalog, levelsFor } from '../../src/learn/catalog.js'
import { begin, track } from '../../src/learn/state.js'
import { complete } from '../levels-fixture.js'
import { across, numbers } from '../../src/across/links.js'
import { pretty } from '../../src/learn/answers.js'

test.use({ launchSection: 'home' })
const [rail, market, fair] = catalog
const tryStory = (p) => p.locator('.across [data-act=across-try]')
async function load(p, db) {
  await restoreFixture(p, db)
  await go(p, 'Home')
}
test('a shared problem preserves the scheduler and only saves a card after editing and confirming', async ({
  app: p,
}) => {
  await p.setViewportSize({ width: 320, height: 670 })
  await expect(p.locator('.across')).toHaveCount(0)
  const db = complete(complete(starter(), rail, Infinity, 1), market, 1, 1)
  const [pair] = across(db)
  const task = pair.story.make(numbers(pair))
  await load(p, db)
  await expect(tryStory(p)).toHaveAttribute('data-id', 'picnic')
  const before = await snapshot(p)
  await tryStory(p).press('Enter')
  const input = dialog(p).locator('[name=value]')
  await expect(input).toBeFocused()
  await input.fill('3x')
  await input.press('Enter')
  await expect(dialog(p).getByRole('alert').filter({ hasText: 'number' })).toHaveCount(1)
  await input.fill('12')
  await input.press('Enter')
  await expect(p.locator('#across-help')).toContainText('one-time')
  await input.fill('3 + (2+4)*2')
  await input.press('Enter')
  await expect(p.locator('.story-result')).toContainText('Correct · $15')
  await expect(p.locator('.story-result')).toBeFocused()
  await p.locator('[data-across-again]').press('Enter')
  await expect(p.locator('.across-question')).not.toHaveText(task.body)
  await p.keyboard.press('Escape')
  expect(await snapshot(p)).toEqual(before)
  await tryStory(p).click()
  await p.locator('[data-across-solution]').click()
  await p.locator('[data-across-draft]').click()
  await expect(dialog(p).locator('[data-form=basic] [name=q]')).toHaveValue(task.body)
  await expect(dialog(p).locator('[data-form=basic] [name=a]')).toHaveValue(pretty(task.field))
  await expect(p.locator('#dest')).toHaveValue(track(db, rail).deckId)
  await p.keyboard.press('Escape')
  expect(await snapshot(p)).toEqual(before)
  await tryStory(p).click()
  await p.locator('[data-across-solution]').click()
  await p.locator('[data-across-draft]').click()
  await dialog(p).locator('[data-form=basic] [name=note]').fill('Add all the liquids first.')
  await dialog(p).locator('[type=submit]').click()
  await p.reload()
  await expect(tryStory(p)).toBeVisible()
  const after = await snapshot(p)
  expect(after.cards.length).toBe(before.cards.length + 1)
  expect(after.cards.at(-1).note).toBe('Add all the liquids first.')
  expect(after.learning).toEqual(before.learning)
  expect(after.logs).toEqual(before.logs)
  await tryStory(p).click()
  await p.locator('[data-across-solution]').click()
  await expect(dialog(p)).toContainText('Matching question in Library')
  await expect(p.locator('[data-across-draft]')).toHaveCount(0)
})
test('switching pairs and following a concept in either direction leaves the saved draft intact', async ({
  app: p,
}) => {
  const db = complete(
    complete(complete(starter(), rail, Infinity, 1), market, Infinity, 1),
    fair,
    Infinity,
    1,
  )
  const run = begin(db, rail, 1)
  run.stage = 'question'
  run.draft = ['3']
  await p.setViewportSize({ width: 375, height: 740 })
  await load(p, db)
  const next = p.getByRole('button', { name: 'Next connection' })
  const ids = new Set()
  for (let i = 0; i < 3; i++) {
    ids.add(await tryStory(p).getAttribute('data-id'))
    await next.press('Enter')
    await expect(next).toBeFocused()
  }
  expect(ids.size).toEqual(3)
  const node = p.locator('.across .link-dot').first()
  const address = await node.getAttribute('data-key')
  await node.click()
  const selected = p.locator('.mind-map[open] .bubble[aria-pressed=true]')
  await expect(selected).toHaveAttribute('data-concept', address.split('/')[1])
  await p.locator('.across-map button').first().click()
  await p.locator('[data-across-solution]').click()
  const other = dialog(p).locator('.link-dot:not([data-key="' + address + '"])')
  const otherKey = (await other.getAttribute('data-key')).split('/')[1]
  await other.click()
  await expect(selected).toHaveAttribute('data-concept', otherKey)
  await p.reload()
  await p.locator('[data-learn=home-resume]').click()
  await expect(p.locator('#field-0')).toHaveValue('3')
})
test('the two Margin skills in Hard stay attached to their own course and map', async ({ app: p }) => {
  const db = starter()
  const owners = [rail, market].map((c) => levelsFor(c))
  const now = Date.now()
  for (const group of owners)
    for (const [i, level] of group.entries()) complete(db, level, Infinity, 6, now - (2 - i) * 1000)
  await load(p, db)
  const pair = across(db).find((p) => p.story.id === 'licence')
  await p.locator('[data-act=across-try][data-id=licence]').waitFor()
  await tryStory(p).click()
  await dialog(p)
    .locator('input')
    .fill(pretty(pair.story.make(numbers(pair)).field))
  await dialog(p).locator('[type=submit]').click()
  await expect(p.locator('.story-result')).toContainText('Correct')
  await dialog(p).locator('[data-key="market-hard/margin"]').click()
  await expect(p.locator('.mind-info h3')).toHaveText('Margin')
  await p.locator('.across-map button').click()
  await p.locator('[data-across-solution]').click()
  await dialog(p).locator('[data-key="rail-hard/margin"]').click()
  await expect(p.locator('.mind-info h3')).toHaveText('Net per sale')
})

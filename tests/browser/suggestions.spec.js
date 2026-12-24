import { test, expect, restoreFixture, snapshot, dialog } from './helpers.js'
import { complete, answer } from '../levels-fixture.js'
import { starter } from '../../src/starter.js'
import { catalog, levelsFor } from '../../src/learn/catalog.js'
import { begin, track } from '../../src/learn/state.js'
import { courseDeck } from '../../src/learn/decks.js'

test('preview the selected image, skip or keep just its three linked prompts in the right level', async ({
  app: p,
}) => {
  test.setTimeout(65000)
  const [c, m, h] = levelsFor(catalog[2])
  const db = complete(complete(complete(starter(), c, 14), m, 10), h, 4)
  const r = begin(db, h, -1, 'practice', ['base', 'flags', 'infer'])
  answer(db, h, false)
  answer(db, h, true)
  r.hint = true
  answer(db, h, true)
  await restoreFixture(p, db)
  await p.setViewportSize({ width: 320, height: 790 })
  await p.locator('.feature [data-learn=resume]').click()
  const show = p.locator('[data-act=suggested-cards]')
  await show.click()
  const d = dialog(p)
  await expect(d.locator('.keep-choice')).toHaveCount(2)
  await expect(d.locator('.keep-reason')).toHaveText([
    'Revisit · ' + h.skills.base.title,
    'With help · ' + h.skills.infer.title,
  ])
  await expect(d.locator('#keep-add')).toHaveText('Add 4 cards')
  await d.getByRole('button', { name: 'Skip' }).click()
  const untapped = await snapshot(p)
  expect(untapped.cards).toEqual(db.cards)
  expect(untapped.learning).toEqual(db.learning)
  await show.click()
  await d.locator('[name=source]').last().uncheck()
  await expect(d.locator('#keep-add')).toHaveText('Add 3 cards')
  await d.locator('.keep-details>summary').first().click()
  await expect(d.locator('.region.target')).toHaveCount(3)
  await expect
    .poll(() =>
      d
        .locator('img')
        .first()
        .evaluate((img) => img.naturalWidth),
    )
    .toBe(800)
  await d.locator('.keep-details[open] .keep-answer summary').last().click()
  await expect(d.locator('.keep-details[open] .keep-answer b').last()).toHaveText('75%')
  expect(await d.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true)
  await d.locator('#keep-add').click()
  await expect(d).toContainText('3 cards added to Probability · Hard')
  await d.getByRole('button', { name: 'Back to course' }).click()
  await show.click()
  await expect(d.locator('.keep-choice')).toHaveCount(1)
  await expect(d.locator('.keep-reason')).toHaveText('With help · ' + h.skills.infer.title)
  await d.locator('#keep-add').click()
  await d.getByRole('button', { name: 'Back to course' }).click()
  await expect(show).toHaveCount(0)
  await p.reload()
  await expect(p.locator('#warning')).toBeEmpty()
  const after = await snapshot(p)
  expect(after.cards.length).toBe(db.cards.length + 4)
  expect(after.cards.slice(-4).every((card) => card.deck === courseDeck(db, h).id)).toBe(true)
  expect(track(after, h)).toEqual(track(db, h))
  expect(after.logs).toEqual(db.logs)
})

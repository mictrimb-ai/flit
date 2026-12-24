import { test, expect, go, dialog, snapshot, restoreFixture } from './helpers.js'
import { starter } from '../../src/starter.js'
import { catalog } from '../../src/learn/catalog.js'
import { begin, progress } from '../../src/learn/state.js'
import { trips } from '../../src/learn/trip-problems.js'
import { pretty } from '../../src/learn/answers.js'

const button = (p, cmd) => p.locator('[data-learn="' + cmd + '"]:visible').first()
function sample() {
  const db = starter()
  for (const c of catalog) {
    for (const l of c.lessons) progress(db, c).done[l.id] = { at: 1, total: 3, independent: 2 }
  }
  const r = begin(db, catalog[1], 1)
  r.scratch = 'Unfinished market work'
  return db
}
async function submit(p, task) {
  for (const [i, f] of task.fields.entries()) await p.locator('#field-' + i).fill(pretty(f))
  await p.locator('#answer-form button[type=submit]').click()
  await expect(p.locator('.verdict')).not.toHaveClass(/wrong/)
  await button(p, 'accept').click()
}
test('a locked decision opens the right lesson and protects a draft when the learner cancels', async ({
  app: p,
}) => {
  await p.setViewportSize({ width: 320, height: 740 })
  await p.locator('.feature [data-learn=trips]').click()
  await expect(p.locator('.trip-card')).toHaveCount(3)
  await expect(p.locator('[data-learn=start-trip]')).toHaveCount(0)
  await p.locator('.trip-island summary').click()
  await p.locator('[data-key="market/scale"]').click()
  await expect(p.locator('h1')).toHaveText(catalog[1].lessons[1].title)
  await button(p, 'try').click()
  await p.locator('#field-0').fill('314')
  await button(p, 'outline').click()
  await button(p, 'trips').click()
  await p.locator('.trip-dome summary').click()
  await p.locator('[data-key="market/parts"]').click()
  await dialog(p).getByRole('button', { name: 'Cancel' }).click()
  await button(p, 'back').click()
  await button(p, 'resume').click()
  await expect(p.locator('#field-0')).toHaveValue('314')
})
test('a trip holds its own drafts, retries and result history alongside a paused course', async ({
  app: p,
}) => {
  test.setTimeout(60000)
  const db = sample()
  await restoreFixture(p, db)
  await p.setViewportSize({ width: 360, height: 770 })
  await button(p, 'trips').click()
  await p.locator('[data-key=dome]').press('Enter')
  const skill = trips[0].skills
  await expect(p.locator('.challenge')).toHaveText(skill.dome.make(0).body)
  await expect(p.locator('.trip-connection')).toHaveCount(0)
  await p.locator('#field-0').fill('10')
  await p.locator('.scratch summary').click()
  await p.locator('#scratch').fill('May be the hourly change')
  await button(p, 'trips').last().click()
  await p.reload()
  await p.getByRole('button', { name: 'Resume trip' }).click()
  await expect(p.locator('#scratch')).toHaveValue('May be the hourly change')
  await expect(p.locator('#field-0')).toHaveValue('10')
  await p.locator('#field-0').press('Enter')
  await expect(p.locator('.trip-connection')).toContainText('Read the receipt')
  await button(p, 'retry').click()
  await submit(p, skill.dome.make(0))
  await button(p, 'hint').click()
  await submit(p, skill.filter.make(0))
  await submit(p, skill.target.make(0))
  await expect(p.locator('.trip-report h2')).toContainText('1 of 3')
  expect(await p.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0)
  await button(p, 'trip-retry').click()
  await submit(p, skill.dome.make(1))
  await submit(p, skill.filter.make(1))
  await expect(p.locator('.trip-report h2')).toContainText('2 of 2')
  await expect(p.locator('.report-note')).toContainText('1 of 3')
  await button(p, 'trip-done').click()
  await go(p, 'Progress')
  await expect(p.locator('.track-row').last()).toContainText('1 on first encounter · 3 on latest try')
  const after = await snapshot(p)
  expect(after.learning.tracks).toEqual(db.learning.tracks)
  expect(after.logs).toEqual(db.logs)
  await p.reload()
  await button(p, 'resume').click()
  await expect(p.locator('#scratch')).toHaveValue('Unfinished market work')
})
for (const c of trips) {
  test('both rounds fit and can be solved · ' + c.title, async ({ app: p }) => {
    test.setTimeout(60000)
    await restoreFixture(p, sample())
    await button(p, 'trips').click()
    await p.locator('[data-key="' + c.id + '"]').click()
    for (let round = 0; round < 2; round++) {
      await expect(p.locator('.challenge')).toBeVisible()
      const keys = (await snapshot(p)).learning.trips[c.id].run.items
      expect(keys.length).toBe(3)
      for (const [i, key] of keys.entries()) {
        await p.setViewportSize({ width: i % 2 === 0 ? 320 : 1200, height: 820 })
        const q = c.skills[key].make(0)
        await expect(p.locator('.challenge')).toHaveText(q.body)
        expect(await p.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0)
        await submit(p, q)
      }
      await expect(p.locator('.trip-report h2')).toContainText('3 of 3')
      if (!round) await button(p, 'trip-new').click()
    }
    await expect(p.locator('.report-note')).toContainText('6 of 6')
    await p.reload()
    await expect(p.locator('#warning')).toBeEmpty()
    await button(p, 'trips').click()
    await expect(p.locator('.trip-' + c.id + ' .trip-stamp')).toContainText('6 independent')
  })
}

test('a lesson offers its specific new setting without changing the paused course report', async ({
  app: p,
}) => {
  await p.setViewportSize({ width: 320, height: 760 })
  await p.locator('.itinerary [data-key="2"]').click()
  await button(p, 'try').click()
  for (let i = 0; i < 3; i++) {
    await button(p, 'show').click()
    await button(p, 'skip').click()
  }
  const promo = p.locator('.new-trip')
  await expect(promo).toContainText('A gap in the clouds')
  await promo.click()
  await expect(p.locator('.challenge')).toHaveText(trips[0].skills.camera.make(0).body)
  await submit(p, trips[0].skills.camera.make(0))
  await expect(p.locator('.trip-report h2')).toContainText('1 of 1')
  await button(p, 'back').click()
  await button(p, 'resume').click()
  await expect(p.locator('.report h1')).toHaveText('Lesson complete')
  await expect(promo).toContainText('Apply this idea again')
  expect((await snapshot(p)).logs).toHaveLength(3)
})

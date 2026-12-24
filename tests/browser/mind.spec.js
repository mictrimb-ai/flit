import { test, expect, snapshot } from './helpers.js'
import { catalog } from '../../src/learn/catalog.js'
import { pretty } from '../../src/learn/answers.js'

test('a growing concept map links ideas, reflects performance and starts fresh practice', async ({
  app: p,
}) => {
  const act = (name) => p.locator('[data-learn="' + name + '"]:visible').first()
  const bubble = (key) => p.locator('.bubble[data-concept="' + key + '"]')
  const open = p.locator('.mind-map>summary')
  async function solve(key, variant = 0) {
    const fields = catalog[0].skills[key].make(variant).fields
    for (const [i, f] of fields.entries()) await p.locator('#field-' + i).fill(pretty(f))
    await p.locator('#answer-form [type=submit]').click()
    await act('accept').click()
  }
  await open.click()
  await expect(p.locator('.map-empty')).toBeVisible()
  await expect(p.locator('.bubble')).toHaveCount(0)
  await p.locator('.feature [data-learn=lesson]').click()
  await act('try').click()
  await act('show').click()
  await act('skip').click()
  await act('hint').click()
  await solve('change')
  await solve('total')
  await act('map').click()
  await expect(open).toContainText('3 concepts · 3 connections')
  await expect(bubble('fixed')).toHaveAccessibleName(/Revisit/)
  await expect(bubble('change')).toHaveAccessibleName(/With help/)
  await expect(bubble('total')).toHaveAccessibleName(/Independent/)
  await bubble('change').click()
  await expect(p.locator('.mind-info h3')).toHaveText('Unit rate')
  await p.locator('.mind-links [data-concept=fixed]').press('Enter')
  await expect(p.locator('.mind-why b')).toContainText('Unit rate')
  await expect(bubble('fixed')).toHaveAttribute('aria-pressed', 'true')
  const scheduled = (await snapshot(p)).logs
  await p.locator('.mind-info [data-learn=single]').click()
  await solve('fixed', 1)
  await act('map').click()
  await expect(bubble('fixed')).toHaveAccessibleName(/Independent/)
  await expect(p.locator('.mind-record')).toContainText('1 of 2 independent')
  await p.setViewportSize({ width: 320, height: 720 })
  await p.reload()
  await open.click()
  await bubble('total').click()
  await expect(p.locator('.mind-info')).toBeFocused()
  await p.getByRole('button', { name: /Back to bubbles/ }).click()
  await expect(bubble('total')).toBeFocused()
  await expect(bubble('fixed')).toHaveAccessibleName(/Independent/)
  expect((await snapshot(p)).logs).toEqual(scheduled)
  expect(await p.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0)
})

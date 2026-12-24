import { test as base, expect } from '@playwright/test'
import { readFile } from 'node:fs/promises'
// Serve the exact bundled artifact at a stable origin. All other requests are refused.
export const test = base.extend({
  launchSection: ['courses', { option: true }],
  app: async ({ page, launchSection }, use) => {
    const errors = []
    page.on('pageerror', (err) => errors.push(err.message))
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text().slice(0, 260))
    })
    const file = await readFile('dist/Flit.html')
    await page.context().route('**/*', async (route) => {
      const url = route.request().url()
      if (url === 'http://flit.test/') {
        await route.fulfill({ contentType: 'text/html; charset=utf-8', body: file })
      } else {
        errors.push(url)
        await route.abort()
      }
    })
    await page.goto('http://flit.test/' + (launchSection === 'courses' ? '#courses' : ''))
    await expect(page.locator('.brand')).toBeVisible()
    await use(page)
    expect(errors).toEqual([])
  },
})
export { expect }
export function act(page, cmd) {
  return page.locator('[data-act="' + cmd + '"]:visible').first()
}
export const dialog = (page) => page.getByRole('dialog')
export async function go(page, label) {
  await page.getByRole('navigation').getByRole('button', { name: label, exact: true }).click()
}
export async function snapshot(page) {
  return page.evaluate(async () => {
    const request = indexedDB.open('flit-study')
    const db = await new Promise((resolve) => (request.onsuccess = () => resolve(request.result)))
    const read = db.transaction('collections').objectStore('collections').get('personal')
    const data = await new Promise((resolve) => (read.onsuccess = () => resolve(read.result.db)))
    db.close()
    return data
  })
}

export async function restoreFixture(page, db) {
  await act(page, 'settings').click()
  await act(page, 'restore').click()
  await page.locator('#backup').setInputFiles({
    name: 'example.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify(db)),
  })
  await dialog(page).locator('button[type=submit]').click()
  await expect(dialog(page)).toContainText('Replace this collection')
  await dialog(page).locator('button[type=submit]').click()
  await go(page, 'Courses')
}

import { test, expect, act, go, dialog, snapshot, restoreFixture } from './helpers.js'
import { sample } from '../quick-fixture.js'
import { readFile } from 'node:fs/promises'

async function choose(p, data) {
  await act(p, 'settings').click()
  await act(p, 'restore').click()
  await p.locator('#backup').setInputFiles({
    name: 'flit.json',
    mimeType: 'application/json',
    buffer: Buffer.from(typeof data === 'string' ? data : JSON.stringify(data)),
  })
  await submit(p)
}
const submit = (p) => dialog(p).locator('button[type=submit]').click()

test('checking a backup is read-only, including a broken file and a cancelled restore', async ({
  app: p,
}) => {
  const before = await snapshot(p)
  await p.setViewportSize({ width: 320, height: 740 })
  await choose(p, '{')
  await expect(dialog(p).locator('[role=alert]')).toContainText('valid JSON')
  await p.keyboard.press('Escape')
  await choose(p, sample())
  await expect(dialog(p).getByRole('row', { name: /Lessons finished/ })).toContainText('1')
  await expect(dialog(p).locator('input[name=keep]')).toBeChecked()
  await expect.poll(() => p.locator('dialog').evaluate((d) => d.scrollWidth - d.clientWidth)).toBe(0)
  await dialog(p).getByRole('button', { name: 'Cancel' }).click()
  expect(await snapshot(p)).toEqual(before)
  await act(p, 'settings').click()
  await expect(act(p, 'recovery')).toHaveCount(0)
})

test('the old collection can be recovered after reload and the local copy can be removed', async ({
  app: p,
}) => {
  const before = await snapshot(p)
  const next = sample()
  await restoreFixture(p, next)
  await p.reload()
  await act(p, 'settings').click()
  await act(p, 'recovery').click()
  await expect(dialog(p)).toContainText('Restore point')
  await submit(p)
  await expect(dialog(p)).toBeHidden()
  await p.reload()
  await expect(p.locator('.brand')).toBeVisible()
  expect(await snapshot(p)).toEqual(before)
  await act(p, 'settings').click()
  await act(p, 'forget-point').click()
  await submit(p)
  await expect(dialog(p)).toContainText('Settings & data')
  await expect(act(p, 'recovery')).toHaveCount(0)
  expect(await snapshot(p)).toEqual(before)
  await p.keyboard.press('Escape')
  await choose(p, next)
  await dialog(p).locator('[name=keep]').uncheck()
  await submit(p)
  await expect(dialog(p)).toBeHidden()
  await p.reload()
  await act(p, 'settings').click()
  await expect(act(p, 'recovery')).toHaveCount(0)
  expect((await snapshot(p)).learning).toEqual(next.learning)
})

test('a newer edit in another tab during preview blocks replacement', async ({ app: p, context }) => {
  await restoreFixture(p, sample())
  await choose(p, sample())
  await expect(dialog(p)).toContainText('Replace this collection')
  const other = await context.newPage()
  await other.goto('http://flit.test/')
  await go(other, 'Study')
  await act(other, 'bookmark').click()
  const updated = await snapshot(other)
  expect(updated.cards[0].star).toBe(true)
  await submit(p)
  await expect(dialog(p).locator('[role=alert]')).toContainText('another tab')
  expect(await snapshot(p)).toEqual(updated)
  await other.close()
})

test('an aborted restore never claims success, keeps the prior data and allows retry', async ({
  app: p,
}) => {
  const before = await snapshot(p),
    incoming = sample()
  await choose(p, incoming)
  await expect(dialog(p)).toContainText('Replace this collection')
  // Force an IndexedDB transaction abort after the point has been queued.
  await p.evaluate(() => {
    const put = IDBObjectStore.prototype.put
    IDBObjectStore.prototype.put = function (value, key) {
      const result = put.call(this, value, key)
      if (key === 'personal') {
        IDBObjectStore.prototype.put = put
        const tx = this.transaction
        result.onsuccess = () => tx.abort()
      }
      return result
    }
  })
  await submit(p)
  await expect(dialog(p).locator('[role=alert]')).toContainText('previous data is intact')
  await expect(p.locator('#toast')).not.toContainText('Backup restored')
  expect(await snapshot(p)).toEqual(before)
  await submit(p)
  await expect(dialog(p)).toBeHidden()
  expect((await snapshot(p)).learning).toEqual(incoming.learning)
})

test('a download restores into a clean profile without carrying the source restore point', async ({
  app: p,
  browser,
}) => {
  const data = sample()
  await restoreFixture(p, data)
  await act(p, 'settings').click()
  const dl = p.waitForEvent('download')
  await act(p, 'export').click()
  const backup = await (await dl).path()
  const file = await readFile('dist/Flit.html')
  const context = await browser.newContext()
  try {
    await context.route('**/*', (r) =>
      r.request().url() === 'http://flit.test/'
        ? r.fulfill({ contentType: 'text/html; charset=utf-8', body: file })
        : r.abort(),
    )
    const other = await context.newPage()
    await other.goto('http://flit.test/')
    await expect(other.locator('.brand')).toBeVisible()
    expect((await snapshot(other)).learning).toBeUndefined()
    await act(other, 'settings').click()
    await act(other, 'restore').click()
    await other.locator('#backup').setInputFiles(backup)
    await submit(other)
    await dialog(other).locator('[name=keep]').uncheck()
    await submit(other)
    await expect(dialog(other)).toBeHidden()
    await other.reload()
    await act(other, 'settings').click()
    await expect(act(other, 'recovery')).toHaveCount(0)
    expect(await snapshot(other)).toEqual(await snapshot(p))
  } finally {
    await context.close()
  }
})

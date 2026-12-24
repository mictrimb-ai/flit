import { chromium } from '@playwright/test'
import { existsSync } from 'node:fs'
if (existsSync('.env')) process.loadEnvFile()
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
const b = await chromium.launch({
  executablePath:
    process.env.CHROMIUM_PATH || (existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined),
})
const errors = []
try {
  const ctx = await b.newContext({ viewport: { width: 1360, height: 921 }, acceptDownloads: true })
  const page = await ctx.newPage()
  page.setDefaultTimeout(17000)
  page.on('pageerror', (e) => {
    errors.push(e.message)
    console.log('error', e.message.slice(0, 160))
  })
  page.on('console', (m) => {
    if (m.type() === 'error') {
      errors.push(m.text())
      console.log(m.text().slice(0, 160))
    }
  })
  const copies = {
    'http://flit.test/tour': await readFile('dist/Flit-Tour.html'),
    'http://flit.test/app': await readFile('dist/Flit.html'),
  }
  await ctx.route('**/*', async (route) => {
    const url = route.request().url()
    if (!copies[url]) {
      errors.push('external request ' + url)
      return route.abort()
    }
    return route.fulfill({ contentType: 'text/html;charset=utf-8', body: copies[url] })
  })
  await ctx.setOffline(true)
  await page.goto('http://flit.test/tour')
  const frame = page.frameLocator('iframe')
  const targets = [
    '.welcome',
    '.mind-map[open] .bubble',
    '.level-target [data-learn=single]',
    '.worked',
    '.shelf-tile',
    '[data-predict]',
    '.keep-details img',
    '.trip-card',
    '.course-evidence',
    'dialog .quick-choice',
    '.backup-compare',
    '.connect-dialog textarea',
    '.coach-dialog h3',
    'dialog .keep-reason',
    '.across',
  ]
  const start = async (i, cmd = 'next') => {
    if (cmd) await page.locator('#' + cmd).click()
    await frame.locator(targets[i]).first().waitFor()
    const f = page.frames()[1]
    await f.evaluate(() => document.fonts.ready)
    const width = await f.evaluate(() => document.body.scrollWidth - innerWidth)
    assert.equal(width, 0, 'frame spill at ' + i)
    assert.equal(
      await page.evaluate(() => document.documentElement.scrollWidth - innerWidth),
      0,
      'window spill at ' + i,
    )
    console.log(i + 1, await page.title())
  }
  for (const width of [1360, 375, 320]) {
    await page.setViewportSize({ width, height: width === 1360 ? 921 : 815 })
    const click = (sel) => frame.locator(sel).first().click()
    for (let i = 0; i < targets.length; i++) {
      await start(i, i || width !== 1360 ? 'next' : null)
      if (process.env.FLIT_TOUR_SCREENSHOTS && width !== 375)
        await page.screenshot({ animations: 'disabled', path: 'dist/tour-' + width + '-' + i + '.png' })
      if (i === 0) {
        await click('[data-act=home-sample]')
        await click('[data-answer="0"]')
        await frame.locator('#sample-slider').press('ArrowLeft')
        assert.match(
          await frame.locator('.sample-control [role=status]').innerText(),
          /Both passes cost/,
        )
        await click('[data-another]')
        assert.equal(await frame.locator('#modal-name').innerText(), 'The cherry stand')
        await click('[data-act=close]')
      }
      if (i === 14) {
        await click('.across [data-act=across-try]')
        await click('[data-across-solution]')
        await click('.story-link [data-learn=across-map]')
        await frame.locator('.mind-map[open] .across-map').waitFor()
      }
      if (width !== 1360) continue
      if (i === 1) {
        assert.equal(await frame.locator('.bubble').count(), 18)
        await click('.bubble.score-1')
        await click('[data-map-scope=all]')
        assert.equal(await frame.locator('.bubble').count(), 42)
        await click('.bubble[data-concept="rail-intermediate/slope"]')
        await click('.mind-links [data-concept="rail/change"]')
        assert.equal(await frame.locator('.mind-info h3').innerText(), 'Unit rate')
        await click('.mind-info [data-learn=single]')
        await frame.locator('#answer-form').waitFor()
      }
      if (i === 2) {
        await click('.level-target [data-learn=single]')
        await frame.locator('#field-0').fill('11')
        await click('#answer-form button[type=submit]')
        await click('[data-learn=accept]')
        await click('.result-path [data-learn=level]')
        assert.ok((await frame.locator('.feature .level').innerText()).includes('Intermediate'))
      }
      if (i === 3) {
        await click('.example-tabs [data-move="3"]')
        assert.ok((await frame.locator('.worked-answer').innerText()).includes('8/19'))
        await click('[data-learn=try]')
        await frame.locator('#answer-form').waitFor()
      }
      if (i === 4) {
        assert.equal(await frame.locator('.shelf-tile').count(), 3)
        await frame.locator('.shelf-tile').last().click()
        await frame.locator('.shelf-tile[aria-pressed=true]').waitFor()
      }
      if (i === 5) {
        await frame.locator('[data-predict]').selectOption('4')
        await click('[data-trial]')
        await click('.set-results summary')
        const nums = await frame.locator('.set-column b').allTextContents()
        assert.equal(
          nums.map(Number).reduce((a, v) => a + v),
          100,
        )
      }
      if (i === 6) {
        await click('.image-text summary')
        assert.ok((await frame.locator('.image-text p').first().innerText()).includes('3 + 4r'))
        await click('.keep-answer summary')
        await click('#keep-add')
        await click('dialog [data-act=deck]')
        await frame.locator('.region.target').first().waitFor()
      }
      if (i === 7) {
        assert.equal(await frame.locator('.all-ready').count(), 3)
        await click('[data-learn=start-trip]')
        await frame.locator('#answer-form').waitFor()
      }
      if (i === 8) {
        await click('.course-evidence [data-learn=single]')
        await frame.locator('#answer-form').waitFor()
      }
      if (i === 9) {
        await click('dialog [type=submit]')
        await frame.locator('#answer-form').waitFor()
      }
      if (i === 11) {
        await frame
          .locator('dialog textarea')
          .fill('Each extra ride costs $3. The total climbs $3 for each step along the rides axis.')
        await frame.locator('dialog [name=copy]').check()
        await click('dialog [type=submit]')
        await frame.locator('.my-reason').waitFor()
      }
      if (i === 12) {
        await click('dialog [type=submit]')
        await click('[data-guide=reveal]')
        await click('dialog [type=submit]')
        await frame.locator('#answer-form').waitFor()
      }
      if (i === 13) {
        assert.equal(await frame.locator('dialog .keep-reason').count(), 2)
        assert.equal(await frame.locator('.region.target').count(), 3)
        await frame.locator('dialog [name=source]').last().uncheck()
        await click('dialog [type=submit]')
        assert.ok((await frame.locator('dialog').innerText()).includes('3 cards added'))
      }
      if (i === 10) {
        await click('dialog [type=submit]')
        await frame.locator('.studycard').waitFor()
      }
    }
  }
  await page.locator('select').selectOption('7')
  await start(7, null)
  await start(6, 'back')
  const dl = page.waitForEvent('download')
  await page.locator('#save').click()
  const download = await dl
  assert.equal(download.suggestedFilename(), 'Flit.html')
  assert.deepEqual(await readFile(await download.path()), await readFile('dist/Flit.html'))
  assert.deepEqual(await page.evaluate(async () => await indexedDB.databases()), [])
  assert.deepEqual(errors, [])
  console.log('Live activities, download integrity and isolation passed.')
  await page.goto('http://flit.test/app')
  await page.locator('.welcome').waitFor()
  await page.locator('.home-course[data-key=festival]').click()
  await page.locator('.itinerary [data-key="4"]').click()
  await page.locator('[data-predict]').selectOption('4')
  await page.locator('[data-trial]').click()
  await page.locator('.set-results summary').click()
  const before = await page.locator('.set-column b').allTextContents()
  await page.reload()
  await page.locator('.welcome [data-learn=home-resume]').click()
  assert.deepEqual(await page.locator('.set-column b').allTextContents(), before)
  assert.equal(await page.locator('#warning').innerText(), '')
  assert.deepEqual(errors, [])
  console.log('Full app opened at controlled origin, offline. Results survived reload in test profile.')
} finally {
  await b.close()
}

import { test, expect, act, dialog } from './helpers.js'
import { readFile } from 'node:fs/promises'

// Some file viewers allow local JavaScript but block the browser's submit event.
async function preview(page) {
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  const app = await readFile('dist/Flit.html')
  await page.route('**/*', async (route) => {
    const url = route.request().url()
    const html = { contentType: 'text/html; charset=utf-8' }
    if (url === 'http://flit.test/')
      return route.fulfill({
        ...html,
        body: '<iframe style="width:100%;height:96vh" sandbox="allow-scripts" src="/app"></iframe>',
      })
    if (url === 'http://flit.test/app') return route.fulfill({ ...html, body: app })
    errors.push(url)
    await route.abort()
  })
  await page.goto('http://flit.test/')
  return { frame: page.frameLocator('iframe'), errors }
}

async function wheel(frame) {
  await frame.locator('.home-course[data-key=festival]').click()
  await frame.locator('.feature [data-learn=lesson]').click()
  await frame.locator('[data-learn=try]').click()
  await expect(frame.locator('.challenge')).toContainText('8 equal sectors. 3 are gold')
  return frame.locator('#field-0')
}

test('Probability checks 3/8 in a restricted preview and continues to the next question', async ({
  page,
}) => {
  const { frame, errors } = await preview(page)
  const answer = await wheel(frame)
  await answer.pressSequentially('3/8')
  const check = frame.getByRole('button', { name: 'Check answer' })
  await check.click()
  await expect(frame.locator('.verdict.correct')).toHaveText('That’s right')
  await expect(frame.locator('.result-field')).toContainText('You wrote · 3/8')
  await frame.getByRole('button', { name: 'Continue', exact: true }).click()
  await answer.fill('4/5')
  await check.click()
  const explanation = frame.locator('#field-1')
  await expect(explanation).toBeFocused()
  await expect(explanation).toHaveAccessibleDescription(/Fill in this part/)
  await explanation.fill('The sectors are equally likely.')
  await explanation.press('Enter')
  await expect(explanation).toHaveValue('The sectors are equally likely.\n')
  await check.click()
  await expect(frame.locator('.verdict.reflect')).toBeVisible()
  expect(errors).toEqual([])
})
test('Enter reports invalid fractions and allows a correction after a miss in a preview', async ({
  page,
}) => {
  const { frame, errors } = await preview(page)
  const answer = await wheel(frame)
  await answer.fill('3/0')
  await answer.press('Enter')
  await expect(answer).toHaveAccessibleDescription(/denominator can’t be zero/)
  await expect(answer).toHaveAttribute('aria-invalid', 'true')
  await expect(answer).toBeFocused()
  await answer.fill('3/5')
  await expect(answer).toHaveAccessibleDescription('')
  await expect(answer).not.toHaveAttribute('aria-invalid', 'true')
  await answer.press('Enter')
  await expect(frame.locator('.verdict.wrong')).toBeVisible()
  await expect(frame.locator('.mistake')).toContainText('denominator')
  await frame.locator('[data-learn=retry]').click()
  await answer.fill('37.5%')
  await answer.press('Enter')
  await expect(frame.locator('.verdict.correct')).toContainText('retry')
  expect(errors).toEqual([])
})
test('preview dialogs validate before saving with Enter or a click', async ({ page }) => {
  const { frame, errors } = await preview(page)
  const openGoal = async () => {
    await act(frame, 'settings').click()
    await act(frame, 'goal').click()
  }
  await openGoal()
  const goal = dialog(frame).locator('input[name=goal]')
  const save = dialog(frame).getByRole('button', { name: 'Save' })
  await goal.fill('0')
  await save.click()
  await expect(goal).toBeVisible()
  await expect(goal).toBeFocused()
  await goal.fill('12')
  await goal.press('Enter')
  await expect(dialog(frame)).toBeHidden()
  await openGoal()
  await expect(goal).toHaveValue('12')
  await goal.fill('17')
  await save.click()
  await expect(dialog(frame)).toBeHidden()
  await openGoal()
  await expect(goal).toHaveValue('17')
  expect(errors).toEqual([])
})

import { icon as I } from './icons.js'
export const $ = (s) => document.querySelector(s)
export const e = (str) =>
  String(str ?? '').replace(
    /[&<>"']/g,
    (v) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[v],
  )
export const count = (n, noun = 'card') => n + ' ' + noun + (n === 1 ? '' : 's')
export const iconBtn = (act, icon, title, extra = '', size = 19) =>
  `<button type="button" class="icon" data-act="${act}" title="${title}" aria-label="${title}" ${extra}>${I(icon, size)}</button>`
export const btn = (act, title, icon, cls = 'secondary', extra = '') =>
  `<button type="button" data-act="${act}" class="${cls}" ${extra}>${icon ? I(icon, 17) : ''}${title}</button>`
export const select = (s, v) => (s === v ? ' selected' : '')
export const submit = (label = 'Save') => `<button class="primary" type="submit">${label}</button>`
export const buttons = (label = 'Save', before = btn('close', 'Cancel')) =>
  `<div class="formfoot">${before}${submit(label)}</div>`
export const field = (label, content) => `<label class="field"><span>${label}</span>${content}</label>`
export const line = (name, value = '', extra = '') =>
  `<input name="${name}" value="${e(value)}" ${extra}>`
export const area = (name, value = '', placeholder = '', extra = '') =>
  `<textarea name="${name}" rows="2" placeholder="${e(placeholder)}" ${extra}>${e(value)}</textarea>`

// A file preview can allow scripts but suppress the submit event. Handle the
// button's activation locally, including implicit activation by Enter.
export function onLocalSubmit(root, run) {
  root.addEventListener('click', (event) => {
    const button = event.target.closest('button[type="submit"]')
    const form = button?.form
    if (!form || event.defaultPrevented || button.matches(':disabled')) return
    event.preventDefault()
    if (form.noValidate || button.formNoValidate || form.reportValidity()) run(form)
  })
  // Keep native form submission (including requestSubmit) local as well.
  root.addEventListener('submit', (event) => {
    if (event.defaultPrevented) return
    event.preventDefault()
    run(event.target)
  })
}

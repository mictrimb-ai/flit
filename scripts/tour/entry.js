import { ready, compareBackup } from '../../src/main.js'

ready.then(() => {
  if (window.stages.length && !window.stages.includes('focus-across'))
    document.querySelector('nav [data-to="Courses"]').click()
  for (const step of window.stages) {
    if (step === 'focus-across') {
      const focus = () =>
        document.querySelector('.across').scrollIntoView({ block: 'center', behavior: 'instant' })
      focus()
      document.fonts.ready.then(focus)
    } else if (step === 'restore-preview') {
      compareBackup(window.alternate, 'Sample backup · Tour only')
    } else if (step === 'focus-map' || step === 'focus-levels') {
      const target = document.querySelector(step === 'focus-map' ? '.mind-map' : '.level-path')
      const align = () => target.scrollIntoView({ block: 'start', behavior: 'instant' })
      align()
      document.fonts.ready.then(align)
    } else {
      const node = document.querySelector(step)
      if (!node) throw Error('Missing tour control ' + step)
      node.click()
    }
  }
  document.documentElement.dataset.ready = 'true'
})

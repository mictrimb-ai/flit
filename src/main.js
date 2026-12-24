import { openStory, switchPair } from './across/ui.js'
import { landing } from './home/landing.js'
import { openSample } from './home/sample.js'
import { composerFields, activateComposer } from './composer.js'
import { shelf } from './learn/shelf.js'
import { courseView, courseActive, connectLearning, resetCourses } from './learn/controller.js'
import { chooseLessonCards } from './learn/keep.js'
import { progressPanel, dueTotal, selected as currentCourse } from './learn/home.js'
import { sessionPlan } from './learn/quick.js'
import { quickPlanDialog, quickFinish } from './learn/quick-ui.js'
import { tripProgress } from './learn/trips.js'
import { weeklyResults } from './learn/evidence.js'
import { previewBackup, readBackup } from './backup.js'
import { upsertNote, removeOrphans, noteRows } from './notes.js'
import { imageQuestion, textVersion } from './image-text.js'
import { diagram, renderBlanks } from './diagrams.js'
import { $, e, count, btn, iconBtn, select, buttons, area, line, field } from './ui.js'
import {
  schedule,
  delayText,
  uid,
  day,
  dateOffset,
  due,
  inDeck,
  queue,
  weak,
  compare,
  makeCard,
  deckStyles,
} from './engine.js'
import { open, save, recoveryTime, readRecovery, changeCollection } from './store.js'
import { icon as I, fire } from './icons.js'
import { badge, bird, landscape } from './art.js'
import { download, csv, readCards, appendRows } from './files.js'

const app = $('#app'),
  dialog = $('#dialog')
const labels = ['Again', 'Hard', 'Good', 'Easy']
let db,
  section = location.hash.toLowerCase() === '#courses' ? 'Courses' : 'Home',
  focus = false,
  session,
  revealed = false,
  hint = false,
  typed = '',
  lastAction = null
let filter = '',
  query = '',
  libID = '',
  formHandler,
  toastTimer,
  revision = 0
const deck = (id) => db.decks.find((d) => d.id === id)
const card = (id) => db.cards.find((c) => c.id === id)
const live = () => card(session.ids[session.pos])
const today = () => db.logs.filter((l) => l.day === day())
const practiced = (logs) => new Set(logs.map((l) => l.id)).size
function toast(text) {
  const box = $('#toast')
  box.textContent = text
  box.classList.add('visible')
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => box.classList.remove('visible'), 2800)
}
function front() {
  revealed = hint = false
  typed = ''
}
function start(ids = null, title = '', quick = false) {
  session = {
    ids: ids ?? queue(inDeck(db, db.current)),
    title,
    practice: !!ids && !quick,
    quick,
    pos: 0,
    missed: [],
    results: [],
    retry: false,
  }
  front()
  lastAction = null
}
function go(id, persist = true) {
  db.current = id
  libID = id
  query = filter = ''
  section = 'Study'
  start()
  if (persist) save(db)
  render()
  window.scrollTo(0, 0)
}
function practice(cards, title) {
  if (!cards.length) return
  section = 'Study'
  start(
    cards.map((c) => c.id),
    title,
  )
  render()
  window.scrollTo(0, 0)
}
function header() {
  return `<header><div class="wrapper bar">
 <button class="brand" data-act="nav" data-to="Home" aria-label="Flit home">${bird}Flit</button>
 <nav aria-label="Main">${[
   ['Home', 'House'],
   ['Courses', 'BookOpen'],
   ['Study', 'Layers'],
   ['Library', 'LibraryBig'],
   ['Progress', 'ChartColumn'],
 ]
   .map(
     ([label, icon]) =>
       `<button data-act="nav" data-to="${label}" ${section === label ? 'aria-current="page"' : ''}>${I(icon, 19)}${label}</button>`,
   )
   .join('')}</nav>
 <div class="actions">${iconBtn('settings', 'Settings', 'Settings and backups', '', 21)}${btn('add', 'Add cards', 'Plus', 'primary')}</div>
 </div></header>`
}
function side() {
  const n = practiced(today()),
    g = db.goal
  return `<aside>
 <section class="panel goal">
 <div class="row"><h2>Daily goal</h2>${iconBtn('goal', 'Pencil', 'Edit daily goal', '', 16)}</div>
 <div class="goaldata">
 <div class="ring"><svg viewBox="0 0 88 88" aria-hidden="true"><circle cx="44" cy="44" r="39" fill="none" stroke="#eeeafd" stroke-width="8"/><circle cx="44" cy="44" r="39" pathLength="100" stroke-linecap="round" fill="none" stroke="${n ? 'var(--accent)' : 'none'}" stroke-width="8" stroke-dasharray="${Math.min((n / g) * 100, 100)} 100" transform="rotate(-90 44 44)"/></svg>${n >= g ? I('CheckCircle2', 32) : fire}</div>
 <div><div class="total">${n} <span>/ ${g}</span></div><div class="sub">${n >= g ? 'Daily goal reached!' : 'Reviewed today'}</div></div></div>
 </section>
 <section class="panel decks"><div class="row"><h2>My decks</h2>${iconBtn('new-deck', 'Plus', 'Create deck', '', 21)}</div>
 <div class="decklist">${deckButtons()}</div>
 ${btn('import', 'Import cards', 'Upload', 'importbtn')}</section>
 </aside>`
}
function deckButtons() {
  return (
    db.decks
      .map((d) => {
        const n = inDeck(db, d.id).filter((c) => due(c)).length
        return `<button class="deckrow ${d.id === (session.quick ? live()?.deck : db.current) && !session.practice ? 'active' : ''}" data-act="deck" data-id="${d.id}">${badge(d.style)}<span>${e(d.name)}</span><b title="${n} due" aria-label="${n} due">${n || I('Check', 14)}</b></button>`
      })
      .join('') || '<p class="sub">Create a deck to get started.</p>'
  )
}
function study() {
  const c = live(),
    s = session
  return `<main class="wrapper grid ${focus ? 'focused' : ''}"><div class="work">
 <div class="row heading"><h1>${s.quick ? 'Quick session' : s.practice ? 'Practice' : 'Study session'}</h1>
 <div class="actions"><div class="switch">${[
   ['flip', 'Flip', 'Layers2'],
   ['type', 'Type', 'Keyboard'],
 ]
   .map(
     ([id, text, icon]) =>
       `<button data-act="mode" data-id="${id}" aria-pressed="${db.mode === id}">${I(icon, 16)}${text}</button>`,
   )
   .join(
     '',
   )}</div>${iconBtn('focus', focus ? 'Shrink' : 'Expand', focus ? 'Exit focus mode' : 'Focus mode', '', 20)}</div></div>
 ${s.quick && c ? `<div class="practicebar"><span>Scheduled cards · ratings saved</span>${btn('quick-close', 'Save & exit', null, 'textbtn')}</div>` : ''}
 ${s.practice ? `<div class="practicebar"><span>${e(s.title)} · Schedule unchanged</span>${btn('end-practice', 'Exit', null, 'textbtn')}</div>` : ''}
 ${s.retry ? `<div class="practicebar"><span>Try it from memory. Your first rating is saved.</span>${btn('skip-retry', 'Skip retry', null, 'textbtn')}</div>` : ''}
 <div class="stack" aria-live="polite" aria-atomic="true">${c ? question(c) : finish()}</div>
 <div class="row cardfoot"><button data-act="undo" ${lastAction ? '' : 'disabled'}>${I('Undo2', 16)}Undo</button>
 <button data-act="shortcuts">${I('Keyboard', 18)}Shortcuts</button></div>
 </div>${focus ? '' : side()}</main>`
}
function question(c) {
  const s = session
  const picture = ['fuji', 'river', 'coast', 'desert'].includes(c.art)
  const useType = db.mode === 'type'
  const note = c.group ? db.notes[c.group] : null,
    occluded = note?.type === 'image'
  const version = occluded ? imageQuestion(note, c.member) : ''
  const descr = version ? 'aria-describedby="diagram-question"' : ''
  const frontText = note?.type === 'cloze' ? renderBlanks(note, c.member, revealed) : e(c.q)
  const match = typed.trim() ? compare(typed, c) : ''
  const ans = `<div class="answer">
 <strong>${e(c.a)}</strong>
 ${match ? `<div class="compare ${match === 'Match' ? 'match' : ''}">${I(match === 'Match' ? 'Check' : 'Info', 17)} <b>${match}</b> · You typed “${e(typed)}”</div>` : ''}
 ${c.note ? `<p>${e(c.note)}</p>` : ''}
 </div>`
  const input = `<div class="prompt-actions">${useType ? `<input id="typed" ${descr} autocomplete="off" spellcheck="false" aria-label="Your answer" placeholder="Type your answer…" value="${e(typed)}">` : ''}
 ${c.h ? btn('hint', hint ? e(c.h) : 'Get a hint', 'Lightbulb', 'hint', hint ? 'disabled' : '') : ''}</div>`
  return `<article class="panel studycard ${revealed ? 'flipped' : ''}">
 <div class="row cardheader"><button data-act="choose" class="deckpick">${I('Layers', 18)}<span>${e(deck(c.deck).name)}</span>${I('ChevronDown', 15)}</button>
 <div class="actions"><span class="position">${s.pos + 1} <span>of</span> ${s.ids.length}</span>
 <button class="icon ${c.star ? 'starred' : ''}" title="${c.star ? 'Remove bookmark' : 'Bookmark'}" aria-label="Bookmark" aria-pressed="${c.star}" data-act="bookmark">${I('Bookmark', 19, c.star)}</button>
 ${iconBtn('more', 'Ellipsis', 'Card actions', '', 21)}</div>
 </div>
 <div class="question ${occluded ? 'occluded' : picture ? 'picture' : 'plain'} ${c.q.length > 90 ? 'long' : ''}">
 ${occluded ? diagram(db, c, revealed) : picture ? landscape(c.art) : `<div class="symbol">${badge(deck(c.deck).style)}</div>`}
 <div class="prompt"><h2 tabindex="-1" ${descr}>${frontText}</h2>${textVersion(version, true)}${revealed ? ans : input}</div>
 </div>
 ${revealed ? grades(c) : `<button class="primary reveal" data-act="reveal">${useType ? 'Check answer' : 'Show answer'} <kbd>${useType ? 'Enter' : 'Space'}</kbd></button>`}
 </article>`
}
function grades(c) {
  const now = Date.now()
  if (session.practice || session.retry)
    return `<div class="ratings">${btn('score', 'Try again', 'RotateCcw', 'r1', 'data-id="1"')}${btn('score', 'Got it', 'Check', 'r3', 'data-id="3"')}</div>`
  return `<div class="ratings">${schedule(c, now)
    .map(
      (opt, i) =>
        `<button class="r${i + 1}" data-act="score" data-id="${i + 1}" title="${['Forgot it', 'Recalled with great difficulty', 'Recalled correctly', 'Recalled effortlessly'][i]}">${labels[i]}<small>${delayText(opt.due - now)}</small></button>`,
    )
    .join('')}</div>`
}
function finish() {
  const s = session
  if (s.quick && db.quick) return quickFinish(db)
  if (!db.decks.length)
    return `<article class="panel complete">${bird}<h2>Start your first course</h2><p>You’ll get a deck of six core cards when you start a lesson.</p><div class="finish-actions"><button data-act="nav" data-to="Courses" class="primary">Explore courses</button>${btn('new-deck', 'New deck', 'Plus')}</div></article>`
  const cards = inDeck(db, db.current)
  const next = cards.filter((c) => !due(c)).sort((a, b) => a.s.due - b.s.due)[0]
  const more = cards.filter((c) => due(c)).length
  const title = s.pos
    ? 'Session complete'
    : !cards.length
      ? 'Start a new deck'
      : more
        ? 'Time to review'
        : 'All caught up'
  const msg = s.practice
    ? 'Practice complete. Your review schedule is unchanged.'
    : !cards.length
      ? 'Add a few cards or import an existing deck.'
      : more
        ? count(more) + ' ready for review.'
        : next
          ? 'Next review in this deck ' +
            (next.s.due - Date.now() < 60000
              ? 'in less than a minute.'
              : 'in ' + delayText(next.s.due - Date.now()) + '.')
          : ''
  return `<article class="panel complete">${bird}<h2>${title}</h2>
 ${s.pos ? `<p>${count(s.pos)} studied · ${s.missed.length} to revisit</p>` : ''}
 <p id="due-msg">${e(msg)}</p>
 <div class="finish-actions">
 ${s.missed.length ? btn('retry', `Retry ${count(s.missed.length)}`, 'RotateCcw', 'primary') : ''}
 ${s.practice ? btn('end-practice', 'Return to study', 'ArrowLeft') : more ? btn('next', `Review ${count(more)}`, 'ArrowRight', s.missed.length ? 'secondary' : 'primary') : cards.length ? btn('practice', 'Practice this deck', 'Layers') : btn('add', 'Add cards', 'Plus', 'primary')}
 ${db.decks.length ? btn('choose', 'Switch deck', 'Shuffle', 'textbtn') : btn('import', 'Import cards', 'Upload')}
 </div></article>`
}
function score(rating) {
  const c = live(),
    s = session
  if (!c || !revealed || ((s.practice || s.retry) && ![1, 3].includes(rating))) return
  if (s.retry) {
    if (rating === 3) advance()
    else {
      front()
      render()
      window.scrollTo(0, 0)
    }
    return
  }
  const now = Date.now()
  lastAction = { id: c.id, s: c.s, last: c.last, hint, typed }
  if (!s.practice) {
    c.s = schedule(c, now)[rating - 1]
    c.last = rating
    db.logs.push({ id: c.id, day: day(), time: now, rating })
    save(db)
  }
  if (rating <= 2) s.missed.push(c.id)
  s.results.push(rating)
  if (!s.practice && rating === 1) {
    // One failed recall is one FSRS observation, no matter how many retries it takes.
    s.retry = true
    front()
    render()
    window.scrollTo(0, 0)
  } else advance()
}
function advance() {
  session.retry = false
  session.pos++
  front()
  render()
  window.scrollTo(0, 0)
}
function undo() {
  if (!lastAction) return
  const old = lastAction,
    c = card(old.id),
    s = session
  if (!c) return
  if (!s.practice) {
    db.logs.pop()
    c.s = old.s
    c.last = old.last
    save(db)
  }
  if (!s.retry) s.pos--
  s.retry = false
  if (s.results.pop() <= 2) s.missed.pop()
  hint = old.hint
  typed = old.typed
  revealed = true
  lastAction = null
  render()
}
function render() {
  document.title = 'Flit · ' + section
  app.innerHTML =
    ((focus && section === 'Study') || (section === 'Courses' && courseActive(db)) ? '' : header()) +
    (section === 'Home'
      ? landing(db)
      : section === 'Courses'
        ? courseView(db)
        : section === 'Study'
          ? study()
          : section === 'Library'
            ? library()
            : progress())
  if (section === 'Home') dueKey = dueSignature()
  if ($('#typed') && !dialog.open && window.innerWidth > 670) $('#typed').focus({ preventScroll: true })
}
function reveal() {
  if (revealed || !live()) return
  revealed = true
  render()
  $('.prompt h2').focus({ preventScroll: true })
  if ($('.ratings').getBoundingClientRect().bottom > innerHeight)
    $('.ratings').scrollIntoView({ block: 'end' })
}
function showHint() {
  const c = live()
  if (!c || !c.h || revealed || hint) return

  hint = true
  render()
}

const deckOptions = (id) =>
  db.decks.map((d) => `<option value="${d.id}"${select(d.id, id)}>${e(d.name)}</option>`).join('')
function library() {
  const d = deck(libID)
  return `<main class="wrapper page"><div class="row heading"><h1>Library</h1><div class="actions">${btn('import', 'Import', 'Upload')}${btn('new-deck', 'New deck', 'Plus')}</div></div>
 ${shelf(db, libID)}
 <section class="panel list" ${db.decks.length ? '' : 'hidden'}><div class="toolbar">
 <select aria-label="Deck" id="lib-deck"><option value="">All decks</option>${deckOptions(libID)}</select>
 <label class="search">${I('Search', 18)}<input type="search" placeholder="Search cards…" value="${e(query)}" id="search" aria-label="Search cards"></label>
 <select id="filter" aria-label="Filter">${[
   ['', 'All cards'],
   ['due', 'Due now'],
   ['weak', 'Needs work'],
   ['star', 'Bookmarked'],
   ['cloze', 'Cloze'],
   ['image', 'Image occlusion'],
   ['new', 'New'],
   ['learned', 'Reviewed'],
 ]
   .map(([v, t]) => `<option value="${v}"${select(filter, v)}>${t}</option>`)
   .join('')}</select>
 ${d ? iconBtn('manage', 'Ellipsis', 'Manage deck', `data-id="${libID}"`) : ''}
 </div><div id="results">${results()}</div></section></main>`
}
function matches() {
  const q = query.toLowerCase().trim()
  return db.cards.filter(
    (c) =>
      (!libID || libID === c.deck) &&
      (!q || [c.q, c.a, c.note, c.h].some((t) => t.toLowerCase().includes(q))) &&
      (!filter ||
        {
          cloze: db.notes?.[c.group]?.type === 'cloze',
          image: db.notes?.[c.group]?.type === 'image',
          due: due(c),
          weak: weak(c),
          star: c.star,
          new: !c.s,
          learned: !!c.s,
        }[filter]),
  )
}
let limit = 60
function results() {
  const list = matches()
  return `<div class="row summary"><span>${count(list.length)} · ${list.filter((c) => due(c)).length} due</span>
 <div class="actions">${btn('practice-list', 'Practice', 'Layers', 'textbtn', list.length ? '' : 'disabled')}${libID ? btn('deck', 'Study deck', 'ArrowRight', 'primary', `data-id="${libID}"`) : ''}</div></div>
 ${
   list.length
     ? list
         .slice(0, limit)
         .map((c) => {
           const d = deck(c.deck)
           return `<div class="item">${badge(d.style)}
  <button class="cardrow" data-act="edit" data-id="${c.id}"><b>${e(c.q)}</b><span>${e(c.a)}</span></button>
  <span class="duedate">${c.s ? (due(c) ? 'Due now' : 'In ' + delayText(c.s.due - Date.now())) : 'New'}</span>
  <button class="icon ${c.star ? 'starred' : ''}" data-act="bookmark" data-id="${c.id}" title="Bookmark" aria-label="Bookmark" aria-pressed="${c.star}">${I('Bookmark', 17, c.star)}</button>
  ${iconBtn('more', 'Ellipsis', 'Card actions', `data-id="${c.id}"`)}</div>`
         })
         .join('')
     : `<div class="empty">No matching cards. ${btn('add', 'Add cards', 'Plus', 'textbtn')}</div>`
 }
 ${list.length > limit ? btn('load', 'Show more', 'ChevronDown', 'textbtn load') : ''}`
}
function progress() {
  const n = practiced(today())
  const days = Array.from({ length: 7 }, (_, i) => dateOffset(i - 6))
  const amounts = days.map((d) => practiced(db.logs.filter((l) => l.day === day(d))))
  const max = Math.max(db.goal, ...amounts, 1)
  const hard = db.cards.filter(weak)
  const stars = db.cards.filter((c) => c.star)
  const { course, cards } = weeklyResults(
    db.logs.filter((l) => l.day >= day(days[0]) && l.day <= day(days[6])),
  )
  const score = (n, total) => (total ? n + ' / ' + total : '—')
  const stat = (label, value, desc) =>
    `<section class="panel stat"><span>${label}</span><b>${value}</b><small>${desc}</small></section>`
  return `<main class="wrapper page"><div class="row heading"><h1>Progress</h1>${btn('goal', 'Edit daily goal', 'Target')}</div>
 <div class="stats split-stats">${
   stat('Reviewed today', n + ' / ' + db.goal, 'Unique cards and course skills') +
   stat(
     'Coursework · 7 days',
     score(course.independent, course.total),
     course.total ? `Unaided on first try · ${course.assisted} with help` : 'No scheduled problems yet',
   ) +
   stat(
     'Card recall · 7 days',
     score(cards.recalled, cards.total),
     cards.total ? 'Self-rated Hard or better' : 'No card reviews yet',
   ) +
   stat(
     'Ready to study',
     db.cards.filter((c) => due(c)).length + dueTotal(db),
     'Due across decks and courses',
   )
 }</div>
 ${progressPanel(db)}${tripProgress(db)}
 <div class="pair"><section class="panel block"><h2>Last 7 days</h2><p>Unique cards and skills reviewed each day</p>
 <div class="chart">${days.map((d, i) => `<div><b>${amounts[i]}</b><div class="column" style="height:${Math.max(3, (134 * amounts[i]) / max)}px"></div><span>${i === 6 ? 'Today' : d.toLocaleDateString('en', { weekday: 'short' })}</span></div>`).join('')}</div>
 </section>
 <section class="panel block drills"><h2>Card practice</h2><p>Practice won’t change your review schedule.</p>
 ${btn('weak', 'Needs work · ' + hard.length, 'RotateCcw', 'secondary', hard.length ? '' : 'disabled')}
 ${btn('stars', 'Bookmarks · ' + stars.length, 'Bookmark', 'secondary', stars.length ? '' : 'disabled')}
 <small>Rate a card Again or Hard to add it to Needs work. A later scheduled review rated Good or Easy clears it.</small></section></div>
 <section class="panel block"><h2>Deck breakdown</h2>
 ${
   db.decks
     .map((d) => {
       const cards = inDeck(db, d.id),
         n = cards.filter((c) => c.s).length
       return `<button class="breakdown" data-act="deck" data-id="${d.id}">${badge(d.style)}<strong>${e(d.name)}</strong><span>${n} / ${cards.length} seen</span>${I('ChevronRight', 18)}</button>`
     })
     .join('') || '<p>No decks yet.</p>'
 }</section></main>`
}
function modal(title, body, handler) {
  dialog.className = ''
  revision++
  formHandler = handler
  dialog.innerHTML = `<div class="row modalhead"><h2 id="modal-name">${e(title)}</h2>${iconBtn('close', 'X', 'Close')}</div><form><div class="formbody">${body}</div><p id="error" role="alert"></p></form>`
  dialog.setAttribute('aria-labelledby', 'modal-name')
  if (!dialog.open) dialog.showModal()
  dialog.scrollTop = 0
  dialog.querySelector('[data-initial-focus]')?.focus()
}
let changingCollection = false
dialog.addEventListener('cancel', (event) => {
  if (changingCollection) event.preventDefault()
})
function close() {
  if (changingCollection) return
  revision++
  dialog.close()
}
function err(msg) {
  $('#error').textContent = msg
  $('#error').scrollIntoView({ block: 'nearest' })
}
function done(message) {
  close()
  save(db)
  render()
  if (message) toast(message)
}
function choose() {
  modal(
    'Choose a deck',
    `<div class="decklist">${deckButtons()}</div>${btn('new-deck', 'New deck', 'Plus')}`,
  )
}
function settings() {
  const at = recoveryTime()
  const place = location.protocol === 'file:' ? 'This local file' : location.origin
  modal(
    'Settings & data',
    `<h3>Study</h3>
 ${btn('goal', 'Daily goal · ' + db.goal + ' cards', 'Target')}
 ${btn('shortcuts', 'Keyboard shortcuts', 'Keyboard')}
 <h3>Collection</h3><div class="backup-place"><p>Flit saves in this browser profile. Changing browsers or opening a different copy can show a different collection.</p><small>${e(place)} · No cloud sync</small></div>
 ${btn('export', 'Back up everything', 'Download', 'primary')}
 ${btn('restore', 'Restore a Flit backup', 'RotateCcw')}
 ${
   at
     ? `<div class="backup-place"><h3>Local restore point</h3><small>Before the last replacement · ${e(new Date(at).toLocaleString())}</small>
 ${btn('recovery', 'Review restore point', 'RotateCcw')}
 ${btn('forget-point', 'Remove restore point', null, 'textbtn')}</div>`
     : ''
 }
 ${btn('import', 'Import cards', 'Upload')}
 <small>${count(db.cards.length)} in ${count(db.decks.length, 'deck')} · ${count(db.logs.length, 'review')} · Flit 1.0</small>${btn('licenses', 'Open-source licenses', 'FileText', 'textbtn')}`,
  )
}
function shortcuts() {
  modal(
    'Keyboard shortcuts',
    [
      ['Show answer', 'Space'],
      ['Check typed answer', 'Enter'],
      ['Again / Hard / Good / Easy', '1  2  3  4'],
      ['Try again / Got it in practice', '1  3'],
      ['Get a hint', 'H'],
      ['Toggle bookmark', 'B'],
      ['Undo last rating', 'Z'],
      ['Toggle focus mode', 'F'],
      ['Close or leave focus', 'Esc'],
    ]
      .map(([text, key]) => `<div class="row key">${text}<kbd>${key}</kbd></div>`)
      .join('') + '<small>Letter shortcuts pause while you type an answer.</small>',
  )
}
function editGoal() {
  modal(
    'Daily goal',
    field(
      'Cards and course skills per day',
      line('goal', db.goal, 'data-initial-focus required type="number" min="1" max="9999"'),
    ) +
      '<p>Each card or course skill counts once a day, even if you review it several times. Extra practice is separate.</p>' +
      buttons(),
    (f) => {
      db.goal = Number(f.get('goal'))
      done('Goal updated')
    },
  )
}
function editor(id) {
  const d = deck(id)
  modal(
    d ? 'Edit deck' : 'New deck',
    field(
      'Deck name',
      line(
        'name',
        d?.name,
        'required data-initial-focus maxlength="90" placeholder="e.g. Organic chemistry"',
      ),
    ) +
      `<div class="choices" role="group" aria-label="Deck icon">${deckStyles.map((style, i) => `<label title="${style}"><input type="radio" name="style" value="${style}" aria-label="${style}" ${style === (d?.style || deckStyles[db.decks.length % 8]) ? 'checked' : ''}>${badge(style)}</label>`).join('')}</div>` +
      buttons(d ? 'Save' : 'Create deck'),
    (f) => {
      const name = f.get('name').trim(),
        style = f.get('style')
      if (!name) return err('Enter a deck name.')
      if (db.decks.some((x) => x.id !== id && x.name.toLowerCase() === name.toLowerCase()))
        return err('Choose a different name for this deck.')
      if (d) {
        Object.assign(d, { name, style })
        done('Deck updated')
      } else {
        const d = { id: uid(), name, style }
        db.decks.push(d)
        db.current = libID = d.id
        query = filter = ''
        start()
        save(db)
        render()
        cardEditor(null, d.id)
      }
    },
  )
}
function chooseDeckInput(initial, name = '') {
  return (
    field(
      'Deck',
      `<select id="dest" name="deck">${deckOptions(initial)}<option value=""${initial ? '' : ' selected'}>+ New deck</option></select>`,
    ) +
    `<div id="newname" ${initial ? 'hidden' : ''}>${field('New deck name', line('name', name, 'maxlength="90" placeholder="Deck name"'))}</div>`
  )
}
function destination(f) {
  const id = f.get('deck')
  if (id) return deck(id)
  const name = f.get('name').trim()
  if (!name) throw Error('Enter a name for your new deck.')
  if (db.decks.some((d) => d.name.toLowerCase() === name.toLowerCase()))
    throw Error('That deck exists. Select it above.')
  return { name, id: uid(), style: deckStyles[db.decks.length % 8] }
}
function cardEditor(id, initial, mode = 'basic') {
  const c = card(id),
    n = c?.group ? db.notes[c.group] : null
  const selected = c?.deck ?? initial ?? ((section === 'Library' && libID) || db.current)
  const form = composerFields(c, n, chooseDeckInput(selected))
  let read
  modal(c ? (n ? 'Edit linked cards' : 'Edit card') : 'Add cards', form, (f) => {
    const d = destination(f)
    const values = read(f)
    let added = 1
    if (values.type === 'basic') {
      const { q, a, h, note } = values
      if (!q || !a) return err('Both a question and an answer are required.')
      if (c) {
        if (c.a !== a) c.alt = []
        if (!f.get('art')) c.art = ''
        const moved = c.deck !== d.id
        Object.assign(c, { q, a, h, note, deck: d.id })
        if (moved) {
          db.current = libID = d.id
          start()
        } else if (live()?.id === c.id) front()
      } else db.cards.push(makeCard(d.id, q, a, h, note))
    } else {
      const key = c?.group || uid()
      const rows = noteRows(values.note)
      if (c) {
        const removed = db.cards.filter(
          (other) => other.group === key && !rows.some((r) => r.member === other.member),
        ).length
        if (removed && !confirm('This removes ' + count(removed) + ' and their schedules. Continue?'))
          return
      }
      added = upsertNote(db, d.id, key, values.note, values.source, makeCard).length
    }
    if (!deck(d.id)) db.decks.push(d)
    if (!c || n) {
      db.current = libID = d.id
      filter = query = ''
      start()
    }
    done(c ? 'Changes saved' : count(added) + ' added')
    if (f.get('again')) {
      cardEditor(null, d.id, values.type)
      $('[name=again]').checked = true
    }
  })
  read = activateComposer(dialog, c, n, c?.group ? db.images?.[c.group] : null, mode)
}
function manage(id) {
  const d = deck(id)
  modal(
    d.name,
    btn('edit-deck', 'Edit deck', 'Pencil', 'secondary', `data-id="${id}"`) +
      btn('practice', 'Practice all', 'Layers', 'secondary', `data-id="${id}"`) +
      btn('csv', 'Export CSV', 'Download', 'secondary', `data-id="${id}"`) +
      btn('delete-deck', 'Delete deck', 'Trash2', 'dangerbtn', `data-id="${id}"`),
  )
}
function more(id) {
  const c = card(id) || live()
  modal(
    'Card actions',
    btn('edit', 'Edit card', 'Pencil', 'secondary', `data-id="${c.id}"`) +
      btn('manage', 'Manage deck', 'Layers', 'secondary', `data-id="${c.deck}"`) +
      btn('delete', c.group ? 'Delete note' : 'Delete card', 'Trash2', 'dangerbtn', `data-id="${c.id}"`),
  )
}
function remove(id, group) {
  const gid = group ? null : card(id).group
  const warning = group
    ? `Delete “${e(deck(id).name)}” and all ${count(inDeck(db, id).length)} inside it?`
    : gid
      ? `Delete this note and its ${count(db.cards.filter((c) => c.group === gid).length)}?`
      : `Delete “${e(card(id).q)}”?`
  modal(
    group ? 'Delete deck?' : gid ? 'Delete linked cards?' : 'Delete card?',
    `<p>${warning} This cannot be undone. Past review totals will be preserved.</p>${buttons('Delete')}`,
    () => {
      if (group) {
        db.decks = db.decks.filter((d) => d.id !== id)
        db.cards = db.cards.filter((c) => c.deck !== id)
        if (db.current === id) db.current = db.decks[0]?.id || ''
        if (libID === id) libID = ''
      } else db.cards = db.cards.filter((c) => (gid ? c.group !== gid : c.id !== id))
      removeOrphans(db)
      start()
      done('Deleted')
    },
  )
}

function importer() {
  modal(
    'Import cards',
    `<p>Choose a CSV, TSV, text file or Anki deck (.apkg). You can also paste rows below.</p>
 <input aria-label="Import file" type="file" accept=".csv,.tsv,.txt,.apkg" id="source">
 ${field('Or paste cards', area('paste', '', 'Question,Answer,Hint,Notes\nWhat is H₂O?,Water'))}
 <small>Use commas or tabs. Hint and Notes are optional. For Anki, export basic notes with Front and Back first, or standard cloze notes. Media, formatting, extra fields and scheduling aren’t imported. Notes become new cards in one deck.</small>
 ${buttons('Preview import')}`,
    async (f) => {
      const file = $('#source').files[0],
        rev = revision
      if (!file && !f.get('paste').trim()) return err('Choose a file or paste some cards.')
      const result = await readCards(file, f.get('paste'))
      if (!dialog.open || rev !== revision) return
      reviewImport(result, file?.name.replace(/\.[^.]+$/, '') || '')
    },
  )
}
function uniqueRows(cards, did) {
  const seen = new Set(inDeck(db, did).map((c) => JSON.stringify([c.q, c.a])))
  return cards.filter((c) => {
    const key = JSON.stringify([c.q, c.a])
    if (seen.has(key)) return false
    seen.add(key)
    return true
  })
}
function reviewImport({ cards, skipped }, name) {
  modal(
    'Preview import',
    `<p>${count(cards.length)} found${skipped ? ' · ' + skipped + ' incomplete rows skipped' : ''}. Check the first few results.</p>
 <div class="preview">${cards
   .slice(0, 4)
   .map((c) => `<div><b>${e(c.q)}</b><span>${e(c.a)}</span></div>`)
   .join('')}</div>
 ${chooseDeckInput('', name)}<small id="duplicates"></small>${buttons('Import cards', btn('import', 'Back', 'ArrowLeft'))}`,
    (f) => {
      const d = destination(f),
        rows = uniqueRows(cards, d.id)
      if (!rows.length) return err('All of these cards already exist in this deck.')
      if (!deck(d.id)) db.decks.push(d)
      appendRows(db, d.id, rows)
      close()
      go(d.id)
      toast(count(rows.length) + ' imported')
    },
  )
  const changes = () => {
    const n = uniqueRows(cards, $('#dest').value).length
    $('#duplicates').textContent = count(n) + ' to add · ' + (cards.length - n) + ' duplicates skipped'
  }
  changes()
  $('#dest').addEventListener('change', changes)
}
async function applyChange(next, keep = false) {
  if (changingCollection) return
  changingCollection = true
  dialog.setAttribute('aria-busy', 'true')
  try {
    await changeCollection(next, keep)
  } finally {
    changingCollection = false
    dialog.removeAttribute('aria-busy')
  }
  if (next === null) {
    settings()
    return
  }
  db = next
  resetCourses()
  focus = false
  close()
  go(db.current, false)
  toast('Backup restored')
}
export function compareBackup(backup, name) {
  modal('Replace this collection?', previewBackup(db, backup, name, !!recoveryTime()), (form) =>
    applyChange(backup, form.has('keep')),
  )
}
async function showRecovery() {
  const rev = revision
  try {
    const backup = await readRecovery()
    if (!dialog.open || rev !== revision) return
    compareBackup(backup, 'Restore point · ' + new Date(recoveryTime()).toLocaleString())
  } catch (error) {
    if (dialog.open && rev === revision) err(error.message)
  }
}
function removeRecovery() {
  modal(
    'Remove restore point?',
    `<p>This erases the earlier local copy and any images in it. Your active collection and downloaded files stay as they are.</p>${buttons('Remove point')}`,
    () => applyChange(null),
  )
}
function restore() {
  modal(
    'Restore a backup',
    `<p>Choose a Flit JSON file. Check it and compare the totals before you decide whether to replace anything.</p>
 <input id="backup" aria-label="Backup file" required type="file" accept=".json">
 ${buttons('Check backup')}`,
    async () => {
      const file = $('#backup').files[0],
        rev = revision
      if (file.size > 64 * 1024 * 1024) throw Error('Backup is too large to read here.')
      const backup = readBackup(await file.text())
      if (!dialog.open || rev !== revision) return
      compareBackup(backup, file.name)
    },
  )
}
dialog.addEventListener('submit', async (event) => {
  event.preventDefault()
  const form = event.target,
    handler = formHandler,
    rev = revision
  if (!handler || form.dataset.busy) return
  form.dataset.busy = 1
  const button = form.querySelector('[type=submit]')
  if (button) button.disabled = true
  try {
    await handler(new FormData(form))
  } catch (ex) {
    if (dialog.open && rev === revision) err(ex.message)
  } finally {
    delete form.dataset.busy
    if (button) button.disabled = false
  }
})
dialog.addEventListener('click', (ev) => {
  if (ev.target === dialog) {
    const r = dialog.getBoundingClientRect()
    if (ev.clientX < r.left || ev.clientX > r.right || ev.clientY < r.top || ev.clientY > r.bottom)
      close()
  }
})
document.addEventListener('input', (event) => {
  if (event.target.id === 'typed') typed = event.target.value
  if (event.target.id === 'search') {
    query = event.target.value
    limit = 60
    $('#results').innerHTML = results()
  }
})
document.addEventListener('change', (event) => {
  const { id, value } = event.target
  if (id === 'filter' || id === 'lib-deck') {
    if (id === 'filter') filter = value
    else libID = value
    limit = 60
    render()
  }
  if (id === 'dest') $('#newname').hidden = !!value
})
function leaveQuick() {
  close()
  if (session.quick) start()
  lastAction = null
  focus = false
  section = 'Courses'
  resetCourses()
  render()
  window.scrollTo(0, 0)
}
function launchQuick() {
  const state = sessionPlan(db)
  if (!state?.next) return leaveQuick()
  if (!state.saved) db.quick = state.plan
  if (state.next.kind !== 'card') {
    if (session.quick) start()
    return launchQuickProblem()
  }
  const ids = state.remaining.filter((r) => r.kind === 'card').map((r) => r.key)
  section = 'Study'
  focus = false
  resetCourses()
  start(ids, 'Quick session', true)
  save(db)
  render()
  window.scrollTo(0, 0)
}
function action(act, id) {
  const c = (id && card(id)) || live()
  switch (act) {
    case 'explore': {
      const heading = $('#home-courses')
      heading.focus({ preventScroll: true })
      heading.scrollIntoView({ block: 'start' })
      break
    }
    case 'across-switch':
      return switchPair(db, id)
    case 'across-try':
      return openStory({
        id,
        db,
        modal,
        dialog,
        compose: (copy) => {
          cardEditor(null, copy.deck)
          for (const key of ['q', 'a', 'note'])
            dialog.querySelector('[data-form=basic] [name=' + key + ']').value = copy[key]
          dialog.querySelector('[data-form=basic] details').open = true
        },
      })
    case 'home-sample':
      return openSample({ db, modal, dialog })
    case 'filter-deck':
      libID = libID === id ? '' : id
      filter = query = ''
      limit = 60
      render()
      break
    case 'quick-next':
      launchQuick()
      break
    case 'quick-plan':
    case 'quick-summary':
      quickPlanDialog({ db, modal, close, launch: launchQuick, summary: act === 'quick-summary' })
      break
    case 'quick-stop':
      delete db.quick
      save(db)
      leaveQuick()
      toast('Session ended. Your answers are saved.')
      break
    case 'quick-close':
      leaveQuick()
      break
    case 'suggested-cards':
    case 'lesson-cards':
      chooseLessonCards({
        suggested: act === 'suggested-cards',
        db,
        c: currentCourse(db),
        lessonId: id,
        modal,
        dialog,
        chooseDeckInput,
        destination,
        onSaved: (target) => {
          if (target.id === db.current && !live() && !session.practice) start()
          save(db)
          render()
        },
      })
      break
    case 'close':
      close()
      break
    case 'deck':
      close()
      go(id)
      break
    case 'choose':
      choose()
      break
    case 'mode':
      db.mode = id
      front()
      save(db)
      render()
      break
    case 'focus':
      focus = !focus
      render()
      window.scrollTo(0, 0)
      break
    case 'settings':
      settings()
      break
    case 'shortcuts':
      shortcuts()
      break
    case 'licenses':
      modal('Open-source licenses', '<pre>' + e($('#licenses').textContent) + '</pre>')
      break
    case 'goal':
      editGoal()
      break
    case 'hint':
      showHint()
      break
    case 'reveal':
      reveal()
      break
    case 'score':
      score(+id)
      break
    case 'skip-retry':
      if (session.retry) advance()
      break
    case 'undo':
      undo()
      break
    case 'bookmark':
      if (c) {
        c.star = !c.star
        save(db)
        if (section === 'Library') $('#results').innerHTML = results()
        else render()
        toast(c.star ? 'Bookmarked' : 'Bookmark removed')
      }
      break
    case 'more':
      more(id)
      break
    case 'edit':
      cardEditor(id)
      break
    case 'delete':
      remove(id, false)
      break
    case 'new-deck':
      editor()
      break
    case 'manage':
      manage(id)
      break
    case 'delete-deck':
      remove(id, true)
      break
    case 'edit-deck':
      editor(id)
      break
    case 'add':
      cardEditor()
      break
    case 'zoom':
      if (c?.group && db.notes?.[c.group].type === 'image') {
        modal('Study diagram', diagram(db, c, revealed, true))
        dialog.className = 'big-image'
      }
      break
    case 'load':
      limit += 60
      $('#results').innerHTML = results()
      break
    case 'practice': {
      const all = inDeck(db, id || db.current)
      if (!all.length) return cardEditor(null, id)
      close()
      practice(all, deck(id || db.current).name)
      break
    }
    case 'retry':
      practice(session.missed.map(card).filter(Boolean), 'Retry round')
      break
    case 'end-practice':
    case 'next':
      start()
      render()
      window.scrollTo(0, 0)
      break
    case 'practice-list':
      practice(matches(), 'Library selection')
      break
    case 'weak':
      practice(db.cards.filter(weak), 'Needs work')
      break
    case 'stars':
      practice(
        db.cards.filter((c) => c.star),
        'Bookmarks',
      )
      break
    case 'import':
      importer()
      break
    case 'export':
      download('Flit-backup-' + day() + '.json', JSON.stringify(db))
      if (dialog.open) {
        let feedback = dialog.querySelector('[role=status]')
        if (!feedback) {
          feedback = document.createElement('small')
          feedback.setAttribute('role', 'status')
          dialog.querySelector('[data-act=export]').after(feedback)
        }
        feedback.textContent = 'Download requested. Check the saved JSON file in Downloads.'
      }
      break
    case 'recovery':
      showRecovery()
      break
    case 'forget-point':
      removeRecovery()
      break
    case 'csv':
      download(deck(id).name + '.csv', csv(inDeck(db, id)), 'text/csv;charset=utf-8')
      break
    case 'restore':
      restore()
      break
  }
}
document.addEventListener('click', (ev) => {
  const b = ev.target.closest('button')
  if (!b || b.disabled) return
  if (changingCollection) return
  const { act, id, to } = b.dataset
  if (act === 'nav') {
    focus = false
    if (to === 'Courses' || to === 'Home') {
      if (session.quick) start()
      resetCourses()
      lastAction = null
    }
    if (to === 'Library' && section !== 'Library') {
      libID = query = filter = ''
      limit = 60
    }
    section = to
    render()
    window.scrollTo(0, 0)
    return
  }
  if (act) action(act, id)
})
document.addEventListener('keydown', (ev) => {
  if (
    !db ||
    ev.isComposing ||
    ev.repeat ||
    ev.metaKey ||
    ev.ctrlKey ||
    ev.altKey ||
    dialog.open ||
    section !== 'Study'
  )
    return
  const key = ev.key.toLowerCase()
  if (ev.target.id === 'typed' && key === 'enter') {
    ev.preventDefault()
    return reveal()
  }
  if (key === 'escape' && focus) {
    ev.preventDefault()
    action('focus')
    return
  }
  if (ev.target.matches('input,select,textarea,summary')) return
  if (ev.target.matches('button:focus-visible') && (key === ' ' || key === 'enter')) return
  if (key === ' ' && !revealed && live()) {
    ev.preventDefault()
    reveal()
  } else if (/^[1234]$/.test(key) && revealed) {
    ev.preventDefault()
    score(+key)
  } else if (['z', 'f', 'h', 'b', '?'].includes(key)) {
    ev.preventDefault()
    action({ z: 'undo', f: 'focus', h: 'hint', b: 'bookmark', '?': 'shortcuts' }[key])
  }
})
// Keep due counts current when a review interval elapses in an open tab.
let dueKey = ''
function dueSignature() {
  return day() + ':' + db.cards.filter((c) => due(c)).length + ':' + dueTotal(db)
}
function tick() {
  if (!db || dialog.open || $('.mind-map[open]')) return
  const next = dueSignature()
  if (next !== dueKey) {
    if (section === 'Home' && app.contains(document.activeElement)) return
    dueKey = next
    if (section === 'Study') {
      if (!live() && !session.practice) {
        if (!session.quick && !session.pos && inDeck(db, db.current).some((c) => due(c))) start()
        render()
      } else if ($('aside')) $('aside').outerHTML = side()
    }
    if (section === 'Progress' || section === 'Home') render()
    if (section === 'Courses' && !courseActive(db)) render()
    if (section === 'Library') $('#results').innerHTML = results()
  }
}
setInterval(tick, 10000)
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) tick()
})
const launchQuickProblem = connectLearning({
  toast,
  getDB: () => db,
  save,
  modal,
  close,
  show: () => {
    if (!session.ids.length && db.current && !session.practice) start()
    focus = false
    lastAction = null
    section = 'Courses'
    render()
    window.scrollTo(0, 0)
  },
})
export const ready = open().then((data) => {
  db = data
  start()
  render()
})

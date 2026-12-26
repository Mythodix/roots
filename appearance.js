'use strict'

// Standalone section index. All controls are separate from the article.
const root = document.documentElement
const nav = document.querySelector('nav')
const strip = nav.querySelector('.wrap')
const anchors = [...strip.querySelectorAll('a')]
const chapters = [...document.querySelectorAll('main section')]
const wide = matchMedia('(min-width:900px)')

function addAppearance() {
  if (typeof HTMLDialogElement === 'undefined' || !HTMLDialogElement.prototype.showModal) return
  const panel = document.createElement('div')
  panel.id = 'appearance'
  panel.innerHTML = `
    <button class="toggle" type="button" aria-label="Appearance" aria-haspopup="dialog" title="Appearance"><span>Appearance</span></button>
    <dialog aria-labelledby="appearance-title">
      <h2 id="appearance-title">Appearance</h2>
      <label><input type="radio" name="mode" value="slate" checked>Slate Day</label>
      <label><input type="radio" name="mode" value="carbon">Slate Night</label>
      <label><input type="radio" name="mode" value="system">Follow system</label>
      <hr>
      <label><input id="contrast" type="checkbox">High contrast</label>
      <button class="done" type="button">Done</button>
    </dialog>`
  nav.append(panel)
  const dialog = panel.querySelector('dialog')
  const toggle = panel.querySelector('.toggle')
  const contrast = panel.querySelector('#contrast')
  const dark = matchMedia('(prefers-color-scheme:dark)')
  const more = matchMedia('(prefers-contrast:more)')
  const browserColor = document.querySelector('meta[name="theme-color"]')
  const choice = () => dialog.querySelector('input[name=mode]:checked')

  // Preferences last only while the guide is open.
  function apply() {
    const mode = choice().value
    root.dataset.theme = mode + (contrast.checked ? '_high' : '')
    root.dataset.tone = mode==='carbon' || (mode==='system' && dark.matches) ? 'night' : 'day'
    browserColor.content = getComputedStyle(root).getPropertyValue('--surface').trim()
  }
  toggle.addEventListener('click', () => {
    dialog.showModal()
    choice().focus()
  })
  panel.querySelector('.done').addEventListener('click', () => dialog.close())
  dialog.addEventListener('click', e => {
    if (e.target !== dialog) return
    const b = dialog.getBoundingClientRect()
    if (e.clientX<b.left || e.clientX>b.right || e.clientY<b.top || e.clientY>b.bottom) dialog.close()
  })
  dialog.addEventListener('change', apply)
  dark.addEventListener('change', apply)
  more.addEventListener('change', () => { contrast.checked = more.matches; apply() })
  window.addEventListener('pageshow', apply)
  contrast.checked = more.matches
  apply()
}

let current
function revealLink(link) {
  if (!link || wide.matches) return
  const bounds = link.getBoundingClientRect()
  const bar = strip.getBoundingClientRect()
  if (bounds.left < bar.left+6) strip.scrollLeft += bounds.left-bar.left-12
  else if (bounds.right > bar.right-6) strip.scrollLeft += bounds.right-bar.right+12
}

function markSection() {
  const offset = getComputedStyle(nav).position === 'sticky' ? nav.offsetHeight : 0
  let target = chapters.findLast(s => s.getBoundingClientRect().top <= offset+45)
  if (window.scrollY+innerHeight >= root.scrollHeight-2) {
    // Multiple destinations may share the same scroll position near the end.
    target = chapters.find(s => '#'+s.id === location.hash && s.getBoundingClientRect().top >= offset-1)
      || chapters.at(-1)
  }
  const active = target ? anchors.find(a => a.hash === '#'+target.id) : anchors[0]
  if (active === current) return
  current?.removeAttribute('aria-current')
  current = active
  current?.setAttribute('aria-current','location')
  if (!strip.contains(document.activeElement)) revealLink(current)
}

addAppearance()
strip.addEventListener('focusin', e => revealLink(e.target.closest('a')))
window.addEventListener('scroll', markSection, {passive:true})
window.addEventListener('hashchange', markSection)
window.addEventListener('resize', () => {
  markSection()
  revealLink(strip.contains(document.activeElement) ? document.activeElement : current)
})
window.addEventListener('load', markSection)
markSection()

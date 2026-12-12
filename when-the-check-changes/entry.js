const video = document.querySelector('video')
const chapters = document.querySelector('.chapters')
chapters.hidden = false
for (const button of chapters.querySelectorAll('button')) {
  button.addEventListener('click', () => {
    video.currentTime = Number(button.dataset.at)
    video.play().catch(() => video.focus())
    video.focus({preventScroll: true})
    video.scrollIntoView({block:'center'})
  })
}
const demo = document.querySelector('#newline')
demo.hidden = false
const toggle = demo.querySelector('input')
const output = demo.querySelector('output')
function compare() {
  const text = 'one two\nthree' + (toggle.checked ? '\n' : '')
  const breaks = text.split('\n').length - 1
  const lines = breaks + (text.endsWith('\n') ? 0 : 1)
  demo.querySelector('#last').hidden = !toggle.checked
  output.classList.toggle('reject', breaks !== lines)
  output.textContent = breaks === lines
    ? '2 lines, 2 breaks. The faulty check passes.'
    : '2 lines, 1 break. The faulty check fails.'
}
toggle.addEventListener('change', compare)
compare()

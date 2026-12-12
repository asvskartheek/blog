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
const clip = document.querySelector('#clip')
const duration = document.querySelector('#duration')
const result = document.querySelector('#outcome')
function compare() {
  if (!Number.isFinite(clip.duration)) return
  const wanted = Number(duration.querySelector(':checked').value) * 24
  const actual = Math.round(clip.duration * 24)
  result.classList.toggle('reject', wanted !== actual)
  result.textContent = (wanted === actual ? 'Pass. ' : 'Blocked. ') +
      wanted + ' frames required at 24 fps. ' + actual + ' in this clip.'
}
clip.addEventListener('loadedmetadata', compare)
clip.addEventListener('error', () => { result.textContent = 'Clip unavailable.' })
duration.addEventListener('change', compare)
compare()

const form = document.getElementById('lock')
form.addEventListener('submit', (event) => {
  event.preventDefault()
  for (const href of ['app.css', 'presentation.css']) {
    const style = document.createElement('link')
    style.rel = 'stylesheet'
    style.href = href
    document.head.appendChild(style)
  }
  const button = form.querySelector('button'), note = document.getElementById('note')
  button.disabled = true
  note.textContent = 'Loading…'
  for (const src of ['data.js', 'app.js']) {
    const script = document.createElement('script')
    script.src = src
    script.async = false
    script.onerror = () => { note.textContent = 'Could not load the game. Reload the page and try again.' }
    if (src === 'app.js') script.onload = () => form.remove()
    document.body.appendChild(script)
  }
})

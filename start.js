const form = document.getElementById('lock')
form.addEventListener('submit', (event) => {
  event.preventDefault()
  for (const href of ['app.css', 'presentation.css']) {
    const style = document.createElement('link')
    style.rel = 'stylesheet'
    style.href = href
    document.head.appendChild(style)
  }
  for (const src of ['data.js', 'app.js']) {
    const script = document.createElement('script')
    script.src = src
    script.async = false
    document.body.appendChild(script)
  }
  form.remove()
})

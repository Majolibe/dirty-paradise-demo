// Downloads the sealed game, opens it with the password and starts it.
const form = document.getElementById('lock'), field = document.getElementById('password')
const note = document.getElementById('note'), button = form.querySelector('button')
let sealed

async function download() {
  const parts = []
  for (let n = 1; n <= 5; n += 1) {
    note.textContent = 'Loading ' + n + ' / 5…'
    const answer = await fetch('game-' + n + '.bin')
    if (!answer.ok) throw new Error('part ' + n + ' is missing')
    parts.push(await answer.arrayBuffer())
  }
  return new Uint8Array(await new Blob(parts).arrayBuffer())
}

async function unseal(password) {
  const secret = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveKey'])
  const key = await crypto.subtle.deriveKey({ name: 'PBKDF2', salt: sealed.slice(0, 16), iterations: 600000, hash: 'SHA-256' }, secret, { name: 'AES-GCM', length: 256 }, false, ['decrypt'])
  return crypto.subtle.decrypt({ name: 'AES-GCM', iv: sealed.slice(16, 28) }, key, sealed.subarray(28))
}

form.addEventListener('submit', async (event) => {
  event.preventDefault()
  button.disabled = true
  try {
    sealed = sealed || await download()
    note.textContent = 'Opening…'
    let plain
    try {
      plain = await unseal(field.value.trim().toLowerCase())
    } catch {
      note.textContent = 'Wrong password.'
      button.disabled = false
      field.select()
      return
    }
    const game = JSON.parse(await new Response(new Blob([plain]).stream().pipeThrough(new DecompressionStream('gzip'))).text())
    for (const text of game.css) {
      const style = document.createElement('style')
      style.textContent = text
      document.head.appendChild(style)
    }
    for (const text of game.js) {
      const script = document.createElement('script')
      script.src = URL.createObjectURL(new Blob([text], { type: 'text/javascript' }))
      script.async = false
      document.body.appendChild(script)
    }
    form.remove()
  } catch (error) {
    note.textContent = 'Could not load the game. Reload the page and try again.'
    button.disabled = false
    console.error(error)
  }
})

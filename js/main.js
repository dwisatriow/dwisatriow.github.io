const menuButton = document.getElementById('menu-button')
const navbar = document.getElementById('navbar')
const mobile = window.matchMedia('(max-width: 42rem)')

function setMenu(open) {
  menuButton.setAttribute('aria-expanded', String(open))
  menuButton.textContent = open ? 'Close menu' : 'Menu'
  navbar.hidden = mobile.matches && !open
}

function syncNavigation() {
  menuButton.hidden = !mobile.matches
  setMenu(false)
}

menuButton.addEventListener('click', () => setMenu(navbar.hidden))

document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && mobile.matches && !navbar.hidden) {
    setMenu(false)
    menuButton.focus()
  }
})

document.getElementById('header').addEventListener('click', event => {
  const link = event.target.closest('a[href^="#"]')
  if (link && mobile.matches) {
    setMenu(false)
    document.querySelector(link.hash).focus()
  }
})

mobile.addEventListener('change', syncNavigation)
syncNavigation()

const contactForm = document.getElementById('contact-form')
const submitButton = document.getElementById('contact-submit')
const submitLabel = submitButton.querySelector('.button-label')
const submitSpinner = submitButton.querySelector('.button-spinner')
const contactStatus = document.getElementById('contact-status')

function setSubmitting(isSubmitting, lockFields = true) {
  submitButton.disabled = isSubmitting
  // Lock the fields while sending so edits made in flight cannot be
  // erased by resetting the form when the response arrives. The native
  // POST fallback passes lockFields: false — disabled controls are
  // omitted from the submission, so the fields must stay enabled there.
  contactForm
    .querySelectorAll('input, textarea')
    .forEach(field => { field.disabled = isSubmitting && lockFields })
  submitSpinner.hidden = !isSubmitting
  submitLabel.textContent = isSubmitting ? 'Sending…' : 'Send message'
}

function setStatus(message) {
  contactStatus.textContent = message
  contactStatus.hidden = !message
}

contactForm.addEventListener('submit', async event => {
  // Without fetch, fall back to the native POST to Formspree. Keep the
  // fields enabled so the browser includes them in the submission;
  // only the button is locked, against a double submit.
  if (!window.fetch) {
    setSubmitting(true, false)
    return
  }

  event.preventDefault()
  setStatus('')
  // Capture the values before setSubmitting locks the fields; FormData
  // omits disabled controls.
  const body = new FormData(contactForm)
  setSubmitting(true)

  try {
    const response = await fetch(contactForm.action, {
      method: contactForm.method,
      body,
      headers: { Accept: 'application/json' },
    })
    if (!response.ok) throw new Error(`Formspree responded ${response.status}`)

    // Only clear the fields once delivery is confirmed.
    contactForm.reset()
    setStatus('Thanks for your message — it has been sent.')
  } catch {
    // Leave the fields untouched so an unsent message is not lost.
    setStatus(
      "Sorry, your message couldn't be sent. Please try again — your message is still here.",
    )
  } finally {
    setSubmitting(false)
  }
})

// A bfcache restore can revive the disabled button; re-enable it without
// touching the fields, which may hold an unsent message.
window.addEventListener('pageshow', () => setSubmitting(false))

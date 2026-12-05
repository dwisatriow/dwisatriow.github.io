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

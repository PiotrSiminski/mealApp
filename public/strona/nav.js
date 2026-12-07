const menuButton = document.querySelector('.menu')
const menu = document.querySelector('#menu')

function setMenu(open) {
  menu.classList.toggle('is-open', open)
  menuButton.setAttribute('aria-expanded', open ? 'true' : 'false')
}

menuButton.addEventListener('click', () => {
  setMenu(menuButton.getAttribute('aria-expanded') !== 'true')
})

menu.addEventListener('click', (event) => {
  if (event.target.closest('a')) {
    setMenu(false)
  }
})

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    setMenu(false)
  }
})

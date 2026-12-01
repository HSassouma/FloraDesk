
export function createCard(plant) {
  const card = document.createElement('article')
  card.className = 'bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden hover:shadow-md transition'

  const image = document.createElement('img')
  image.src = plant.image
  image.alt = `Photo de ${plant.name}`
  image.className = 'w-full h-48 object-cover'

  image.addEventListener('error', () => {
    const fallback = document.createElement('div')
    fallback.className = 'w-full h-48 bg-green-50 flex items-center justify-center text-sm text-gray-500'
    fallback.textContent = 'Photo indisponible'
    image.replaceWith(fallback)
  })

  const content = document.createElement('div')
  content.className = 'p-5'

  const name = document.createElement('h3')
  name.className = 'text-lg font-semibold text-gray-800'
  name.textContent = plant.name

  const scientificName = document.createElement('p')
  scientificName.className = 'text-sm italic text-gray-500'
  scientificName.textContent = plant.scientificName

  const category = document.createElement('span')
  category.className = 'inline-block mt-3 rounded-full bg-green-100 px-3 py-1 text-sm text-green-700'
  category.textContent = plant.category

  const exposure = document.createElement('p')
  exposure.className = 'mt-3 text-sm text-gray-600'
  exposure.textContent = `Exposition : ${plant.exposition}`

  const quantity = document.createElement('p')
  quantity.className = 'mt-2 text-sm text-gray-600'
  quantity.textContent = `Quantité : ${plant.quantity}`

  const price = document.createElement('p')
  price.className = 'mt-3 font-bold text-green-700'
  price.textContent = `${plant.price} DH`

  content.append(name, scientificName, category, exposure, quantity, price)

  if (plant.quantity <= 5) {
    const badge = document.createElement('span')
    badge.className = 'inline-block mt-2 rounded-full bg-red-100 px-3 py-1 text-sm text-red-600'
    badge.textContent = 'Stock critique'
    content.appendChild(badge)
  }

  card.append(image, content)

  return card
}

export function displayPlants(plants) {
  const container = document.querySelector('#plants-container')
  const emptyMessage = document.querySelector('#plants-empty')

  container.innerHTML = ''

  if (plants.length === 0) {
    emptyMessage.classList.remove('hidden')
    return
  }

  emptyMessage.classList.add('hidden')

  plants.forEach(plant => {
    const card = createCard(plant)
    container.appendChild(card)
  })
}
export function afficherForm() {
  const formContainer = document.querySelector('#plant-form-container')
  formContainer.classList.remove('hidden')
}

export function fermerForm() {
  const formContainer = document.querySelector('#plant-form-container')
  const form = document.querySelector('#plant-form')

  formContainer.classList.add('hidden')
  form.reset()
}


import {
  validerNom,
  validerPrix,
  validerQuantite,
  validerImage
} from './validation.js'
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

export function validerFormulaire() {
  const name = document.querySelector('#plant-name').value
  const scientificName = document.querySelector('#plant-scientific-name').value
  const category = document.querySelector('#plant-category').value
  const exposition = document.querySelector('#plant-exposition').value
  const watering = document.querySelector('#plant-watering').value
  const quantity = document.querySelector('#plant-quantity').value
  const price = document.querySelector('#plant-price').value
  const image = document.querySelector('#plant-image').value

  const errors = {
    name: !validerNom(name) ? 'Nom invalide (2 à 50 caractères).' : '',
    scientificName: scientificName.trim() === '' ? 'Le nom scientifique est obligatoire.' : '',
    category: category.trim() === '' ? 'La catégorie est obligatoire.' : '',
    exposition: exposition.trim() === '' ? "L'exposition est obligatoire." : '',
    watering: watering.trim() === '' ? "L'arrosage est obligatoire." : '',
    quantity: !validerQuantite(quantity) ? 'La quantité doit être un entier positif ou zéro.' : '',
    price: !validerPrix(price) ? 'Le prix doit être supérieur à zéro.' : '',
    image: !validerImage(image) ? "L'URL de l'image est invalide." : ''
  }

  let valide = true

  for (const champ in errors) {
    const error = document.querySelector(`#${champ}-error`)

    error.textContent = errors[champ]
    error.classList.toggle('hidden', errors[champ] === '')

    if (errors[champ] !== '') {
      valide = false
    }
  }

  return valide
}

export function ajouterPlant(plants) {
  if (!validerFormulaire()) {
    return
  }

  const newPlant = {
    id: crypto.randomUUID(),
    name: document.querySelector('#plant-name').value.trim(),
    scientificName: document.querySelector('#plant-scientific-name').value.trim(),
    category: document.querySelector('#plant-category').value.trim(),
    exposition: document.querySelector('#plant-exposition').value.trim(),
    watering: document.querySelector('#plant-watering').value.trim(),
    quantity: Number(document.querySelector('#plant-quantity').value),
    price: Number(document.querySelector('#plant-price').value),
    image: document.querySelector('#plant-image').value.trim()
  }

  plants.push(newPlant)

  localStorage.setItem('floraDeskPlants', JSON.stringify(plants))

  displayPlants(plants)

  const references = plants.length
  const quantity = plants.reduce((total, plant) => total + plant.quantity, 0)
  const stock = plants.reduce((total, plant) => total + plant.quantity * plant.price, 0)

  document.querySelector('#references-value').textContent = references
  document.querySelector('#quantity-value').textContent = quantity
  document.querySelector('#stock-value').textContent = `${stock.toFixed(2)} DH`

  fermerForm()
}


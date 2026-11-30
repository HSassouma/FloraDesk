const plantPhotos = {
  '1': 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e1/Mint_leaves_%28Mentha_spicata%29.jpg/960px-Mint_leaves_%28Mentha_spicata%29.jpg',
  '2': 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/28/Lavandula_angustifolia_in_Sedovo_1.jpg/960px-Lavandula_angustifolia_in_Sedovo_1.jpg',
  '3': 'https://images.unsplash.com/photo-1545241047-6083a3684587?w=800&q=80',
  '4': 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/88/Ficus_November_2008-1.jpg/960px-Ficus_November_2008-1.jpg',
  '5': 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e4/Lemon.jpg/960px-Lemon.jpg',
  '6': 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/9d/Olea_europaea_Thronos_01.JPG/960px-Olea_europaea_Thronos_01.JPG',
  '7': 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/8f/Aloe_vera_in_pot.jpg/960px-Aloe_vera_in_pot.jpg',
  '8': 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/04/Cactus-plant-pot-stand-1599155636.jpg/960px-Cactus-plant-pot-stand-1599155636.jpg',
  '9': 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/6e/Rosmarinus_officinalis_%281%29.jpg/960px-Rosmarinus_officinalis_%281%29.jpg',
  '10': 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e7/Sapindales_-_Citrus_sinensis_-_10.jpg/960px-Sapindales_-_Citrus_sinensis_-_10.jpg'
}

export function createCard(plant) {
  const card = document.createElement('article')
  card.className = 'bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden hover:shadow-md transition'

  const image = document.createElement('img')
  image.src = plantPhotos[plant.id]
  image.alt = `Photo de ${plant.nom}`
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
  name.textContent = plant.nom

  const scientificName = document.createElement('p')
  scientificName.className = 'text-sm italic text-gray-500'
  scientificName.textContent = plant.nomScientifique

  const category = document.createElement('span')
  category.className = 'inline-block mt-3 rounded-full bg-green-100 px-3 py-1 text-sm text-green-700'
  category.textContent = plant.categorie

  const exposure = document.createElement('p')
  exposure.className = 'mt-3 text-sm text-gray-600'
  exposure.textContent = `Exposition : ${plant.exposition}`

  const quantity = document.createElement('p')
  quantity.className = 'mt-2 text-sm text-gray-600'
  quantity.textContent = `Quantité : ${plant.quantite}`

  const price = document.createElement('p')
  price.className = 'mt-3 font-bold text-green-700'
  price.textContent = `${plant.prix} DH`

  content.append(name, scientificName, category, exposure, quantity, price)

  if (plant.quantite <= 5) {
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

export function createCard(plant){
const card=document.createElement('article')
card.className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5"
const name=document.createElement("h3")
name.className="text-lg font-semibold text-gray-800"
name.textContent=plant.nom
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

  card.append(name, scientificName, category, exposure, quantity, price)

  if (plant.quantite <= 5) {
    const badge = document.createElement('span')
    badge.className = 'inline-block mt-2 rounded-full bg-red-100 px-3 py-1 text-sm text-red-600'
    badge.textContent = 'Stock critique'
    card.appendChild(badge)
  }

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

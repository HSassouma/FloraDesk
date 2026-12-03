
import {
  validerNom,
  validerTexteObligatoire,
  validerPrix,
  validerQuantite,
  validerFormatImage,
  validerImage
} from './validation.js'

const CHAMPS = {
  name: '#plant-name',
  scientificName: '#plant-scientific-name',
  category: '#plant-category',
  exposition: '#plant-exposition',
  watering: '#plant-watering',
  quantity: '#plant-quantity',
  price: '#plant-price',
  image: '#plant-image'
}

function appliquerModeFormulaire(modification) {
  const titre = document.querySelector('#plant-form-title')
  const bouton = document.querySelector('#plant-form-submit')

  if (titre) {
    titre.textContent = modification ? 'Modifier une plante' : 'Ajouter une plante'
  }

  if (bouton) {
    bouton.textContent = modification ? 'Modifier' : 'Ajouter'
  }
}

function creerPlaceholderImage(message) {
  const placeholder = document.createElement('div')
  placeholder.className = 'w-full h-48 bg-green-50 flex items-center justify-center text-sm text-gray-500'
  placeholder.textContent = message
  return placeholder
}

export function createCard(plant) {
  const card = document.createElement('article')
  card.className = 'bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden hover:shadow-md transition'

  let media

  if (plant.image) {
    media = document.createElement('img')
    media.src = plant.image
    media.alt = `Photo de ${plant.name}`
    media.className = 'w-full h-48 object-cover'

    media.addEventListener('error', () => {
      media.replaceWith(creerPlaceholderImage('Photo indisponible'))
    })
  } else {
    media = creerPlaceholderImage('Aucune photo')
  }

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
const actions = document.createElement('div')
actions.className = 'flex gap-3 mt-5'

const editButton = document.createElement('button')
editButton.textContent = 'Modifier'
editButton.className = 'flex-1 rounded-lg bg-green-600 px-4 py-2 text-sm font-medium text-white hover:bg-green-700 transition'
editButton.dataset.id = plant.id
editButton.addEventListener('click', () => {
  afficherModification(editButton.dataset.id, plant)
})
const deleteButton = document.createElement('button')
deleteButton.textContent = 'Supprimer'
deleteButton.className = 'delete-plant flex-1 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 transition'
deleteButton.dataset.id = plant.id
actions.append(editButton,deleteButton)

content.appendChild(actions)
  card.append(media, content)

  return card
}

const PLANTES_PAR_PAGE = 10

let plantesAffichees = []
let pageActuelle = 1

function totalPages() {
  return Math.ceil(plantesAffichees.length / PLANTES_PAR_PAGE)
}

export function displayPlants(plants) {
  const container = document.querySelector('#plants-container')
  const emptyMessage = document.querySelector('#plants-empty')

  plantesAffichees = plants

  const pages = totalPages()

  if (pageActuelle > pages) {
    pageActuelle = Math.max(pages, 1)
  }

  container.innerHTML = ''
  emptyMessage.classList.toggle('hidden', plants.length > 0)
  const debut = (pageActuelle - 1) * PLANTES_PAR_PAGE
  const plantesDeLaPage = plants.slice(debut, debut + PLANTES_PAR_PAGE)

  plantesDeLaPage.forEach(plant => {
    const card = createCard(plant)
    container.appendChild(card)
  })

  majPagination(pages)
}

function majPagination(pages) {
  const pagination = document.querySelector('#plants-pagination')
  const precedent = document.querySelector('#prev-page')
  const suivant = document.querySelector('#next-page')
  const info = document.querySelector('#page-info')

  info.textContent = `Page ${pageActuelle} / ${Math.max(pages, 1)}`

  if (pages <= 1) {
    pagination.classList.add('hidden')
    return
  }

  pagination.classList.remove('hidden')
  precedent.disabled = pageActuelle === 1
  suivant.disabled = pageActuelle === pages
}

export function changerPage(delta) {
  const pages = totalPages()

  pageActuelle = Math.min(Math.max(pageActuelle + delta, 1), pages)

  displayPlants(plantesAffichees)
}

export function reinitialiserPagination() {
  pageActuelle = 1
}

function champParNom(nom) {
  return document.querySelector(CHAMPS[nom])
}

function afficherErreurChamp(nom, message) {
  const error = document.querySelector(`#${nom}-error`)
  const champ = champParNom(nom)

  if (!error || !champ) {
    return
  }

  error.textContent = message
  error.classList.toggle('hidden', message === '')
  champ.setAttribute('aria-invalid', message === '' ? 'false' : 'true')
}

function afficherErreurFormulaire(message) {
  const error = document.querySelector('#form-error')

  if (!error) {
    return
  }

  error.textContent = message
  error.classList.toggle('hidden', message === '')
}

function messageErreurImage(file) {
  if (!file || validerImage(file)) {
    return ''
  }

  if (!validerFormatImage(file)) {
    return 'Format invalide. Choisissez une image JPEG, PNG ou WebP.'
  }

  return "L'image ne doit pas dépasser 5 Mo."
}

function construireErreurs() {
  const fichierImage = document.querySelector('#plant-image').files[0] ?? null

  return {
    name: validerNom(document.querySelector('#plant-name').value)
      ? ''
      : 'Nom invalide (2 à 50 caractères, lettres, espaces, apostrophes ou tirets).',
    scientificName: validerTexteObligatoire(document.querySelector('#plant-scientific-name').value)
      ? ''
      : 'Le nom scientifique est obligatoire.',
    category: validerTexteObligatoire(document.querySelector('#plant-category').value)
      ? ''
      : 'La catégorie est obligatoire.',
    exposition: validerTexteObligatoire(document.querySelector('#plant-exposition').value)
      ? ''
      : "L'exposition est obligatoire.",
    watering: validerTexteObligatoire(document.querySelector('#plant-watering').value)
      ? ''
      : "L'arrosage est obligatoire.",
    quantity: validerQuantite(document.querySelector('#plant-quantity').value)
      ? ''
      : 'La quantité doit être un nombre entier positif ou zéro.',
    price: validerPrix(document.querySelector('#plant-price').value)
      ? ''
      : 'Le prix doit être un nombre supérieur à zéro.',
    image: messageErreurImage(fichierImage)
  }
}

function reinitialiserErreurs() {
  Object.keys(CHAMPS).forEach(nom => {
    afficherErreurChamp(nom, '')
  })

  afficherErreurFormulaire('')
}

function masquerApercu() {
  const conteneur = document.querySelector('#image-preview-container')
  const apercu = document.querySelector('#image-preview')

  conteneur.classList.add('hidden')
  apercu.removeAttribute('src')
}

function lireImage(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()

    reader.onload = () => resolve(reader.result)
    reader.onerror = () => reject(reader.error ?? new Error("Lecture de l'image impossible"))
    reader.readAsDataURL(file)
  })
}

async function previsualiserImage() {
  const input = document.querySelector('#plant-image')
  const fichier = input.files[0] ?? null
  const erreur = messageErreurImage(fichier)

  masquerApercu()
  afficherErreurChamp('image', erreur)

  if (!fichier || erreur !== '') {
    return
  }

  try {
    const image = await lireImage(fichier)

    if (input.files[0] !== fichier) {
      return
    }

    document.querySelector('#image-preview').src = image
    document.querySelector('#image-preview-container').classList.remove('hidden')
  } catch (error) {
    console.error(error)
    afficherErreurChamp('image', "Impossible de lire l'image sélectionnée.")
  }
}

export function initialiserFormulaire() {
  const form = document.querySelector('#plant-form')
  const imageInput = document.querySelector('#plant-image')

  imageInput.addEventListener('change', previsualiserImage)

  form.addEventListener('input', (event) => {
    const nom = event.target.name

    afficherErreurFormulaire('')

    if (!nom || !CHAMPS[nom]) {
      return
    }

    const error = document.querySelector(`#${nom}-error`)

    if (!error || error.classList.contains('hidden')) {
      return
    }

    afficherErreurChamp(nom, construireErreurs()[nom])
  })
}

export function afficherForm() {
  const formContainer = document.querySelector('#plant-form-container')
  const form = document.querySelector('#plant-form')

  delete form.dataset.editId
  appliquerModeFormulaire(false)
  formContainer.classList.remove('hidden')
}

export function afficherModification(id, plant) {
  const form = document.querySelector('#plant-form')

  form.reset()
  reinitialiserErreurs()
  masquerApercu()

  form.dataset.editId = id

  Object.entries(CHAMPS).forEach(([nom, selecteur]) => {
    if (nom === 'image') {
      return
    }

    document.querySelector(selecteur).value = plant[nom] ?? ''
  })

  appliquerModeFormulaire(true)
  document.querySelector('#plant-form-container').classList.remove('hidden')
}

export function fermerForm() {
  const formContainer = document.querySelector('#plant-form-container')
  const form = document.querySelector('#plant-form')

  formContainer.classList.add('hidden')
  delete form.dataset.editId
  appliquerModeFormulaire(false)
  form.reset()
  reinitialiserErreurs()
  masquerApercu()
}

export function validerFormulaire() {
  const erreurs = construireErreurs()
  let premierChampInvalide = null

  for (const champ in erreurs) {
    afficherErreurChamp(champ, erreurs[champ])

    if (erreurs[champ] !== '' && premierChampInvalide === null) {
      premierChampInvalide = champ
    }
  }

  if (premierChampInvalide !== null) {
    champParNom(premierChampInvalide)?.focus()
    return false
  }

  return true
}

export async function ajouterPlant(plants) {
  if (!validerFormulaire()) {
    return false
  }

  afficherErreurFormulaire('')

  const fichierImage = document.querySelector('#plant-image').files[0] ?? null
  let image = ''

  if (fichierImage) {
    try {
      image = await lireImage(fichierImage)
    } catch (error) {
      console.error(error)
      afficherErreurChamp('image', "Impossible de lire l'image sélectionnée.")
      return false
    }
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
    image
  }

  const plantesSuivantes = [...plants, newPlant]

  try {
    localStorage.setItem('floraDeskPlants', JSON.stringify(plantesSuivantes))
  } catch (error) {
    console.error(error)
    afficherErreurFormulaire(
      fichierImage
        ? "Impossible d'enregistrer la plante : le stockage du navigateur est plein. Essayez une image plus légère."
        : "Impossible d'enregistrer la plante dans le navigateur."
    )
    return false
  }

  plants.push(newPlant)

  // Afficher la page qui contient la nouvelle plante
  pageActuelle = Math.ceil(plants.length / PLANTES_PAR_PAGE)

  displayPlants(plants)

  const references = plants.length
  const quantity = plants.reduce((total, plant) => total + plant.quantity, 0)
  const stock = plants.reduce((total, plant) => total + plant.quantity * plant.price, 0)

  document.querySelector('#references-value').textContent = references
  document.querySelector('#quantity-value').textContent = quantity
  document.querySelector('#stock-value').textContent = `${stock.toFixed(2)} DH`

  fermerForm()

  return true
}
export async function modifierPlant(plants, id) {
  if (!validerFormulaire()) {
    return false
  }

  afficherErreurFormulaire('')

  const index = plants.findIndex(plant => plant.id === id)

  if (index === -1) {
    afficherErreurFormulaire('Plante introuvable.')
    return false
  }

  const fichierImage = document.querySelector('#plant-image').files[0] ?? null
  let image = plants[index].image ?? ''

  if (fichierImage) {
    try {
      image = await lireImage(fichierImage)
    } catch (error) {
      console.error(error)
      afficherErreurChamp('image', "Impossible de lire l'image sélectionnée.")
      return false
    }
  }

  const planteModifiee = {
    id: plants[index].id,
    name: document.querySelector('#plant-name').value.trim(),
    scientificName: document.querySelector('#plant-scientific-name').value.trim(),
    category: document.querySelector('#plant-category').value.trim(),
    exposition: document.querySelector('#plant-exposition').value.trim(),
    watering: document.querySelector('#plant-watering').value.trim(),
    quantity: Number(document.querySelector('#plant-quantity').value),
    price: Number(document.querySelector('#plant-price').value),
    image
  }

  const plantesSuivantes = [...plants]
  plantesSuivantes[index] = planteModifiee

  try {
    localStorage.setItem('floraDeskPlants', JSON.stringify(plantesSuivantes))
  } catch (error) {
    console.error(error)
    afficherErreurFormulaire(
      fichierImage
        ? "Impossible d'enregistrer la plante : le stockage du navigateur est plein. Essayez une image plus légère."
        : "Impossible d'enregistrer la plante dans le navigateur."
    )
    return false
  }

  plants[index] = planteModifiee

  displayPlants(plants)
  fermerForm()

  return true
}
export function deletePlant(plants, id) {
  const confirmation = confirm('Voulez-vous vraiment supprimer cette plante ?')

  if (!confirmation) return

  const plantesSuivantes = plants.filter(plant => plant.id !== id)

  try {
    localStorage.setItem('floraDeskPlants', JSON.stringify(plantesSuivantes))
  } catch (error) {
    alert('Erreur lors de la suppression de la plante.')
    return
  }

  plants.splice(0, plants.length, ...plantesSuivantes)

  displayPlants(plants)

  document.querySelector('#references-value').textContent = plants.length

  const totalQuantity = plants.reduce((total, plant) => total + plant.quantity, 0)
  document.querySelector('#quantity-value').textContent = totalQuantity

  const totalStock = plants.reduce((total, plant) => total + plant.quantity * plant.price, 0)
  document.querySelector('#stock-value').textContent = `${totalStock.toFixed(2)} DH`
}

export function rechercherPlants(plants, recherche) {
  const texte = recherche.toLowerCase().trim();

  return plants.filter(plant => {
    return (
      plant.name.toLowerCase().includes(texte) ||
      plant.scientificName.toLowerCase().includes(texte)
    );
  });
}
export function filtrerPlants(plants, categorie) {
  if (categorie === "") {
    return plants;
  }

  return plants.filter(plant => plant.category === categorie);
}

export function trierPlants(plants,tri){
  const resultats=[...plants]
  if(tri==="name-asc"){
    resultats.sort((a,b)=>a.name.localeCompare(b.name))
  }
  else if(tri==="name-desc"){
    resultats.sort((a,b)=>b.name.localeCompare(a.name))
  }
  else if(tri==="price-asc"){
    resultats.sort((a,b)=>a.price-b.price)
  }
  else if(tri==="price-desc"){
    resultats.sort((a,b)=>b.price-a.price)
  }
  else if(tri==="quantity"){
    resultats.sort((a,b)=>a.quantity-b.quantity)
  }
  return resultats
}

export async function afficherMeteo(){
  const city=document.querySelector("#city-input").value.trim()
  const loading=document.querySelector("#weather-loading")
  const error=document.querySelector("#weather-error")
  if(city===""){
    error.textContent="Veuillez saisir une ville."
    error.classList.remove("hidden")
    return
  }
  loading.classList.remove("hidden")
  error.textContent=""
  error.classList.add("hidden")
  try{
    const cordonneResponse=await fetch( `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=fr&format=json`)
   if(!cordonneResponse.ok){
    throw new Error("Erreur lors de la recherche de la ville.")
   }
   const data=await cordonneResponse.json()
   if(!data.results||data.results.length===0){
    throw new Error("Ville introuvable.")
   }
   const {latitude,longitude}=data.results[0]
   const weatherResponce=await fetch( `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,wind_speed_10m,precipitation`)
  if(!weatherResponce.ok){
    throw new Error("Erreur lors de la récupération de la météo.")
  }
  const DATA=await weatherResponce.json()
  const weather=DATA.current

  document.querySelector("#temperature").textContent=`${weather.temperature_2m}°C`
  document.querySelector("#wind").textContent=`${weather.wind_speed_10m} km/h`
  document.querySelector("#precipitation").textContent=`${weather.precipitation} mm`

 const advice = document.querySelector("#weather-advice");

if (weather.precipitation > 0) {
  advice.textContent = "De la pluie est prévue. L'arrosage n'est probablement pas nécessaire.";
} else {
  advice.textContent = "Aucune précipitation actuellement. Vérifiez l'humidité du sol avant d'arroser.";
}
  }
  catch(err){
error.textContent=err.message||"Une erreur est survenue."
error.classList.remove("hidden")
  }finally{
    loading.classList.add("hidden")
  }
}

export function afficherAlert(plants){
  const alert=plants.filter(plant=>{
    return plant.quantity<=5
  })
  const container=document.querySelector("#stock-alerts")
  container.innerHTML=""
  if(alerts.length===0){
    container.textContent="Aucun plante à réapprovisionner."
    return
  }
alert.forEach(p=>{
  const div=document.createElement("div")
  div.innerHTML=` <p>${plant.name}</p>
      <span>Stock restant : ${plant.quantity}</span>`
      container.appendChild(div)
}

)
}
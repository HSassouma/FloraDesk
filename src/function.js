import {
  validerNom,
  validerTexteObligatoire,
  validerPrix,
  validerQuantite,
  validerFormatImage,
  validerImage
} from './validation.js'

export const CLE_STOCKAGE = 'floraDeskPlants'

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

const PLANTES_PAR_PAGE = 10
const SEUIL_STOCK_FAIBLE = 5
const IMAGE_MAX_DIMENSION = 1200
const IMAGE_QUALITE_WEBP = 0.85
const DEVISE = 'DH'

let plantesAffichees = []
let pageActuelle = 1
let chargementMeteo = false

class ErreurMeteo extends Error {
  constructor(message) {
    super(message)
    this.name = 'ErreurMeteo'
  }
}

function formaterNombre(nombre) {
  return Number(nombre).toLocaleString('fr-FR').replace(/\u202f/g, '\u00a0')
}

function formaterMontant(nombre) {
  return Number(nombre)
    .toLocaleString('fr-FR', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    })
    .replace(/\u202f/g, '\u00a0')
}

function formaterPrix(valeur) {
  return `${formaterNombre(valeur)} ${DEVISE}`
}

function normaliser(texte) {
  return String(texte ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
}

function creerIcone(nom, classes = '') {
  const icone = document.createElement('i')
  icone.className = `fa-solid ${nom} ${classes}`.trim()
  icone.setAttribute('aria-hidden', 'true')
  return icone
}

function genererId() {
  return `plt-${Date.now()}-${Math.random().toString(16).slice(2, 8)}`
}

function creerPlaceholderImage() {
  const placeholder = document.createElement('div')
  placeholder.className =
    'flex h-44 w-full flex-col items-center justify-center gap-2 bg-leaf-50 text-soft'

  const icone = creerIcone('fa-leaf', 'text-xl')
  const label = document.createElement('span')
  label.className = 'text-xs font-medium'
  label.textContent = 'Aucune photo'

  placeholder.append(icone, label)
  return placeholder
}

function creerBadgeStock(plant) {
  const badge = document.createElement('span')
  const rupture = plant.quantity === 0

  badge.className = `absolute left-3 top-3 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold shadow-sm ${
    rupture ? 'bg-[#b34242] text-white' : 'bg-[#fdf3f2] text-danger'
  }`

  badge.append(
    creerIcone(rupture ? 'fa-circle-xmark' : 'fa-triangle-exclamation', 'text-[10px]'),
    document.createTextNode(rupture ? 'Rupture' : 'Stock faible')
  )

  return badge
}

function creerInfo(etiquette, valeur) {
  const bloc = document.createElement('div')
  bloc.className = 'min-w-0'

  const terme = document.createElement('dt')
  terme.className = 'text-[11px] font-medium uppercase tracking-[0.04em] text-soft'
  terme.textContent = etiquette

  const description = document.createElement('dd')
  description.className = 'mt-0.5 truncate text-[12.5px] font-medium text-[#33463a]'
  description.textContent = valeur
  description.title = valeur

  bloc.append(terme, description)
  return bloc
}

function createCard(plant) {
  const card = document.createElement('article')
  card.className =
    'flex flex-col overflow-hidden rounded-card border border-line bg-surface shadow-soft transition duration-150 hover:border-line-strong hover:shadow-lift'

  const media = document.createElement('div')
  media.className = 'relative'

  if (plant.image) {
    const image = document.createElement('img')
    image.src = plant.image
    image.alt = `Photo de ${plant.name}`
    image.loading = 'lazy'
    image.className = 'h-44 w-full object-cover'

    image.addEventListener('error', () => {
      image.replaceWith(creerPlaceholderImage())
    })

    media.appendChild(image)
  } else {
    media.appendChild(creerPlaceholderImage())
  }

  if (plant.quantity <= SEUIL_STOCK_FAIBLE) {
    media.appendChild(creerBadgeStock(plant))
  }

  const content = document.createElement('div')
  content.className = 'flex flex-1 flex-col p-4'

  const category = document.createElement('span')
  category.className =
    'inline-block self-start rounded-full bg-leaf-100 px-2.5 py-1 text-[11.5px] font-semibold text-moss-700'
  category.textContent = plant.category

  const name = document.createElement('h3')
  name.className = 'mt-2 text-[15px] font-semibold tracking-[-0.01em] text-ink'
  name.textContent = plant.name

  const scientificName = document.createElement('p')
  scientificName.className = 'mt-0.5 text-[12.5px] italic text-soft'
  scientificName.textContent = plant.scientificName

  const details = document.createElement('dl')
  details.className =
    'mt-3 grid grid-cols-2 gap-2 rounded-tile border border-line/70 bg-[#f8faf6] px-3 py-2.5'
  details.append(
    creerInfo('Exposition', plant.exposition),
    creerInfo('Arrosage', plant.watering)
  )

  const footer = document.createElement('div')
  footer.className = 'mt-auto flex items-end justify-between gap-3 pt-3.5'

  const quantite = document.createElement('div')
  const quantiteLabel = document.createElement('p')
  quantiteLabel.className = 'text-[11px] font-medium uppercase tracking-[0.04em] text-soft'
  quantiteLabel.textContent = 'Quantité'
  const quantiteValeur = document.createElement('p')
  quantiteValeur.className = `mt-0.5 text-[15px] font-semibold tabular-nums ${
    plant.quantity <= SEUIL_STOCK_FAIBLE ? 'text-danger' : 'text-ink'
  }`
  quantiteValeur.textContent = formaterNombre(plant.quantity)
  quantite.append(quantiteLabel, quantiteValeur)

  const price = document.createElement('p')
  price.className = 'prix m-0 text-[15px] font-semibold text-moss-700 tabular-nums'
  price.textContent = formaterPrix(plant.price)

  footer.append(quantite, price)

  const actions = document.createElement('div')
  actions.className = 'mt-3.5 flex gap-2.5'

  const editButton = document.createElement('button')
  editButton.type = 'button'
  editButton.className =
    'inline-flex h-9 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-field border border-transparent bg-moss-700 px-3 text-[13px] font-semibold text-white transition-colors duration-150 hover:bg-[#275620]'
  editButton.append(creerIcone('fa-pen', 'text-[11px]'), document.createTextNode('Modifier'))
  editButton.addEventListener('click', () => {
    afficherModification(plant)
  })

  const deleteButton = document.createElement('button')
  deleteButton.type = 'button'
  deleteButton.className =
    'delete-plant inline-flex h-9 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-field border border-[#f0d6d3] bg-white px-3 text-[13px] font-semibold text-danger transition-colors duration-150 hover:border-[#e6bfbb] hover:bg-danger-bg'
  deleteButton.dataset.id = plant.id
  deleteButton.append(creerIcone('fa-trash-can', 'text-[11px]'), document.createTextNode('Supprimer'))

  actions.append(editButton, deleteButton)
  content.append(category, name, scientificName, details, footer, actions)
  card.append(media, content)

  return card
}

function totalPages() {
  return Math.max(1, Math.ceil(plantesAffichees.length / PLANTES_PAR_PAGE))
}

export function displayPlants(plants) {
  const container = document.querySelector('#plants-container')
  const emptyMessage = document.querySelector('#plants-empty')
  const inventoryCount = document.querySelector('#inventory-count')

  plantesAffichees = plants

  const pages = totalPages()

  if (pageActuelle > pages) {
    pageActuelle = pages
  }

  if (pageActuelle < 1) {
    pageActuelle = 1
  }

  container.innerHTML = ''
  emptyMessage.classList.toggle('hidden', plants.length > 0)
  inventoryCount.textContent = formaterNombre(plants.length)

  const debut = (pageActuelle - 1) * PLANTES_PAR_PAGE
  const plantesDeLaPage = plants.slice(debut, debut + PLANTES_PAR_PAGE)

  plantesDeLaPage.forEach((plant) => {
    container.appendChild(createCard(plant))
  })

  majPagination(pages)
}

function majPagination(pages) {
  const pagination = document.querySelector('#plants-pagination')
  const precedent = document.querySelector('#prev-page')
  const suivant = document.querySelector('#next-page')
  const info = document.querySelector('#page-info')

  info.textContent = `Page ${pageActuelle} / ${pages}`

  if (plantesAffichees.length <= PLANTES_PAR_PAGE) {
    pagination.classList.add('hidden')
    return
  }

  pagination.classList.remove('hidden')
  precedent.disabled = pageActuelle === 1
  suivant.disabled = pageActuelle === pages
}

export function changerPage(delta) {
  const pages = totalPages()
  const nouvellePage = pageActuelle + delta

  if (nouvellePage < 1) {
    pageActuelle = 1
  } else if (nouvellePage > pages) {
    pageActuelle = pages
  } else {
    pageActuelle = nouvellePage
  }

  displayPlants(plantesAffichees)
}

export function reinitialiserPagination() {
  pageActuelle = 1
}

export function allerALaDernierePage() {
  pageActuelle = totalPages()
  displayPlants(plantesAffichees)
}

export function updateKPI(plants) {
  let quantity = 0
  let stock = 0

  plants.forEach((plant) => {
    quantity = quantity + plant.quantity
    stock = stock + plant.quantity * plant.price
  })

  document.querySelector('#references-value').textContent = formaterNombre(plants.length)
  document.querySelector('#quantity-value').textContent = formaterNombre(quantity)
  document.querySelector('#stock-value').textContent = `${formaterMontant(stock)} ${DEVISE}`
}

export function afficherAlert(plants) {
  const container = document.querySelector('#stock-alerts')
  const total = document.querySelector('#alerts-total')
  const badge = document.querySelector('#alerts-count')
  const lien = document.querySelector('#alerts-link')

  const alertes = plants.filter((plant) => plant.quantity <= SEUIL_STOCK_FAIBLE)

  alertes.sort((a, b) => {
    if (a.quantity === b.quantity) {
      return a.name.localeCompare(b.name, 'fr')
    }

    return a.quantity - b.quantity
  })

  container.innerHTML = ''
  total.textContent = formaterNombre(alertes.length)

  badge.textContent = alertes.length > 99 ? '99+' : formaterNombre(alertes.length)
  badge.classList.toggle('hidden', alertes.length === 0)
  badge.classList.toggle('flex', alertes.length > 0)

  if (alertes.length === 0) {
    lien.setAttribute('aria-label', 'Aucune alerte de stock')

    const vide = document.createElement('div')
    vide.className =
      'flex w-full flex-col items-center rounded-tile border border-dashed border-line-strong bg-[#f9fbf7] px-5 py-8 text-center'

    const icone = document.createElement('span')
    icone.className =
      'inline-flex h-10 w-10 items-center justify-center rounded-full bg-leaf-100 text-[15px] text-moss-600'
    icone.appendChild(creerIcone('fa-check'))

    const titre = document.createElement('p')
    titre.className = 'mt-2.5 text-[13.5px] font-semibold text-ink'
    titre.textContent = 'Tous les stocks sont au vert'

    const texte = document.createElement('p')
    texte.className = 'mt-1 text-[12.5px] text-muted'
    texte.textContent = `Aucune plante ne passe sous le seuil de ${SEUIL_STOCK_FAIBLE} unités.`

    vide.append(icone, titre, texte)
    container.appendChild(vide)
    return
  }

  if (alertes.length > 1) {
    lien.setAttribute('aria-label', `${alertes.length} plantes à réapprovisionner`)
  } else {
    lien.setAttribute('aria-label', '1 plante à réapprovisionner')
  }

  alertes.forEach((plant) => {
    const item = document.createElement('button')
    item.type = 'button'
    item.dataset.name = plant.name
    item.title = `Voir ${plant.name} dans l'inventaire`
    item.className =
      'alert-item group flex w-full cursor-pointer items-center justify-between gap-3 rounded-field border border-warning-border bg-[#fcfaf3] px-3 py-2.5 text-left transition duration-150 hover:border-[#ddcb96] hover:bg-warning-bg'

    const info = document.createElement('span')
    info.className = 'min-w-0'

    const nom = document.createElement('span')
    nom.className = 'block text-[12.5px] font-semibold leading-snug text-ink'
    nom.textContent = plant.name

    const reste = document.createElement('span')
    reste.className = 'mt-0.5 block text-[11.5px] text-muted'
    reste.textContent =
      plant.quantity === 0 ? 'Rupture de stock' : `Stock restant : ${plant.quantity}`

    info.append(nom, reste)

    const compteur = document.createElement('span')
    compteur.className = `inline-flex h-7 min-w-7 shrink-0 items-center justify-center rounded-full px-1.5 text-[12px] font-bold tabular-nums ${
      plant.quantity === 0 ? 'bg-[#b34242] text-white' : 'bg-[#f7e9c5] text-[#8a6a1f]'
    }`
    compteur.textContent = formaterNombre(plant.quantity)

    item.append(info, compteur)
    container.appendChild(item)
  })
}

export function mettreAJourCategories(plants) {
  const select = document.querySelector('#filter-category')
  const datalist = document.querySelector('#category-options')

  if (!select) {
    return
  }

  const selection = select.value
  const categories = []

  plants.forEach((plant) => {
    const categorie = String(plant.category ?? '').trim()

    if (categorie !== '' && !categories.includes(categorie)) {
      categories.push(categorie)
    }
  })

  categories.sort((a, b) => a.localeCompare(b, 'fr'))

  select.innerHTML = ''
  const toutes = document.createElement('option')
  toutes.value = ''
  toutes.textContent = 'Toutes les catégories'
  select.appendChild(toutes)

  categories.forEach((categorie) => {
    const option = document.createElement('option')
    option.value = categorie
    option.textContent = categorie
    select.appendChild(option)
  })

  if (categories.includes(selection)) {
    select.value = selection
  } else {
    select.value = ''
  }

  if (datalist) {
    datalist.innerHTML = ''
    categories.forEach((categorie) => {
      const option = document.createElement('option')
      option.value = categorie
      datalist.appendChild(option)
    })
  }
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
  const fichiers = champParNom('image').files
  const fichierImage = fichiers.length > 0 ? fichiers[0] : null

  return {
    name: validerNom(champParNom('name').value)
      ? ''
      : 'Nom invalide (2 à 50 caractères, lettres, espaces, apostrophes ou tirets).',
    scientificName: validerTexteObligatoire(champParNom('scientificName').value)
      ? ''
      : 'Le nom scientifique est obligatoire.',
    category: validerTexteObligatoire(champParNom('category').value)
      ? ''
      : 'La catégorie est obligatoire.',
    exposition: validerTexteObligatoire(champParNom('exposition').value)
      ? ''
      : "L'exposition est obligatoire.",
    watering: validerTexteObligatoire(champParNom('watering').value)
      ? ''
      : "L'arrosage est obligatoire.",
    quantity: validerQuantite(champParNom('quantity').value)
      ? ''
      : 'La quantité doit être un nombre entier positif ou zéro.',
    price: validerPrix(champParNom('price').value)
      ? ''
      : 'Le prix doit être un nombre supérieur à zéro.',
    image: messageErreurImage(fichierImage)
  }
}

function reinitialiserErreurs() {
  for (const nom in CHAMPS) {
    afficherErreurChamp(nom, '')
  }

  afficherErreurFormulaire('')
}

function masquerApercu() {
  const conteneur = document.querySelector('#image-preview-container')
  const apercu = document.querySelector('#image-preview')

  conteneur.classList.add('hidden')
  apercu.removeAttribute('src')
}

function afficherApercu(adresse) {
  const conteneur = document.querySelector('#image-preview-container')
  const apercu = document.querySelector('#image-preview')

  apercu.src = adresse
  conteneur.classList.remove('hidden')
}

function lireImage(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()

    reader.onload = () => resolve(reader.result)
    reader.onerror = () => reject(new Error("Lecture de l'image impossible"))
    reader.readAsDataURL(file)
  })
}

function chargerImage(adresse) {
  return new Promise((resolve, reject) => {
    const image = new Image()

    image.onload = () => resolve(image)
    image.onerror = () => reject(new Error("Décodage de l'image impossible"))
    image.src = adresse
  })
}

async function reduireImage(adresse) {
  const image = await chargerImage(adresse)
  const largeur = image.naturalWidth
  const hauteur = image.naturalHeight

  if (!largeur || !hauteur) {
    return adresse
  }

  const echelle = Math.min(1, IMAGE_MAX_DIMENSION / Math.max(largeur, hauteur))
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.round(largeur * echelle))
  canvas.height = Math.max(1, Math.round(hauteur * echelle))

  const contexte = canvas.getContext('2d')

  if (!contexte) {
    return adresse
  }

  contexte.drawImage(image, 0, 0, canvas.width, canvas.height)

  const imageReduite = canvas.toDataURL('image/webp', IMAGE_QUALITE_WEBP)

  if (imageReduite.startsWith('data:image/webp')) {
    return imageReduite
  }

  return adresse
}

async function preparerImage(file) {
  const adresse = await lireImage(file)

  try {
    return await reduireImage(adresse)
  } catch (erreur) {
    console.error(erreur)
    return adresse
  }
}

async function previsualiserImage() {
  const input = document.querySelector('#plant-image')
  const fichier = input.files[0]

  masquerApercu()

  const erreur = messageErreurImage(fichier)
  afficherErreurChamp('image', erreur)

  if (!fichier || erreur !== '') {
    return
  }

  try {
    const adresse = await lireImage(fichier)

    afficherApercu(adresse)
  } catch (erreur) {
    console.error(erreur)
    afficherErreurChamp('image', "Impossible de lire l'image sélectionnée.")
  }
}

function appliquerModeFormulaire(modification) {
  const titre = document.querySelector('#plant-form-title')
  const bouton = document.querySelector('#plant-form-submit')

  if (modification) {
    titre.textContent = 'Modifier une plante'
    bouton.textContent = 'Modifier'
  } else {
    titre.textContent = 'Ajouter une plante'
    bouton.textContent = 'Ajouter'
  }
}

function reinitialiserFormulaire() {
  const form = document.querySelector('#plant-form')

  form.reset()
  delete form.dataset.editId
  reinitialiserErreurs()
  masquerApercu()
  appliquerModeFormulaire(false)
}

function ouvrirFormulaire() {
  const dialog = document.querySelector('#plant-form-container')

  dialog.showModal()
  document.querySelector('#plant-name').focus()
}

export function afficherForm() {
  reinitialiserFormulaire()
  ouvrirFormulaire()
}

function afficherModification(plant) {
  const form = document.querySelector('#plant-form')

  reinitialiserFormulaire()
  form.dataset.editId = plant.id

  for (const nom in CHAMPS) {
    if (nom !== 'image') {
      document.querySelector(CHAMPS[nom]).value = plant[nom] ?? ''
    }
  }

  appliquerModeFormulaire(true)
  ouvrirFormulaire()
}

export function fermerForm() {
  const dialog = document.querySelector('#plant-form-container')

  dialog.close()
}

export function initialiserFormulaire() {
  const form = document.querySelector('#plant-form')
  const inputImage = document.querySelector('#plant-image')

  inputImage.addEventListener('change', previsualiserImage)

  form.addEventListener('input', (event) => {
    const nom = event.target.name

    if (!nom || !CHAMPS[nom] || nom === 'image') {
      return
    }

    afficherErreurFormulaire('')
    afficherErreurChamp(nom, construireErreurs()[nom])
  })
}

function validerFormulaire() {
  const erreurs = construireErreurs()
  let premierChampInvalide = ''

  for (const nom in erreurs) {
    afficherErreurChamp(nom, erreurs[nom])

    if (erreurs[nom] !== '' && premierChampInvalide === '') {
      premierChampInvalide = nom
    }
  }

  if (premierChampInvalide !== '') {
    champParNom(premierChampInvalide).focus()
    return false
  }

  return true
}

function enregistrerPlants(plants) {
  try {
    localStorage.setItem(CLE_STOCKAGE, JSON.stringify(plants))
    return true
  } catch (erreur) {
    console.error(erreur)
    afficherErreurFormulaire(
      "Impossible d'enregistrer les modifications : le stockage du navigateur est plein. Essayez avec une image plus légère."
    )
    return false
  }
}

function lireTexte(selecteur) {
  return document.querySelector(selecteur).value.trim().replace(/\s+/g, ' ')
}

function lireChampsFormulaire() {
  return {
    name: lireTexte('#plant-name'),
    scientificName: lireTexte('#plant-scientific-name'),
    category: lireTexte('#plant-category'),
    exposition: lireTexte('#plant-exposition'),
    watering: lireTexte('#plant-watering'),
    quantity: Number(document.querySelector('#plant-quantity').value),
    price: Number(document.querySelector('#plant-price').value)
  }
}

async function lireNouvelleImage() {
  const fichiers = document.querySelector('#plant-image').files

  if (fichiers.length === 0) {
    return null
  }

  return await preparerImage(fichiers[0])
}

export async function ajouterPlant(plants) {
  if (!validerFormulaire()) {
    return false
  }

  afficherErreurFormulaire('')

  let image = ''

  try {
    const imageChoisie = await lireNouvelleImage()

    if (imageChoisie) {
      image = imageChoisie
    }
  } catch (erreur) {
    console.error(erreur)
    afficherErreurChamp('image', "Impossible de lire l'image sélectionnée.")
    return false
  }

  const champs = lireChampsFormulaire()

  const nouvellePlante = {
    id: genererId(),
    name: champs.name,
    scientificName: champs.scientificName,
    category: champs.category,
    exposition: champs.exposition,
    watering: champs.watering,
    quantity: champs.quantity,
    price: champs.price,
    image: image
  }

  if (!enregistrerPlants([...plants, nouvellePlante])) {
    return false
  }

  plants.push(nouvellePlante)
  return true
}

export async function modifierPlant(plants, id) {
  if (!validerFormulaire()) {
    return false
  }

  afficherErreurFormulaire('')

  const index = plants.findIndex((plant) => plant.id === id)

  if (index === -1) {
    afficherErreurFormulaire('Plante introuvable.')
    return false
  }

  let image = plants[index].image ?? ''

  try {
    const imageChoisie = await lireNouvelleImage()

    if (imageChoisie) {
      image = imageChoisie
    }
  } catch (erreur) {
    console.error(erreur)
    afficherErreurChamp('image', "Impossible de lire l'image sélectionnée.")
    return false
  }

  const champs = lireChampsFormulaire()

  const planteModifiee = {
    id: plants[index].id,
    name: champs.name,
    scientificName: champs.scientificName,
    category: champs.category,
    exposition: champs.exposition,
    watering: champs.watering,
    quantity: champs.quantity,
    price: champs.price,
    image: image
  }

  const plantesSuivantes = [...plants]
  plantesSuivantes[index] = planteModifiee

  if (!enregistrerPlants(plantesSuivantes)) {
    return false
  }

  plants[index] = planteModifiee
  return true
}

export function supprimerPlant(plants, id) {
  const index = plants.findIndex((plant) => plant.id === id)

  if (index === -1) {
    return false
  }

  const plantesSuivantes = [...plants]
  plantesSuivantes.splice(index, 1)

  if (!enregistrerPlants(plantesSuivantes)) {
    return false
  }

  plants.splice(index, 1)
  return true
}

export function rechercherPlants(plants, recherche) {
  const texte = normaliser(recherche)

  if (texte === '') {
    return plants
  }

  return plants.filter((plant) => {
    const nom = normaliser(plant.name)
    const nomScientifique = normaliser(plant.scientificName)

    return nom.includes(texte) || nomScientifique.includes(texte)
  })
}

export function filtrerPlants(plants, categorie) {
  if (categorie === '') {
    return plants
  }

  return plants.filter((plant) => plant.category === categorie)
}

export function trierPlants(plants, tri) {
  const resultats = [...plants]

  if (tri === 'name-asc') {
    resultats.sort((a, b) => a.name.localeCompare(b.name, 'fr'))
  } else if (tri === 'name-desc') {
    resultats.sort((a, b) => b.name.localeCompare(a.name, 'fr'))
  } else if (tri === 'price-asc') {
    resultats.sort((a, b) => a.price - b.price)
  } else if (tri === 'price-desc') {
    resultats.sort((a, b) => b.price - a.price)
  } else if (tri === 'quantity') {
    resultats.sort((a, b) => a.quantity - b.quantity)
  }

  return resultats
}

function conseilArrosage(temperature, vent, precipitation) {
  if (precipitation >= 1) {
    return "Des précipitations sont en cours : l'arrosage n'est probablement pas nécessaire aujourd'hui."
  }

  if (precipitation > 0) {
    return "Quelques précipitations sont signalées : reportez l'arrosage et vérifiez l'humidité du sol."
  }

  if (temperature >= 32) {
    return 'Il fait chaud et sec : arrosez tôt le matin ou en fin de journée pour limiter l’évaporation.'
  }

  if (vent >= 30) {
    return 'Le vent est soutenu : évitez d’arroser en plein jour et privilégiez le matin.'
  }

  return "Aucune précipitation actuelle : vérifiez l'humidité du sol avant d'arroser."
}

async function recupererJson(url, messageErreur) {
  let reponse

  try {
    reponse = await fetch(url)
  } catch (erreur) {
    throw new ErreurMeteo('Impossible de contacter le service météo. Vérifiez votre connexion.')
  }

  if (!reponse.ok) {
    throw new ErreurMeteo(messageErreur)
  }

  return await reponse.json()
}

export async function afficherMeteo() {
  const input = document.querySelector('#city-input')
  const loading = document.querySelector('#weather-loading')
  const error = document.querySelector('#weather-error')
  const location = document.querySelector('#weather-location')
  const bouton = document.querySelector('#search-city')
  const ville = input.value.trim()

  error.textContent = ''
  error.classList.add('hidden')
  input.removeAttribute('aria-invalid')

  if (ville === '') {
    error.textContent = 'Veuillez saisir une ville.'
    error.classList.remove('hidden')
    input.setAttribute('aria-invalid', 'true')
    input.focus()
    return
  }

  if (chargementMeteo) {
    return
  }

  chargementMeteo = true
  loading.textContent = `Chargement de la météo pour ${ville}...`
  loading.classList.remove('hidden')
  bouton.disabled = true

  try {
    const geocoding = await recupererJson(
      `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
        ville
      )}&count=1&language=fr&format=json`,
      'Impossible de rechercher cette ville.'
    )

    const villeTrouvee = geocoding.results ? geocoding.results[0] : undefined

    if (!villeTrouvee) {
      throw new Error('Ville introuvable. Vérifiez le nom saisi puis réessayez.')
    }

    const meteo = await recupererJson(
      `https://api.open-meteo.com/v1/forecast?latitude=${villeTrouvee.latitude}&longitude=${villeTrouvee.longitude}&current=temperature_2m,wind_speed_10m,precipitation&timezone=auto`,
      'Impossible de récupérer la météo pour cette ville.'
    )

    const actuelle = meteo.current

    if (!actuelle) {
      throw new Error('Les données météo sont indisponibles pour cette ville.')
    }

    const temperature = Number(actuelle.temperature_2m)
    const vent = Number(actuelle.wind_speed_10m)
    const precipitation = Number(actuelle.precipitation)

    document.querySelector('#temperature').textContent = `${Math.round(temperature)} °C`
    document.querySelector('#wind').textContent = `${Math.round(vent)} km/h`
    document.querySelector('#precipitation').textContent = `${formaterNombre(
      precipitation
    )} mm`
    document.querySelector('#weather-advice').textContent = conseilArrosage(
      temperature,
      vent,
      precipitation
    )

    if (villeTrouvee.country) {
      location.textContent = `${villeTrouvee.name}, ${villeTrouvee.country}`
    } else {
      location.textContent = villeTrouvee.name
    }
  } catch (erreur) {
    error.textContent =
      erreur.message || 'Une erreur est survenue pendant la récupération de la météo.'
    error.classList.remove('hidden')
    input.setAttribute('aria-invalid', 'true')
  } finally {
    chargementMeteo = false
    loading.classList.add('hidden')
    bouton.disabled = false
  }
}

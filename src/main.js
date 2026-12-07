import '@fortawesome/fontawesome-free/css/all.min.css'
import './style.css'

import {
  CLE_STOCKAGE,
  displayPlants,
  afficherForm,
  fermerForm,
  ajouterPlant,
  modifierPlant,
  initialiserFormulaire,
  supprimerPlant,
  changerPage,
  allerALaDernierePage,
  rechercherPlants,
  filtrerPlants,
  trierPlants,
  reinitialiserPagination,
  mettreAJourCategories,
  updateKPI,
  afficherAlert,
  afficherMeteo
} from './function.js'

const inputRecherche = document.querySelector('#search-plant')
const selectCategorie = document.querySelector('#filter-category')
const selectTri = document.querySelector('#sort-plants')
const containerPlantes = document.querySelector('#plants-container')
const messageVide = document.querySelector('#plants-empty')
const messageErreur = document.querySelector('#plants-error')
const pagination = document.querySelector('#plants-pagination')
const boutonAjout = document.querySelector('#add-plant')
const formulaire = document.querySelector('#plant-form')
const boutonSubmit = document.querySelector('#plant-form-submit')
const stockAlerts = document.querySelector('#stock-alerts')
const sectionInventaire = document.querySelector('#inventaire')

let plants = []
let toastTimer = null
let idPlanteASupprimer = null

function afficherToast(message, type = 'succes') {
  const toast = document.querySelector('#toast')
  const texte = document.querySelector('#toast-message')
  const icone = document.querySelector('#toast-icon')

  texte.textContent = message

  if (type === 'erreur') {
    icone.className = 'fa-solid fa-circle-exclamation text-[#f3b0a9]'
  } else {
    icone.className = 'fa-solid fa-circle-check text-[#9fd18d]'
  }

  toast.classList.remove('opacity-0', 'translate-y-3')
  toast.classList.add('opacity-100', 'translate-y-0')

  window.clearTimeout(toastTimer)
  toastTimer = window.setTimeout(() => {
    toast.classList.remove('opacity-100', 'translate-y-0')
    toast.classList.add('opacity-0', 'translate-y-3')
  }, 3400)
}

function resultatsFiltres() {
  let resultat = rechercherPlants(plants, inputRecherche.value)
  resultat = filtrerPlants(resultat, selectCategorie.value)
  resultat = trierPlants(resultat, selectTri.value)
  return resultat
}

function rafraichirInterface(reinitialiserPage = false) {
  mettreAJourCategories(plants)

  if (reinitialiserPage) {
    reinitialiserPagination()
  }

  displayPlants(resultatsFiltres())
  updateKPI(plants)
  afficherAlert(plants)
}

function afficherErreurInventaire(message) {
  containerPlantes.innerHTML = ''
  messageVide.classList.add('hidden')
  pagination.classList.add('hidden')
  messageErreur.classList.remove('hidden')
  document.querySelector('#plants-error-message').textContent = message

  updateKPI([])

  const compteurAlertes = document.querySelector('#alerts-count')
  compteurAlertes.classList.add('hidden')
  compteurAlertes.classList.remove('flex')
  document.querySelector('#alerts-total').textContent = '0'
  document.querySelector('#alerts-link').setAttribute('aria-label', 'Alertes indisponibles')

  stockAlerts.innerHTML = ''
  const messageAlertes = document.createElement('p')
  messageAlertes.className =
    'w-full rounded-tile border border-dashed border-line-strong bg-[#f9fbf7] px-6 py-10 text-center text-sm font-medium text-muted'
  messageAlertes.textContent = 'Alertes indisponibles tant que l’inventaire n’est pas chargé.'
  stockAlerts.appendChild(messageAlertes)
}

function lireStockageLocal() {
  const sauvegarde = localStorage.getItem(CLE_STOCKAGE)

  if (sauvegarde === null) {
    return null
  }

  try {
    const donnees = JSON.parse(sauvegarde)

    if (Array.isArray(donnees)) {
      return donnees
    }
  } catch (erreur) {
    console.error(erreur)
  }

  localStorage.removeItem(CLE_STOCKAGE)
  return null
}

async function chargerInventaire() {
  messageErreur.classList.add('hidden')
  messageVide.classList.add('hidden')
  containerPlantes.innerHTML =
    '<p class="col-span-full rounded-card border border-dashed border-line-strong bg-[#f9fbf7] px-6 py-14 text-center text-sm font-medium text-muted">Chargement de l’inventaire...</p>'

  try {
    const donneesLocales = lireStockageLocal()

    if (donneesLocales !== null) {
      plants = donneesLocales
    } else {
      const reponse = await fetch('/plants.json')

      if (!reponse.ok) {
        throw new Error('Erreur lors du chargement des plantes')
      }

      const donnees = await reponse.json()

      if (!donnees || !Array.isArray(donnees.plants)) {
        throw new Error('Format de données inattendu')
      }

      plants = donnees.plants
    }

    rafraichirInterface(true)
  } catch (erreur) {
    console.error(erreur)
    plants = []
    afficherErreurInventaire(
      'Le fichier des plantes est introuvable ou illisible. Vérifiez votre connexion puis réessayez.'
    )
  }
}

function ouvrirConfirmation(plant) {
  const dialog = document.querySelector('#confirm-dialog')
  const message = document.querySelector('#confirm-message')

  idPlanteASupprimer = plant.id
  message.textContent = `La plante « ${plant.name} » sera définitivement retirée de votre inventaire.`
  dialog.showModal()
}

function initialiserConfirmation() {
  const dialog = document.querySelector('#confirm-dialog')
  const boutonAnnuler = document.querySelector('#confirm-cancel')
  const boutonSupprimer = document.querySelector('#confirm-delete')

  boutonAnnuler.addEventListener('click', () => {
    idPlanteASupprimer = null
    dialog.close()
  })

  boutonSupprimer.addEventListener('click', () => {
    const id = idPlanteASupprimer

    idPlanteASupprimer = null
    dialog.close()

    if (id === null) {
      return
    }

    if (supprimerPlant(plants, id)) {
      rafraichirInterface()
      afficherToast('La plante a été supprimée de l’inventaire.')
    } else {
      afficherToast('Impossible de supprimer cette plante.', 'erreur')
    }
  })

  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) {
      idPlanteASupprimer = null
      dialog.close()
    }
  })
}

boutonAjout.addEventListener('click', afficherForm)

document.querySelector('#close-form').addEventListener('click', fermerForm)
document.querySelector('#cancel-form').addEventListener('click', fermerForm)

formulaire.addEventListener('submit', async (event) => {
  event.preventDefault()

  const id = formulaire.dataset.editId
  const libelle = boutonSubmit.textContent

  boutonSubmit.disabled = true
  boutonSubmit.textContent = 'Enregistrement...'

  try {
    if (id) {
      const modifiee = await modifierPlant(plants, id)

      if (modifiee) {
        fermerForm()
        rafraichirInterface()
        afficherToast('La plante a bien été modifiée.')
      }
    } else {
      const ajoutee = await ajouterPlant(plants)

      if (ajoutee) {
        fermerForm()
        inputRecherche.value = ''
        selectCategorie.value = ''
        selectTri.value = ''
        rafraichirInterface(true)
        allerALaDernierePage()
        afficherToast('La plante a été ajoutée à votre inventaire.')
        sectionInventaire.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }
    }
  } finally {
    boutonSubmit.disabled = false
    boutonSubmit.textContent = libelle
  }
})

document.addEventListener('click', (event) => {
  const bouton = event.target.closest('.delete-plant')

  if (!bouton) {
    return
  }

  const plant = plants.find((element) => element.id === bouton.dataset.id)

  if (!plant) {
    afficherToast('Plante introuvable dans l’inventaire.', 'erreur')
    return
  }

  ouvrirConfirmation(plant)
})

stockAlerts.addEventListener('click', (event) => {
  const item = event.target.closest('.alert-item')

  if (!item) {
    return
  }

  inputRecherche.value = item.dataset.name
  selectCategorie.value = ''
  selectTri.value = ''
  rafraichirInterface(true)
  sectionInventaire.scrollIntoView({ behavior: 'smooth', block: 'start' })
})

inputRecherche.addEventListener('input', () => {
  rafraichirInterface(true)
})

selectCategorie.addEventListener('change', () => {
  rafraichirInterface(true)
})

selectTri.addEventListener('change', () => {
  rafraichirInterface(true)
})

document.querySelector('#reset-filters').addEventListener('click', () => {
  inputRecherche.value = ''
  selectCategorie.value = ''
  selectTri.value = ''
  rafraichirInterface(true)
  inputRecherche.focus()
})

document.querySelector('#prev-page').addEventListener('click', () => {
  changerPage(-1)
})

document.querySelector('#next-page').addEventListener('click', () => {
  changerPage(1)
})

document.querySelector('#retry-plants').addEventListener('click', chargerInventaire)

document.querySelector('#search-city').addEventListener('click', afficherMeteo)

document.querySelector('#city-input').addEventListener('keydown', (event) => {
  if (event.key === 'Enter') {
    event.preventDefault()
    afficherMeteo()
  }
})

initialiserFormulaire()
initialiserConfirmation()
chargerInventaire()
function prixEleve(){
  const cards=document.querySelectorAll("article")
  const max=0
  console.log(cards)
  cards.forEach((card)=>{
    if(Number(card.querySelector("p").textContent)>max){
      max=Number(card.querySelector("p").textContent)
    }
    console.log(max)
})
}
prixEleve()
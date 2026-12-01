import '@fortawesome/fontawesome-free/css/all.min.css'
import './style.css'

import './style.css'
import { displayPlants,afficherForm } from './function.js'

let plants = []

async function getPlants() {
  try {
    const response = await fetch('/plants.json')

    if (!response.ok) {
      throw new Error('Erreur lors du chargement des plantes')
    }

    const data = await response.json()

    plants = data.plants

    displayPlants(plants)
  } catch (error) {
    console.error(error)
  }
}
getPlants()


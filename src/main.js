import '@fortawesome/fontawesome-free/css/all.min.css'
import './style.css'

import './style.css'
import { displayPlants } from './function.js'

let plants = []

async function getPlants() {
  try {
    const response = await fetch('/plants.json')

    if (!response.ok) {
      throw new Error('Erreur lors du chargement des plantes')
    }

    plants = await response.json()

    displayPlants(plants)
  } catch (error) {
    console.error(error)
  }
}

getPlants()

import "@fortawesome/fontawesome-free/css/all.min.css";
import "./style.css";

import {
  displayPlants,
  afficherForm,
  fermerForm,
  ajouterPlant,
  modifierPlant,
  initialiserFormulaire,
  deletePlant,
  changerPage,
  rechercherPlants,
  filtrerPlants,
  trierPlants,
  reinitialiserPagination,
  afficherMeteo,
  afficherAlert
} from "./function.js";

let plants = [];

async function getPlants() {
  try {
    const savedPlants = localStorage.getItem("floraDeskPlants");

    if (savedPlants !== null) {
      plants = JSON.parse(savedPlants);
    } else {
      const response = await fetch("/plants.json");

      if (!response.ok) {
        throw new Error("Erreur lors du chargement des plantes");
      }

      const data = await response.json();
      plants = data.plants;
    }

    displayPlants(plants);
    afficherAlert(plants)
    updateKPI();
  } catch (error) {
    console.error(error);
  }
}

function updateKPI() {
  const references = plants.length;

  const quantity = plants.reduce((total, plant) => {
    return total + plant.quantity;
  }, 0);

  const stock = plants.reduce((total, plant) => {
    return total + plant.quantity * plant.price;
  }, 0);

  document.querySelector("#references-value").textContent = references;
  document.querySelector("#quantity-value").textContent = quantity;
  document.querySelector("#stock-value").textContent = `${stock.toFixed(2)} DH`;
}

document.querySelector("#add-plant").addEventListener("click", afficherForm);

document.querySelector("#close-form").addEventListener("click", fermerForm);

document.querySelector("#cancel-form").addEventListener("click", fermerForm);

initialiserFormulaire();

document
  .querySelector("#plant-form")
  .addEventListener("submit", async (event) => {
    event.preventDefault();

    const form = event.currentTarget;
    const id = form.dataset.editId;

    if (id) {
      const modifiee = await modifierPlant(plants, id);

      if (modifiee) {
        updateKPI();
      }

      return;
    }

    await ajouterPlant(plants);
  });
document.addEventListener("click", (event) => {
  if (event.target.matches(".delete-plant")) {
    deletePlant(plants, event.target.dataset.id);
  }
});
document.querySelector("#prev-page").addEventListener("click", () => {
  changerPage(-1);
});

document.querySelector("#next-page").addEventListener("click", () => {
  changerPage(1);
});

getPlants();
function actualiserListe() {
  reinitialiserPagination();

  let result = rechercherPlants(
    plants,
    document.querySelector("#search-plant").value,
  );

  result = filtrerPlants(
    result,
    document.querySelector("#filter-category").value,
  );

  result = trierPlants(result, document.querySelector("#sort-plants").value);

  displayPlants(result);
}
document.querySelector("#search-plant").addEventListener("input", actualiserListe);

document.querySelector("#filter-category").addEventListener("change", actualiserListe);

document.querySelector("#sort-plants").addEventListener("change", actualiserListe);
document.querySelector("#search-city").addEventListener("click", afficherMeteo);

document.querySelector("#city-input").addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    afficherMeteo();
  }
});
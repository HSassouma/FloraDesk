# 🌿 FloraDesk

**FloraDesk** est un tableau de bord de gestion pour pépinière, réalisé en HTML5, Tailwind CSS v4 et JavaScript natif (modules ES), sans framework.

Il permet de gérer un inventaire de plantes, de suivre les indicateurs clés du stock et de consulter la météo agricole d'une ville grâce à l'API Open-Meteo.

---

## ✨ Fonctionnalités

### Inventaire des plantes

- **CRUD complet** : ajouter, consulter, modifier et supprimer une plante.
- **Persistance locale** : les modifications sont enregistrées dans le `localStorage` du navigateur.
- **Chargement initial** : les données de départ proviennent de `public/plants.json` (120 plantes).
- **Gestion des images** : import d'une photo (JPEG, PNG ou WebP, 5 Mo maximum), compressée automatiquement en WebP avant enregistrement.
- **Suppression sécurisée** : une boîte de dialogue de confirmation affiche le nom de la plante concernée.

### Indicateurs (KPI)

Trois indicateurs sont recalculés après chaque opération :

- **Références** : nombre total de plantes dans l'inventaire.
- **Quantité totale** : somme des quantités en stock.
- **Valeur totale du stock** : somme de `quantité × prix`, affichée en dirhams (DH) avec le format français.

### Alertes de stock

- Toute plante dont la quantité est **inférieure ou égale à 5** apparaît dans le panneau d'alertes.
- Les plantes en **rupture de stock** (quantité 0) sont mises en évidence.
- Les alertes sont triées par quantité croissante et se mettent à jour automatiquement.
- Un clic sur une alerte filtre l'inventaire sur la plante correspondante.
- Le compteur d'alertes est affiché dans l'en-tête et dans la section « Alertes stock ».

### Recherche, filtres et tri

- **Recherche** par nom commun ou nom scientifique, insensible aux accents et à la casse.
- **Filtre par catégorie**, généré dynamiquement à partir des données chargées.
- **Tri** : nom A → Z, nom Z → A, prix croissant, prix décroissant et quantité croissante.
- **État vide** avec bouton de réinitialisation des filtres.
- **Pagination** de 10 plantes par page.

### Météo agricole

- Recherche d'une ville via l'**API de géocodage Open-Meteo**.
- Récupération des conditions actuelles : **température**, **vent** et **précipitations**.
- **Conseil d'arrosage** adapté aux conditions (pluie, chaleur, vent).
- États de **chargement** et d'**erreur** explicites (ville vide, ville introuvable, problème réseau).
- Aucune clé API n'est nécessaire.

### Expérience utilisateur

- Interface **responsive** (mobile, tablette et ordinateur).
- Thème naturel et lumineux, composants accessibles (contrastes, focus visibles, libellés ARIA).
- Formulaires avec validation en temps réel et messages d'erreur ciblés.
- Aperçu de l'image avant enregistrement.
- Notifications « toast » après chaque action.
- Navigation au clavier : les boîtes de dialogue utilisent l'élément natif `<dialog>` (fermeture avec `Échap`).

---

## 🗂️ Structure du projet

```text
FloraDesk/
├── index.html
├── public/
│   ├── plants.json
│   ├── logo.jpg
│   └── Jardin botanique baigné de lumière.png
├── src/
│   ├── main.js
│   ├── function.js
│   ├── validation.js
│   └── style.css
├── vite.config.js
├── package.json
└── README.md
```

### Répartition des responsabilités

| Fichier | Rôle |
| --- | --- |
| `index.html` | Sémantique, mise en page Tailwind, dialogues, états vides et messages |
| `src/main.js` | Orchestration : chargement JSON/LocalStorage, filtres, événements et confirmations |
| `src/function.js` | Cartes, pagination, KPI, alertes, formulaire, compression d'image et API météo |
| `src/validation.js` | Validation des champs : nom, texte, prix, quantité et image |
| `src/style.css` | Jetons de design (`@theme`), animations et styles globaux |

---

## 🚀 Installation

### Prérequis

- [Node.js](https://nodejs.org/) version 20 ou supérieure
- npm

### Démarrage

```bash
# 1. Installer les dépendances
npm install

# 2. Lancer le serveur de développement
npm run dev
```

L'application est alors accessible sur :

**http://localhost:5173**

### Build de production

```bash
# Générer le dossier dist/
npm run build

# Prévisualiser le build localement
npm run preview
```

---

## 🌐 API utilisées

### Open-Meteo — Géocodage

Convertit le nom d'une ville en coordonnées géographiques.

```text
https://geocoding-api.open-meteo.com/v1/search?name=Casablanca&count=1&language=fr&format=json
```

### Open-Meteo — Prévisions

Retourne les conditions météo actuelles pour des coordonnées géographiques données.

```text
https://api.open-meteo.com/v1/forecast?latitude=33.59&longitude=-7.61&current=temperature_2m,wind_speed_10m,precipitation&timezone=auto
```

- Service gratuit, **sans clé API**.
- Données fournies par [Open-Meteo](https://open-meteo.com/).
- Les appels sont gérés avec `fetch`, `async/await` et des états de chargement/erreur.

---

## 🧠 Notions mises en pratique

- **HTML sémantique** : en-tête, navigation, sections, articles et formulaires accessibles.
- **Tailwind CSS v4** : configuration par `@theme`, classes utilitaires et responsive design.
- **JavaScript moderne** : modules ES, `async/await`, `fetch`, destructuring et `Intl`.
- **Manipulation du DOM** : création d'éléments, délégation d'événements et rendu dynamique.
- **Gestion d'état** : tableau de plantes en mémoire et synchronisation avec le `localStorage`.
- **CRUD et persistance** : lecture/écriture JSON, validation et confirmation de suppression.
- **API REST** : géocodage et météo, gestion des erreurs réseau et des réponses invalides.
- **Accessibilité** : `<dialog>` natif, `aria-live`, `aria-invalid`, focus visible et contrastes.
- **Performance** : pagination, recherche côté client et compression des images en WebP.
- **UX** : états vides, messages d'erreur, notifications et prévisualisation d'image.

---

## 📦 Modèle de données

Chaque plante est enregistrée sous la forme suivante :

```json
{
  "id": "identifiant-unique",
  "name": "Monstera Deliciosa",
  "scientificName": "Monstera deliciosa",
  "category": "Plante d'intérieur",
  "exposition": "Lumière indirecte",
  "watering": "Modéré",
  "quantity": 12,
  "price": 150,
  "image": "data:image/webp;base64,..."
}
```

Le fichier `public/plants.json` contient un objet `{ "plants": [ ... ] }`, chargé au premier lancement puis remplacé par la sauvegarde locale lors des visites suivantes.

---

## ♿ Accessibilité et bonnes pratiques

- Dialogues natifs avec gestion du focus et fermeture au clavier.
- Messages d'erreur reliés aux champs via `aria-describedby` et `aria-invalid`.
- Contrastes de couleurs conformes aux recommandations WCAG AA pour le texte.
- Respect de `prefers-reduced-motion` pour les animations.
- Libellés explicites pour les boutons d'action et les icônes décoratives masquées.

---

## 📄 Licence

Projet pédagogique réalisé dans le cadre d'un brief de formation.

Les images d'exemple et les données de plantes sont fournies à titre de démonstration.

---

## 🎤 Présentation du projet

Découvrez la présentation de FloraDesk pour en savoir plus sur ses objectifs, ses fonctionnalités, son architecture et les technologies utilisées.

👉 **[Consulter la présentation FloraDesk sur Canva](https://canva.link/zyr5hrkigh915sg)**
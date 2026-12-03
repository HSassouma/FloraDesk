const TYPES_IMAGE_ACCEPTES = ['image/jpeg', 'image/png', 'image/webp']
const TAILLE_MAX_IMAGE = 5 * 1024 * 1024

export function validerNom(name) {
  const valeur = String(name ?? '').trim()
  const regex = /^[\p{L}\s'-]{2,50}$/u
  return regex.test(valeur)
}

export function validerTexteObligatoire(value) {
  return String(value ?? '').trim() !== ''
}

export function validerPrix(price) {
  const valeur = String(price ?? '').trim()

  if (valeur === '') {
    return false
  }

  const nombre = Number(valeur)
  return Number.isFinite(nombre) && nombre > 0
}

export function validerQuantite(quantity) {
  const valeur = String(quantity ?? '').trim()

  if (valeur === '') {
    return false
  }

  const nombre = Number(valeur)
  return Number.isInteger(nombre) && nombre >= 0
}

export function validerFormatImage(file) {
  if (!file) {
    return false
  }

  return TYPES_IMAGE_ACCEPTES.includes(file.type)
}

function validerTailleImage(file) {
  if (!file) {
    return false
  }

  return file.size <= TAILLE_MAX_IMAGE
}

export function validerImage(file) {
  if (!file) {
    return true
  }

  return validerFormatImage(file) && validerTailleImage(file)
}

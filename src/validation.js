
export function validerNom(name) {
  const regex = /^[a-zA-ZÀ-ÿ\s'-]{2,50}$/
  return regex.test(name.trim())
}

export function validerPrix(price) {
  return Number(price) > 0
}

export function validerQuantite(quantity) {
  return Number.isInteger(Number(quantity)) && Number(quantity) >= 0
}

export function validerImage(image) {
  if (image.trim() === '') {
    return true
  }

  try {
    new URL(image)
    return true
  } catch {
    return false
  }
}

const OK = ['image/jpeg', 'image/png', 'image/webp']

// Validates, shrinks and re-encodes a photo (also strips hidden location data)
export const readImage = (file, max = 720) => new Promise((resolve, reject) => {
  if (!OK.includes(file.type)) return reject(new Error('Use a JPG, PNG or WebP image.'))
  if (file.size > 8 * 1024 * 1024) return reject(new Error('That photo is over 8 MB. Choose a smaller one.'))
  const img = new Image()
  const url = URL.createObjectURL(file)
  img.onload = () => {
    const s = Math.min(1, max / Math.max(img.width, img.height))
    const c = document.createElement('canvas')
    c.width = Math.round(img.width * s)
    c.height = Math.round(img.height * s)
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height)
    URL.revokeObjectURL(url)
    resolve(c.toDataURL('image/jpeg', 0.75))
  }
  img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('That file isn’t a readable image.')) }
  img.src = url
})

export const timeAgo = (t) => {
  const m = Math.floor((Date.now() - t) / 60000)
  if (m < 1) return 'just now'
  if (m < 60) return `${m} min ago`
  const h = Math.floor(m / 60)
  return h < 24 ? `${h} h ago` : `${Math.floor(h / 24)} d ago`
}

export const naira = (n) => '₦' + Number(n).toLocaleString('en-NG')
export const grad = (h) => `linear-gradient(150deg, hsl(${h} 60% 76%), hsl(${h + 30} 50% 55%))`

// Distance in km between two {lat, lng} points (haversine)
export const km = (a, b) => {
  const r = (x) => (x * Math.PI) / 180
  const h = Math.sin(r(b.lat - a.lat) / 2) ** 2 + Math.cos(r(a.lat)) * Math.cos(r(b.lat)) * Math.sin(r(b.lng - a.lng) / 2) ** 2
  return 12742 * Math.asin(Math.sqrt(h))
}
export const distLabel = (d) => (d < 1 ? 'Less than 1 km away' : `About ${Math.round(d)} km away`)

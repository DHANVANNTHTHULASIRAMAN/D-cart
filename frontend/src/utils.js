// Amounts are in INR. Keep in sync with backend/config/pricing.js
export const FREE_SHIPPING_OVER = 500
export const SHIPPING_FEE = 49
export const TAX_RATE = 0.08

const formatter = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'INR' })
export const money = (n) => formatter.format(Number(n) || 0)

// `price` is the selling price; `discount` is the % off the list price.
export const listPrice = (p) => (p.discount > 0 ? p.price / (1 - p.discount / 100) : p.price)

const PLACEHOLDER =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400"><rect width="100%" height="100%" fill="#f0f2f2"/><text x="50%" y="50%" fill="#8a949e" font-family="sans-serif" font-size="20" text-anchor="middle">No image</text></svg>'
  )
export const imageOf = (p, i = 0) => p?.images?.[i]?.image || PLACEHOLDER

export function calcTotals(items) {
  const itemsPrice = Math.round(items.reduce((s, i) => s + i.product.price * i.qty, 0) * 100) / 100
  const shippingPrice = itemsPrice === 0 || itemsPrice >= FREE_SHIPPING_OVER ? 0 : SHIPPING_FEE
  const taxPrice = Math.round(itemsPrice * TAX_RATE * 100) / 100
  const totalPrice = Math.round((itemsPrice + shippingPrice + taxPrice) * 100) / 100
  return { itemsPrice, shippingPrice, taxPrice, totalPrice }
}

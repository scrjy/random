export function pickRandom(items, filters) {
  const { category, type } = filters

  const filtered = items.filter((item) => {
    const okCategory = !category || item.category === category
    const okType = !type || item.type === type
    return okCategory && okType
  })

  if (filtered.length === 0) {
    return { picked: null, filtered }
  }

  const idx = Math.floor(Math.random() * filtered.length)
  return { picked: filtered[idx], filtered }
}

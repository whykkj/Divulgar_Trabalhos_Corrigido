const variantes = import.meta.glob('../assets/retratos/*.webp', {
  eager: true,
  query: '?url&no-inline',
  import: 'default',
})

/** @param {string | undefined} imagem */
export function srcsetRetrato(imagem) {
  const nome = /^\/profissionais\/([a-z]+)\.jpg$/.exec(imagem || '')?.[1]
  const pequena = variantes[`../assets/retratos/${nome}-128.webp`]
  const grande = variantes[`../assets/retratos/${nome}-256.webp`]

  if (pequena && grande) return `${pequena} 128w, ${grande} 256w`
  return undefined
}

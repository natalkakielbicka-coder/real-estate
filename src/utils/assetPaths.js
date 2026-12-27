export const getPublicAssetPath = (path) => {
  const normalizedPath = path.startsWith('/') ? path.slice(1) : path

  const baseUrl = import.meta.env?.BASE_URL ?? '/'

  return `${baseUrl}${normalizedPath}`
}

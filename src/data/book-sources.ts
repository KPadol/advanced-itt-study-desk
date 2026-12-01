const base = 'https://www.icaionlineregistration.org/usermanuals'

export const books = {
  '1': { url: `${base}/aicitss_module_1.pdf`, pageOffset: 8 },
  '2': { url: `${base}/aicitss_module_2.pdf`, pageOffset: 6 },
} as const

export function pageLink(sourceUrl: string, offset: number, pages: string | number) {
  const printedPage = Number(String(pages).match(/\d+/)?.[0])
  return printedPage > 0 ? `${sourceUrl}#page=${printedPage + offset}` : sourceUrl
}

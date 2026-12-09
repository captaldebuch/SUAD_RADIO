/** Short reading aid; the linked licence and source remain authoritative. */
export function rightsSummary(license: string): string {
  if (license.startsWith('CC0')) return 'CC0 : attribution appréciée.'
  if (license.startsWith('CC BY-SA')) return 'Crédit requis ; adaptations sous licence compatible.'
  if (license.startsWith('CC BY')) return 'Réutilisation avec crédit de l’artiste et de la licence.'
  if (license.includes('Art Libre')) return 'Crédit et copyleft selon la Licence Art Libre.'
  return 'Consultez les conditions de la licence.'
}
export const rightsNotice = 'Chaque titre a sa licence : respectez ses conditions et les crédits requis. Une diffusion publique ou institutionnelle demande une vérification préalable.'

export const tva = {
  ttcFromHt: (ht, tauxTva) => +(ht * (1 + tauxTva / 100)).toFixed(2),
  htFromTtc: (ttc, tauxTva) => +(ttc / (1 + tauxTva / 100)).toFixed(2),
  montantTva: (ht, tauxTva) => +(ht * tauxTva / 100).toFixed(2),
  marge: (prixAchat, prixVente) => prixVente > 0 ? +(((prixVente - prixAchat) / prixVente) * 100).toFixed(2) : 0,
  margeEuros: (prixAchat, prixVente) => +(prixVente - prixAchat).toFixed(2),
}

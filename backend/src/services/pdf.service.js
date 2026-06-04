import puppeteer from 'puppeteer'

function fmtDate(d) {
  if (!d) return '—'
  try {
    const dt = new Date(d)
    return dt.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' })
  } catch { return '—' }
}
function fmtMoney(n) {
  return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(n || 0)
}

function buildHtml(inv) {
  const co = {
    name: process.env.COMPANY_NAME || 'Partenaire Pellet',
    address: process.env.COMPANY_ADDRESS || 'Rue Ellen Mac Atthur',
    city: process.env.COMPANY_CITY || '62700, Bruay-La-Buissière',
    phone: process.env.COMPANY_PHONE || '06 28 63 18 52',
    email: process.env.COMPANY_EMAIL || 'contact@partenairepellet.com',
    iban: process.env.COMPANY_IBAN || 'FR76 1759 8000 0100 0305 2659 183',
    bic: process.env.COMPANY_BIC || 'LYDIFRP2XXX',
  }

  const lines = (inv.lines || []).map(l => `
    <tr>
      <td>${l.sku || ''}</td>
      <td>${l.title || ''}</td>
      <td style="text-align:right">${fmtMoney(l.unit_price_ht)}</td>
      <td style="text-align:center">${parseFloat(l.quantity).toFixed(3)}</td>
      <td style="text-align:right">${fmtMoney(parseFloat(l.unit_price_ht) * parseFloat(l.quantity) * (1 + parseFloat(l.tva_rate) / 100))}</td>
    </tr>
  `).join('')

  const tvaRate = inv.lines?.[0]?.tva_rate ?? 20
  const discount = parseFloat(inv.discount_pct) || 0
  const paymentNote = inv.notes || ''
  const clientName = `${inv.last_name || ''} ${inv.first_name || ''}`.trim()

  return `<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="UTF-8"/>
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: Arial, Helvetica, sans-serif; font-size: 11px; color: #222; padding: 24px; }
  .orange { color: #F5821F; }
  .bg-orange { background: #F5821F; color: white; }

  /* Header */
  .header { display: flex; justify-content: space-between; align-items: flex-end; border-bottom: 2px solid #ddd; padding-bottom: 10px; margin-bottom: 14px; }
  .company-name { font-size: 26px; font-weight: bold; }
  .facture-label { font-size: 26px; font-weight: bold; color: #444; }

  /* Info grid */
  .info-grid { display: flex; gap: 20px; margin-bottom: 14px; }
  .info-left { flex: 1; }
  .info-right { flex: 1; }
  .info-label { font-size: 9px; color: #888; text-transform: uppercase; margin-bottom: 4px; }
  .info-table { width: 100%; border-collapse: collapse; }
  .info-table td { padding: 2px 4px; font-size: 11px; }
  .info-table td:first-child { color: #555; }
  .info-table td:last-child { font-weight: bold; text-align: right; }

  /* Comment & title boxes */
  .comment-box { background: #F5821F; color: white; padding: 8px 10px; margin-bottom: 8px; min-height: 48px; font-size: 11px; border-radius: 1px; }
  .title-box { background: #F5821F; color: white; padding: 6px 10px; font-size: 14px; font-weight: bold; text-align: center; border-radius: 1px; }

  /* Billing section */
  .billing-label { font-size: 9px; color: #888; text-transform: uppercase; margin-bottom: 4px; }
  .billing-name { font-size: 13px; font-weight: bold; margin-bottom: 2px; }
  .billing-info { font-size: 11px; color: #333; line-height: 1.6; }

  /* Table */
  .items-table { width: 100%; border-collapse: collapse; margin: 14px 0; }
  .items-table thead tr { background: #F5821F; color: white; }
  .items-table th { padding: 6px 8px; font-size: 11px; font-weight: bold; text-align: left; border: 1px solid #e07010; }
  .items-table th:nth-child(3), .items-table th:nth-child(4), .items-table th:nth-child(5) { text-align: right; }
  .items-table th:nth-child(4) { text-align: center; }
  .items-table td { padding: 5px 8px; border: 1px solid #ddd; font-size: 11px; vertical-align: middle; }
  .items-table tbody tr:nth-child(even) { background: #fafafa; }

  /* Totals */
  .totals-section { display: flex; justify-content: flex-end; margin-bottom: 14px; }
  .totals-table { width: 240px; border-collapse: collapse; }
  .totals-table td { padding: 4px 8px; border: 1px solid #ddd; font-size: 11px; }
  .totals-table td:last-child { text-align: right; font-weight: bold; }
  .totals-table tr.total-ttc td { background: #F5821F; color: white; font-size: 13px; font-weight: bold; }

  /* Payment */
  .payment-section { margin-bottom: 14px; }
  .payment-label { font-size: 9px; color: #888; text-transform: uppercase; margin-bottom: 4px; }
  .payment-box { background: #F5821F; color: white; padding: 8px 10px; font-size: 11px; min-height: 36px; border-radius: 1px; }

  /* Signature */
  .signature-section { display: flex; justify-content: flex-end; margin-bottom: 20px; }
  .signature-box { width: 240px; }
  .signature-label { font-size: 9px; color: #666; font-style: italic; margin-bottom: 6px; }
  .signature-area { border: 1px solid #ddd; height: 60px; background: #fafafa; }

  /* IBAN footer */
  .iban-footer { background: #F5821F; color: white; padding: 8px 12px; font-size: 11px; font-weight: bold; text-align: center; border-radius: 1px; }

  .section-2col { display: flex; gap: 20px; margin-bottom: 14px; }
  .col-left { flex: 1; }
  .col-right { flex: 0 0 220px; }
</style>
</head>
<body>

<!-- HEADER -->
<div class="header">
  <div class="company-name">${co.name}</div>
  <div class="facture-label">Facture</div>
</div>

<!-- INFO GRID -->
<div class="section-2col">
  <div class="col-left">
    <div class="info-label">Coordonnée :</div>
    <div style="line-height:1.7; margin-bottom:10px;">
      ${co.address}<br/>
      ${co.city}<br/>
      ${co.phone}<br/>
      ${co.email}
    </div>
    <div class="info-label">Commentaire :</div>
    <div class="comment-box">${inv.notes || ''}</div>
    <div style="margin-top:8px;">
      <div class="title-box">Facture N°${inv.number} du ${fmtDate(inv.issue_date)}</div>
    </div>
  </div>
  <div class="col-right">
    <div class="info-label">Informations :</div>
    <table class="info-table" style="margin-bottom:14px;">
      <tr><td>Réf. Facture :</td><td>${inv.number}</td></tr>
      <tr><td>Réf. Client :</td><td>${inv.code || ''}</td></tr>
      <tr><td>Date de Facture</td><td>${fmtDate(inv.issue_date)}</td></tr>
      ${inv.due_date ? `<tr><td>Échéance</td><td>${fmtDate(inv.due_date)}</td></tr>` : ''}
    </table>
    <div class="info-label">Facture pour :</div>
    <div class="billing-name">${clientName}${inv.company ? `<br/><span style="font-weight:normal;font-size:11px">${inv.company}</span>` : ''}</div>
    <div class="billing-info">
      ${inv.address_line1 || ''}<br/>
      ${inv.zip_code || ''} ${inv.city_client || inv.city || ''}<br/>
      ${inv.phone || ''}<br/>
      ${inv.client_email || ''}
    </div>
  </div>
</div>

<!-- ITEMS TABLE -->
<table class="items-table">
  <thead>
    <tr>
      <th style="width:100px">Référence</th>
      <th>Désignation</th>
      <th style="width:80px;text-align:right">Tarif HT</th>
      <th style="width:70px;text-align:center">Quantité</th>
      <th style="width:90px;text-align:right">Total TTC</th>
    </tr>
  </thead>
  <tbody>
    ${lines}
    ${Array(Math.max(0, 8 - (inv.lines || []).length)).fill('<tr><td>&nbsp;</td><td></td><td></td><td></td><td></td></tr>').join('')}
  </tbody>
</table>

<!-- TOTALS + PAYMENT -->
<div class="section-2col">
  <div class="col-left">
    <div class="payment-label">Moyens de paiement</div>
    <div class="payment-box">${paymentNote}</div>
  </div>
  <div class="col-right">
    <table class="totals-table">
      <tr><td>Sous-total</td><td>${fmtMoney(inv.total_ttc)}</td></tr>
      <tr><td>TVA ${tvaRate}%</td><td></td></tr>
      <tr><td>Réduction</td><td>${discount > 0 ? discount + '%' : ''}</td></tr>
      <tr class="total-ttc"><td>Prix TTC</td><td>${fmtMoney(inv.total_ttc)}</td></tr>
    </table>
  </div>
</div>

<!-- SIGNATURE -->
<div class="signature-section">
  <div class="signature-box">
    <div class="signature-label">Signature avec la mention "Lu et approuvé" suivie de votre nom :</div>
    <div class="signature-area"></div>
  </div>
</div>

<!-- IBAN FOOTER -->
<div class="iban-footer">
  INTITULÉ : ${co.name.toUpperCase()} &nbsp;&nbsp; IBAN : ${co.iban} &nbsp;&nbsp; BIC : ${co.bic}
</div>

</body>
</html>`
}

export async function generateInvoicePdf(inv) {
  // Utilise Chrome local (Windows) ou Chromium (serveur Linux)
  const executablePath = process.env.PUPPETEER_EXECUTABLE_PATH
    || (process.platform === 'win32'
        ? 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
        : '/usr/bin/chromium')

  const browser = await puppeteer.launch({
    headless: true,
    executablePath,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage', '--disable-gpu'],
  })
  try {
    const page = await browser.newPage()
    await page.setContent(buildHtml(inv), { waitUntil: 'networkidle0' })
    const pdf = await page.pdf({ format: 'A4', printBackground: true, margin: { top: '10mm', bottom: '10mm', left: '10mm', right: '10mm' } })
    return pdf
  } finally {
    await browser.close()
  }
}

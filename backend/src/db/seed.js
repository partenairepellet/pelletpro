import bcrypt from 'bcryptjs'
import db from '../config/database.js'

async function seed() {
  // Admin user: Leribri / 7410
  const hash = await bcrypt.hash('7410', 12)
  await db.query(`
    INSERT INTO users (email, password, name, role)
    VALUES ('leribri@pelletpro.fr', $1, 'Leribri', 'admin')
    ON CONFLICT (email) DO UPDATE SET password = $1, role = 'admin'
  `, [hash])

  // Sample products
  const products = [
    { sku: 'PLT-BIOM-001', title: 'Pellets Premium ENplus A1 - Sac 15kg', brand: 'BioFlam', category: 'Pellets bois', price_ht: 6.50, sale_price_ht: 8.90, tva_rate: 5.5, stock: 500, stock_alert: 50 },
    { sku: 'PLT-BIOM-002', title: 'Pellets Vrac - Palette 1T', brand: 'BioFlam', category: 'Pellets bois', price_ht: 220.00, sale_price_ht: 290.00, tva_rate: 5.5, stock: 80, stock_alert: 10 },
    { sku: 'PLT-BIOM-003', title: 'Pellets Vrac - Palette 500kg', brand: 'BioFlam', category: 'Pellets bois', price_ht: 115.00, sale_price_ht: 150.00, tva_rate: 5.5, stock: 120, stock_alert: 15 },
    { sku: 'ACC-001', title: 'Cendre pellet 10L', brand: 'ProCleaner', category: 'Accessoires', price_ht: 3.00, sale_price_ht: 5.50, tva_rate: 20, stock: 200, stock_alert: 20 },
    { sku: 'ACC-002', title: 'Spray vitre poêle', brand: 'ProCleaner', category: 'Accessoires', price_ht: 4.00, sale_price_ht: 7.90, tva_rate: 20, stock: 150, stock_alert: 20 },
  ]

  for (const p of products) {
    await db.query(`
      INSERT INTO products (sku, title, brand, category, price_ht, sale_price_ht, tva_rate, stock, stock_alert)
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
      ON CONFLICT (sku) DO NOTHING
    `, [p.sku, p.title, p.brand, p.category, p.price_ht, p.sale_price_ht, p.tva_rate, p.stock, p.stock_alert])
  }

  // Sample clients
  const clients = [
    { code: 'CLI-DUPONT-0001', civility: 'M.', first_name: 'Jean', last_name: 'Dupont', email: 'jean.dupont@email.fr', phone: '06 12 34 56 78', city: 'Lyon', zip_code: '69001' },
    { code: 'CLI-MARTIN-0002', civility: 'Mme', first_name: 'Sophie', last_name: 'Martin', email: 'sophie.martin@email.fr', phone: '06 98 76 54 32', city: 'Grenoble', zip_code: '38000' },
    { code: 'CLI-LEROY-0003', civility: 'M.', first_name: 'Pierre', last_name: 'Leroy', company: 'Leroy Chauffage SARL', email: 'contact@leroy-chauffage.fr', phone: '04 72 00 11 22', city: 'Villeurbanne', zip_code: '69100' },
  ]

  for (const c of clients) {
    await db.query(`
      INSERT INTO clients (code, civility, first_name, last_name, company, email, phone, city, zip_code)
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
      ON CONFLICT (code) DO NOTHING
    `, [c.code, c.civility, c.first_name, c.last_name, c.company || null, c.email, c.phone, c.city, c.zip_code])
  }

  console.log('Seed complete. Admin: leribri@pelletpro.fr / 7410')
  process.exit(0)
}

seed().catch(err => { console.error(err); process.exit(1) })

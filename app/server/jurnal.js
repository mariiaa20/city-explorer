// Exercițiul 4a. Middleware care scrie în tabela jurnal un rând
// pentru fiecare cerere terminată.
import { pool } from './db.js'

export function jurnal(req, res, next) {
  const inceput = process.hrtime.bigint()

  // Calea se reține aici, înainte de next(): în interiorul unui router
  // montat cu app.use, req.path devine „/" pentru toate rutele din fișier.
  const metoda = req.method
  const cale = req.originalUrl

  res.on('finish', async () => {
    const durata = Number(process.hrtime.bigint() - inceput) / 1e6

    // try/catch obligatoriu: răspunsul a plecat deja, iar o eroare apărută
    // aici nu mai poate fi prinsă de Express și ar opri procesul.
    try {
      await pool.query(
        'INSERT INTO jurnal (metoda, cale, status, durata_ms) VALUES (?, ?, ?, ?)',
        [metoda, cale, res.statusCode, Math.round(durata)],
      )
    } catch (eroare) {
      console.error('Nu am putut scrie în jurnal:', eroare.message)
    }
  })

  next()
}

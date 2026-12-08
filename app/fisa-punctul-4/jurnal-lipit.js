// Varianta cu filtrul LIPIT în textul interogării.
// Se folosește doar pentru măsurătoarea de la punctul 4 al fișei, apoi se
// pune la loc varianta corectă din server/rute/jurnal.js, cu semnul ?.
import { Router } from 'express'
import { pool } from '../db.js'

const router = Router()

router.get('/raport', async (req, res) => {
  const metoda = req.query.metoda ?? ''

  let sql = `SELECT metoda, cale, COUNT(*) AS cereri, ROUND(AVG(durata_ms), 1) AS medie_ms
             FROM jurnal`

  // GREȘIT, dinadins: valoarea venită de la client intră în textul interogării.
  if (metoda !== '') {
    sql += ` WHERE metoda = '${metoda}'`
  }

  sql += ` GROUP BY metoda, cale
           ORDER BY cereri DESC
           LIMIT 10`

  const [randuri] = await pool.query(sql)

  res.json(
    randuri.map((r) => ({
      metoda: r.metoda,
      cale: r.cale,
      cereri: Number(r.cereri),
      medie_ms: Number(r.medie_ms),
    })),
  )
})

export default router

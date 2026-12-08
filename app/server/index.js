import express from 'express'
import cors from 'cors'
import { pool } from './db.js'
import { jurnal } from './jurnal.js'
import statistici from './rute/statistici.js'
import rutaJurnal from './rute/jurnal.js'

const app = express()

// Exercițiul 4d: jurnalul se înregistrează ÎNAINTEA lui cors().
// cors() răspunde singur la cererea de verificare prealabilă OPTIONS și nu
// mai apelează next(), deci un jurnal pus după el nu vede niciodată OPTIONS.
app.use(jurnal)

app.use((req, res, next) => {
  console.log(req.method, req.originalUrl)
  next()
})

app.use(cors())          // permite paginii de pe 5173 să folosească răspunsul
app.use(express.json())  // umple req.body la POST și PATCH

// --- Exercițiul 5a: căutare după oraș ---------------------------------
// Se declară înaintea celorlalte rute de sub /api/destinatii, ca „caut"
// să nu fie confundat cu un identificator.
app.get('/api/destinatii/caut', async (req, res) => {
  const oras = req.query.oras ?? ''

  const [randuri] = await pool.query(
    'SELECT id, oras, tara, zile, vizitat FROM destinatii WHERE oras = ?',
    [oras],
  )

  res.json(
    randuri.map((d) => ({ ...d, id: String(d.id), vizitat: Boolean(d.vizitat) })),
  )
})

// --- Exercițiul 1b: toate destinațiile --------------------------------
app.get('/api/destinatii', async (req, res) => {
  const [randuri] = await pool.query(
    'SELECT id, oras, tara, zile, vizitat FROM destinatii ORDER BY id',
  )

  res.json(
    randuri.map((d) => ({ ...d, id: String(d.id), vizitat: Boolean(d.vizitat) })),
  )
})

// --- Exercițiul 2: adăugarea unei destinații --------------------------
app.post('/api/destinatii', async (req, res) => {
  const { oras, tara, zile } = req.body ?? {}

  // Validarea se face din nou pe server: cea din formular poate fi ocolită,
  // iar cereri pot sosi și din afara aplicației. Number.isInteger respinge
  // și "3", valoarea pe care o trimitea formularul fără Number(...).
  if (
    typeof oras !== 'string' || oras.trim() === '' ||
    typeof tara !== 'string' || tara.trim() === '' ||
    !Number.isInteger(zile) || zile < 1 || zile > 30
  ) {
    return res.status(400).json({ eroare: 'Date invalide.' })
  }

  const [rezultat] = await pool.query(
    'INSERT INTO destinatii (oras, tara, zile, vizitat) VALUES (?, ?, ?, ?)',
    [oras.trim(), tara.trim(), zile, false],
  )

  res.status(201).json({
    id: String(rezultat.insertId),
    oras: oras.trim(),
    tara: tara.trim(),
    zile,
    vizitat: false,
  })
})

// --- Exercițiul 3a: marcarea ca vizitat -------------------------------
app.patch('/api/destinatii/:id', async (req, res) => {
  const { vizitat } = req.body ?? {}

  if (typeof vizitat !== 'boolean') {
    return res.status(400).json({ eroare: 'Câmpul vizitat lipsește sau nu este logic.' })
  }

  const [rezultat] = await pool.query(
    'UPDATE destinatii SET vizitat = ? WHERE id = ?',
    [vizitat, req.params.id],
  )

  if (rezultat.affectedRows === 0) {
    return res.status(404).json({ eroare: 'Destinația nu există.' })
  }

  const [randuri] = await pool.query(
    'SELECT id, oras, tara, zile, vizitat FROM destinatii WHERE id = ?',
    [req.params.id],
  )

  const d = randuri[0]
  res.json({ ...d, id: String(d.id), vizitat: Boolean(d.vizitat) })
})

// --- Exercițiul 1c: ruta de ecou, pentru punctul 1 al fișei -----------
app.all('/api/ecou/:id', (req, res) => {
  res.json({ params: req.params, query: req.query, body: req.body })
})

// --- Exercițiul 3c și 4b: rutele ținute în fișiere separate -----------
app.use('/api/statistici', statistici)
app.use('/api/jurnal', rutaJurnal)

const port = Number(process.env.PORT)

app.listen(port, () => {
  console.log(`API pornit pe http://localhost:${port}`)
})

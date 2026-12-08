# Laboratorul 5 — Backend cu Express și MariaDB

## Ce conține arhiva

```
server/                  backendul, complet
  docker-compose.yml     pasul 1
  schema.sql             pasul 1
  .env                   pasul 3
  package.json           pasul 3
  .gitignore             .env și node_modules
  db.js                  exercițiul 1a
  index.js               exercițiile 1b, 1c, 2, 3a, 3c, 4a, 4b, 4d, 5a
  jurnal.js              exercițiul 4a
  rute/
    statistici.js        din anexa A, nemodificat
    jurnal.js            exercițiul 4b
  genereaza.js           anexa A, pentru exercițiul 5b
  tipuri.js              anexa A, pentru punctul 2 al fișei

src/                     fișierele interfeței care se schimbă
  App.jsx                varianta fără paginare, cu panoul montat
  api/destinatii.js      exercițiul 3b: prima linie schimbată
  api/statistici.js      din anexa A
  components/PanouStatistici.jsx

fisa-punctul-4/
  jurnal-lipit.js        varianta cu filtrul lipit, pentru punctul 4 al fișei
stiluri-de-adaugat.css   două linii de pus la finalul lui src/App.css
```

Fișierele din `src/` se copiază peste cele existente în proiect. Restul interfeței
rămâne neatins: cardurile, formularul, căutarea, rezumatul.

## Atenție: interfața revine la varianta fără paginare

Ruta scrisă în lucrarea aceasta întoarce un tablou simplu, nu un obiect cu `data`
și `pages`. De aceea `App.jsx` și `api/destinatii.js` din arhivă sunt variantele
fără paginare, cele din anexa A. Butoanele Înapoi și Înainte dispar — lucrarea
spune explicit că paginarea se reface pe server, cu `LIMIT` și `OFFSET`, după
exercițiul 5, dacă mai este timp.

## Unde este fiecare exercițiu

| Exercițiu | Unde |
| --- | --- |
| 1a — pool-ul de conexiuni | `server/db.js` |
| 1b — `GET /api/destinatii` | `server/index.js` |
| 1c — ruta de ecou | `server/index.js`, `app.all('/api/ecou/:id')` |
| 2 — `POST`, cu validare pe server | `server/index.js` |
| 3a — `PATCH`, cu 404 pe `affectedRows` 0 | `server/index.js` |
| 3b — legarea interfeței | prima linie din `src/api/destinatii.js` |
| 3c — montarea panoului | `app.use('/api/statistici', statistici)` |
| 4a — middleware-ul de jurnal | `server/jurnal.js` |
| 4b — raportul | `server/rute/jurnal.js` |
| 4d — ordinea middleware-urilor | `app.use(jurnal)` scris **înaintea** lui `app.use(cors())` |
| 5a — căutarea după oraș | `server/index.js`, `/api/destinatii/caut` |

## Trei lucruri care nu sunt evidente din lucrare

**Ordinea rutelor.** `/api/destinatii/caut` este declarată înaintea celorlalte
rute de sub `/api/destinatii`, ca să nu fie confundată cu un identificator.

**Validarea respinge și textul.** La `POST`, verificarea este
`Number.isInteger(zile)`, fără conversie. Așa este respins și `"zile": "3"`,
exact valoarea pe care o trimitea formularul din lucrarea 4 fără `Number(...)`.

**Jurnalul înainte de cors.** `cors()` răspunde singur la cererea `OPTIONS` de
verificare prealabilă și nu mai cheamă `next()`. Un jurnal înregistrat după el
nu vede niciodată `OPTIONS`. Verificat: cu jurnalul după `cors()`, tabela are
zero rânduri `OPTIONS`; mutat înainte, le prinde pe amândouă.

## Cum se verifică rapid

Cu cele trei programe pornite:

```
curl http://localhost:3000/api/destinatii
curl "http://localhost:3000/api/statistici?prag=3"
curl "http://localhost:3000/api/statistici?prag=3&tara=Portugalia"
curl http://localhost:3000/api/jurnal/raport
```

Prima întoarce șase destinații, cu `"id":"1"` între ghilimele și `"vizitat":false`,
nu `0`. A doua `{"destinatii":4,"zile":18,"medie":4.5}`, a treia
`{"destinatii":2,"zile":7,"medie":3.5}`.

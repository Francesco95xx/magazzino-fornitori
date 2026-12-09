# Come attivare la ricerca per immagine (gratis)

Segui questi passaggi nell'ordine. Non serve installare nulla sul PC, si fa tutto dal browser.

## 1. Prendi la chiave Gemini (gratis)

1. Vai su **https://aistudio.google.com/apikey**
2. Accedi con un account Google (va bene uno qualsiasi, anche personale)
3. Clicca **"Create API key"** (o "Crea chiave API")
4. Copia la chiave che appare (una stringa tipo `AIzaSy...`) — tienila da parte, ti servirà tra poco

## 2. Crea l'account Cloudflare (gratis)

1. Vai su **https://dash.cloudflare.com/sign-up**
2. Crea un account gratuito (email + password)
3. Una volta dentro, nel menu a sinistra cerca **"Workers & Pages"**

## 3. Crea il Worker

1. In "Workers & Pages" clicca **"Create"** (o "Crea applicazione")
2. Scegli **"Create Worker"** (non "Pages")
3. Dai un nome al worker, es. `magazzino-ricerca-immagine` — poi clicca **"Deploy"** (per ora crea solo un worker vuoto di esempio, va bene)
4. Dopo il deploy, clicca **"Edit code"** (o "Modifica codice") — si apre un editor online
5. **Cancella tutto** il codice di esempio che trovi nell'editor
6. Apri il file `worker.js` che trovi in questa stessa cartella (`image-search-worker\worker.js`), copia **tutto** il contenuto e incollalo nell'editor online al posto del codice cancellato
7. Clicca **"Deploy"** (o "Save and Deploy") in alto a destra

## 4. Imposta le due chiavi segrete

1. Torna alla pagina del tuo Worker (non l'editor, la pagina principale del worker)
2. Vai su **"Settings"** → **"Variables and Secrets"** (o "Variabili e Secrets")
3. Aggiungi una variabile:
   - Nome: `GEMINI_API_KEY`
   - Valore: la chiave Gemini copiata al punto 1
   - Tipo: **Secret** (non "Text"/"Plaintext")
4. Aggiungi una seconda variabile:
   - Nome: `APP_SHARED_KEY`
   - Valore: `Tae8MN4nvjKh_3NwyYqixXUHnYm0m7n9`
     (è solo un codice condiviso per evitare che altri usino il tuo worker a caso — non serve inventarne uno diverso, questo va bene)
   - Tipo: **Secret**
5. Salva

## 5. Trova l'indirizzo del tuo Worker

Nella pagina principale del Worker, in alto, trovi un indirizzo tipo:

```
https://magazzino-ricerca-immagine.<tuo-nome>.workers.dev
```

**Copia questo indirizzo e mandamelo in chat** — con quello completo l'integrazione nel sito.

## Costi

Zero, nei limiti gratuiti di entrambi i servizi (ampi per un uso saltuario di qualche venditore). Se un giorno dovessero esaurirsi i limiti gratuiti di Gemini, il worker risponderà con un errore gestito (il sito mostrerà "non sono riuscito a riconoscere il materiale" invece di rompersi).

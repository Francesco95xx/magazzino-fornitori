// Cloudflare Worker — "backend" minimo per la ricerca materiale per
// immagine. Riceve una foto dal sito (base64), la gira a Gemini (Google,
// livello gratuito) con un prompt che chiede di riconoscere il materiale
// lapideo, e restituisce un elenco di nomi commerciali plausibili.
//
// Non fa nient'altro: nessun salvataggio della foto, nessun database.
// La chiave Gemini e una chiave condivisa "APP_SHARED_KEY" (solo per
// scoraggiare un uso casuale dell'endpoint da parte di chi ne scoprisse
// l'URL, non una vera autenticazione) vanno impostate come "Secrets" nel
// pannello Cloudflare — mai scritte qui nel codice.
//
// Deploy: Cloudflare dashboard -> Workers & Pages -> Create -> Worker ->
// incolla questo file nell'editor "Quick edit" -> Deploy. Poi, nelle
// impostazioni del Worker -> Settings -> Variables -> Secrets, aggiungi:
//   GEMINI_API_KEY   = la chiave presa da https://aistudio.google.com/apikey
//   APP_SHARED_KEY   = una stringa a scelta (va copiata anche nel sito)

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, X-App-Key",
};

function jsonResponse(obj, status = 200) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: { ...CORS_HEADERS, "Content-Type": "application/json" },
  });
}

const PROMPT = `Sei un esperto di marmi, graniti, quarziti, onici e pietre naturali usate nell'edilizia e nell'arredamento in Italia.
Guarda la foto di questa lastra/blocco di pietra e indica quali materiali lapidei commerciali potrebbe essere, in ordine di probabilita' decrescente.
Rispondi SOLO con un array JSON di 1-5 stringhe contenenti i nomi commerciali piu' plausibili, cosi' come sono conosciuti nel settore marmi (es. "Calacatta", "Nero Marquina", "Patagonia", "Taj Mahal", "Azul Macaubas"). Nessun markdown, nessuna spiegazione, nessun altro testo oltre all'array JSON. Se la foto non mostra una pietra naturale o non riesci a formulare ipotesi plausibili, rispondi con [].`;

export default {
  async fetch(request, env) {
    if (request.method === "OPTIONS") {
      return new Response(null, { headers: CORS_HEADERS });
    }
    if (request.method !== "POST") {
      return jsonResponse({ error: "method_not_allowed" }, 405);
    }
    if (!env.APP_SHARED_KEY || request.headers.get("X-App-Key") !== env.APP_SHARED_KEY) {
      return jsonResponse({ error: "unauthorized" }, 401);
    }

    let body;
    try {
      body = await request.json();
    } catch (e) {
      return jsonResponse({ error: "invalid_json_body" }, 400);
    }

    const { imageBase64, mimeType } = body || {};
    if (!imageBase64 || !mimeType) {
      return jsonResponse({ error: "missing_image" }, 400);
    }
    if (imageBase64.length > 7_000_000) {
      // ~5MB di immagine originale (base64 e' ~1.37x piu' grande del binario)
      return jsonResponse({ error: "image_too_large" }, 413);
    }
    if (!env.GEMINI_API_KEY) {
      return jsonResponse({ error: "server_misconfigured" }, 500);
    }

    let geminiResp;
    try {
      geminiResp = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${env.GEMINI_API_KEY}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [
              {
                parts: [{ text: PROMPT }, { inline_data: { mime_type: mimeType, data: imageBase64 } }],
              },
            ],
            generationConfig: { temperature: 0.2, maxOutputTokens: 200 },
          }),
        }
      );
    } catch (e) {
      return jsonResponse({ error: "gemini_unreachable" }, 502);
    }

    if (!geminiResp.ok) {
      const detail = await geminiResp.text().catch(() => "");
      return jsonResponse({ error: "gemini_error", status: geminiResp.status, detail: detail.slice(0, 300) }, 502);
    }

    const data = await geminiResp.json().catch(() => null);
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || "[]";

    let guesses = [];
    try {
      const cleaned = text
        .trim()
        .replace(/^```json\s*/i, "")
        .replace(/^```\s*/, "")
        .replace(/```\s*$/, "");
      const parsed = JSON.parse(cleaned);
      if (Array.isArray(parsed)) {
        guesses = parsed.filter((x) => typeof x === "string" && x.trim()).slice(0, 5);
      }
    } catch (e) {
      guesses = [];
    }

    return jsonResponse({ guesses });
  },
};

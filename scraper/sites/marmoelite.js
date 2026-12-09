// Marmo Elite — migrato il 2026-12-09 alla piattaforma iblocky.it (prima
// leggeva solo i nomi via scroll infinito headed su marmoelite.com/lastra,
// fragile e senza dettaglio). Il fornitore ora espone il magazzino tramite
// un frontend white-label su marmoelite.iblocky.it, ma l'API resta quella
// condivisa api.iblocky.it/.../<slug>/commesse/all — stesso slug visto
// nell'URL pubblico ("marmo-elite-srl").
const { scrapeIblocky } = require("./_platforms/iblocky");

const CONFIG = {
  id: "marmoelite",
  nome: "Marmo Elite",
  slug: "marmo-elite-srl",
  url: "https://marmoelite.iblocky.it/public-blocks/marmo-elite-srl?type=slab",
};

module.exports = { scrape: () => scrapeIblocky(CONFIG), id: CONFIG.id };

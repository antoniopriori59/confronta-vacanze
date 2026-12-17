# confronta-vacanze
Confronta Vacanze - comparatore di vacanze tra tour perator

## Velocità (17/12/2026)
Lo script principale della home sta in `js/motore.js` e la mappa in `js/mappa-casa.js` (caricati con `defer` e conservati dai browser per un anno).
Se modifichi uno di questi file, cambia anche il numero dopo `?v=` nel tag `<script>` di `index.html`, altrimenti chi è già passato dal sito continua a vedere la versione vecchia.
L'app iPhone prende le regole da `js/motore.js` (`app-ios/scripts/estrai_motore.py`).

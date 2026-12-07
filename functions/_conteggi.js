// Conteggio anonimo di arrivi, ricerche e clic: nessun cookie, nessun indirizzo IP, nessun codice che identifichi chi visita.
// Ogni riga è un totale per giorno (ora italiana) e per combinazione di valori.
export const TIPI=['arrivo','ricerca','clic','crociera'];
export async function tabConteggi(db){
  await db.prepare("CREATE TABLE IF NOT EXISTS conteggi (giorno TEXT NOT NULL, tipo TEXT NOT NULL, a TEXT NOT NULL, b TEXT NOT NULL, c TEXT NOT NULL, app INTEGER NOT NULL, n INTEGER NOT NULL, PRIMARY KEY(giorno,tipo,a,b,c,app))").run();
}
export const giornoIt=(d=new Date())=>d.toLocaleDateString('sv-SE',{timeZone:'Europe/Rome'});

export async function ensure(db){
  await db.batch([
    db.prepare("CREATE TABLE IF NOT EXISTS kv (k TEXT PRIMARY KEY, v TEXT NOT NULL, aggiornato TEXT NOT NULL)"),
    db.prepare("CREATE TABLE IF NOT EXISTS registro (id INTEGER PRIMARY KEY AUTOINCREMENT, ts TEXT NOT NULL, attivita TEXT, esito TEXT, nota TEXT)")
  ]);
}
export const json=(o,s=200,h={})=>new Response(JSON.stringify(o),{status:s,headers:{'content-type':'application/json; charset=utf-8','cache-control':'no-store',...h}});
export const CHIAVI=['META','PREZZI','CAL','CALM','RIL','TESTI'];

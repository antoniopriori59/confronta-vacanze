// Gruppi di mete vicine per le pagine di confronto
export const GRUPPI={
  'mar-rosso':{n:'Mar Rosso',k:['sharm','hurghada','marsa']},
  'egitto':{n:'Egitto',k:['sharm','hurghada','marsa','matrouh']},
  'canarie':{n:'Canarie',k:['tenerife','grancanaria','fuerteventura','lanzarote']},
  'oceano-indiano':{n:'Oceano Indiano',k:['maldive','mauritius','seychelles']},
  'africa-orientale':{n:'Africa orientale',k:['kenya','zanzibar','madagascar']},
  'caraibi-messico':{n:'Caraibi e Messico',k:['repdominicana','messico']},
  'grecia':{n:'Grecia',k:['rodi','kos','corfu']},
  'mediterraneo':{n:'Mediterraneo',k:['baleari','bodrum','matrouh','tunisia']}
};
export const gruppoDi=k=>Object.entries(GRUPPI).find(([,g])=>g.k.includes(k));

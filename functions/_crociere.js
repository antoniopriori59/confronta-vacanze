// Dati delle pagine crociere: zone (con i periodi indicati nella pagina /crociere) e porti italiani
export const ZONE=[
  {id:'mediterraneo',n:'Mediterraneo',t:'Spagna, Francia, Grecia, Turchia, Croazia e isole',mesi:[0,1,2,3,4,5,6,7,8,9,10,11],nota:'tutto l\'anno, con più itinerari da aprile a ottobre',
   l:[['Costa occidentale','https://www.costacrociere.it/destinazioni/mediterraneo-occidentale.html'],['Costa orientale','https://www.costacrociere.it/destinazioni/mediterraneo-orientale.html'],['MSC','https://www.msccrociere.it/search?area=MED']]},
  {id:'nord-europa',n:'Nord Europa',t:'fiordi norvegesi, capitali del Baltico e Islanda',mesi:[4,5,6,7,8],nota:'da maggio a settembre',
   l:[['Costa','https://www.costacrociere.it/destinazioni/nord-europa.html'],['MSC','https://www.msccrociere.it/search?area=NOR']]},
  {id:'canarie',n:'Canarie e Madeira',t:'sole tutto l\'anno',mesi:[0,1,2,3,4,5,6,7,8,9,10,11],nota:'tutto l\'anno, anche in autunno e in inverno',
   l:[['Costa','https://www.costacrociere.it/destinazioni/isole-canarie.html'],['MSC','https://www.msccrociere.it/search?area=WEE']]},
  {id:'caraibi',n:'Caraibi e Antille',t:'crociere con volo incluso',mesi:[10,11,0,1,2,3],nota:'da novembre ad aprile',
   l:[['Costa','https://www.costacrociere.it/destinazioni/caraibi.html'],['MSC Caraibi','https://www.msccrociere.it/search?area=CAR'],['MSC Antille','https://www.msccrociere.it/search?area=SOC']]},
  {id:'emirati',n:'Emirati Arabi',t:'Dubai, Abu Dhabi e Oman',mesi:[10,11,0,1,2],nota:'nei mesi invernali',
   l:[['MSC','https://www.msccrociere.it/destinazioni/emirati']]},
  {id:'sud-america',n:'Sud America',t:'Brasile e Argentina',mesi:[11,0,1,2],nota:'durante l\'estate australe',
   l:[['Costa','https://www.costacrociere.it/destinazioni/sud-america.html'],['MSC','https://www.msccrociere.it/search?area=SOA']]},
  {id:'minicrociere',n:'Minicrociere',t:'da 2 a 5 notti, per un weekend lungo o per provare la crociera',mesi:[0,1,2,3,4,5,6,7,8,9,10,11],nota:'tutto l\'anno',
   l:[['Costa','https://www.costacrociere.it/destinazioni/mini-crociere.html'],['MSC','https://www.msccrociere.it/mini-crociere']]}
];
export const PORTI={
  'genova':{n:'Genova',l:[['Costa','https://www.costacrociere.it/porti/genova.html'],['MSC','https://www.msccrociere.it/search?embkPort=GOA']]},
  'savona':{n:'Savona',l:[['Costa','https://www.costacrociere.it/porti/savona.html']]},
  'civitavecchia':{n:'Civitavecchia',x:' (Roma)',l:[['Costa','https://www.costacrociere.it/porti/civitavecchia.html'],['MSC','https://www.msccrociere.it/search?embkPort=CVV']]},
  'napoli':{n:'Napoli',l:[['Costa','https://www.costacrociere.it/porti/napoli.html'],['MSC','https://www.msccrociere.it/search?embkPort=NAP']]},
  'bari':{n:'Bari',l:[['Costa','https://www.costacrociere.it/porti/bari.html'],['MSC','https://www.msccrociere.it/search?embkPort=BRI']]},
  'palermo':{n:'Palermo',l:[['Costa','https://www.costacrociere.it/porti/palermo.html'],['MSC','https://www.msccrociere.it/search?embkPort=PMO']]},
  'trieste':{n:'Trieste',l:[['Costa','https://www.costacrociere.it/porti/trieste.html'],['MSC','https://www.msccrociere.it/search?embkPort=TRS']]},
  'venezia':{n:'Venezia',l:[['Costa','https://www.costacrociere.it/porti/venezia.html']]},
  'la-spezia':{n:'La Spezia',l:[['Costa','https://www.costacrociere.it/porti/la-spezia.html']]}
};

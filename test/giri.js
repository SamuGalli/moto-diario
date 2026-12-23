// Giri consigliati. Per aggiungerne uno: copia un blocco, dagli un id nuovo e metti il file GPX nella cartella gpx/
var GIRI = [
 {
  "id": "lago-maggiore",
  "nome": "Giro del Lago Maggiore",
  "info": "~225 km · 4h40 di guida · giornata",
  "testo": "Sesto Calende, Luino, Locarno, Cannobio, Stresa: il giro completo del lago. Si passa in Svizzera: porta i documenti.",
  "tappe": "45.72652,8.63263|45.90897,8.61998|46.00111,8.74354|46.14888,8.85587|46.17210,8.80104|46.06408,8.69500|45.93600,8.57190|45.88415,8.53518|45.75998,8.55907",
  "gpx": "7_Giro_Lago_Maggiore.gpx"
 },
 {
  "id": "campo-dei-fiori",
  "nome": "Campo dei Fiori e Sacro Monte",
  "info": "~110 km · 3h di guida · mezza giornata",
  "testo": "Da Varese sulla strada panoramica del Campo dei Fiori, poi Brinzio, Gavirate e lago di Varese.",
  "tappe": "45.67608,8.82491|45.72197,8.83602|45.85996,8.79194|45.86626,8.77406|45.88906,8.78975|45.89445,8.75607|45.84437,8.71587|45.78023,8.78972",
  "gpx": "8_Campo_dei_Fiori_Sacro_Monte.gpx"
 },
 {
  "id": "orta-mottarone",
  "nome": "Lago d’Orta e Mottarone",
  "info": "~175 km · 4h di guida · giornata",
  "testo": "Orta San Giulio, salita al Mottarone da Armeno, rientro da Stresa. Meglio da primavera ad autunno.",
  "tappe": "45.68379,8.70792|45.75998,8.55907|45.74602,8.43701|45.79792,8.41818|45.87969,8.45038|45.87703,8.40676|45.92795,8.43291|45.88415,8.53518|45.84052,8.57014",
  "gpx": "2_Lago_Orta_Mottarone_Stresa.gpx"
 },
 {
  "id": "val-veddasca",
  "nome": "Val Veddasca",
  "info": "~190 km · 4h40 di guida · giornata",
  "testo": "Da Maccagno a Indemini e Alpe di Neggia, tra borghi e curve in quota. Si passa in Svizzera: porta i documenti. Meglio con la bella stagione.",
  "tappe": "45.89930,8.82698|46.00111,8.74355|46.04111,8.73789|46.09399,8.82699|46.11591,8.84343|46.14269,8.84535|45.90897,8.61998|45.84437,8.71587|45.78023,8.78972",
  "gpx": "9_Val_Veddasca_Neggia.gpx"
 },
 {
  "id": "vigezzo-centovalli",
  "nome": "Val Vigezzo e Centovalli",
  "info": "~250 km · 5h30 di guida · giornata",
  "testo": "Domodossola, Santa Maria Maggiore, Locarno: porta i documenti, si entra in Svizzera.",
  "tappe": "45.75998,8.55907|45.88415,8.53518|46.00695,8.28984|46.11303,8.29209|46.13458,8.46317|46.17210,8.80104|46.14888,8.85587|46.00111,8.74355|45.90897,8.61998",
  "gpx": "6_Val_Vigezzo_Centovalli_Locarno.gpx"
 },
 {
  "id": "valsassina",
  "nome": "Valsassina e Lago di Como",
  "info": "~205 km · 4h10 di guida · giornata",
  "testo": "Da Lecco in Valsassina e rientro sul lago: mix di panorami e strade scorrevoli.",
  "tappe": "45.69699,9.03609|45.73900,9.12904|45.79000,9.34403|45.85578,9.39293|45.89700,9.42401|45.97510,9.44886|46.04167,9.30309|45.91797,9.31997|45.81088,9.22788",
  "gpx": "10_Valsassina_Lago_di_Como.gpx"
 },
 {
  "id": "varesotto",
  "nome": "Varesotto: Valganna e Luino",
  "info": "~150 km · 3h30 di guida · mezza giornata",
  "testo": "Valganna, Luino, Laveno, Brinzio e Gavirate: laghi e curve senza salire troppo.",
  "tappe": "45.72197,8.83602|45.89930,8.82698|46.00111,8.74355|45.90897,8.61998|45.91699,8.77504|45.88906,8.78975|45.89445,8.75607|45.84437,8.71587|45.78023,8.78972",
  "gpx": "1_Varesotto_Valganna_Luino_Laveno.gpx"
 },
 {
  "id": "bellagio-ghisallo",
  "nome": "Bellagio e Ghisallo",
  "info": "~155 km · 4h di guida · giornata",
  "testo": "Lariana fino a Bellagio, Madonna del Ghisallo e Asso. Controlla che la Nesso-Bellagio sia aperta.",
  "tappe": "45.70889,8.90681|45.73835,8.98084|45.83744,9.10022|45.91087,9.15784|45.98704,9.26206|45.92359,9.26750|45.86092,9.27024|45.73900,9.12904|45.69699,9.03609",
  "gpx": "3_Lago_Como_Bellagio_Ghisallo.gpx"
 },
 {
  "id": "panoramica-zegna",
  "nome": "Panoramica Zegna",
  "info": "~220 km · 4h40 di guida · giornata",
  "testo": "Borgosesia, Trivero, Bielmonte e Biella: strada panoramica in quota. Meglio da primavera ad autunno.",
  "tappe": "45.59584,8.63693|45.63408,8.38800|45.71696,8.27581|45.67418,8.15991|45.66234,8.08512|45.66421,7.99829|45.56004,8.06212|45.57003,8.18087|45.69800,8.46199",
  "gpx": "4_Panoramica_Zegna_Bielmonte.gpx"
 },
 {
  "id": "oltrepo",
  "nome": "Oltrepò: Penice e Brallo",
  "info": "~325 km · 7h di guida · giornata piena",
  "testo": "Varzi, Passo Penice, Bobbio, Passo del Brallo e Zavattarello. Meglio da primavera ad autunno.",
  "tappe": "45.39988,8.91801|45.19704,8.92192|44.82303,9.19701|44.79328,9.31835|44.76904,9.38625|44.70936,9.37908|44.73783,9.30667|44.86940,9.26696|45.06296,9.26195",
  "gpx": "5_Oltrepo_Penice_Bobbio_Brallo.gpx"
 }
];

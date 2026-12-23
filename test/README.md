# Moto Diario TEST

App di prova per viaggi in moto, manutenzioni, foto e tracce GPX. È separata dall'app originale.

## Prima installazione (da computer)

### 1. Branch e cartella `test`
L'app di prova sta nella cartella `test/` dello stesso repository `moto-diario`: i file dell'app principale non vengono toccati.
1. Nel repository: menu del branch (`main`) → **View all branches → New branch**, nome `test`, origine `main`.
2. Seleziona il branch `test`, poi **Add file → Upload files** e trascina l'intera cartella `test`.
3. Controlla che i nomi inizino tutti con `test/`, poi **Commit changes**.
4. **Compare & pull request**: in **Files changed** devono esserci solo file nuovi dentro `test/`.
5. **Merge pull request**. GitHub Pages pubblica un solo branch, quindi l'app si apre dal link solo dopo questo passaggio.

Indirizzo: quello dell'app principale con `test/` in fondo.

### 2. Repository dei dati
**+ → New repository**, nome `moto-diario-test-dati`, **Private**, spunta **Add README**, poi crea.

### 3. Token
1. Foto profilo → **Settings → Developer settings → Personal access tokens → Fine-grained tokens → Generate new token**.
2. Scegli una scadenza.
3. **Repository access → Only select repositories**: solo `moto-diario-test-dati`.
4. **Permissions → Repository → Contents: Read and write**.
5. Genera e copia il token.

Il token è come una password: non scriverlo nei file e non mandarlo a nessuno. Se lo perdi o lo mostri per sbaglio, eliminalo da quella pagina e creane un altro.

### 4. Collega il telefono
Apri l'app dal telefono, aggiungila alla schermata Home e aprila da lì. Nella scheda **GitHub** inserisci nome, proprietario, `moto-diario-test-dati` e token, poi **Collega**.

## Usarla in due
Il token limitato non funziona sui repository personali di un altro. Quando la prova vi convince:
1. create un'organizzazione gratuita e invitate l'altro;
2. trasferite lì `moto-diario-test-dati` (**Settings → Transfer ownership**) e date a entrambi il permesso **Write**;
3. ognuno crea il proprio token scegliendo l'organizzazione come **Resource owner**;
4. nell'app: **Scollega**, poi **Collega** con l'organizzazione come proprietario.

## I file
| File | Cosa contiene |
|---|---|
| `index.html`, `style.css` | struttura e aspetto |
| `app.js` | pagine e pulsanti |
| `archivio.js` | salvataggio sul telefono |
| `github.js` | sincronizzazione |
| `giri.js`, `gpx/` | giri consigliati e tracce |
| `sw.js` | apertura senza rete |

## Da sapere
- Le foto dei documenti restano solo sul telefono che le ha caricate: tenetene una copia.
- Se modificate la stessa scheda insieme, resta l'ultima caricata; l'altra è nella cronologia di GitHub.
- Un file eliminato resta nella cronologia del repository.
- Non ci sono notifiche push: le scadenze si esportano nel calendario.

# HueFit

I colori giusti per ogni outfit, secondo le regole della sartoria italiana e inglese.

- **Web app**: pubblicata automaticamente su GitHub Pages a ogni modifica (installabile su iPhone e Android con «Aggiungi alla schermata Home»).
- **Android**: APK costruito dalla cartella `android/` (vedi `android/build.sh`).

## Sviluppo
```bash
npm install
npx vite          # anteprima locale
npm test          # test del motore dei colori (~4 minuti)
npx vite build    # build in dist/
```

Il codice di stile (tutte le regole) è in `src/engine/style.js`; il motore degli abbinamenti in `src/engine/outfit.js`.

# Kosárfonás kezdőknek – 5 perces bevezető videó

Mozgógrafikás, magyar felirattal és magyar narrációval készült bevezető a kosárfonás alapjairól (hossza 5:03).

## Fájlok

| Fájl | Mi ez |
| --- | --- |
| `kosarfonas-bevezeto.mp4` | A kész videó (1280×720, 20 kép/mp, H.264 + AAC, beégetett felirattal). |
| `index.html` + `narracio.mp3` | Interaktív változat: lejátszás/szünet, tekerés, fejezetek, felirat és hang ki/be. Az `index.html` és a `narracio.mp3` egy mappában legyen; a fájl böngészőben közvetlenül megnyitható. |
| `forgatokonyv.md` | A teljes narráció időbélyeggel, jelenetenként. |
| `forras/` | A videó előállításához használt szkriptek (szöveg, hanggenerálás, animáció, renderelés). |

## Tartalom

Mi a kosárfonás · az alapanyag (fűzvessző) · eszközök · a vessző előkészítése · a kosár részei (fenék, karó, fonó, perem, fül) · alapfonás · fenék · oldal felfonása · perem lezárása · fül · tippek kezdőknek · a nyolchetes terv.

A tartalom a kosárfonás kezdő tanfolyami tervhez igazodik (Kosárfonás kezdő tanfolyam és magyar anyaglista). Az állítások nagy része a tervből származik; a 80–100 cm-es vesszőhosszt a Hagyományok Háza „rusztikus gyümölcsös tálca" leírása említi. Az áztatás idejére szándékosan nem mond számot a videó: azt a mester útmutatása szerint kell megválasztani.

## Ismert korlátok

- A hang számítógéppel generált magyar beszéd (`espeak-ng`), ezért kissé gépies. Ha természetesebb hang kell, a `forgatokonyv.md` alapján bemondható vagy más magyar TTS-sel újragenerálható, a `forras/` szkriptjeivel a videó újrarenderelhető.
- A rajzok sematikusak; nem valódi fényképek vagy felvételek a mesterségről. A videó a magyar YouTube-videókat (V1–V8 a tervben) kiegészíti, nem helyettesíti.

## Újrarenderelés

A `forras/` szkriptjei (Python 3, `espeak-ng`, `ffmpeg`, Node.js + Playwright) egy munkamappában, a `build/` alkönyvtárba rendezve futtathatók: `gen_audio.py` (hang és időzítés), `build.py` (index.html összeállítása), `render.js` (MP4).

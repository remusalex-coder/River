# River Park Events — site

Site static (HTML / CSS / JS vanilla, fără build step) pentru sala de evenimente și hotelul
River Park Events din Drăgășani. Se poate găzdui gratuit pe Netlify, Vercel sau GitHub Pages.

Identitatea vizuală este tema **Obsidian & Champagne** — vezi [THEME.md](THEME.md) pentru
paletă, tipografie și regulile de contrast.

## Structura

```
index.html                 Pagina principală (#acasa #despre #sali #hotel #servicii #recenzii #contact)
confidentialitate.html     Politica de confidențialitate (GDPR)
termeni-si-conditii.html   Termeni și condiții
cookie-uri.html            Politica de cookie-uri
style.css                  Tot stilul (variabile în :root)
script.js                  Header sticky, meniu mobil, reveal, lightbox, validare formular, banner cookie
THEME.md                   Specificația temei vizuale
photo-*.jpg                Cele 7 fotografii originale
photo-*.webp               Aceleași fotografii în WebP (servite automat, cu fallback pe .jpg)
favicon.svg / .ico         Favicon
apple-touch-icon.png       Icon pentru iOS
robots.txt / sitemap.xml   SEO
```

## Rulare locală

Deschiderea directă a `index.html` merge, dar recomandat este un server local
(harta și `fetch` se comportă corect doar peste `http://`):

```bash
npx serve .
```

Sau, cu Python:

```bash
python -m http.server 8000
```

---

## 1. Conectarea formularului de contact (Formspree)

**Acesta este singurul pas care necesită un cont creat de tine.** Eu nu pot crea contul —
ar fi legat de emailul meu, nu de al tău, și cheia ar ajunge la mine, nu la tine.

Am ales **Formspree** pentru că nu are nevoie de backend, planul gratuit acoperă 50 de
mesaje pe lună (suficient pentru cereri de ofertă) și nu cere cod suplimentar în pagină.

### Ce ai de făcut

1. Intră pe [formspree.io](https://formspree.io) și creează un cont cu adresa de email
   pe care vrei să primești cererile de ofertă.
2. Apasă **+ New Form**, denumește-l de ex. „River Park — cereri ofertă".
3. Formspree îți afișează un endpoint de forma:
   ```
   https://formspree.io/f/abcdwxyz
   ```
   Partea `abcdwxyz` este cheia ta (ID-ul formularului).
4. Deschide `index.html`, caută linia (este în secțiunea Contact):
   ```html
   <form id="contact-form" class="form-card reveal" data-endpoint="https://formspree.io/f/XXXXXXX" novalidate>
   ```
5. Înlocuiește `XXXXXXX` cu ID-ul tău real:
   ```html
   <form id="contact-form" class="form-card reveal" data-endpoint="https://formspree.io/f/abcdwxyz" novalidate>
   ```
6. Salvează, încarcă site-ul și trimite un mesaj de test. **Primul mesaj trebuie confirmat**
   dintr-un email pe care Formspree ți-l trimite — până atunci mesajele nu ajung la tine.

Nu trebuie modificat nimic în `script.js` — el citește singur atributul `data-endpoint`.

### Până configurezi cheia

Formularul validează corect toate câmpurile, dar la trimitere afișează:

> „Formularul nu e conectat încă la un serviciu de email (vezi [DE COMPLETAT] în script.js).
> Între timp, sună la 0723 607 005."

Deci vizitatorii nu rămân fără cale de contact, dar **nu vei primi mesaje pe email**
până nu pui cheia.

### După conectare — actualizează și politica de confidențialitate

În `confidentialitate.html`, secțiunea 5, există marcajul:
`[DE COMPLETAT: numele serviciului folosit, ex. Formspree / EmailJS]`.
Înlocuiește-l cu **Formspree** (obligatoriu GDPR: trebuie declarat cine procesează datele).

---

## 2. Ce mai trebuie completat de tine

Toate marcajele apar în pagină într-o casetă roșie punctată, deci le vezi imediat.

| Ce | Unde | Detalii |
|---|---|---|
| **CUI / Nr. Reg. Com.** | `confidentialitate.html` §1, `termeni-si-conditii.html` §1 | Le-am lăsat neatinse, cum ai cerut |
| **Serviciul de formular** | `confidentialitate.html` §5 | Scrie „Formspree" după ce configurezi cheia |
| **Perioada de păstrare a datelor** | `confidentialitate.html` §6 | Sugestie: 3 ani de la ultimul contact |
| **Politica de anulare/avans** | `termeni-si-conditii.html` §4 | Doar dacă vrei să o publici |
| **Instrument de analiză** | `cookie-uri.html` §2 | Doar dacă adaugi Google Analytics |
| **Capacitatea sălilor** | `index.html`, cardurile Gold și Grand | Acum scrie „Capacitate: de verificat telefonic". Dă-mi numerele și le pun |
| **Poze cameră hotel** | secțiunea Hotel | Vezi mai jos |

### Poze cameră hotel

Secțiunea Hotel folosește în continuare `photo-venue-exterior.jpg` (exteriorul clădirii).
**Nu am adăugat nicio poză de cameră** — nu aveam una reală, iar una generică de stoc ar
induce în eroare clienții care rezervă cazare. Când ai 2–3 fotografii reale de cameră,
trimite-mi-le și le adaug (inclusiv în galerie).

### Domeniul

Înainte de publicare, înlocuiește `https://riverparkevents.ro/` cu domeniul real în:
`sitemap.xml`, `robots.txt` și eticheta `<link rel="canonical">` din `index.html`.

---

## 3. Fotografiile — limitare importantă de calitate

Cele 7 fotografii sunt exporturi de social media, la rezoluție mică:

| Fișier | Dimensiune reală |
|---|---|
| photo-sala-gold | 918 × 920 px |
| photo-dessert-table | 378 × 366 px |
| photo-floral-entrance | 378 × 366 px |
| photo-table-setting | 368 × 366 px |
| photo-venue-exterior | 368 × 366 px |
| photo-hall-dark-entrance | 366 × 366 px |
| photo-roses-outdoor | 366 × 366 px |

Pentru galerie și carduri sunt suficiente. Problema e **fundalul hero**, unde
`photo-floral-entrance.jpg` (378 px) se întinde pe toată lățimea ecranului — o mărire de
circa 5×. Am compensat cu un blur ușor și un gradient dens, ca imaginea să citească drept
textură atmosferică, nu ca fotografie pixelată.

**Dacă poți recupera originalele de la fotograf (ideal 2000 px+ pe latura mare), site-ul va
arăta considerabil mai bine.** După ce le pui în folder cu aceleași nume, scoate linia
`filter: blur(3px) saturate(1.12);` din regula `.hero::before` din `style.css` și
regenerează WebP-urile:

```bash
npx --yes sharp-cli -i "photo-*.jpg" -o . -f webp -q 82
```

## Optimizarea imaginilor

JPEG-urile originale sunt păstrate ca fallback; browserele moderne primesc automat WebP
prin `<picture>` și `image-set()`.

- JPEG: 332 KB → WebP: 179 KB (**−46%**)

## Deploy pe Netlify

**Drag & drop:** intră pe [app.netlify.com/drop](https://app.netlify.com/drop) și trage
folderul în pagină. Site-ul e live în câteva secunde.

**Cu Git (recomandat):** pune proiectul într-un repo GitHub → în Netlify *Add new site →
Import an existing project* → build command gol, publish directory `.` → Deploy.

Domeniu propriu: *Domain settings → Add a domain*. HTTPS se activează automat.

## Note tehnice

- **Animații:** doar Intersection Observer nativ, fără librării. Totul respectă `prefers-reduced-motion`.
- **Accesibilitate:** contrast verificat programatic pe randarea reală (0 eșecuri WCAG AA),
  focus vizibil pe toate cele 61 de elemente focusabile, `alt` pe toate imaginile,
  lightbox navigabil cu săgeți și Escape.
- **Responsive:** verificat la 375 px — fără scroll orizontal pe nicio secțiune.
- **SEO:** meta description și Open Graph pe fiecare pagină, date structurate JSON-LD
  (`EventVenue`) pe pagina principală, sitemap și robots.txt.

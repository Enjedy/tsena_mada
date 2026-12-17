# TSENA MADA — modifications à faire dans les pages non remplacées

Fichiers REMPLACÉS entièrement (copie-les dans ton projet) :
`src/App.js`, `src/index.css`, `src/config.js`, `src/constants.js`,
`src/services/{dataService,authService,listingService,moderationService}.js`,
`src/data/seedListings.js` (nouveau), `src/components/ListingCard.js`,
`src/pages/AdminPage.js` (nouveau), `public/sw.js`.

Ensuite, 7 petites retouches (quelques lignes chacune) :

## 1. VerifyPhoneScreen.js
- Ajouter `import { CONFIG } from '../config';`
- Remplacer l'indice du code :
  `<p className="auth-hint">Fitsapana: ampidiro isa 6, ohatra 123456.</p>`
  par
  `{CONFIG.smsProvider === 'demo' && <p className="auth-hint">Demo: code {CONFIG.demoCode}</p>}`
- Dans `createAccount`, ajouter l'avatar basé sur le vrai nom :
  `avatar: authService.buildAvatar(generatedName),`

## 2. HomeFeed.js
- Importer `Bell` depuis lucide-react et remplacer, dans le menu latéral, l'icône du lien
  « Fampahafantarana » : `<Search size={17} />` -> `<Bell size={17} />`.
- Supprimer la ligne `<p className="feed-safety">…</p>` (le message reste sur la page de détail).

## 3. SearchPage.js
- Filtres fermés par défaut sur mobile :
  `const [showFilters, setShowFilters] = useState(() => window.innerWidth >= 960);`

## 4. ListingDetailPage.js
- Début de `submitReport()` : un compte est obligatoire pour signaler.
  ```js
  if (!user) { setReported(false); navigate('/login'); return; }
  const result = dataService.reportListing(listing.id, user.id, reportReason);
  ```
  (et supprimer l'ancienne ligne `const result = …'visiteur'…`)

## 5. CreateListingPage.js
- `emptyForm` : ajouter `negotiable: false`.
- Validation du prix :
  `if (!form.negotiable && (form.price === '' || Number(form.price) < 0)) next.price = '…';`
- Sous le champ prix, ajouter :
  ```jsx
  <label className="rules-check">
    <input type="checkbox" checked={form.negotiable} onChange={(e) => setField('negotiable', e.target.checked)} />
    Vidiny ifanarakahana
  </label>
  ```
  et mettre `disabled={form.negotiable}` sur l'input du prix.
- `listingService.createListing({...form, …})` : ajouter `verified: Boolean(user?.verified),`
- `dataService.createRequest({ type: 'category', … })` (2 endroits) : ajouter `category: form.category,`
- Résumé final : remplacer `Number(form.price).toLocaleString('mg-MG')…` par
  `{form.negotiable ? 'Vidiny ifanarakahana' : `${groupDigits(form.price)} Ar`}`
  (importer `groupDigits` depuis `../constants`). Faire de même pour les prix des plans.

## 6. ProfilePage.js
- Supprimer les deux liens WhatsApp / Antso du bloc « Fifandraisana » (ils appelaient son propre numéro).
- Dans `saveProfile`, `createRequest({...})` : ajouter `category: newCategory,`
- Remplacer les `toLocaleString('mg-MG').replace(/,/g,' ')` par `groupDigits(...)`.

## 7. SellerProfilePage.js
- Dans `addReview`, passer l'identifiant de l'auteur et bloquer l'auto-notation :
  ```js
  if (user.id === sellerId) return;
  dataService.addReview({ sellerId, sellerName: seller.name, author: user.name, authorId: user.id, text, rating: Number(reviewRating), time: 'Vao mangana' });
  ```
- Le formulaire d'avis : `{tab === 'reviews' && user && user.id !== sellerId && (` …

## Après la copie
1. Vide les anciennes données : console du navigateur -> `localStorage.clear()` (nouveaux identifiants vendeur `user-<numéro>` et `seed-N`).
2. Connexion de test : n'importe quel numéro, code `123456`. Admin : `0340000000`.
3. `npm start`.

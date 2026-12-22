# TSENA MADA

Marketplace malagasy (React + Supabase) — gratuit.

## Stack (gratuit)
- Frontend: React (CRA) — déployable sur Cloudflare Pages / Netlify / Vercel
- Auth: Supabase Auth (email/password utilisé en interne) — **connexion par numéro de téléphone + mot de passe** (sans SMS, gratuit)
- Base de données: Supabase PostgreSQL
- Images: Supabase Storage

## Important (auth téléphone sans SMS)
- L'utilisateur saisit **numéro de téléphone + mot de passe** (pas d'email affiché).
- En arrière-plan, le numéro est converti en email interne Supabase, ex:
  - `0341234567` -> `261341234567@users.tsena-mada.app`
- Cela utilise Supabase Auth `email/password` (gratuit, pas de coût SMS).

### Réglage Supabase obligatoire
Dans Supabase Dashboard:
1. **Authentication > Providers > Email**
2. Désactiver **Confirm email** (OFF)  
   Sinon le compte restera en attente de confirmation.

## Installation locale
1. Installer les dépendances
   ```bash
   npm install
   ```
2. Créer un projet Supabase (gratuit) sur https://supabase.com
3. Dans Supabase > SQL Editor, exécuter le fichier `supabase/schema.sql`
4. Vérifier le bucket Storage `listing-images` (public)
5. Copier `.env.example` en `.env.local` puis renseigner :
   ```env
   REACT_APP_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
   REACT_APP_SUPABASE_ANON_KEY=YOUR_ANON_KEY
   ```
6. Lancer
   ```bash
   npm start
   ```

## Fonctionnalités
- Inscription / connexion / déconnexion (téléphone + mot de passe)
- Profil modifiable (nom, téléphone, ville)
- Publier une annonce (titre, description, prix Ar, ville, catégorie, photo)
- Liste des annonces depuis la base
- Recherche par titre + filtre catégorie/ville/prix
- Modifier / supprimer uniquement ses propres annonces (RLS)
- Images stockées dans Supabase Storage

## Déploiement (Cloudflare Pages / Vercel / Netlify)
- Build command: `npm run build`
- Output: `build`
- Variables d'environnement: `REACT_APP_SUPABASE_URL`, `REACT_APP_SUPABASE_ANON_KEY`

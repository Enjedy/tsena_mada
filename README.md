# TSENA MADA

Marketplace malagasy (React + Supabase) — gratuit.

## Stack (gratuit)
- Frontend: React (CRA) — déployable sur Cloudflare Pages / Netlify / Vercel
- Auth: Supabase Auth (email + mot de passe)
- Base de données: Supabase PostgreSQL
- Images: Supabase Storage

## Installation locale
1. Installer les dépendances
   ```bash
   npm install
   ```
2. Créer un projet Supabase (gratuit) sur https://supabase.com
3. Dans Supabase > SQL Editor, exécuter le fichier `supabase/schema.sql`
4. Dans Supabase > Storage, vérifier que le bucket `listing-images` existe (le SQL le crée). S'il n'existe pas, créez-le en Public.
5. Copier `.env.example` en `.env.local` puis renseigner :
   ```env
   REACT_APP_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
   REACT_APP_SUPABASE_ANON_KEY=YOUR_ANON_KEY
   ```
   (Supabase > Project Settings > API)
6. Lancer
   ```bash
   npm start
   ```

## Fonctionnalités
- Inscription / connexion / déconnexion (Supabase Auth)
- Profil modifiable (nom, téléphone, ville)
- Publier une annonce (titre, description, prix Ar, ville, catégorie, photo)
- Liste des annonces depuis la base (temps réel à la recharge)
- Recherche par titre + filtre catégorie/ville/prix
- Modifier / supprimer uniquement ses propres annonces (RLS Supabase)
- Images stockées dans Supabase Storage

## Déploiement (Cloudflare Pages)
- Build command: `npm run build`
- Output: `build`
- Variables d'environnement: `REACT_APP_SUPABASE_URL`, `REACT_APP_SUPABASE_ANON_KEY`

> Note: le champ `homepage` dans `package.json` est configuré pour GitHub Pages (`/tsena_mada`). Pour Cloudflare Pages/Netlify/Vercel, mettez `"homepage": "."` ou supprimez-le.

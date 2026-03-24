# POC Web - Matching Immobilier Tel Aviv

POC front-end premium et simple pour demonstrer:
- capture des criteres objectifs acheteur,
- calibration des preferences subjectives via images,
- scoring de compatibilite en pourcentage,
- explications (raisons + frictions),
- suggestion de pitch agent.

## Photos Tel Aviv libres

- Le POC utilise un catalogue de **50 photos Wikimedia Commons** :
  - `public/images/tel-aviv/manifest.json`
- L'UI affiche 12 photos a la fois pour garder une demo fluide.
- Chaque carte contient un lien `Source photo` vers la page Wikimedia (licence/auteur).

## Stack

- React + Vite
- Donnees locales statiques (pas de backend requis)

## Lancer en local

```bash
npm install
npm run dev
```

Puis ouvrir l'URL affichee (souvent `http://localhost:5173`).

## Script demo 2-3 minutes

1. **Ecran A - Profil acheteur (35s)**
   - choisir un preset persona,
   - valider budget/surface/quartier.
2. **Ecran B - Preferences visuelles (45s)**
   - faire 6 a 10 choix `J'aime` / `J'aime moins`.
3. **Ecran C - Top biens (45s)**
   - montrer le top 3 et le split score objectif/subjectif.
4. **Ecran D - Detail bien (45s)**
   - lire 3 raisons, 1-3 frictions,
   - conclure avec la suggestion de presentation agent.

## Partage par lien (rapide)

### Option 1 - Vercel (recommande)

1. pousser ce dossier sur GitHub,
2. importer le repo sur Vercel,
3. deploy en un clic (framework detecte automatiquement: Vite).
4. copier l'URL fournie par Vercel (ex: `https://ton-projet.vercel.app`) et l'envoyer.

### Option 2 - Netlify

1. Build command: `npm run build`
2. Publish directory: `dist`
3. deploy via drag-and-drop ou connexion repo.

## Pour la famille (sans terminal)

- Ton oncle/tes soeurs n'ont rien a installer.
- Ils ouvrent simplement le lien HTTPS dans Safari/Chrome sur mobile ou ordinateur.
- Si tu redeploies une nouvelle version, le meme lien continue de fonctionner.

## Scope volontairement limite (POC)

- pas d'authentification,
- pas de CRM,
- pas d'import live d'annonces,
- pas de backend obligatoire.

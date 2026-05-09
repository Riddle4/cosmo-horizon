# Cosmo Horizon

Plateforme interne de veille technologique, d'analyse prospective et de generation d'opportunites business pour Cosmo.

**Titre produit:** Cosmo Horizon  
**Sous-titre:** L'observatoire IA du futur.  
**Agent:** Spectra

## Stack

- Next.js 16, App Router, TypeScript
- Tailwind CSS avec composants internes type shadcn/ui
- Prisma ORM + PostgreSQL
- OpenAI Responses API côté serveur
- Compatible Render ou Vercel

## Installation

```bash
npm install
cp .env.example .env
```

Renseigner ensuite:

```bash
DATABASE_URL="postgresql://user:password@localhost:5432/cosmo_horizon?schema=public"
OPENAI_API_KEY="sk-proj..."
OPENAI_MODEL="gpt-5.1-mini"
APP_AUTH_TOKEN="un-long-secret"
```

Puis initialiser la base:

```bash
npx prisma migrate dev
npm run seed
npm run dev
```

L'application sera disponible sur [http://localhost:3000](http://localhost:3000).

## Fonctionnalités MVP

- Dashboard cockpit IA sombre avec Spectra
- Gestion des sources
- Collecte depuis URL ou ajout manuel
- Stockage des contenus
- Analyse IA structurée en JSON via OpenAI Responses API
- Création de tendances et liens vers contenus
- Génération d'opportunités adaptées à Cosmo
- Rapport hebdomadaire Markdown
- Pages de détail pour contenus, tendances, opportunités et rapports
- Authentification minimale via `APP_AUTH_TOKEN`

## Sécurité

`OPENAI_API_KEY` est utilisée uniquement côté serveur dans `lib/openai.ts` et les services appelés par server actions ou API routes. Elle n'est jamais exposée au client.

## Déploiement

### Render Blueprint

Le fichier `render.yaml` permet de créer le service web et la base PostgreSQL depuis Render.

1. Pousser le projet sur GitHub.
2. Dans Render, choisir **New > Blueprint**.
3. Sélectionner le repo GitHub.
4. Renseigner les variables secrètes:
   - `OPENAI_API_KEY`
   - `APP_BASE_URL`, par exemple `https://cosmo-horizon.onrender.com`
5. Render lancera:

```bash
npm install && npx prisma migrate deploy && npm run build
```

Puis:

```bash
npm run start
```

### Déploiement manuel

Pour Vercel ou Render sans Blueprint:

1. Créer une base PostgreSQL.
2. Ajouter les variables d'environnement.
3. Lancer `prisma migrate deploy` pendant le build ou en release command.
4. Utiliser `npm run build` puis `npm run start`.

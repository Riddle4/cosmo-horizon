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
OPENAI_MODEL="gpt-5-mini"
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

### Render + Neon

Le fichier `render.yaml` crée uniquement le service web Render. La base PostgreSQL peut être hébergée sur Neon avec une connection string fournie dans `DATABASE_URL`.

1. Créer un projet PostgreSQL dans Neon.
2. Copier la connection string Neon, idéalement avec SSL activé.
3. Dans Render, choisir **New > Blueprint**.
4. Sélectionner le repo GitHub.
5. Renseigner les variables secrètes:
   - `DATABASE_URL`, par exemple `postgresql://...neon.tech/cosmo_horizon?sslmode=require`
   - `OPENAI_API_KEY`
   - `APP_BASE_URL`, par exemple `https://cosmo-horizon.onrender.com`
6. Render lancera:

```bash
npm install && npx prisma migrate deploy && npm run build
```

Puis:

```bash
npm run start
```

### Déploiement manuel

Pour Vercel ou Render sans Blueprint:

1. Créer une base PostgreSQL, par exemple sur Neon.
2. Ajouter les variables d'environnement.
3. Lancer `prisma migrate deploy` pendant le build ou en release command.
4. Utiliser `npm run build` puis `npm run start`.

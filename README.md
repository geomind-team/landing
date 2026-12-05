# GeoMind landing

The public GeoMind page: what the product does, how it works, the agents, the GEMINI digital
twin, and a link to the app. One page, React 19 and Vite, plain CSS that follows the visitor's
light or dark setting. All copy comes from the project's own READMEs (`src/content.ts`).

## Develop

```bash
npm install
npm run dev        # http://localhost:3000
npm run lint && npm run typecheck && npm run build
```

`VITE_APP_URL` (default `https://geomind.team`) is the "Open the app" link; see `.env.example`.

## Build and deploy

```bash
docker build --secret id=env,src=.env -t geomind-landing:latest .
docker compose up -d
```

`compose.yml` serves the nginx image through the external Traefik network on `LANDING_HOST`
(set it in `.env`; `geomind.team` itself is the app). Create the `traefik` network first.

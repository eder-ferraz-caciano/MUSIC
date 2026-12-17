# Master Strings

App web estático para estudo de violão/guitarra, em português.

- **Dicionário de acordes** com diagramas, busca, categorias e áudio.
- **Progressões harmônicas** (pop, blues, jazz, brasileira, modal…) com padrões de ritmo e tempo.
- **Lições**: notas no braço, acordes CAGED e escalas transponíveis, com fretboard animado.
- Progresso salvo no navegador (`localStorage`).

## Stack

Vue 3 · TypeScript · Vite · Tailwind CSS 4 · Pinia · Vue Router · Tone.js

## Uso

```bash
npm install
npm run dev      # desenvolvimento
npm run build    # typecheck + build de produção em dist/
npm run preview  # serve o build
```

## Deploy

Cada push na `main` publica no GitHub Pages via `.github/workflows/deploy.yml`.

Convenções de código: ver [`CLAUDE.md`](CLAUDE.md).

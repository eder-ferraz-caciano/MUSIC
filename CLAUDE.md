# CLAUDE.md — Master Strings (MUSIC)

App estático Vue 3 + TypeScript + Vite + Tailwind 4 para estudo de violão
(dicionário de acordes, progressões, escalas, fretboard, áudio Tone.js).
Deploy: GitHub Pages via `.github/workflows/deploy.yml` (hash router, `base: './'`).

## Comandos
- `npm run dev` — servidor de desenvolvimento
- `npm run build` — typecheck (vue-tsc) + build
- `npm run lint` / `npm run test` — devem passar antes de qualquer commit

## Organização (por assunto)
- `src/theory/`     — teoria musical pura (notas, afinação, transposição). Sem Vue.
- `src/data/`       — conteúdo musical estático (acordes, progressões, ritmos). Sem cores/classes de UI.
- `src/ui/`         — tema de categorias, mapas de classes Tailwind.
- `src/composables/`— lógica reativa reutilizável (playback, filtros).
- `src/components/` — componentes visuais pequenos; `src/views/` só compõe.
- `src/utils/audio.ts` — único ponto de acesso ao Tone.js.

## Convenções
- Uma fonte única para notas/afinação: nunca redeclarar `['C','C#',…]` ou afinação.
- Blocos agrupados em regions: `// #region Nome` … `// #endregion` (no template: `<!-- #region -->`).
- Comentários curtos, em português, dizendo a utilidade do bloco — não o óbvio.
- Indentação de 4 espaços em todo o projeto; formatação via Prettier/ESLint, sem exceções.
- Sem `any`; tipos de domínio (`NoteName`, `ChordId`…) em vez de `string` solto.
- Componentes acima de ~200 linhas devem ser divididos.
- Sem back-end; se surgir, só consultas, sem camada de models.
- Lógica nova em `theory/` ou `composables/` vem com teste Vitest.
- Não commitar `dist/`, logs ou lockfiles de outro gerenciador (usar npm).

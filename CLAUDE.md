# CLAUDE.md — Master Strings (MUSIC)

App estático Vue 3 + TypeScript + Vite + Tailwind 4 para estudo de violão
(dicionário de acordes, progressões, escalas, fretboard, áudio Tone.js).
Deploy: GitHub Pages via `.github/workflows/deploy.yml` (hash router, `base: './'`).

## Comandos

- `npm run dev` — servidor de desenvolvimento
- `npm run build` — typecheck (vue-tsc) + build
- `npm run lint` / `npm run test` — devem passar antes de qualquer commit

## Organização (por assunto) — padrão da skill `padrao-frontend`

- `src/modulos/<assunto>/` — telas, `componentes/` locais, `<assunto>.estado.ts`, `<assunto>.tipos.ts`.
  Assuntos previstos: `dicionario`, `licoes`, `painel`, `boas-vindas`.
- `src/componentes/` — componentes globais reutilizáveis (Fretboard, DiagramaAcorde, MenuTopo, botões, cartões).
  Usado em 2+ assuntos → sobe para cá. Reutilizar antes de criar.
- `src/compartilhado/teoria/` — teoria musical pura (notas, afinação, tons no braço). Sem Vue.
- `src/compartilhado/audio.ts` — único ponto de acesso ao Tone.js.
- `src/data/` — conteúdo musical estático; sem cores/classes de UI.
- Rota espelha o caminho da tela: `modulos/licoes/escalas/` → `/licoes/escalas`.
- Estado atual (em migração, fase 4): telas ainda em `src/views/`, componentes em `src/components/`,
  áudio em `src/utils/audio.ts`. Código novo já segue o padrão acima.

## Estilo

- Template limpo: uma classe semântica por elemento (`class="cartao-acorde"`, BEM leve), sem listas de utilitários.
- Estilo no `<style scoped>` com `@apply` do Tailwind, dentro de `/* #region */` e com comentário curto de utilidade.
- Nome descreve o que é, não a aparência. Cores/espaçamentos de tema em CSS custom properties globais.

## Convenções

- Uma fonte única para notas/afinação: nunca redeclarar `['C','C#',…]` ou afinação.
- Blocos agrupados em regions: `// #region Nome` … `// #endregion` (no template: `<!-- #region -->`).
- Comentários curtos, em português, dizendo a utilidade do bloco — não o óbvio.
- Indentação de 4 espaços em todo o projeto; formatação via Prettier/ESLint, sem exceções.
- Sem `any`; tipos de domínio (`NoteName`, `ChordId`…) em vez de `string` solto.
- Componentes acima de ~200 linhas devem ser divididos.
- Sem back-end; se surgir, só consultas, sem camada de models.
- Lógica nova em `compartilhado/` ou nos estados dos módulos vem com teste Vitest (em `tests/`, espelhando `src/`).
- Não commitar `dist/`, logs ou lockfiles de outro gerenciador (usar npm).

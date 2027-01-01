# Music

App web estático para estudo de violão/guitarra, em português.

- **Dicionário de acordes** com diagramas, busca, categorias e áudio.
- **Formas no braço**: CAGED, pestanas, tríades, drop 2 e drop 3, arpejos e escalas em qualquer tom, no alcance do violão ou da guitarra.
- **Progressões harmônicas** (pop, blues, jazz, brasileira, modal…) em qualquer uma das levadas, com BPM e ritmo ajustáveis sem parar.
- **Lições**: notas no braço, acordes CAGED e escalas transponíveis, com fretboard animado.
- Progresso salvo no navegador (`localStorage`), com cópia em arquivo para trocar de aparelho (tela Evolução).

## Preferência da banda

A banda começa ligada. A escolha do aluno fica na chave `music-site-banda` do `localStorage`
(`{ ligada, introduzir }`), **uma só para todas as levadas** de Ritmos e para as progressões do Dicionário:
desligou numa, fica desligada em todas até ele religar. `introduzir` (desligado por padrão) segura a entrada
da banda por 2 voltas da progressão. O acompanhamento de Músicas não usa essa chave.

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

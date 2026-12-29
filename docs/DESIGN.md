# Design — Music

> **24/12/2026:** a direção "Palco" (roxo) foi substituída pela identidade **"Music"**. As seções abaixo de
> "Histórico" descrevem a versão anterior e ficam como registro.

## Identidade "Music"

- **Conceito:** noite de violão entre amigos — madeira escura, tinta creme, cordas de bronze, caderno de cifras.
- **Cor:** `fundo #120e0b`; superfícies `#1b1612 / #251e18 / #31281f`; texto creme `#f3e9d8`.
  Ação única: **laranja-sol** `#ff6a3d` com texto `tinta #1d1712` (6.9:1). "Soando agora": **bronze** `#e8b04b`.
  Dados (categorias, escalas): seis tons de terra (`barro, ocre, mata, rio, ameixa, pedra`) mapeados de cada
  matiz antigo em `TOM_DO_MATIZ` — sem arco-íris.
- **Tipografia (empacotada, OFL):** `Music Display` (Red Hat Display Black, títulos apertados),
  `Music Texto` (Red Hat Text), `Music Serifa` (Noto Serif Itálico — a voz do professor: saudações, títulos
  de folha) e `Music Mono` (Source Code Pro — números, cifras). Ver `public/fontes/LEIAME.md`.
- **Assinaturas gráficas:** a roseta cortada por seis cordas (`LogoMusic.vue`, favicon); as seis cordas como
  filete sob títulos e fundo da capa; a **folha de caderno** (`Cartao variante="papel"`, `PlanoDoDia`) com
  pautas e margem laranja para o que é do aluno.
- **Forma:** raios secos (8/12/16 px); botão primário com sombra "tecla" que afunda ao pressionar.
- **Movimento:** `--ease-corda` (mola curta) e `animate-vibrar` — elementos vibram como corda; respeita
  `prefers-reduced-motion`.
- **Voz:** amigo mais velho que toca bem — direto, sem infantilizar ("Como a gente te chama?").

## Histórico — direção "Palco"


Direção visual **"Palco"**: um palco escuro com uma única luz de marca (violeta) e um holofote (âmbar) para o
que está soando agora. O conteúdo musical (diagramas, braço, categorias) é o protagonista; a interface recua.

## 1. Diagnóstico da UI anterior

Screenshots em `docs/screenshots/antes/` (desktop 1280×800 e mobile 375×812).

| Tema                | Problema                                                                                                                                                                         |
| ------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Identidade          | Cada seção tinha seu acento: roxo (menu, dicionário), verde (intro, acordes abertos), âmbar (CAGED), lima (escalas), gradiente roxo→azul (títulos, CTA). Nenhuma cor "da marca". |
| Hierarquia          | Cabeçalhos de página diferentes em cada tela: título em gradiente (Intro), emoji + título (Acordes), título simples (Escalas), h2 cinza (Painel).                                |
| Tipografia          | Sem escala definida: `text-5xl` no mobile quebra o título em 4 linhas; muitos textos de 9–11px.                                                                                  |
| Contraste           | Legendas `zinc-500/600` sobre `zinc-900` (≈3:1) — abaixo do AA (4.5:1) para texto pequeno.                                                                                       |
| Espaçamento/largura | Dicionário com `max-w-[1600px]`, lições com `w-[85%]`, painel com outra medida; paddings diferentes por tela.                                                                    |
| Formas              | Raios `lg`, `xl`, `2xl`, `3xl` misturados; bordas e fundos de cartão diferentes em cada tela.                                                                                    |
| Estados             | Hover inconsistente; foco só global; estado vazio sem ícone/ação; carregamento de áudio sem indicação.                                                                           |
| Mobile              | Duas barras fixas + menu ocupam ~200px no Dicionário; seletor de timbre flutuante cobre conteúdo.                                                                                |

## 2. Fundamentos (tokens)

Definidos em `src/estilos/principal.css` dentro de `@theme`, viram utilitários Tailwind (`bg-superficie-1`,
`text-texto-2`, `rounded-cartao`, `shadow-marca`, `text-titulo`…) usados via `@apply` nos componentes.

### Cores

| Token                                    | Valor                             | Uso                                                                                                                                                                             |
| ---------------------------------------- | --------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `fundo`                                  | `#0b0a12`                         | Fundo do app (tinta levemente arroxeada, não cinza puro)                                                                                                                        |
| `superficie-1` / `-2` / `-3`             | `#13121c` / `#1b1a26` / `#252334` | Camadas: cartão → controle → hover/ativo                                                                                                                                        |
| `borda` / `borda-forte`                  | branco 8% / 16%                   | Divisórias e contornos                                                                                                                                                          |
| `texto` / `texto-2` / `texto-3`          | `#f4f3f8` / `#b4b2c5` / `#8f8ca3` | Principal / secundário / legenda (todos ≥ 4.5:1 sobre `superficie-1`)                                                                                                           |
| `marca` / `marca-clara` / `marca-escura` | violet 500 / 400 / 600            | Única cor de ação. Fundo de botão primário = `marca-escura` (branco 5.7:1); texto violeta = `marca-clara` (≥ 5.6:1); `marca` só em bordas/brilhos (4.2:1, não serve para texto) |
| `destaque`                               | amber 400                         | "Tocando agora", dicas                                                                                                                                                          |
| `sucesso`                                | emerald 400                       | Concluído                                                                                                                                                                       |

Os **matizes de dados** (categorias de acordes/progressões, cor de cada escala) continuam existindo, mas só como
acento pontual (marca lateral, etiqueta, botão selecionado) — nunca como cor de fundo de seção.

### Tipografia

Fonte do sistema (sem download externo). Números com `tabular-nums`. Escala:

| Token         | Tamanho / altura                        | Uso                                    |
| ------------- | --------------------------------------- | -------------------------------------- |
| `display`     | 2.25rem / 1.1 (mobile 1.75rem)          | Título de página                       |
| `titulo`      | 1.25rem / 1.3                           | Título de seção/cartão principal       |
| `subtitulo`   | 1rem / 1.4, semibold                    | Título de cartão                       |
| `corpo`       | 0.9375rem / 1.6                         | Texto corrido                          |
| `legenda`     | 0.75rem / 1.4                           | Rótulos, metadados (mínimo de tamanho) |
| `sobretitulo` | 0.6875rem, maiúsculas, `tracking-wider` | Rótulo acima de títulos e grupos       |

### Espaço, forma e profundidade

- Base de 4px. Contêiner: `max-w-6xl` (telas de leitura) ou `max-w-7xl` (Dicionário), `px-4 sm:px-6 lg:px-8`.
- Ritmo vertical: `gap-10` entre seções no desktop, `gap-8` no mobile.
- Raios: `controle` 10px (botões, campos, pílulas quadradas), `cartao` 16px, `painel` 20px, pílula `full`.
- Sombras: `elevada` (popovers, painel flutuante) e `marca` (brilho violeta sutil no item primário/ativo).

### Movimento

- Transições de 150ms com `ease-suave` em cor, borda, sombra e transform.
- Cartões interativos sobem 2px no hover; botões encolhem para 98% ao pressionar.
- "Tocando" usa anel âmbar com pulso suave.
- Tudo respeita `prefers-reduced-motion: reduce` (sem transform/animação).

### Foco e acessibilidade

- Anel de foco `2px marca-clara` com `offset 2px` em todos os controles (`:focus-visible`).
- Alvos de toque ≥ 36px no mobile; texto mínimo 12px; contraste AA.
- Contrastes medidos (WCAG): `texto` 16.8:1, `texto-2` 8.9:1, `texto-3` 5.7:1 sobre `superficie-1`
  (4.7:1 no pior caso, `superficie-3`); `marca-clara` 6.8:1; branco sobre `marca-escura` 5.7:1.

## 3. Componentes globais (`src/componentes/`)

| Componente                                            | Papel                                                                                  |
| ----------------------------------------------------- | -------------------------------------------------------------------------------------- |
| `Pagina`                                              | Layout padrão: menu + contêiner com largura `leitura` ou `ampla`                       |
| `CabecalhoPagina`                                     | Sobretítulo, título `display`, descrição e slot de ações — igual em todas as telas     |
| `Cartao`                                              | Superfície padrão (`padrao`, `destaque`, `interativo`), com título/subtítulo opcionais |
| `Botao`                                               | `primario` / `secundario` / `fantasma`, tamanhos `sm` / `md`, ícone por slot           |
| `Abas`                                                | Abas em pílula, genéricas (`role="tablist"`)                                           |
| `EstadoVazio`                                         | Ícone + título + texto para listas vazias                                              |
| `FiltroCategorias`, `EtiquetaCategoria`, `BotaoMatiz` | Já existentes, alinhados aos tokens                                                    |

## 4. Regras de uso

1. Ação principal = `Botao primario` (violeta). Há no máximo uma por área.
2. Cor de dado (matiz) só em marcas, etiquetas e seleção — o resto usa tokens neutros.
3. Toda tela começa com `CabecalhoPagina` dentro de `Pagina`.
4. Nada de valores soltos (`text-[10px]`, `bg-zinc-900`) em código novo: use os tokens.

## 5. Resultado

- Screenshots depois: `docs/screenshots/depois/` (mesmas telas e tamanhos do diagnóstico).
- Auditoria automática de contraste (472 textos visíveis nas 6 telas): nenhum abaixo do AA.
- Mobile 375px: nenhuma tela com rolagem horizontal fora das áreas roláveis (braço, chips).
- No celular a navegação principal vira barra inferior; o seletor de timbre fica acima dela.

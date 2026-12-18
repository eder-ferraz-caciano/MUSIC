# Roadmap — Master Strings v2

Objetivo: sair de "dicionário bonito" para um **app de aprendizado** — o aluno ouve, toca,
é testado e recebe retorno. Tudo continua estático (sem back-end), offline-friendly e no padrão do `CLAUDE.md`.

## Diagnóstico de produto (pós tema Palco)

| Problema                                                               | Efeito no aluno                                             |
| ---------------------------------------------------------------------- | ----------------------------------------------------------- |
| Só conteúdo passivo (ler e clicar para ouvir)                          | Não há prática ativa nem retorno; não se sabe se aprendeu   |
| Barra de ritmo críptica (Bloco/Strum/0.75×) fixa no topo do Dicionário | Iniciante não entende; ocupa espaço em todas as rolagens    |
| Dicionário = parede de 172 cartões                                     | Difícil achar e comparar; sem ver o acorde no braço inteiro |
| Escalas abre com formulário longo; acento verde-lima fora do tema      | Demora para "ver algo"; identidade inconsistente            |
| Pílula de timbre flutuante sobrepõe conteúdo no celular                | Esconde botões e diagramas                                  |
| Sem ferramentas do dia a dia (afinador, metrônomo)                     | O aluno sai do app para praticar                            |
| Progresso = 3 checkboxes                                               | Sem motivação de retorno (sequência, metas)                 |

## Matriz impacto × esforço

| Ideia                                                          | Impacto | Esforço | Viável estático?                    |
| -------------------------------------------------------------- | ------- | ------- | ----------------------------------- |
| Afinador pelo microfone (autocorrelação Web Audio)             | Alto    | Médio   | Sim (getUserMedia, HTTPS no Pages)  |
| Metrônomo preciso (Tone.Transport)                             | Alto    | Baixo   | Sim                                 |
| Quiz no braço ("ache o Dó") com pontuação                      | Alto    | Baixo   | Sim                                 |
| Treino de ouvido (intervalos / maior×menor)                    | Alto    | Médio   | Sim                                 |
| Sequência diária (streak) + histórico de acertos               | Médio   | Baixo   | Sim (localStorage)                  |
| Ritmo do Dicionário em painel "Como tocar" com nomes didáticos | Médio   | Baixo   | Sim                                 |
| Timbre dentro do menu (sem pílula flutuante)                   | Médio   | Baixo   | Sim                                 |
| Escalas: braço primeiro, seletores compactos, acento do tema   | Médio   | Baixo   | Sim                                 |
| Acorde no braço inteiro + transposição/capo                    | Alto    | Médio   | Sim                                 |
| Montar a própria progressão (e salvar)                         | Alto    | Médio   | Sim                                 |
| Detecção de acorde tocado (chroma) para feedback               | Alto    | Alto    | Sim, mas impreciso — fase posterior |
| Repetição espaçada dos itens errados                           | Médio   | Médio   | Sim                                 |
| Modo canhoto                                                   | Médio   | Baixo   | Sim (espelhar braço/diagramas)      |
| PWA offline (samples em cache)                                 | Médio   | Médio   | Sim (vite-plugin-pwa)               |
| Atalhos de teclado (espaço toca, ←/→ navega)                   | Baixo   | Baixo   | Sim                                 |

## Entregas

### Entrega 1 — Clareza e identidade (rápido, toca todas as telas)

- Timbre vai para o menu (popover), fim da pílula flutuante.
- Dicionário: ritmo e andamento num controle "Como tocar" com nomes e descrição didáticos, fora da barra fixa.
- Escalas: braço visível já na abertura; seletores compactos; acento verde-lima substituído pelo tema.
- Tela inicial/Painel com chamada clara para "Praticar".

### Entrega 2 — Ferramentas de prática (`/praticar/afinador`, `/praticar/metronomo`)

- Afinador cromático pelo microfone: nota, corda mais próxima e ponteiro em cents; estados sem permissão/sem microfone.
- Metrônomo: BPM (40–220), toque para marcar o tempo (tap tempo), compasso 2/4–6/8, tempo forte acentuado, atalho espaço.
- Detecção de altura em `compartilhado/` pura e testada.

### Entrega 3 — Treino ativo (`/praticar/treino`)

- Quiz no braço: "toque o Dó na 5ª corda" — acerto/erro com som e destaque, pontuação e sequência.
- Treino de ouvido: ouvir intervalo ou acorde maior/menor e escolher a resposta.
- Estatísticas e streak diário salvos localmente; resumo no Painel.

### Entrega 4 — Dicionário 2.0

- Acorde selecionado também no braço inteiro (todas as posições das notas).
- Transposição e capo; busca por notas ("C E G").
- Montador de progressão próprio com salvar/tocar.

### Entrega 5 — Didática e retenção

- Lições com exercícios embutidos ao fim de cada módulo (usando o motor da Entrega 3).
- Repetição espaçada dos itens errados; metas diárias.

### Entrega 6 — Plataforma

- PWA offline, modo canhoto, atalhos de teclado, preferências (notação Dó/C).
- Experimental: reconhecimento do acorde tocado pelo microfone.

## Ordem de execução

Entregas 1 → 2 → 3, depois validação com o usuário antes de seguir para 4–6.

---

# Fase 3 — Aprender tocando (branch `feat/aprender-tocando`)

Objetivo: um adolescente iniciante **toca a primeira música em 7 dias**, não só consulta teoria.

| Entrega                                           | Impacto | Esforço | Notas                                                                                                                                                                                        |
| ------------------------------------------------- | ------- | ------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 7. Músicas com cifra sincronizada (`/musicas`)    | Alto    | Médio   | Repertório só de domínio público ou composições próprias; acorde atual + próximo, metrônomo, batida sugerida, 50/75/100%, loop de trecho, rolagem automática, mini-diagrama                  |
| 8. Reconhecimento de acorde pelo microfone (beta) | Alto    | Alto    | FFT → cromagrama → comparação com modelos; "Toque um G" (acerto + notas faltando) e modo música que avança ao acertar; testado com sinais sintéticos                                         |
| 9. Trilha de iniciante gamificada (Painel)        | Alto    | Médio   | 7 dias de 5–10 min: postura/afinação, Em-Am-G-C-D, troca cronometrada com recorde, batidas guiadas, primeira música; XP, níveis, conquistas, sequência, "você já sabe N acordes e M músicas" |
| 10. Animações didáticas                           | Médio   | Baixo   | Dedos entrando no acorde em ordem com número; mão direita (↓↑) no tempo; respeita `prefers-reduced-motion`                                                                                   |

Riscos: precisão do reconhecimento com violão real e ruído (por isso "beta" e tolerância calibrada); latência do microfone em celulares.


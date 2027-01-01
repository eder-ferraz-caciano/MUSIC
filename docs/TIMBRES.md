# Timbres por tela

Todo som do app sai de dois arquivos em `src/compartilhado/`:

- `audio.ts`: instrumentos, sempre com as gravações de `public/samples` (nylon, aço, guitarra e piano; a distorcida é a guitarra gravada com distorção).
  A bateria e o baixo da banda também saem daqui; `banda.ts` só diz o que tocar em cada tempo, e `bateria.ts`, qual peça e em que volume.
- `metronomo.ts`: clique.

O teste `tests/compartilhado/som-central.test.ts` falha se qualquer outro arquivo tocar som por conta própria.

## Regra

1. O som escolhido pelo aluno vale em **todas** as telas e fica salvo (`music-site-preferencias`).
2. A escolha fica **à vista** em toda tela que toca, com os mesmos cinco sons (`SeletorTimbre.vue`), além do menu Ajustes. Escolher em qualquer lugar muda no app inteiro.
3. Só a lição de Guitarra abre em outro som, a distorção (`useTimbreDaTela`). Se o aluno escolher outro, a escolha dele vence.
4. Em Ritmos, o som típico do estilo traz "do estilo".

## Tela × timbre

"Aluno" = timbre escolhido nos Ajustes.

| Tela ou som | Antes | Depois |
|---|---|---|
| Trilha (primeiro som, acorde) | Aluno | Aluno |
| Lições: introdução, acordes, escalas | Aluno, reaplicado por cada tela | Aluno |
| Lições: exercícios de nota e de ouvido | Aluno | Aluno |
| Lição de Guitarra (power chords, riffs, bends) | Distorcida | Distorcida |
| Músicas (acompanhamento) | Aluno | Aluno |
| Ritmos (violão e acordes da progressão) | **Timbre do estilo, ignorando o do aluno** | Aluno, com os cinco sons para escolher |
| Dicionário: acordes, prévia do ataque, painel | Aluno | Aluno |
| Dicionário: Braço (acordes, arpejos, escalas) | Aluno | Aluno |
| Dicionário: progressões e Minha | Aluno | Aluno |
| Praticar: notas no braço, treino de ouvido | Aluno | Aluno |
| Afinador: cordas de referência | Aluno | Aluno |
| Reconhecedor e afinador pelo microfone | Só escutam | Só escutam |
| Baixo da banda | **Oscilador** | Guitarra gravada, uma oitava abaixo |
| Bateria da banda | **Sintetizada** | Gravada (Virtuosity Drums, CC0) |
| Metrônomo | Clique sintetizado | Clique sintetizado (não é instrumento) |
| Gravação que não carrega | **FluidR3 (som antigo) até recarregar a página** | Mesma gravação em AAC; se também falhar, aviso e nova tentativa no próximo toque |

## Afinação das gravações

As gravações de nylon, aço e guitarra vieram com notas vizinhas até 30 cents distantes entre si. O desafino de cada uma
está medido em `samples.afinacao.ts`, e `audio.ts` o corrige ao carregar, sem mexer nos arquivos. Gravação nova precisa
de medida nova: `samples.test.ts` falha se faltar. O piano fica como veio, porque a leve subida no agudo é a afinação
normal do instrumento.

## Peças da bateria

| Peça | Onde entra |
|---|---|
| Bumbo, caixa e chimbal | Todas as levadas que não estão abaixo |
| Aro | Bossa nova, samba, pagode, MPB, reggae e balada dedilhada |
| Chimbal aberto | Xote, forró e baião, no lugar do triângulo |
| Condução | Blues shuffle e valsa dedilhada |

Cada peça tem duas gravações, leve e forte. Toms, pratos de ataque e rimshot foram baixados, mas nenhuma levada os usa, então não são servidos.

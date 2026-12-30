# Timbres por tela

Todo som do app sai de dois arquivos em `src/compartilhado/`:

- `audio.ts`: instrumentos, sempre com as gravações de `public/samples` (nylon, aço, guitarra e piano; a distorcida é a guitarra gravada com distorção).
  A bateria e o baixo da banda também saem daqui; `banda.ts` só diz o que tocar em cada tempo, e `bateria.ts`, qual peça e em que volume.
- `metronomo.ts`: clique.

O teste `tests/compartilhado/som-central.test.ts` falha se qualquer outro arquivo tocar som por conta própria.

## Regra

1. O timbre do aluno (Ajustes, salvo em `music-site-preferencias`) vale em **todas** as telas.
2. Uma tela só troca de timbre, enquanto estiver aberta, por `useTimbreDaTela` (`timbre.ts`):
   - Lição de Guitarra: distorção, porque é o assunto da lição.
   - Ritmos: quando o aluno escolhe outro ali. O botão do timbre típico traz "do estilo".
3. Escolher nos Ajustes vence a troca da tela.

## Tela × timbre

"Aluno" = timbre escolhido nos Ajustes.

| Tela ou som | Antes | Depois |
|---|---|---|
| Trilha (primeiro som, acorde) | Aluno | Aluno |
| Lições: introdução, acordes, escalas | Aluno, reaplicado por cada tela | Aluno |
| Lições: exercícios de nota e de ouvido | Aluno | Aluno |
| Lição de Guitarra (power chords, riffs, bends) | Distorcida | Distorcida |
| Músicas (acompanhamento) | Aluno | Aluno |
| Ritmos (violão e acordes da progressão) | **Timbre do estilo, ignorando o do aluno** | Aluno; outro só se ele escolher ali, agora também distorcida e piano |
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

## Peças da bateria

| Peça | Onde entra |
|---|---|
| Bumbo, caixa e chimbal | Todas as levadas que não estão abaixo |
| Aro | Bossa nova, samba, pagode, MPB, reggae e balada dedilhada |
| Chimbal aberto | Xote, forró e baião, no lugar do triângulo |
| Condução | Blues shuffle e valsa dedilhada |

Cada peça tem duas gravações, leve e forte. Toms, pratos de ataque e rimshot foram baixados, mas nenhuma levada os usa, então não são servidos.

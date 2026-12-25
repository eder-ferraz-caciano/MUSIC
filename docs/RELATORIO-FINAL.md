# Relatório final: Roda

## O que o app faz

O Roda é uma escola de violão e guitarra. É estático: roda no navegador, sem back-end e sem cadastro, e fica publicado no GitHub Pages.

- **Boas-vindas e diagnóstico:** o aluno escolhe instrumento e timbre e diz até onde já chegou. Os dias anteriores ao ponto de partida ficam como pulados.
- **Trilha de 7 dias, uma para cada instrumento:**
  - violão: Em e Am com a primeira batida; G; A, D e E (com o E opcional); ritmo medido; ensaio; e a primeira música;
  - guitarra: power chords, palm mute, ritmo medido e a mesma música tocada com power chords.
- **Plano de hoje:** sugere aquecer, aprender e tocar. O bloco Tocar só usa acordes e técnicas de dias já concluídos.
- **Músicas:** cifra, acorde da vez e próximo acorde, que viram power chords na guitarra.
- **Mais seções:** Lições (Introdução, Acordes, Escalas e, para quem escolheu guitarra, Guitarra), Dicionário de acordes, Praticar (treino, afinador, metrônomo) e Evolução (calendário, trocas e ritmo).
- **Mão ilustrada:** desenhada sobre o braço na mesma orientação do diagrama. Ilustrações próprias de postura, palheta, palm mute e bend.
- **Canhoto:** diagramas, mão, ilustrações e textos espelham.
- **Também:** PWA, aviso quando o navegador não deixa salvar e link "Pular para o conteúdo".

## Histórico das notas (QA às cegas)

| Rodada | Nota | Situação |
|---|---|---|
| r1 | 7 | primeira avaliação |
| r2 | 8 | |
| r3 | 8,5 | 1 ALTO (a música da guitarra mostrava acordes de violão) |
| r4 | 8,8 | sem ALTO |
| r5 | 9,1 | meta batida; 1 MÉDIO (timbre) |
| r6 (confirmação) | 8,0 | 3 MÉDIOS, corrigidos em `30ba80d` |
| r7 (confirmação) | 8,5 | 1 ALTO (plano do Dia 3 pedia G5), corrigido em `3d7c8da` |
| r8 (confirmação) | 8,5 | 0 CRÍTICO, 0 ALTO; 1 MÉDIO (timbre de violão no perfil guitarra), corrigido no último commit |

As rodadas r6 a r8 testaram o app a fundo, por isso as notas ficaram abaixo da r5. Cada rodada confirmou que as correções da anterior funcionaram. A correção do MÉDIO da r8 tem teste automático, mas nenhuma rodada às cegas a conferiu.

Os relatórios estão em `docs/qa/` (fora do controle de versão) e os prints de antes e depois em `docs/screenshots/roda/`.

## Qualidade

- 383 testes Vitest, typecheck com vue-tsc, ESLint e Prettier limpos, build de produção sem erros.
- Os testes cobrem, entre outros:
  - o plano de cada dia das duas trilhas (só o que já foi ensinado);
  - a música adaptada ao instrumento;
  - o timbre salvo e restaurado;
  - a mão: geometria, espelho no canhoto e dedos que não se cruzam;
  - o nome longo cortado no espaço;
  - o passo opcional do Dia 4.

## O que não foi testado

- **Microfone:** "Escutar meu violão" e "Escutar minha guitarra", avançar quando o aluno toca certo, afinador e bend. O navegador usado no QA bloqueia o microfone.
- **Som real:** timbres, acompanhamento, banda e metrônomo foram conferidos só pelos rótulos, não pelo ouvido.
- **Uso offline:** o service worker é gerado e servido com HTTP 200, mas o navegador usado no QA não o registra. Falta testar a instalação e o uso sem internet num navegador comum.
- **Trechos que o QA não percorreu até o fim:** os Dias 4 a 7 nas duas trilhas, os perfis "Sei alguns acordes" e "Já toco músicas", e o violão de aço como instrumento.

## O que depende do Eder

- **Samples FluidR3_GM:** o download aguarda o OK do Eder dado diretamente, não por outra sessão.
- **CLAUDE.md:** qualquer ajuste nas regras do projeto é decisão do Eder.
- **Push e merge:** tudo está em commits locais na branch `feat/aprender-tocando`. Nada foi enviado; o push, o PR e o merge na `main` ficam com o Eder.

## Pendências baixas conhecidas

- A letra de "Primeiros Passos" fala em "violão" e "Mi menor" mesmo no perfil guitarra.
- Na guitarra, depois do Dia 2, o Tocar continua na corda solta, porque o único riff disponível é abafado e o palm mute só vem no Dia 4.
- Quando uma rodada de trocas é descartada, a tela mostra duas mensagens ao mesmo tempo.
- O aquecimento repete a troca de pior recorde, mesmo quando há uma troca mais recente.

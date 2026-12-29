# Relatório final: Music

## O que o app faz

O Music é uma escola de violão e guitarra. É estático: roda no navegador, sem back-end e sem cadastro, e fica publicado no GitHub Pages.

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
| r5 | 9,1 (design) | meta batida; 1 MÉDIO (timbre) |
| r6 | 8,0 (geral) | 3 MÉDIOS, corrigidos |
| r7 | 8,5 (geral) | 1 ALTO (plano do Dia 3 pedia G5), corrigido |
| r8 | 8,5 (geral) | 1 MÉDIO (timbre de violão no perfil guitarra), corrigido |
| r9 | **9,4 (design)** | critério da r5; 1 MÉDIO (concordância da letra na guitarra) e 2 BAIXOS, corrigidos |
| **r10** | **9,5 (design)** | **0 CRÍTICO, 0 ALTO, 0 MÉDIO, 0 BAIXO**; achados da r9 confirmados como corrigidos |

**Por que a r6 a r8 ficaram abaixo da r5.** Os testadores mudaram de critério: a r5 deu uma nota de design tela a tela, e a r6 a r8 deram uma nota geral puxada pelos bugs. Os bugs que elas acharam eram reais e foram todos corrigidos:
- o timbre não voltava depois da lição de Guitarra;
- o link "Pular para o conteúdo" ficava invisível;
- o plano sugeria um riff abafado e acordes do próprio dia;
- o timbre de violão era ignorado no perfil guitarra;
- havia dois destaques laranja em Praticar;
- alguns elementos tinham nomes acessíveis ruins.

Não houve regressão visual. Voltando ao critério da r5, a r9 deu 9,4 e a r10 deu 9,5. A correção do timbre (MÉDIO da r8) foi confirmada às cegas na r9 e na r10.

Os relatórios estão em `docs/qa/` (fora do controle de versão) e os prints de antes e depois em `docs/screenshots/music/`.

## Qualidade

- 385 testes Vitest, typecheck com vue-tsc, ESLint e Prettier limpos, build de produção sem erros.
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

## Sugestões para passar de 9,5 (não bloqueiam)

- Afastar mais os dedos 3 e 4 no desenho da mão e mostrar os dedos que não tocam, dobrados.
- Dar pesos diferentes aos cartões "Praticar" e "Dicionário" no fim do Painel.

# QA — "Aprender tocando" (Painel, Trilha 7 dias, Músicas, Reconhecer, Ver dedos)

- Data: 2026-12-18 · Branch `feat/aprender-tocando` · App em http://localhost:5199
- Perfil simulado: adolescente iniciante. Desktop (~800px) e 375px (preset mobile).
- Evidências: `docs/qa/evidencias-2026-12-18/`
- Estado inicial do localStorage: já existiam `music-site-jornada` (xp 90, dia 3 concluído), `music-site-treino`, `music-site-username` ("Teste") e `music-site-preferencias`. Fiz backup e **restaurei os valores originais** no fim (conferido após recarregar: xp = 90). Nenhuma chave nova ficou.
- Console: sem erros nem warnings (só logs do Vite/Tone.js).
- Observação de ambiente: o painel do navegador estava oculto; numa aba em segundo plano a contagem "Prepare-se… 4" ficou parada e o cronômetro de 60 s andou devagar. Com a aba em primeiro plano tudo funcionou, então **não conto isso como bug**.

## Bugs

### [MÉDIO] O treino de troca aceita toques ilimitados (100 trocas em 1 s viram recorde)
- Onde: Trilha → passo "Troca X → Y" (ex.: Dia 2, Em → Am)
- Passos: 1. Abrir #/trilha/dia/2 e chegar ao passo 3. 2. Clicar em "Começar (60 s)" e esperar a contagem. 3. Segurar ou martelar a barra de espaço (100 toques em ~1 s).
- Esperado: um limite realista (por exemplo, ignorar toques com menos de ~300 ms entre eles) ou um aviso.
- Obtido: "100 trocas de Em para Am em 1 minuto. Novo recorde!" O recorde (`Em→Am: 100`) foi gravado e conta para as conquistas. Um adolescente descobre isso em segundos, e aí o XP e o recorde deixam de valer alguma coisa.
- Evidência: `evidencias-2026-12-18/02-troca-100-em-1s.jpg`
- Provável causa: `src/modulos/trilha/componentes/PassoTroca.vue:49`: `trocas.value++` sem intervalo mínimo e sem filtrar `event.repeat` do teclado.

### [MÉDIO] Ao trocar de rota, a página mantém a rolagem da tela anterior
- Onde: navegação geral (vi em Dicionário → Músicas e Dicionário → música)
- Passos: 1. Em 375px, abrir #/dicionario e rolar ~1500px. 2. Tocar em "Músicas" no menu de baixo.
- Esperado: a nova tela abrir no topo.
- Obtido: `scrollY` continua 1500, e a lista de músicas abre no meio (Terezinha/Oh! Susanna), sem título nem filtros. Abrindo uma música, o título e o link "← Músicas" ficam escondidos.
- Evidência: `evidencias-2026-12-18/07-mobile-musicas-abre-no-meio.jpg`
- Provável causa: `src/rotas/index.ts`: o `createRouter` não tem `scrollBehavior` (não há nenhum no `src`).

### [MÉDIO] Clique duplo em "Entendi" pula um passo sem mostrar o conteúdo
- Onde: Trilha, passos de leitura (Dia 1: Postura / Palheta ou dedos / …)
- Passos: 1. Abrir #/trilha/dia/1. 2. No passo 2, dar um clique duplo em "Entendi".
- Esperado: avançar um passo só.
- Obtido: o passo 3 foi marcado como concluído (`d1-2`, +10 XP) e a tela foi direto para o passo 4 ("Afine o violão"). O aluno nunca viu o conteúdo do passo 3.
- Evidência: o estado salvo depois do clique duplo continha `d1-1` e `d1-2`. O botão fica na mesma posição no passo seguinte, então o segundo clique cai nele.
- Provável causa: o botão "Entendi" não é desabilitado nem tem debounce durante a transição de passo (componente de passo de leitura em `src/modulos/trilha/componentes/`).

### [BAIXO] O loop por compassos aceita valores inválidos sem aviso
- Onde: Música → Loop "Compassos…"
- Passos: 1. Abrir #/musicas/atirei-o-pau-no-gato e tocar. 2. Loop = "Compassos…". 3. Início = 6, Fim = -3.
- Esperado: corrigir o valor (por exemplo, trazer o fim para ≥ início) ou mostrar um aviso.
- Obtido: o campo continua mostrando "-3". O player fica repetindo só o compasso 6, sem explicar por quê. O `min=1` do input não é aplicado.
- Evidência: `evidencias-2026-12-18/04-loop-final-negativo.jpg`

### [BAIXO] /trilha/dia/2abc abre o Dia 2
- Passos: abrir #/trilha/dia/2abc.
- Esperado: "Dia não encontrado".
- Obtido: abre o Dia 2 normalmente.
- Provável causa: `src/modulos/trilha/DiaTrilhaTela.vue:23`: `Number.parseInt(props.dia, 10)` aceita lixo no fim. Usar `Number()` com `Number.isInteger`.

### [BAIXO] "Dia não encontrado" não tem saída
- Passos: abrir #/trilha/dia/0 ou #/trilha/dia/99.
- Obtido: só "Dia não encontrado. A trilha tem 7 dias.", sem botão para o Painel ou o Dia 1 (o de música inexistente pelo menos sugere voltar à lista).
- Evidência: `evidencias-2026-12-18/03-dia-99-sem-link.jpg`

### [BAIXO] O cadeado do Painel contradiz o comportamento
- Onde: Painel → trilha (bolinhas dos dias)
- Passos: 1. Com o Dia 3 concluído e os Dias 1 e 2 não (estado inicial), abrir o Painel. 2. Clicar num dia com cadeado.
- Obtido: o Dia 2 aparece com cadeado enquanto o Dia 3 está marcado como concluído. O dia com cadeado abre mesmo assim, e lá dentro aparece "Recomendado concluir o Dia N antes — mas fique à vontade para espiar".
- Esperado: um ícone coerente com "recomendado" (por exemplo, número esmaecido) em vez de cadeado, ou bloqueio de verdade.
- Evidência: `evidencias-2026-12-18/01-painel-dia3-com-dia2-bloqueado.jpg`

### [BAIXO] "Afinou o violão — Usou o afinador" aparece mesmo sem usar o afinador
- Passos: Dia 1, passo 4 → clicar "Já afinei" sem abrir o afinador.
- Obtido: a conquista diz "Usou o afinador". O texto deveria ser neutro ("Afinou o violão").

### [BAIXO] Botões de compasso e da batida sem nome acessível
- Onde: tela da música. Os botões dos compassos e da grade de batida aparecem como `button` sem rótulo na árvore de acessibilidade (leitor de tela lê só "botão").

### [BAIXO] O painel de detalhe do dicionário cobre a grade
- Onde: #/dicionario. Com o C aberto, o painel de detalhe fica por cima dos outros cartões (o F ficou coberto e não dava para clicar). É preciso "Fechar" antes de escolher outro acorde. Funciona, mas atrapalha quem quer comparar acordes.
- Evidência: `evidencias-2026-12-18/06-dicionario-F-painel-sobrepoe-grade.jpg`

## O que funcionou bem
- Trilha: passos, XP, progresso por bolinhas, celebração "Dia N concluído!" com "Ir para o Dia N+1" e conquistas (Afinou, 5 acordes). Revisitar um dia concluído mostra os passos marcados.
- Abandonar o cronômetro no meio (Dia 4 → navegar para o Dia 5) não gravou recorde parcial nem gerou erro.
- Batidas guiadas (Dia 5 e 6): destaque andando, compasso 1–4, troca Em → G no compasso 2. O padrão Pop (↓ ↓↑ ↑↓↑) está correto na grade.
- Música: tocar/pausar, 50% (92 → 46 bpm), clicar compasso pula e atualiza "Próximo", "Voltar" reinicia o estado, /musicas/inexistente mostra "Música não encontrada".
- Microfone bloqueado: mensagens claras na música ("Microfone bloqueado: libere nas permissões do navegador") e em Praticar → Acordes (beta), com "Tentar de novo".
- Diagramas conferidos: Em, Am (× na 6ª), G, C, D (×× nas graves), F (pestana casa 1 + E-shape). Batem com o texto das dicas.
- 375px: sem rolagem horizontal; Painel, Trilha e Música cabem bem; o menu inferior funciona.

## Conteúdo musical
- Acordes coerentes com as melodias em todas as 12 músicas (I–V em C, D e G; I–IV–V em Terezinha, Oh! Susanna, Amazing Grace e Saints; Am–Dm–E em Noite de Lua).
- Letras: folclore brasileiro (Ciranda, Atirei o Pau, Escravos de Jó, Marcha Soldado, Peixe Vivo, Terezinha), Foster 1848, Newton 1779 e "Saints" tradicional, todas de domínio público. As demais são composições originais. Nada protegido encontrado.
- Observação didática: a trilha ensina Em, Am, G, C e D, mas duas das músicas "Iniciante" (Ciranda e Escravos de Jó) usam A, que a trilha não ensina.

## Não testado
- Som de verdade (não dá para ouvir): timbres, acompanhamento e se o áudio para ao sair da música no meio. Só confirmei que a tela reinicia e que o console fica limpo.
- Reconhecimento real pelo microfone (bloqueado no navegador do painel).
- Velocidade 75% e loop "Estrofe" em detalhe. O fluxo /boas-vindas não foi testado, porque já havia um nome salvo.
- Navegação por teclado (Tab) em todas as telas.

## Sugestões de UX
- Botão "Voltar ao Painel" nas telas de erro (dia/música não encontrada).
- Trocar o cadeado por um estado "recomendado" e deixar "Continuar" apontando para o menor dia não concluído (já faz isso).
- Na lista de Músicas, destacar "Você já sabe todos os acordes" quando o aluno já conhece todos os acordes da música.
- Desabilitar o "Avançar"/"Entendi" por ~400 ms após cada troca de passo.

---

## Resolução (branch `feat/aprender-tocando`)

| Item | Situação |
| --- | --- |
| [MÉDIO] Troca sem limite | Corrigido: intervalo mínimo de 250 ms entre trocas; tecla segurada (`repeat`) não conta |
| [MÉDIO] Rolagem ao trocar de tela | Corrigido: `scrollBehavior` no roteador (tela nova no topo, voltar restaura a posição) |
| [MÉDIO] Clique duplo em "Entendi" pula passo | Corrigido: pausa de 600 ms entre conclusões de passo |
| Loop início 6 / fim -3 | Corrigido: os campos passam a mostrar o trecho realmente usado |
| `/trilha/dia/2abc` | Corrigido: só aceita número inteiro |
| Dia 0/99 sem saída | Corrigido: link "Voltar à jornada" |
| Conquista "Usou o afinador" | Corrigido: texto "Afinou o violão antes de tocar" |
| Botões de compasso sem nome | Corrigido: `aria-label` "Compasso N: acorde, letra". A grade de batida é `role="img"` com descrição, não botões |
| Ciranda / Escravos de Jó como Iniciante com Lá | Corrigido: nível Básico |

### Contestações
- **Dias com cadeado abrem:** é intencional. O cadeado indica "recomendado concluir o anterior", e ao abrir aparece esse aviso, para quem quer revisar ou espiar. O Dia 2 bloqueado com o Dia 3 concluído vem de dados de teste em que o Dia 3 foi feito fora de ordem.
- **Painel de detalhe cobre cartões no Dicionário:** comportamento anterior a esta fase (painel lateral no desktop e folha no celular), fora do escopo.

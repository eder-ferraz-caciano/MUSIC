# QA de confirmação, rodada 2 (24/12/2026)

- Branch: `feat/aprender-tocando` (HEAD `c24fc3c`). Dev: Vite na porta 5391. Produção: `npm run build` (ok, sem erros) e `vite preview` na porta 5392. Os dois foram encerrados no fim.
- `npx vitest run`: passou.
- Navegador: Browser pane, com abas próprias (tab-5 e tab-6). Testei a 375, 768 e em desktop (~1090 px).
- Medição de tempo: interceptei `OscillatorNode/AudioBufferSourceNode.start` (horário de áudio agendado) e usei um MutationObserver nas classes da cifra e da batida, com o `currentTime` do AudioContext.
- Evidências: `docs/qa/evidencias-2026-12-24-r2/`.

## Placar dos itens ALTO e MÉDIO anteriores

| Origem | Item | Status | Como verifiquei |
|---|---|---|---|
| QA usuários | ALTO: duas abas sobrescrevem o progresso | **Corrigido** | Aba A (Dia 1) e aba B (Dia 2) concluíram passos alternadamente. O storage final tinha `d1-0, d2-0, d1-1, d2-1`, XP de 80 (soma correta) e os acordes Em e Am. Nada se perdeu. |
| QA usuários | MÉDIO: recorde de 143 trocas/min | **Corrigido, com ressalva** | Cliques a cada 300 ms durante 60 s viraram 65 trocas/min. O teto agora fica em ~1 troca/s. Os 65/min ainda são registrados como recorde e dão "Mão rápida". É plausível para um avançado em Em→Am, mas é alto para o público-alvo. |
| QA usuários | MÉDIO: treino com 0 trocas dá XP | **Corrigido** | Com 0 trocas, "Continuar" fica desabilitado e aparece "Faça pelo menos 5 trocas para concluir este passo." |
| QA usuários | MÉDIO: dois contadores de sequência no Painel | **Corrigido** | O chip e o cartão mostram o mesmo valor ("0 dias seguidos" e depois "1 dia seguido"). A meta agora diz o que mede: "Meta diária: N/20 respostas no treino". |
| QA usuários | MÉDIO: a trilha diz 50%, mas a música abre a 100% | **Corrigido** | O link vai para `#/musicas/primeiros-passos?velocidade=50`, com 50% marcado e 35 bpm. |
| QA usuários | MÉDIO: rolagem horizontal a 768 px | **Corrigido** | `scrollWidth` igual a `innerWidth`, sem elementos além da borda. O menu vira só ícones, com nomes acessíveis. Evidência: `01-768-painel-sem-rolagem.jpg`. |
| Engenharia | A1: conquista e XP de música sem tocar | **Corrigido** | No Dia 7, "Concluir passo" fica desabilitado ("Toque a música inteira para concluir"). A conquista `musica-1` só saiu depois de tocar a música inteira no player. Evidência: `05-dia7-concluir-bloqueado.jpg`. |
| Engenharia | A2: sincronia da cifra e flam do acompanhamento | **Corrigido no áudio; visual com ressalva** | A 70 bpm houve 16 acordes de acompanhamento agendados exatamente no horário do clique do tempo 1 (diferença de 0 ms; 341,403 s para os dois). Clique a clique, os intervalos ficaram todos em 857 ms (mín = máx), sem tempo pulado. O `fim` dispara no fim real. Destaque do compasso na tela: em 11 de 15 compassos, ficou de 0 a 67 ms depois do clique. Em 4 compassos (1, 2, 6 e 8) ficou de 854 a 1023 ms atrasado, ou seja, apareceu um tempo depois. Nessa medição o pane estava oculto e com quadros de ~46 ms, então é provável que o `Tone.Draw` tenha descartado eventos. Veja a Observação 1. |
| Engenharia | M1: microfone mudo no iOS/Safari | **Não testado** | O microfone está bloqueado no pane e não há iOS disponível. Na interface aparece "Microfone bloqueado: libere nas permissões do navegador." |
| Engenharia | M2: localStorage sem proteção | **Corrigido** | Forcei `setItem` a lançar `QuotaExceededError` ao concluir um passo: não houve crash, e o passo entrou no próximo salvamento. Com JSON inválido ou de tipo errado (xp -50, passos `"x"`), o app abre normalmente. Não testei o storage bloqueado já na carga, porque não dá para injetar antes do boot. |
| Engenharia | M3: música "tocada" começando do meio | **Corrigido** | Em Marcha Soldado, cliquei no último compasso e dei play. O app chegou ao fim e não registrou a música. |
| Engenharia | M4: o modo microfone "ouve" o acompanhamento | **Não testado em uso real** | O microfone está bloqueado. A interface do modo microfone abre sem quebrar. |
| Engenharia | M5: a batida guiada anda adiantada | **Corrigido** | Batida "4 para baixo" a 60 BPM, com cliques a 1000 ms exatos. Cada destaque apareceu de 15 a 55 ms depois do clique, e nunca antes. Ao clicar em "Parar", nenhum som novo foi agendado. |
| Engenharia | M6: samples só da CDN, sem som e sem aviso | **Parcial** | Os samples agora carregam sob demanda (nenhum pedido ao gleitz antes do primeiro "Tocar"). Com o gleitz bloqueado, o Treino de ouvido mostra "Som indisponível — verifique a conexão.". No **Dicionário**, "Tocar" fica mudo e sem nenhum aviso. Os samples continuam vindo só da CDN: não há `public/samples`, e o precache não inclui áudio. O `AvisoSom` só aparece em `TreinoOuvido.vue` e `AfinadorTela.vue`. |

**Resumo:** dos 14 itens, 10 estão corrigidos (2 deles com ressalva), 1 está parcial (M6) e 2 não foram testáveis aqui (M1 e M4). Nenhum item ficou "ainda falhando".

## Bugs novos

### [MÉDIO] Pentatônica Maior: o Shape 1 está incompleto e a casa do rótulo está errada
- Onde: Lições → Escalas, "Pentatônica Maior", Shape 1, em qualquer tom.
- Passos: 1. Abra `#/licoes/escalas`. 2. Escolha Lá ou Dó com "Pentatônica Maior". 3. Veja o Shape 1.
- Esperado: o desenho padrão de 2 notas por corda, com 12 notas. Em Dó seriam as casas 7–10.
- Obtido: só 7 notas, quase sempre 1 por corda. As da última casa do desenho ficam de fora (em Dó: D na 6ª/10, G na 5ª/10, C na 4ª/10, A na 2ª/10, D na 1ª/10). O rótulo diz "Casa 6" (Dó) e "Casa 3" (Lá), mas a primeira nota está na casa 7 e na casa 4. A Pentatônica Menor, com o mesmo método, mostra os 12 pontos corretos. Um professor rejeitaria esse desenho, e o aluno decoraria um shape errado.
- Evidência: `02-pentatonica-maior-A-shape1-incompleto.jpg`, `03-pentatonica-maior-C-shape1-incompleto.png` e, para comparar, `04-pentatonica-menor-A-shape1-ok.png`.
- Provável causa: `src/modulos/licoes/escalas/escalas.dados.ts:91`. O Shape 1 tem `{ offset: -2, span: 3 }`, e esse span corta a última casa do desenho, que precisa de 4.

### [MÉDIO] A busca do Dicionário não ignora acentos ("la menor" não acha nada, "do maior" acha C♯/F♯/G♯)
- Onde: Dicionário → Acordes, campo de busca.
- Passos: digite `la menor`, depois `re menor`, depois `do maior`.
- Esperado: o mesmo resultado de `lá menor`, `ré menor` e `dó maior`. Adolescente digita sem acento.
- Obtido: `la menor` e `re menor` dão "0 acordes". `do maior` mostra **C♯, F♯ e G♯**, ou seja, acordes errados. `dó maior` (com acento) acha C e Cmaj7/G.
- Evidência: buscas registradas no console de inspeção durante o teste (não há screenshot).

### [MÉDIO] Sem som e sem aviso no Dicionário quando a CDN dos samples falha (resto do M6)
- Onde: Dicionário (e provavelmente Músicas, Lições e Trilha, que não usam `AvisoSom`).
- Passos: 1. Bloqueie `gleitz.github.io` (offline no primeiro uso). 2. Abra um acorde. 3. Clique em "Tocar".
- Esperado: a mesma mensagem "Som indisponível — verifique a conexão." do Treino.
- Obtido: nada toca e nada é exibido.
- Evidência: `06-dicionario-preview-sem-aviso-de-som.jpg`. No mesmo cenário, o Treino de ouvido mostrou o aviso.

### [BAIXO] A meta diária passa do limite ("41/20")
- Onde: Painel e Treino.
- Obtido: "Meta diária: 41/20 respostas no treino". Esperado: algo como "20/20 ✓ Meta batida".

### [BAIXO] Um clique duplo em "Adicionar à minha progressão" adiciona o acorde várias vezes
- Onde: o painel do acorde no Dicionário.
- Obtido: três cliques rápidos geraram três G em "Minha". Repetir acorde é válido, mas é fácil fazer sem querer. O botão vira "Adicionado!" e continua clicável.

### [BAIXO] Textos que um professor corrigiria
- Acordes, cartão de E: "Um dos primeiros acordes de todo **guitarrista**". O termo "guitarra" ainda aparece num app de violão.
- "Dó Maior com 7ª (Cmaj7)": em português o nome usual é "Dó com 7ª maior". Do jeito atual, pode ser confundido com C7.
- Progressões, Cadência Andaluza: "Descida **cromática**". Am–G–F–E é uma descida diatônica (frígia), não cromática.
- Progressões, vi–IV–I–V: "Basket Case" não segue essa progressão.

## Áreas novas cobertas (sem defeito encontrado, exceto o listado acima)
- **Lições:** a Introdução tem o braço com as 22 casas das 6 cordas, e todas as notas estão corretas. O exercício de notas tem 5 perguntas, com acerto e erro corretos e placar 4/5. O clique duplo na resposta não conta duas vezes. "Concluir Módulo" com clique duplo leva ao Painel uma única vez e conta "1 de 3 módulos". No exercício "Maior ou menor", depois de responder, as outras opções ficam desabilitadas. Não há nota fantasma ao sair da tela logo depois de "Próxima" (o B1 anterior não se reproduziu). A 375 px não há rolagem horizontal.
- **Treino de notas:** Iniciante usa só as cordas 6 e 5. Intermediário e Avançado incluem as cordas 1 a 4. Acertos, sequência, melhor e meta diária são somados corretamente (7 de 10, sequência zerada no erro).
- **Dicionário:** conferi os diagramas abertos e de pestana (C, D, E, G, A, B, Am, Dm, Em, F, B♭, F♯m, Cm, Bm, Gm, C♯, E♭) e estão todos corretos. A dica de dedos de E e C está correta. O capotraste do G na casa 2 vira "A" (A C♯ E). A busca por notas ("C E G", "E G B") e por apelido ("Hendrix" → C7♯9 e E7♯9) funciona. HTML, emoji e 5000 caracteres no campo dão "Nenhum acorde encontrado", sem quebrar. "Limpar" pede confirmação em dois passos.
- **Build de produção:** `npm run build` passou e gerou o PWA com 89 entradas de precache. O preview abre e navega. Não validei o service worker: o registro falhou no pane com "An unknown error occurred when fetching the script", mas `curl` em `/sw.js` devolve 200 e `text/javascript`. Isso parece limitação do ambiente; confirme num Chrome normal.
- **Músicas:** a lista agora mostra "Tocada inteira" na música concluída (era BAIXO na rodada anterior).

## Observações
1. **Cifra visual × áudio:** o estado avança no callback de áudio, o que está certo, e a pintura usa `Tone.Draw` com antecipação 0. Quando a renderização engasga (pane oculto e quadros lentos), o Draw descarta o desenho daquele tempo, e o compasso novo só aparece no tempo seguinte (~1 tempo de atraso, depois se corrige). Com o pane totalmente oculto, a cifra ficou parada a música toda e pulou para o fim, enquanto o áudio continuou correto. Confirme num aparelho real em primeiro plano. Se reproduzir, vale pintar o quadro mais recente no próximo rAF em vez de descartá-lo.
2. Concluir uma Lição não dá XP nem aparece na jornada. Isso é coerente com "a trilha dá XP", mas o adolescente pode estranhar.
3. "Melhor" no Treino de ouvido mostra 2 com placar 0/0, um valor que parece herdado do modo de notas.

## Não testado
- Microfone de verdade (afinador, reconhecimento, modo "Avançar quando eu tocar certo"), M1 (iOS) e M4. O microfone está bloqueado no pane.
- Service worker e uso offline real do build.
- localStorage bloqueado já na inicialização (SecurityError no boot).
- Som de ouvido (timbre e qualidade): só verifiquei os horários agendados.
- Safari/iOS e Firefox.

## Sugestões de UX
- Normalizar acentos e caixa na busca do Dicionário (NFD sem diacríticos) e aceitar "do", "re", "mi", "fa", "sol", "la" e "si".
- Colocar o `AvisoSom` num lugar global (cabeçalho ou toast) em vez de tela por tela.
- Fechar a meta diária em "Meta batida" e mostrar um estado de celebração.
- Considerar um teto de recorde por nível (ex.: 40/min no Dia 2) ou pedir confirmação ("Uau, 65/min? Toque de novo para confirmar").

## Veredito
**Quase pronto. Pode ir para produção depois de corrigir os dois MÉDIOS de conteúdo/busca, que são simples.**
Todos os ALTO das duas revisões estão corrigidos, e eu os reproduzi: duas abas, conquista sem tocar, sincronia do acompanhamento a 0 ms, Painel e 768 px. Também não sobrou nenhum MÉDIO anterior falhando, exceto o resto do M6 (aviso de som fora do Treino). Encontrei 3 MÉDIOS novos em áreas que não tinham sido cobertas: o Shape 1 da Pentatônica Maior errado, a busca sem acento e o Dicionário mudo sem aviso. Para "zero bug e coerência", corrija pelo menos o shape (é conteúdo errado ensinado ao aluno) e a busca antes de publicar.

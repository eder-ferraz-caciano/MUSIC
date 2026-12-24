# QA de prontidão para produção, com quatro perfis de usuário (24/12/2026)

- Branch: `feat/aprender-tocando`. App rodando em `npm run dev` (Vite 8.4.4), porta 5291, encerrado no fim.
- Navegador: Browser pane (Chromium) em aba própria, a 375, 768, 1024 e desktop (~1121 px).
- Método: teste como usuário, sem ler o código. Medi o tempo interceptando `AudioBufferSourceNode/OscillatorNode.start` e observando as classes da batida.
- Evidências: `docs/qa/evidencias-2026-12-24/`.

## Veredito: pronto para produção? NÃO

Hoje o app não cumpre "zero bug" nem "coerência das informações":
1. **Perda de progresso com duas abas (ALTO):** reproduzi a perda. O adolescente abre o app no celular e no PC, ou deixa uma aba esquecida aberta, e perde passos e XP sem aviso.
2. **Recorde falso nas trocas (MÉDIO):** o limite de 250 ms ainda aceita 143 trocas/min, e isso dá a conquista "Mão rápida". O dono pediu explicitamente "nada de recorde falso".
3. **Incoerências visíveis no painel e na trilha (MÉDIO):** dois contadores de sequência se contradizem ("0 dias" e "1 dia seguido"), o XP mostrado ao concluir o dia não bate, e a trilha manda começar a 50% mas a música abre a 100%.
4. **Layout quebrado a 768 px (MÉDIO):** em tablet, o cabeçalho é cortado e aparece rolagem horizontal.

O resto está sólido. A teoria dos acordes está correta, o metrônomo está exato (750 ms a 80 BPM, 1000 ms a 60 BPM), não há vazamento de som ao trocar de tela, o app sobrevive a localStorage corrompido, rotas inválidas têm saída e o estado de microfone bloqueado é claro. Com o item 1 corrigido e os MÉDIOS tratados, o app fica publicável.

---

## Achados

### [ALTO] Duas abas abertas sobrescrevem o progresso uma da outra
- Onde: persistência da jornada (`music-site-jornada` no localStorage).
- Passos:
  1. Abra a aba A em `#/trilha/dia/4` e a aba B em `#/trilha/dia/5`.
  2. Na aba A, vá ao passo 4 e clique em "Consegui acompanhar" (+20 XP, passo `d4-3`).
  3. Na aba B, clique em "Consegui acompanhar" no passo 1 do Dia 5 (+25 XP).
- Esperado: as duas conclusões salvas (XP 360 + 20 + 25 = 405, `d4-3` e `d5-0` presentes).
- Obtido: XP 385, e `d4-3` some do armazenamento. A aba A continua mostrando o passo como concluído, mas no próximo salvamento vai apagar o `d5-0` da aba B. A perda é silenciosa.
- Evidência: leitura do localStorage na aba B após o passo 3: `{"xp":385,"p":[…,"d4-0","d7-0","d7-1","d5-0"]}`, sem `d4-3`.
- Sugestão: escutar o evento `storage` e recarregar ou mesclar o estado antes de gravar. Uma alternativa é mesclar por união (passos, conquistas) e por máximo (XP), em vez de gravar o objeto inteiro da memória.

### [MÉDIO] O treino de troca ainda gera recorde impossível (143 trocas/min) e dá a conquista "Mão rápida"
- Onde: Dia 2, passo 3 ("Troca Em → Am"). Vale para todos os treinos cronometrados.
- Passos: 1. Clique em "Começar (60 s)". 2. Toque em "Troquei!" a cada ~260 ms durante 60 s.
- Esperado: um teto plausível, já que um iniciante faz de 10 a 40 trocas/min e um avançado cerca de 60. Algo acima disso não deveria virar recorde nem conquista.
- Obtido: "143 trocas de Em para Am em 1 minuto. Novo recorde!", seguido da conquista "Mão rápida — Recorde de 20+ trocas/min". A correção anterior (intervalo mínimo de 250 ms) só limita a 240/min.
- Evidência: `evidencias-2026-12-24/01-recorde-143-trocas.jpg`.
- Sugestão: intervalo mínimo de ~1 s por troca (60/min no máximo), ou descartar a sessão se a média passar de ~1,2 s.

### [MÉDIO] Treino com 0 trocas conclui o passo e dá XP
- Onde: Dia 3, passo 3 ("Troca G → C cronometrada", +30 XP).
- Passos: 1. Clique em "Começar (60 s)" e não toque em nada. 2. Espere o fim e clique em "Continuar".
- Esperado: pedir pelo menos 1 troca, ou não dar XP.
- Obtido: "0 trocas… Recorde: 0". "Continuar" conclui o Dia 3 com +30 XP.

### [MÉDIO] Dois contadores de sequência se contradizem no Painel
- Onde: Painel (`#/painel`).
- Passos: no primeiro dia de uso, conclua qualquer passo da trilha e volte ao Painel.
- Esperado: um único número de dias seguidos.
- Obtido: o chip do topo mostra "0 dias" e "Meta 0/20", e o cartão da jornada mostra "1 dia seguido". O chip "Meta 0/20" não diz o que mede (minutos? exercícios?). O adolescente não entende qual dos dois vale.
- Evidência: `evidencias-2026-12-24/03-painel-dois-contadores-sequencia.jpg`.

### [MÉDIO] A trilha manda "Comece na velocidade 50%", mas a música abre a 100%
- Onde: Dia 7, passo 2, botão "Abrir a música", que leva a `#/musicas/primeiros-passos`.
- Esperado: a música abre a 50% (35 BPM) quando vem da trilha.
- Obtido: abre a 100% (70 bpm). Se o aluno não reparar no seletor, a primeira música dele já começa no dobro da velocidade recomendada.
- Evidência: `evidencias-2026-12-24/02-musica-abre-em-100.jpg`.

### [MÉDIO] A 768 px (tablet) o cabeçalho é cortado e há rolagem horizontal
- Onde: em todas as telas (o menu superior é global).
- Passos: largura de 768 px, em `#/painel`.
- Esperado: o cabeçalho cabe na largura, sem rolagem lateral.
- Obtido: `scrollWidth` de 805 contra 768. O menu de ajustes (timbre e engrenagem), o nome e o avatar saem da tela, e aparece uma barra de rolagem horizontal. A 375 px (menu inferior) e a 1024 px está tudo certo.
- Evidência: `evidencias-2026-12-24/04-768-cabecalho-cortado.jpg`. Elementos além da borda: `.menu-ajustes` (right=779), `.menu-topo__usuario` (787) e `.menu-topo__avatar` (805).

### [BAIXO] O "+N XP" da tela "Dia concluído" mostra só o XP ganho desde que a página abriu
- Passos: no Dia 1, faça 3 passos, abra o afinador e volte (ou recarregue), e conclua o 4º.
- Esperado: "+50 XP", o total do dia.
- Obtido: "+20 XP". O armazenamento tem 50, então é só exibição. O mesmo aconteceu no Dia 3 depois de recarregar (mostrou +30 em vez de +70).

### [BAIXO] Frase para decorar as cordas mistura nomes em português e letras em inglês
- Onde: Dia 1, passo 3.
- Obtido: as iniciais de "Meu Lindo Dedo Sempre Bate Mais" são M-L-D-S-B-M. Elas misturam Mi e Lá (português) com D e B (inglês, para Ré e Si). Um professor estranharia, e o aluno pode decorar "D" e "B" como nomes de cordas.
- Sugestão: usar só as letras (E A D G B E) ou só os nomes (Mi Lá Ré Sol Si Mi).

### [BAIXO] Texto fala em "guitarra" num app de violão
- Onde: boas-vindas ("dominar o braço da sua guitarra"), módulo "Mapeando o braço da Guitarra" e título da aba ("Guitarra e Teoria Musical").
- Problema: a trilha inteira fala em violão. Para o leigo, a mudança de termo confunde.

### [BAIXO] O afinador mostra só E2 A2 D3 G3 B3 E4
- Problema: o Dia 1 ensina Mi, Lá, Ré, Sol, Si, Mi, mas o afinador só mostra a notação científica em inglês. Sugestão: "Mi (6ª)", e assim por diante.
- Com o microfone bloqueado, as cordas de referência somem junto com o resto da tela. Não há como afinar de ouvido com um tom de referência.

### [BAIXO] Acessibilidade
- O campo de nome nas boas-vindas tem como nome acessível o placeholder ("Ex: João Silva"), não o rótulo "Qual seu nome ou apelido?".
- Clicar em "Começar agora" com o campo vazio não mostra mensagem visível no app. Fica só a validação nativa `required`, que pode passar despercebida.
- Não há nenhuma região `aria-live` na página. A contagem "Prepare-se… 3", o contador de trocas, o acorde "AGORA" na cifra sincronizada e o resultado do treino não são anunciados pelo leitor de tela.
- O diagrama de acorde é um botão "Acorde Em" sem a descrição da digitação. Ela só aparece no texto ao lado, e nem sempre.
- Links de texto com 17 px de altura ("Verificar no microfone (beta)", "Ver todas (8)", "abrir o afinador", "← Músicas") ficam abaixo do alvo de toque recomendado (~44 px).

### [BAIXO] A música concluída não aparece marcada na lista de Músicas
- Problema: depois de concluir "Primeiros Passos" (o Painel diz "1 música"), o cartão da lista não tem nenhum indicador de "já toquei".

### Observações (não são bugs)
- A cifra sincronizada troca o acorde exibido ~0,4 s antes do tempo 1 do compasso. Isso foi medido a 35 BPM: Em→G em 13,95 s, com o tempo 1 em 14,39 s. Parece uma antecipação intencional, boa para o aluno se preparar. Recomendo confirmar.
- O Dia 7 pode ser concluído com os Dias 4 a 6 pendentes. Isso dá "Primeira música" e "Dia 7 ✓" no Painel, enquanto o botão principal ainda diz "Continuar: Dia 4". O relatório de 18/12 contesta isso como intencional ("espiar"), mas a conquista vem só com a autodeclaração "Já toquei inteira".
- "Já afinei" e "Consigo tocar limpo" são autodeclarados e dão XP e conquista (ex.: "Afinou o violão" com o microfone bloqueado). É aceitável num app sem verificação, mas convém deixar claro na interface.
- Na primeira tentativa, Enter no campo de nome não entrou no Painel. Não consegui reproduzir depois: com "Ana" e "Bia 🎸", Enter funcionou. Fica registrado como não reproduzido.

---

## Jornada completa do aprendiz

| # | Etapa | Resultado |
|---|---|---|
| 1 | Boas-vindas: nome com acento e emoji | ok (o nome aparece em "OLÁ, TESTE 🎸 ÇÃO") |
| 2 | Boas-vindas: nome vazio | ok, bloqueia (só com a validação nativa, sem mensagem do app) |
| 3 | Painel mostra por onde começar ("Continuar: Dia 1") | ok |
| 4 | Dia 1: postura, palheta, cordas, afinar | ok (frase das cordas incoerente, BAIXO) |
| 5 | Clique duplo em "Entendi" | ok (não pula mais passo) |
| 6 | Afinador sem microfone, com permissão negada | ok ("Microfone bloqueado" e "Tentar de novo") |
| 7 | Voltar do afinador para a trilha mantém o progresso | ok |
| 8 | Dia 2: Em e Am, diagramas e "Ouvir" | ok (diagramas corretos; som não verificado de ouvido) |
| 9 | Reconhecer acorde (beta) sem microfone | ok na interface (croma E-G-B correto para Em; detecção não testada) |
| 10 | Treino de troca: recorde plausível | **falha** (143/min vira recorde) |
| 11 | Recarregar no meio do treino | ok (volta limpo, sem gravar recorde) |
| 12 | Dia 3: G e C | ok (diagramas corretos) |
| 13 | Treino com 0 trocas | **falha** (dá XP) |
| 14 | Dia 4: D, trocas e batida "4 para baixo" a 60 BPM | ok (1000 ms por tempo, medido) |
| 15 | Metrônomo ligado e troca de tela (vazamento de som) | ok (0 sons novos depois de sair, na trilha e no metrônomo) |
| 16 | Dia 5: batidas baixo-cima e pop | ok (desenho D-DU-UDU correto) |
| 17 | Dia 6: Em → G a 55 BPM, troca no compasso | ok (compasso de ~4,36 s, troca na virada) |
| 18 | Dia 7: abrir a primeira música | **falha** de coerência (abre a 100%, não a 50%) |
| 19 | Cifra sincronizada a 35 BPM | ok (2 compassos de Em, depois G; média de 1758 ms por tempo contra 1714 esperado, com amostragem pela interface) |
| 20 | Concluir o Dia 7: conquista "Primeira música" | ok |
| 21 | Painel reflete acordes, músicas, nível e XP | parcial (nível e XP coerentes: 360 XP = Nível 3 com 60/300; contadores de sequência contraditórios) |
| 22 | Recarregar: progresso mantido | ok |
| 23 | Duas abas | **falha** (perda de progresso) |
| 24 | localStorage corrompido (`{corrupt`) ou com tipos errados | ok (zera sem erro no console) |
| 25 | Rotas inválidas (`/rota/inexistente`, `/musicas/nao-existe`, `/trilha/dia/8`) | ok (redireciona ou mostra mensagem com saída) |
| 26 | Metrônomo em `/praticar/metronomo` a 80 BPM | ok (750 ms exatos entre cliques agendados) |
| 27 | 375 px: trilha, música, metrônomo, painel | ok (sem rolagem horizontal; a cifra fica abaixo da dobra) |
| 28 | 768 px | **falha** (cabeçalho cortado) |
| 29 | 1024 px e desktop | ok |
| 30 | Foco por teclado (Tab) | ok (contorno de 2 px visível; passos com `aria-label` e `aria-current`) |
| 31 | Contraste do texto principal | ok (nenhum texto abaixo de 4,5:1 na amostra do Painel) |

## Conferência de professor (teoria)
- **Acordes da trilha:** Em (022000), Am (x02210), G (320003, dedos 2-1-3), C (x32010) e D (xx0232). As casas, os dedos, as cordas soltas (o) e as abafadas (×) estão corretos.
- **Batidas:** "4 para baixo", "baixo-cima" com ↑ no contratempo, "Pop" no desenho ↓ ↓↑ ↑↓↑ e "Valsa 3/4" nas músicas em 3/4. Coerentes.
- **Sequência didática:** postura → afinar → Em/Am (2 dedos) → G/C → D e batida → batidas → trocas no tempo → música com Em e G. É uma progressão razoável. A primeira música usa só Em e G, os acordes mais fáceis. C, D e Am ficam para as próximas músicas do repertório (Atirei o Pau no Gato e Marcha Soldado em C/G, Peixe Vivo em G/D).
- **Repertório:** Ciranda e Escravos de Jó estão como Básico com o acorde A, que não é ensinado na trilha. O rótulo está ok, mas falta uma ponte para ensinar o A.

## Não testado
- **Captação real pelo microfone:** o Browser pane bloqueia `getUserMedia`. Ficaram sem teste a detecção do afinador, o reconhecimento de acorde, "Avançar quando eu tocar certo" e o comportamento sem dispositivo de entrada (só testei com a permissão negada).
- **Qualidade do som:** volume, timbre e "Acompanhamento" não foram ouvidos. Só confirmei que os sons são agendados e param ao sair da tela.
- **Autoplay policy num navegador limpo** (primeiro clique sem gesto prévio) e o comportamento em iOS Safari ou Android Chrome reais. Testei com emulação de 375 px, não com toque real.
- Leitor de tela real (NVDA/TalkBack/VoiceOver). Só inspecionei os atributos ARIA.
- Treino de notas e ouvido, Lições (CAGED/escalas) e Dicionário em profundidade. Ficaram fora do foco "aprender tocando".
- Sequência de dias em datas diferentes (virada de dia, quebra de sequência).
- Build de produção (`npm run build` / GitHub Pages). Testei só o `npm run dev`.

## Sugestões de UX
- Unificar a sequência num só lugar e explicar a "Meta" ("20 min por semana"?).
- Ao vir da trilha, abrir a música já a 50% e com o loop da Parte A.
- No celular, deixar a linha atual da cifra sempre visível (auto-rolagem) abaixo do cartão "AGORA".
- Marcar com ✓ as músicas já tocadas na lista.
- Oferecer tons de referência por corda no afinador quando o microfone estiver indisponível.
- Mostrar no treino de troca uma meta realista ("bom iniciante: 15/min").

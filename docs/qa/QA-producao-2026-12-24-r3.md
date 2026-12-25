# QA de confirmação, rodada 3 (24/12/2026)

- Branch: `feat/aprender-tocando` (HEAD `9868ffb`). Vite dev na porta 5291, encerrado no fim.
- Navegador: Browser pane, com abas próprias (tab-8 e, para o teste de duas abas, tab-9). Testei em desktop (~1090 px) e a 375 px.
- Método das escalas: um script na página percorreu tom × escala × shape, leu as notas acesas no braço (`data-corda`/`data-casa`, incluindo as cordas soltas) e conferiu: se cada nota pertence à escala, se a raiz está marcada, quantas notas há por corda, se falta alguma nota da escala entre duas notas vizinhas, se há nota duplicada, a ordem das cordas e se o rótulo "Casa N" bate com a casa mais baixa. Também conferi alguns shapes à mão, pelo screenshot.
- Método dos acordes: um script recalculou a nota de cada posição dos 172 diagramas (afinação E A D G B E) e a comparou com a função anotada (raiz, 3ª, 5ª, 7ª, 9ª ou tensão), com o nome do acorde e com o baixo. Li à mão os textos dos 172 acordes e das 69 progressões.
- Sem rede: bloqueei `gleitz.github.io` com `fetch`/XHR interceptados, logo depois de recarregar e antes do primeiro som.
- Evidências: `docs/qa/evidencias-2026-12-24-r3/`.
- Dado de teste: para refazer a regressão do zero, limpei o localStorage da origem `localhost:5291`. Ali havia um perfil de teste ("Teste") de rodadas anteriores, que foi apagado.

## Placar dos itens da r2

| Item da r2 | Status | Como verifiquei |
|---|---|---|
| MÉDIO: Shape 1 da Pentatônica Maior incompleto e com o rótulo errado | **Corrigido** | Em Dó, Lá, Mi, Ré e Sol, os 5 shapes têm 12 notas, 2 por corda, sem nota faltando ou sobrando. O rótulo é igual à casa mais baixa. Em Lá, o Shape 1 está nas casas 4–7, com o rótulo "Casa 4", e conferi nota a nota (`01-...`). |
| MÉDIO: busca sem acento | **Corrigido** (sobrou um caso, veja o bug novo 1) | "la menor" → 8 (Am, Am7…). "re menor" → 5 (Dm…). "do maior" → só C. "dó sustenido" → C♯, C♯m, C♯5, C♯°7. |
| MÉDIO: Dicionário mudo e sem aviso quando a rede falha (M6) | **Corrigido** | Com a CDN bloqueada, aparece o aviso "Som indisponível — verifique a conexão." no Dicionário (`04-...`), em Lições → Escalas ("Ouvir e Ver") e na Trilha, Dia 2, "Ouvir" (`05-...`). O metrônomo da Trilha usa oscilador e continua tocando, o que está correto. |
| BAIXO: meta diária "41/20" | **Não verificado** | Seriam precisas mais de 20 respostas no treino. Não refiz. |
| BAIXO: clique duplo duplica o acorde em "Minha" | **Corrigido** | 4 cliques rápidos → `[{"id":"G"}]`, só uma vez. |
| BAIXO: textos ("guitarrista", "cromática", Basket Case) | **Corrigido** | Não há mais "guitarr" no conteúdo. A Andaluza agora diz "Descida diatônica… som frígio". Basket Case saiu do exemplo. |
| Ressalva: recorde de troca | **Igual à r2** | Cliques a cada **300 ms** → "49 trocas… Toques rápidos demais: este resultado não vale recorde" (o recorde não é salvo). Cliques a cada **1 s** → "59 trocas de D para G em 1 minuto. Novo recorde!". A regra funciona, mas 59/min de D→G no Dia 4 continua alto para um iniciante. Com os 300 ms rejeitados, "Continuar" segue liberado e dá o XP do passo. |
| Observação 1 da r2: fila visual do compasso | **Corrigido** | Aba visível, 62 fps, 70 bpm. Nos 16 compassos, o destaque mudou de +3 a +18 ms depois do horário agendado do clique do tempo 1, em relação ao `currentTime` do contexto. Com `outputLatency` de 32 ms, o destaque chega ~15–30 ms antes do som audível, o que é imperceptível. Nenhum compasso foi pulado ou atrasou um tempo inteiro. |

## Escalas: conferência completa

- **Pentatônica Maior, Menor e Blues** em Dó, Lá, Mi, Ré e Sol (25 shapes por tom): todos corretos. As pentatônicas têm 12 notas (222222). A Blues tem 14–15 notas, com a ♭5 nos lugares certos, nenhuma nota fora da escala e a raiz sempre marcada. A Pentatônica Menor em Mi, Shape 1, é a posição aberta com 6 cordas soltas e as casas 2–3 (`02-...`), correta.
- **7 escalas de 7 notas** (Maior, Dórico, Mixolídio, Frígio, Lídio, Eólio, Menor Harmônica e Menor Melódica) × 7 shapes de 3 notas por corda, nos 5 tons: as 385 combinações deram 18 notas (333333), sem nota faltando, sobrando ou repetida, na ordem certa e com o rótulo certo.
- O conteúdo está certo. Os problemas que achei são pedagógicos e estão nos bugs 3 e 4.

## Bugs novos

### [MÉDIO] 1. A busca por nome falado dá resultados diferentes para "sustenido" e "♯"/"#"
- Onde: Dicionário → busca.
- Passos: busque `dó sustenido`, depois `do#`, depois `C#`. Repita com `fa sustenido` e `fá#`.
- Esperado: o mesmo conjunto de acordes nas três formas.
- Obtido:
  - `C#` → 8 (C♯, C♯m, C♯5, C♯7, D♭7, D♭maj7, C♯m7, C♯°7).
  - `dó sustenido` → 4 (C♯, C♯m, C♯5, C♯°7). Faltam C♯7 e C♯m7.
  - `do#` → 2 (C♯7, C♯m7). Falta o próprio C♯.
  - `fa sustenido` → 4 (F♯m, F♯, G/F♯, F♯5) e `fá#` → 7 (F♯7, F♯maj7, F♯m7, F♯°7…). Os dois conjuntos não têm nenhum acorde em comum.
- Provável causa: os nomes completos misturam "Sustenido" e "♯". Por exemplo, `src/modulos/dicionario/dados/acordes.ts:274` diz "Fá Sustenido Menor" e as linhas 749, 767, 917, 1044, 1062, 1079, 1536, 1647 e 1950 dizem "Fá♯/Dó♯/Sol♯ …". A busca compara o texto literal. Vale normalizar `sustenido`↔`♯`↔`#` e `bemol`↔`♭`↔`b` antes de comparar.

### [MÉDIO] 2. Erros de teoria que um professor corrigiria
- **"Cadeia de Dominantes Secundários"** (`progressoes.ts:233`): Cmaj7 – **B7 – Am7** – D7 – Gmaj7. B7 é a dominante de Em, não de Am. B7→Am7 não é uma resolução de dominante, então a "cadeia" se quebra. Uma cadeia de verdade seria, por exemplo, Cmaj7 – E7 – A7 – D7 – G (ou E7 – Am7 – D7 – Gmaj7).
- **"Chega de Saudade — Intro"** (`progressoes.ts:483`): o romano diz "i – **viiø** – III7 – VImaj7" para Dm – Cm7♭5 – F7 – B♭maj7. Em Ré menor, o viiø é C♯ø. Cm7♭5 é um **♭viiø**, ou seja, o iiø de B♭ (ii–V–I para o VI). Também não é a introdução da música, que começa com outro encadeamento. O mais seguro é chamar de "ii–V para o VI em Ré menor" e tirar o "Intro".
- **C♯°7 / "Passagem Diminuta"** (`acordes.ts:2300` e `progressoes.ts` "Passagem Diminuta"): o texto diz que o C♯°7 "liga o C ao Dm pelo baixo cromático", mas o desenho tem **B♭ no baixo** (5ª corda, casa 1, x12020 sem a 1ª). Tocando C – C♯°7 – Dm7, o baixo vai C → B♭ → D, sem nada cromático. Para a passagem funcionar, o diagrama precisa de C♯ no baixo (por exemplo, x4535x ou x-4-5-3-5-x).
- **"Wave — Esboço"**: o texto fala em "cromatismo de descida no baixo", mas os acordes (Dmaj7 – Em7 – A7♭9 – Dmaj7) não têm cromatismo nenhum. É um ii–V–I genérico. O início de "Wave" tem um diminuto de passagem (Dmaj7 – B♭°7 – Am7 – D7 …).
- **"While My Guitar Gently Weeps" = "Andaluza"**: o verso da música desce Am – Am/G – D/F♯ – F. A linha usa o IV maior (dórico), não é a cadência andaluza i–♭VII–♭VI–V.

### [BAIXO] 3. Shapes de pentatônica ensinados acima da casa 12 quando existem uma oitava abaixo
- Onde: Lições → Escalas, tom Dó (e outros tons agudos).
- Obtido: a Pentatônica Menor de Dó tem o Shape 4 nas casas 15–18 e a Blues tem o Shape 4 nas casas 15–19 (`03-...`). A Pentatônica Maior de Dó tem os Shapes 2–4 nas casas 9–17. O Shape 5 desce para a casa 5, mas o Shape 4 não desce para 3–6. Num violão (sem cutaway), as casas 15–19 quase não são acessíveis. O aluno pensa que o desenho "fica lá em cima".
- Esperado: dobrar uma oitava para baixo qualquer shape que passe da casa 12, como já é feito com os offsets negativos.
- Provável causa: `src/modulos/licoes/escalas/escalas.dados.ts:238` (`startFret = rootFret6 + so.offset`) só faz a volta para offsets negativos.

### [BAIXO] 4. Detalhes de rótulo e de texto
- O Shape 1 em Mi aparece como "**Casa 0**". Para o aluno, "Posição aberta" ou "Cordas soltas" é mais claro.
- Fmaj7 (`acordes.ts:805`) é desenhado x33210, com C no baixo (é um Fmaj7/C). O texto diz "alternativa ao F com pestana". Indique o baixo ou use xx3210.
- Dadd9 (`acordes.ts:1424`) tem F♯ no baixo (xx4230), ou seja, é um Dadd9/F♯. O nome não avisa.
- "Fmaj9 (shell)": o texto diz "só 3ª e 7ª", mas o desenho também tem raiz e 9ª.
- Garota de Ipanema: o romano é ♭II7, mas a cifra aparece como F♯7. Em Fá, o certo é G♭7.
- Exemplos discutíveis: "Ironic" (Alanis) como i–♭VI–♭III–♭VII; "Asa Branca" como mixolídio com ♭VII (a melodia é maior, com I–IV–V); "Cissy Strut" como Em7–A7; "Desafinado"/"Corcovado" como IV–iii–ii–V–I. Melhor tirar ou trocar por exemplos certos.
- Os romanos do "Blues 12 Compassos (simplificado)" e do "Blues de 8 Compassos" não têm o "7", mas os acordes são todos dominantes (E7, A7…).
- "Já afinei" no Dia 1 dá a conquista "Afinou o violão" sem passar pelo afinador. É um sistema de confiança, e o aluno pode estranhar.

## Conferido sem defeito
- **Acordes:** as 172 vozes têm notas e funções corretas. Nenhuma nota tem a função errada (por exemplo, "3ª" numa nota que não é a 3ª). A forma e o baixo de todas as inversões batem. Os diminutos com baixo que não é a raiz (F♯°7, G°7) são aceitáveis, porque o acorde é simétrico. Os casos já corrigidos (C♯°7 = B♭ D♭ E G, Misty, Creep, iiø em Ré/Dó/Fá/Si♭/Mi menor, Cidadão/Zé Geraldo) estão certos, exceto o baixo do C♯°7 descrito no bug 2.
- **Progressões checadas:** Let It Be, Zombie, Pachelbel, Autumn Leaves (A), Fly Me to the Moon, Misty, Creep, Wonderwall, Sweet Child, Garota de Ipanema, Coltrane, Blue Bossa, Stella, Bond/My Funny Valentine e blues de 12/8. Todas estão corretas ou são simplificações aceitáveis.
- **Regressão:** com nome vazio, o botão não avança. Depois "Aluno Teste" → Painel → Dias 1 a 7 → música "Primeiros passos" tocada inteira a 70 bpm → "Concluir passo" no Dia 7 → "Dia 7 concluído! +60 XP". A conquista "Primeira música" aparece no Painel.
- **Duas abas:** a aba A concluiu d3-2 (G→C 40/min) e a aba B concluiu d4-1 (D→G 21/min). O storage final tinha os dois passos e os dois recordes, e o XP ficou em 495 + 20 = 515.
- **375 px:** Painel, Dicionário, Escalas, Música e Trilha não têm rolagem horizontal (`scrollWidth` = 375).
- **Console:** nenhum erro durante a sessão.

## Não testado
- A meta diária passando de 20/20.
- Microfone (afinador, reconhecimento, "Avançar quando eu tocar certo"), iOS/Safari e Firefox.
- Service worker e uso offline real do build. Não rodei `npm run build` nesta rodada.
- Timbre e qualidade do som: só medi os horários agendados.
- Medi a sincronia com a aba na frente e a 62 fps, mas o pane do app pode estar recolhido. Confirme num aparelho real.

## Sugestões de UX
- Normalizar "sustenido/bemol/#/b/♯/♭" na busca e padronizar os `fullName` (ou só "Sustenido", ou só "♯").
- Teto de recorde por dia da trilha, ou uma confirmação ("59/min? Toque de novo para confirmar").
- Rotular o Shape 1 em Mi como "Posição aberta".
- Mostrar o baixo no nome quando o desenho é uma inversão (Fmaj7/C, Dadd9/F♯).

## Veredito
**Pode ir para produção depois de corrigir os textos do bug 2 (conteúdo errado ensinado) e a busca do bug 1. São correções simples de dados.**
Todos os ALTO e MÉDIO da r2 estão corrigidos e reproduzidos: shapes, busca sem acento, aviso de som em todas as telas e sincronia visual. A conferência completa das escalas (pentatônicas, blues e 3 notas por corda em 5 tons) e dos 172 diagramas não achou nenhuma nota errada. Os problemas que restam são de conteúdo e busca: um professor veria a "cadeia de dominantes" quebrada, o "viiø" de Chega de Saudade e o C♯°7 sem o baixo cromático. Nenhum CRÍTICO ou ALTO.

# Visão 2 — "Roda": a escola de violão e guitarra que escuta você

> Data: 24/12/2026. Pesquisa feita com consulta web pontual (licenças de samples conferidas na fonte) e
> conhecimento consolidado. Os pontos que não puderam ser conferidos na fonte foram removidos. Preços de concorrentes
> não são citados de propósito (mudam com frequência).

## 1. O problema

O app atual tem a teoria certa (301+ testes, diagramas conferidos nota a nota), mas **parece feito por IA**:
tema roxo-neon de dashboard, cartões iguais, arco-íris de categorias, e a experiência é uma lista de telas
(dicionário, lições, treino) em vez de **um professor que conduz, escuta e mostra a evolução**.

## 2. O que os melhores fazem — e onde falham

| App | Faz muito bem | Falha |
|---|---|---|
| Yousician | Ouve pelo microfone (nota/acorde) com retorno imediato; tablatura rolando; trilhas por foco | Assinatura cara, limite diário grátis; detecção sofre com ruído/desafinação; premia "acertar no tempo", não técnica |
| Fender Play | Vídeos curtos bem produzidos; trilhas por estilo | Em geral não escuta o aluno; "lista de vídeos"; quase nada brasileiro |
| Justin Guitar | Melhor currículo (Grades 1–9); **One Minute Changes**; ordem de acordes D-A-E → Am-Em-Dm → G-C → F | Inglês; app pago para músicas; não ouve técnica |
| Simply Guitar | Onboarding suave; detecção de acorde | Assinatura agressiva; raso após meses |
| Rocksmith+ | Dificuldade dinâmica nota a nota com guitarra real | Latência/cabos; foco em elétrica; pouca técnica |
| Ultimate Guitar / Songsterr / Guitar Pro | Acervo, tab sincronizada, loop e *slow-down* | Consulta, não ensino; anúncios/paywall; qualidade variável |
| Chordify | Extrai acordes de qualquer música | Acordes aproximados; não ensina |
| Cifra Club | Maior acervo em português, grátis, afinador, simplificar acordes | Sem progressão pedagógica nem feedback; iniciante não sabe por onde começar |

**Lacunas que ninguém cobre bem** — e que viram nosso posicionamento:

1. Currículo sério **em português**, grátis, sem anúncio, sem login.
2. Feedback de **troca de acorde e ritmo** (o que realmente trava o iniciante), não só de nota.
3. **Privacidade total**: o microfone é processado no aparelho; nada sai dele (LGPD, art. 14 — menores).
4. **Evolução comprovada**: "você no dia 1 × hoje", com gravação e números de habilidade real.
5. Repertório brasileiro **legal** e progressivo (folclore em domínio público + progressões livres).
6. Técnica e dor nos dedos integradas (principal motivo de desistência nas 3 primeiras semanas).
7. Repetição espaçada **de habilidades** (pares de troca, batidas), não só de flashcards.

## 3. Pedagogia que o app passa a seguir

- **Ordem de acordes**: Em/Am/E (mesma forma) → D/A → G/C → Dm → F simplificado (Fmaj7) → pestana.
- **Ritmo desde o 1º dia**: pulso com um acorde só antes do segundo acorde; a mão direita nunca para.
- **One Minute Changes** com contagem automática pelo microfone; o recorde vira gráfico.
- **Metrônomo progressivo**: só sobe 5–10% de BPM após 3 execuções limpas no BPM atual.
- **Prática deliberada** (Ericsson 1993): meta específica, foco no ponto fraco, retorno imediato.
- **Intercalação e espaçamento** (Shea & Morgan 1979): o aquecimento mistura habilidades antigas fracas.
- **Sessão curta**: 3 blocos — aquecimento/revisão (3 min) → habilidade nova (5–8 min) → música (5 min).
- **Aviso de pausa** após ~20 min e "medidor de calos" que normaliza a dor das primeiras semanas.

## 4. Motivação sem gamificação vazia (Teoria da Autodeterminação)

- **Autonomia**: o aluno escolhe instrumento (violão/guitarra), estilo, meta semanal e música.
- **Competência**: métricas de habilidade real no lugar de moedas — trocas/min por par, BPM limpo máximo,
  precisão rítmica em ms, acordes dominados. XP continua, mas é secundário.
- **Pertencimento sem servidor**: cartão de progresso exportável, modo dupla no mesmo aparelho, plano de
  estudo em JSON/QR que o professor gera e o aluno importa.
- **Semana flexível** ("4 de 7 dias") em vez de sequência que zera; nunca culpa, nunca "você falhou".
- Evitar: ranking global, loja cosmética, notificação culpabilizante, tom infantil.

## 5. O que só um app web local consegue

- **Web Audio/AudioWorklet**: pitch (YIN/MPM) e acorde (chromagrama contra o molde **esperado** — confirmar
  "é o acorde certo?" é muito mais robusto que reconhecer livremente) e *onsets* para ritmo.
- **Calibração de latência**: (A) tap-to-click — mediana do desvio entre o clique e o toque/batida;
  (B) loopback — o app emite um clique e o próprio microfone o capta (só com alto-falante).
  Ponto de partida: `AudioContext.outputLatency`/`baseLatency`; offset salvo por aparelho.
- **MediaRecorder** + IndexedDB: gravar a prática e comparar antes/depois.
- **PWA offline** com `navigator.storage.persist()` e backup por arquivo (sem conta).

## 6. A experiência nova

### Identidade "Roda"
- Nome: **Roda** — de roda de violão (e da roda das quintas). Tom: amigo mais velho que toca bem.
- Cor: noite de madeira escura (`#120e0b`), tinta creme, **laranja-sol** como única cor de ação e
  **bronze de corda** para "soando agora". Dados em seis tons de terra, não arco-íris.
- Tipografia: display pesado (Roda Display = Red Hat Display, OFL), **itálico serifado** editorial para a
  voz do professor, monoespaçada para cifras. Tudo empacotado (offline).
- Assinatura gráfica: **as seis cordas** (linhas de bronze) e a **boca do violão** (logo: roseta).
- Microanimação: elementos "vibram" como corda ao tocar (mola curta), nunca *bounce* genérico.

### Pilares de produto
1. **Diagnóstico inicial** (2 min): já toca? quais acordes? consegue manter pulso? → nível e plano.
2. **Plano do dia adaptativo**: 3 blocos montados a partir das habilidades fracas (repetição espaçada).
3. **Escuta no centro**: afinador, troca de acordes contada pelo microfone, "avança quando tocar certo".
4. **Tocar junto**: cifra rolando com base (bateria/baixo) em tom e BPM ajustáveis, *loop* de trecho.
5. **Ritmo com latência calibrada**: histograma de adiantado/atrasado em ms por batida.
6. **Duas trilhas**: violão (dedilhado, batidas brasileiras) e guitarra (power chords, abafamento,
   *bends*, distorção simulada no Tone.js).
7. **Evolução real**: gráfico de trocas/min, BPM limpo, precisão rítmica e gravações dia 1 × hoje.
8. **Repertório legal**: folclore brasileiro e tradicionais internacionais (melodia tradicional,
   cifra própria) + "bases no estilo de" com progressões livres (I–V–vi–IV, blues, andaluza).

### Repertório seguro (não reproduzir letras nem arranjos)
Ciranda Cirandinha, Atirei o Pau no Gato, Terezinha de Jesus, Marcha Soldado, Escravos de Jó, Peixe Vivo
(cantiga popular de autoria desconhecida; partituras a classificam como domínio público — ex.: sheetmusicdirect.com ID 1415185 —
e o tesauro da UFRGS a lista entre as cantigas infantis; usar só a melodia tradicional, nunca um arranjo publicado), Oh! Susanna, Amazing Grace, House of the Rising Sun (tradicional — não o arranjo dos
Animals), Greensleeves, Scarborough Fair (tradicional), Ode à Alegria, Noite Feliz.
**Não usar**: Asa Branca (Gonzaga/Teixeira, protegida até ~2060), letra brasileira de "Parabéns a Você".

## 7. Ideias "fora da caixa" priorizadas

| # | Ideia | Impacto | Esforço |
|---|---|---|---|
| 1 | One Minute Changes contado pelo microfone + gráfico de recorde | Alto | Baixo |
| 2 | Revisão espaçada de pares de troca e batidas (aquecimento automático) | Alto | Baixo |
| 3 | Semana flexível no lugar de streak | Alto | Baixo |
| 4 | Metrônomo que escuta (onset × clique, calibrado) | Alto | Médio |
| 5 | "Você no dia 1 × hoje" (gravação local) | Alto | Médio |
| 6 | Toque com a banda (bateria + baixo em Tone.js) | Médio | Baixo |
| 7 | Simplificador que ensina (F → Fmaj7 → pestana, com meta) | Médio | Médio |
| 8 | Onboarding de dor e postura + medidor de calos | Médio | Baixo |
| 9 | Ouvido em 30 s (maior/menor, trocou?, repita a batida) | Médio | Médio |
| 10 | Modo dupla / plano do professor por QR | Médio | Alto |

## 8. Samples offline (aguardando OK do Eder para baixar)

| Opção | Licença | Atribuição | Download | Observações |
|---|---|---|---|---|
| **Recomendada:** FluidR3_GM via gleitz/midi-js-soundfonts — `acoustic_guitar_nylon`, `acoustic_guitar_steel`, `electric_guitar_clean`, `distortion_guitar` | CC BY 3.0 (https://creativecommons.org/licenses/by/3.0/) — conferida no README | Sim: "Samples: FluidR3_GM (Frank Wen), CC BY 3.0" | https://github.com/gleitz/midi-js-soundfonts (pastas `FluidR3_GM/<instrumento>-mp3/`, um arquivo por nota) | É a **mesma fonte que o app já usa da CDN** — mesmo som, só que empacotado. Recortar E2–E6 (~50 notas × 4 instrumentos); o tamanho será medido no download |
| Alternativa: nbrosowsky/tonejs-instruments — `guitar-acoustic`, `guitar-electric` | Código MIT, samples CC BY 3.0 | Sim | https://github.com/nbrosowsky/tonejs-instruments (`samples/`) | Feito para `Tone.Sampler`; ler `sample-source-info.txt`; sem violão de nylon confirmado |
| Evitar: MusyngKite | CC BY-SA 3.0 | Sim + share-alike | — | Share-alike complica |

Plano: com o OK, baixar só as notas usadas para `public/samples/<instrumento>/`, trocar `baseUrl` no
`audio.ts`, incluir `mp3` no precache e criar a tela **Créditos**.

## 9. Ordem de entrega

1. **Pesquisa e visão** (este documento).
2. **Design system "Roda" + telas-chave** (boas-vindas, painel, dicionário, tocar música) com prints.
3. **Funcionalidades**: diagnóstico + plano do dia; troca contada pelo microfone; ritmo calibrado;
   tocar junto com banda; trilha de guitarra; evolução; samples locais (após OK).

## Fontes
- Concorrentes: yousician.com · fender.com/play · justinguitar.com (One Minute Changes:
  justinguitar.com/guitar-lessons/one-minute-changes-b-112) · hellosimply.com/simply-guitar ·
  ubisoft.com/…/rocksmith/plus · ultimate-guitar.com · songsterr.com · guitar-pro.com · chordify.net ·
  cifraclub.com.br
- Pedagogia: Ericsson, Krampe & Tesch-Römer (1993) psycnet.apa.org/record/1993-40718-001 · Shea & Morgan (1979)
  doi.org/10.1037/0278-7393.5.2.179
- Motivação: selfdeterminationtheory.org/theory · Deci, Koestner & Ryan (1999) doi.org/10.1037/0033-2909.125.6.627
- Web: MDN AudioWorklet, AudioContext.outputLatency, MediaRecorder, StorageManager.persist
- Samples: github.com/gleitz/midi-js-soundfonts · github.com/nbrosowsky/tonejs-instruments
- Direito autoral: Lei 9.610/98 (planalto.gov.br/ccivil_03/leis/l9610.htm)

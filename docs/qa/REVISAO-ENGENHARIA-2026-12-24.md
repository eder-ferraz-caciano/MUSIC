# Revisão de engenharia — MUSIC (Master Strings), branch `feat/aprender-tocando`

> Data: 2026-12-24. Revisão só de leitura do código, da documentação e dos relatórios de QA. Nenhum arquivo foi alterado além deste.
> Verificações rodadas: `npm test` (32 arquivos e 228 testes, todos verdes), `npm run lint` (limpo), `npm run build` (ok: vue-tsc e vite em 2,7 s, PWA com 84 entradas e 934 KiB em precache) e `npm audit` (4 moderadas, todas de dev).

## Veredito de engenharia

**Ainda não está pronto para produção. O app está perto, e nenhum bug bloqueia por completo.**

- O domínio está sólido:
  - Os acordes do repertório estão corretos.
  - As batidas estão corretas.
  - O metrônomo é agendado pelo relógio do áudio.
  - O afinador usa YIN.
  - Todos os acordes do dicionário são validados por teste contra a fórmula do nome.
- Faltam correções antes de publicar:
  - **2 ALTO** quebram a coerência que o dono pediu: a conquista "Tocou uma música inteira" sai sem tocar, e a cifra perde a sincronia com o áudio.
  - **6 MÉDIO**, quase todos de iOS/Safari e de persistência.
- Estimativa: 1–2 dias de correção e mais uma rodada de QA no aparelho real (iPhone e Android).

---

## Achados por severidade

### CRÍTICO

Nenhum.

### ALTO

**A1. Conquista e XP de "música tocada" sem tocar nada**
- Arquivos:
  - `src/modulos/trilha/DiaTrilhaTela.vue:66`
  - `src/modulos/trilha/componentes/PassoMusica.vue` (botão "Já toquei inteira")
- Cenário:
  1. No Dia 7, o aluno clica "Já toquei inteira" sem abrir a música.
  2. `registrarMusicaTocada` é chamado e dá 50 XP.
  3. Desbloqueia `musica-1` ("Tocou uma música inteira").
  4. A frase do Painel passa a dizer "você já sabe 1 música".
- Correção:
  - O passo da trilha só conclui com XP do passo.
  - `registrarMusicaTocada` fica restrito ao player: fim real ou modo microfone.
  - Outra opção: o botão só habilita depois que `dados.musicas` contém o id.

**A2. A cifra sincronizada depende de `Tone.Draw` (rAF) e de um `watch` com valor**
- Arquivos:
  - `src/modulos/musicas/usarPlayerMusica.ts:30-39`
  - `src/compartilhado/metronomo.ts:49`
- Cenário:
  - O player avança por `watch(metronomo.tempoAtual)`, e o ref é escrito em `Tone.getDraw().schedule` (requestAnimationFrame).
  - Aba em segundo plano, celular com tela bloqueada ou um engasgo de mais de 250 ms:
    - O Draw descarta eventos vencidos e o rAF pausa.
    - Os cliques continuam, mas a cifra para ou pula tempos. Dois ticks antes do flush do Vue viram um só disparo do `watch`.
    - O resultado é compasso visual fora do compasso sonoro.
  - O acompanhamento (`audio.playChord`) é disparado no rAF e sem horário:
    - O Sampler usa `Tone.now()`, que soma o lookAhead de 0,1 s.
    - O acorde soa cerca de 100 ms depois do clique do tempo 1, um "flam" audível.
- Correção:
  - Avançar o estado do player dentro do callback do `Tone.Loop` (`tick(hora)`). Pode ser com um `onTempo(cb)` no metrônomo, contando tempos e não valores.
  - Tocar o acorde com `triggerAttack(notas, hora)`.
  - Deixar o Draw só para a parte visual.
  - Adicionar teste de que N tempos geram N chamadas de `aoTempo`.

### MÉDIO

**M1. O microfone no iOS/Safari pode ficar mudo**
- Arquivos:
  - `src/modulos/praticar/afinador/useAfinador.ts:81`
  - `src/modulos/praticar/reconhecer/useReconhecimentoAcorde.ts:116`
- Cenário:
  - O `new AudioContext()` é criado depois do `await getUserMedia`, já fora do gesto do usuário.
  - No Safari o contexto nasce `suspended`, e o analisador devolve zeros.
  - O afinador fica "ouvindo" para sempre sem leitura.
- Correção:
  - Criar o contexto (ou dar `resume()`) de forma síncrona no clique, antes do `await`, e chamar `await contexto.resume()` depois.
  - Usar o contexto do Tone (`Tone.getContext().rawContext`) para não abrir dois.

**M2. localStorage sem proteção nas stores**
- Arquivos:
  - `src/compartilhado/jornada/jornada.estado.ts:25,30`
  - `src/compartilhado/progresso.estado.ts:26,40,48,53`
  - `src/compartilhado/treino/estatisticas.estado.ts:85,88`
- Cenário:
  - Com armazenamento bloqueado (cookies desativados, alguns iframes, modo restrito), `localStorage.getItem` lança `SecurityError` na criação da store, e o app fica com tela branca.
  - Com `QuotaExceededError`, `setItem` lança dentro de ações como concluir passo.
  - Só `preferencias.estado.ts` já é tolerante.
- Correção:
  - Um único `armazenamento.ts` com `ler`/`gravar` em try/catch, reaproveitado por todas as stores.
  - Teste com um storage que lança.

**M3. "Música tocada" sem ter tocado a música inteira**
- Arquivo: `src/modulos/musicas/usarPlayerMusica.ts:35-37`
- Cenário: clicar no último compasso (`irPara`) e dar play. Depois da contagem, o evento é `fim`, e saem o XP e a conquista. Também conta a 50% ou começando do meio.
- Correção:
  - Registrar só se a execução começou no índice 0 (ou no início do loop "música inteira") e passou por todos os compassos.
  - Guardar um `compassosTocados` no player.

**M4. Modo microfone com acompanhamento ligado se "ouve" sozinho**
- Arquivos:
  - `src/modulos/musicas/componentes/MicrofoneMusica.vue:28-39`
  - `useReconhecimentoAcorde.ts:118` (`echoCancellation: false`)
- Cenário: o acompanhamento toca o acorde certo no alto-falante, o microfone capta, e o compasso avança e a música "termina" sem o aluno tocar. Isso gera conquista falsa.
- Correção: no modo microfone, desligar ou bloquear o acompanhamento, ou ignorar o reconhecimento por cerca de 1,5 s depois de cada `playChord`.

**M5. A animação da batida guiada roda adiantada em relação ao som**
- Arquivo: `src/modulos/trilha/componentes/PassoBatida.vue:32-38`
- Cenário:
  - O relógio visual usa `performance.now() + 50`.
  - O Transport começa em `'+0.05'` sobre `Tone.now()`, que já soma 0,1 s de lookAhead, além da latência de saída.
  - O destaque anda cerca de 100–150 ms antes do clique, e isso ensina o aluno a tocar adiantado.
- Correção:
  - Derivar `segundos` de `Tone.getTransport().seconds`, ou usar o `tempoAtual` do metrônomo.
  - Outra opção: `inicio` = horário de start do Transport convertido via `Tone.getContext().currentTime`.

**M6. Samples só da CDN externa: primeiro uso offline sem som e CSP difícil**
- Arquivos:
  - `src/compartilhado/audio.ts:17,75`
  - `vite.config.ts:31-41`
- Cenário:
  - Os samples vêm de `gleitz.github.io` e só entram no cache depois do primeiro uso.
  - Offline na primeira vez, ou com a CDN fora: `loading` fica `true` para sempre, e os botões "ouvir" não fazem nada, sem mensagem.
  - O construtor já baixa os samples e cria nós do Tone no import, antes de qualquer gesto. O console mostra o aviso de AudioContext.
- Correção:
  - Copiar os 11×4 mp3 para `public/samples` (ou ao menos o preset padrão) e incluir no precache.
  - Tratar `onerror` do Sampler com uma mensagem.
  - Criar os nós sob demanda dentro de `init()`.

### BAIXO

- **B1. Timeouts sem cancelamento.** `setTimeout` sem cancelar ao desmontar em `src/modulos/licoes/componentes/ExercicioOuvido.vue:30` e `src/modulos/praticar/treino/componentes/TreinoOuvido.vue:44`. Há uma nota "fantasma" ao sair da tela em menos de 650 ms. Usar `useAgendador()`.
- **B2. Sem versão no formato salvo.** `lerJornada` (`src/compartilhado/jornada/jornada.ts:42`) é tolerante campo a campo, o que é bom, mas não há `versao`, e uma mudança futura de schema não tem onde migrar. O XP também não é reconciliado com `passosConcluidos`: dá para editar à mão, o que é aceitável. Adicionar `versao: 1`.
- **B3. Duas abas abertas.** Uma sobrescreve a jornada da outra, porque não há listener `storage` e a última gravação vence. Ouvir `window.addEventListener('storage')` e recarregar `dados`.
- **B4. Descrição da balada.** Em `src/compartilhado/batidas.ts:55-57`, a descrição diz "baixo, baixo-cima, cima-baixo-cima", mas os golpes `[B,P,B,C,P,C,B,P]` terminam em pausa ("cima-baixo"). Ajustar o texto ou o último golpe para `C`. As outras batidas conferem: Pop ↓ ↓↑ ↑↓↑ = `[B,P,B,C,P,C,B,C]` ✓, valsa ✓.
- **B5. Reconhecimento com a mesma tônica.** Em `src/compartilhado/reconhecimento/modelos.ts:92`, a regra `ganhou` aceita qualquer candidato com a mesma tônica (alvo C, melhor Cm). A exigência de "nenhuma nota faltando" quase sempre segura o caso, mas com vazamento espectral um Cm pode passar como C. Restringir o empate a modelos cujo conjunto de notas contém o do alvo.
- **B6. Transport cancelado globalmente.** `metronomo.parar()` dá `Transport.cancel()` global (`src/compartilhado/metronomo.ts:68-69`). Hoje só o metrônomo usa o Transport, mas qualquer uso futuro seria apagado. Cancelar só o próprio `Loop`.
- **B7. F marcado como acorde aberto.** `F` está na categoria `triad_open`, embora seja pestana (`dados/acordes.ts:155`). É só rotulagem.
- **B8. Node 20 no deploy.** `deploy.yml` usa Node 20 (EOL em abr/2026). Vite 8 e ESLint 10 exigem 20.19+. Subir para 22 LTS.
- **B9. `npm audit`.** São 4 moderadas (minimatch via `vite-plugin-pwa`/`workbox-build`), só de build. O fix automático rebaixa o plugin para 1.1.0 (quebra). Acompanhar o upstream; não afeta o produto estático.
- **B10. Bundle.** O chunk `Pagina-*.js` tem 257 kB (66 kB gzip), porque o Tone.js entra pelo componente global `Pagina`. Toda tela baixa o Tone, mesmo as que não tocam som. Importar `audio`/`metronomo` de forma dinâmica nas ações ou separar em `manualChunks`.
- **B11. Itens antigos de QA ainda abertos (contestados ou fora de escopo):** cadeado que abre (intencional) e painel do Dicionário que cobre a grade. Recomendo trocar o cadeado por "recomendado" antes de publicar, para coerência para o leigo.

---

## Correção do domínio (conferida no código)

| Item | Situação |
| --- | --- |
| Acordes do repertório (Em, Am, G, C, D, E, A, Dm) e F | **Corretos**: casas, cordas abafadas (C ×6; D/Dm ××), dedos e dicas batem. Os dedos de G (2-1-3) e D (1-3-2) seguem o padrão didático |
| Dicionário inteiro | Validado por `tests/modulos/dicionario/validar-acordes.test.ts`: notas contra a fórmula, baixo, cordas sem marcação e casas fora do diagrama |
| Cifras do repertório | O QA de 18/12 conferiu as 12 músicas (I–V, I–IV–V e Am–Dm–E), e os tipos restringem `ChordId`. Nenhum erro encontrado |
| Batidas | Corretas, exceto o texto da balada (B4) |
| Metrônomo | Correto: `Tone.Loop` no Transport com o horário do áudio (sem deriva), acento no 1 e no 4 do 6/8, tap tempo pela média de até 6 toques, BPM entre 40 e 220 |
| Sincronia cifra × BPM | A matemática pura (`compassoNoInstante`, `proximoIndice`, loop) está correta e testada. **A ligação ao áudio tem falha (A2)** |
| Afinador | YIN com limiar de 0,15, interpolação parabólica, A4 = 440, cents arredondados, faixa de 60 a 1400 Hz (cobre drop-D), mediana de 5 leituras e sentido aperte/afrouxe correto. Falta só o `resume()` no iOS (M1) |
| Reconhecimento (croma) | Faz sentido para beta: FFT de 16384 (cerca de 2,9 Hz/bin a 48 kHz), picos locais, peso decrescente, atenuação do 3º harmônico, cosseno contra 36 modelos (maior, menor e 7), estabilidade em 4 quadros. A latência fica em torno de 0,35–0,6 s. Riscos: M4 e B5 |

## Estado e coerência

- **Leitura tolerante:** JSON inválido vira estado vazio, campos ruins são filtrados e os dias ficam limitados a 1–7. O XP de passo e de acorde conta só uma vez.
- **Recorde de troca:** protegido contra toque rápido e tecla segurada. Abandonar o treino no meio não grava recorde parcial.
- **Problemas:**
  - Conquistas falsas (A1, M3, M4).
  - Falta de proteção do storage (M2).
  - Falta de versão (B2) e de sincronia entre abas (B3).
  - Não há estados impossíveis graves: dia concluído fora de ordem é permitido de propósito.

## Feito, parcial e pendente

| Entrega (ROADMAP) | Status | Observação |
| --- | --- | --- |
| 1. Clareza e identidade (timbre no menu, Como tocar, Escalas) | Feito | Commits 27e624c e outros |
| 2. Afinador e metrônomo | Feito | Falta o ajuste de iOS (M1) |
| 3. Treino ativo (quiz no braço, ouvido, estatísticas, sequência) | Feito | Com testes |
| 4. Dicionário 2.0 (braço inteiro, capo, busca por notas, minha progressão) | Feito | 4b10a67 e correções do QA de 17/12 |
| 5. Exercícios nas lições, revisão espaçada e meta diária | Feito | 4b1fd6b |
| 6. PWA, canhoto, atalhos, notação Dó/C | Feito | Parcial no offline: samples externos (M6) |
| 7. Músicas com cifra sincronizada | Parcial | Funciona, mas a sincronia de áudio (A2) e o critério de "tocada" (M3) estão errados |
| 8. Reconhecimento de acorde (beta) | Parcial | Sem validação com violão real, e há o eco do acompanhamento (M4) |
| 9. Trilha gamificada de 7 dias | Parcial | A conquista de música é falsa (A1) |
| 10. Animações didáticas | Feito | Respeitam `prefers-reduced-motion`. Batida adiantada (M5) |
| Pendentes do QA de 17/12 e 18/12 | Resolvidos | Ficam o cadeado e o painel que cobre a grade (contestados) |
| Testes manuais com som real, iOS e teclado | Pendente | O próprio QA lista como "não testado" |

## Testes

- **Cobertura boa na lógica pura:** teoria, acordes, progressões, metrônomo, jornada, player puro, croma com sinais sintéticos, afinador e trilha.
- **Faltam testes para:**
  1. A ligação entre metrônomo e player (N tempos geram N avanços; nenhum tempo perdido; acorde agendado em `hora`).
  2. O critério de "música tocada inteira" (começar no meio não conta).
  3. A trilha, para garantir que o passo de música não registre música sem tocá-la.
  4. As stores com um localStorage que lança (`SecurityError` e `QuotaExceeded`).
  5. Os composables de microfone com mocks de `getUserMedia` e AudioContext: libera as tracks no unmount e trata o estado `suspended`.
  6. Um E2E (Playwright) do fluxo: boas-vindas → Painel → Dia 1 a 7 → música até o fim.
  7. O cancelamento de timers ao desmontar (B1).

## Padrões do dono (`padrao-frontend`)

- **Conforme:**
  - Módulos por assunto.
  - Rotas que espelham as pastas (`/praticar/afinador` → `modulos/praticar/afinador/`).
  - Componentes globais em `src/componentes`.
  - Regions e `@apply` no `<style scoped>`.
  - Lint limpo.
- **Desvios:**
  - `PainelAcordeSelecionado.vue:47-49` usa utilitários Tailwind direto nas classes de `<Transition>`. Deveria usar classes semânticas (`painel-entrada--ativa`).
  - `src/compartilhado/audio.ts` tem nomes e comentários em inglês (`AudioManager`, `playChord`), contra a convenção de português e comentários curtos. Também há `useProgressStore`, `lessonsProgress` etc.
  - Os nomes dos composables misturam `use*` e `usar*` (`useAfinador` × `usarPlayerMusica`).
  - O Tone entra no componente global `Pagina` (B10). A responsabilidade de áudio não deveria estar num componente de layout.
  - O `CLAUDE.md` cita `src/data/`, que não existe mais. Os dados estão em `modulos/*/dados`. A documentação está desatualizada.

## Checklist de produção

- [x] `npm test`, `lint`, `typecheck` e `build` verdes. O CI roda lint, teste e build antes do deploy.
- [x] Code splitting por rota (lazy). A maior tela tem 24 kB.
- [ ] Tirar o Tone.js do chunk global `Pagina` (B10).
- [x] Base `./` com hash router: é compatível com GitHub Pages em qualquer subcaminho.
- [x] PWA com manifest, ícones 192/512/maskable, `autoUpdate` e fallback de navegação.
- [ ] Samples locais no precache (M6).
- [x] `lang="pt-BR"`, `<title>`, `description` e `theme-color`.
- [ ] Open Graph e Twitter card, `robots.txt` e canonical.
- [ ] CSP: o GitHub Pages não permite headers. Usar `<meta http-equiv="Content-Security-Policy">` (`default-src 'self'; media-src/connect-src` para a CDN dos samples, ou só `'self'` depois do M6). Para HSTS e outros headers, publicar em Netlify ou Cloudflare Pages.
- [x] HTTPS, que o microfone exige, garantido pelo Pages.
- [ ] Corrigir A1, A2, M1–M5.
- [ ] Teste manual em iPhone (Safari) e Android (Chrome): som, afinador, reconhecimento, tela bloqueada durante a música.
- [ ] Node 22 no workflow (B8).
- [~] `npm audit`: 4 moderadas só de build, aceitáveis por ora (B9).

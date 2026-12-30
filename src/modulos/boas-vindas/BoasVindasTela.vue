<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { LoaderCircle } from 'lucide-vue-next'
import Botao from '../../componentes/Botao.vue'
import LogoMusic from '../../componentes/LogoMusic.vue'
import PerguntasDiagnostico from './componentes/PerguntasDiagnostico.vue'
import { pontoDePartida, type RespostasDiagnostico } from './diagnostico'
import { apagarRascunho, gravarRascunho, lerRascunho } from './rascunho'
import { armazenamentoDisponivel } from '../../compartilhado/armazenamento'
import { useAprendizados } from '../../compartilhado/aprendizados/aprendizados.estado'
import { useJornada } from '../../compartilhado/jornada/jornada.estado'
import { usePreferencias } from '../../compartilhado/preferencias.estado'
import { TAMANHO_MAX_NOME, normalizarNome, useProgressStore } from '../../compartilhado/progresso.estado'

const roteador = useRouter()
const progresso = useProgressStore()
const preferencias = usePreferencias()

// #region Formulário de nome
const nome = ref(progresso.userName)
// Quem chega pela primeira vez responde o diagnóstico; quem volta vai direto ao painel
const novo = !progresso.userName
const rascunho = novo ? lerRascunho() : null
if (rascunho) nome.value = rascunho.nome
const respostas = ref<RespostasDiagnostico>(rascunho ?? { instrumento: 'violao-nylon', experiencia: 'nunca' })
// Atualizar a página no meio não apaga o que já foi preenchido
watch([nome, respostas], () => novo && gravarRascunho({ nome: nome.value, ...respostas.value }), { deep: true })

// Salva o nome, aplica o diagnóstico (timbre e ponto de partida) e entra
const erroNome = ref('')
// Sem armazenamento, o rodapé não promete salvar
const salva = armazenamentoDisponivel()
// Some assim que o nome é corrigido
watch(nome, (v) => normalizarNome(v) && (erroNome.value = ''))
/** Rede lenta: a próxima tela ainda baixa; o botão mostra que o toque valeu. */
const entrando = ref(false)
const irPara = async (rota: string) => {
    entrando.value = true
    await roteador.push(rota).finally(() => (entrando.value = false))
}
const entrar = () => {
    const nomeLimpo = normalizarNome(nome.value)
    erroNome.value = nomeLimpo ? '' : 'Escreva um nome ou apelido com pelo menos uma letra.'
    if (!nomeLimpo) return
    progresso.setUserName(nomeLimpo)
    apagarRascunho()
    if (!novo) return void irPara('/painel')
    const ponto = pontoDePartida(respostas.value)
    // Dias antes do ponto de partida ficam "pulados": liberam a trilha sem fingir que foram feitos
    useJornada().pularAte(ponto.dia)
    preferencias.instrumento = respostas.value.instrumento === 'guitarra' ? 'guitarra' : 'violao'
    preferencias.timbre = ponto.timbre
    preferencias.curso = ponto.curso
    if (ponto.curso && ponto.aula) useAprendizados().comecarEm(ponto.curso, ponto.aula)
    void irPara(ponto.rota)
}
// #endregion

// #region Promessas do app (o que o aluno ganha, em frases curtas)
// Quem volta para trocar o nome lê sobre o que já estuda
const emCurso = computed(() => (novo ? pontoDePartida(respostas.value).curso : preferencias.curso))
const PROMESSAS = computed(() => [
    { numero: '01', texto: 'Escuta você tocar e cantar pelo microfone — e nada sai do seu aparelho.' },
    {
        numero: '02',
        texto: emCurso.value
            ? 'Aulas curtas: uma coisa nova por vez, sempre com um exercício.'
            : 'Plano curto por dia: aquecer, aprender uma coisa nova, tocar uma música.',
    },
    {
        numero: '03',
        texto: emCurso.value
            ? 'Guarda por onde você passou e mostra o próximo passo.'
            : 'Mostra sua evolução de verdade: trocas por minuto, tempo e ritmo.',
    },
])
// #endregion
</script>

<template>
    <main class="boas-vindas">
        <!-- #region Capa: manchete com as seis cordas ao fundo -->
        <section class="boas-vindas__capa">
            <div class="boas-vindas__cordas" aria-hidden="true">
                <span v-for="c in 6" :key="c" class="boas-vindas__corda" :style="{ '--i': c }" />
            </div>
            <div class="boas-vindas__marca">
                <LogoMusic :tamanho="44" />
                <span class="boas-vindas__nome">Music</span>
            </div>
            <h1 class="boas-vindas__titulo">
                Aprenda música <em class="boas-vindas__enfase">tocando</em>, não decorando.
            </h1>
            <p class="boas-vindas__subtitulo">
                Violão, guitarra, teclado e voz: uma escola que cabe no seu celular e não pede cadastro. Baixe os sons
                uma vez nos Ajustes e toque até sem internet.
            </p>
            <ol class="boas-vindas__promessas">
                <li v-for="p in PROMESSAS" :key="p.numero" class="boas-vindas__promessa">
                    <span class="boas-vindas__numero">{{ p.numero }}</span>
                    {{ p.texto }}
                </li>
            </ol>
        </section>
        <!-- #endregion -->

        <!-- #region Formulário de entrada (folha de caderno) -->
        <form class="boas-vindas__folha" @submit.prevent="entrar">
            <label for="boas-vindas-nome" class="boas-vindas__rotulo">Como a gente te chama?</label>
            <input
                id="boas-vindas-nome"
                v-model="nome"
                type="text"
                placeholder="Seu nome ou apelido"
                class="boas-vindas__campo"
                autocomplete="nickname"
                required
                :aria-invalid="!!erroNome"
                aria-describedby="boas-vindas-erro"
            />
            <!-- Contador perto do limite: o corte não acontece em silêncio -->
            <p v-if="Array.from(nome).length >= TAMANHO_MAX_NOME - 6" class="boas-vindas__contador" aria-live="polite">
                {{ Array.from(nome).length }}/{{ TAMANHO_MAX_NOME }} caracteres{{
                    Array.from(nome).length > TAMANHO_MAX_NOME ? `: fica “${normalizarNome(nome)}”` : ''
                }}.
            </p>
            <p v-if="erroNome" id="boas-vindas-erro" class="boas-vindas__erro" role="alert">{{ erroNome }}</p>
            <PerguntasDiagnostico v-if="novo" v-model="respostas" />
            <p v-if="novo" class="boas-vindas__nota">{{ pontoDePartida(respostas).explicacao }}</p>
            <Botao tipo="submit" variante="primario" class="boas-vindas__botao" :disabled="entrando">
                <LoaderCircle v-if="entrando" class="boas-vindas__girando" aria-hidden="true" />
                <span role="status">{{ entrando ? 'Abrindo…' : novo ? 'Começar' : 'Voltar para a música' }}</span>
            </Botao>
            <p class="boas-vindas__nota">
                {{
                    salva
                        ? 'Seu progresso fica só neste aparelho.'
                        : 'Neste navegador o progresso não fica salvo (veja o aviso no topo).'
                }}
            </p>
        </form>
        <!-- #endregion -->
    </main>
</template>

<style scoped>
@reference "../../estilos/principal.css";

/* #region Aviso de nome inválido */
.boas-vindas__contador {
    /* tinta sobre o creme do cartão: contraste acima de 4,5:1 */
    @apply -mt-2 text-legenda text-tinta;
}
.boas-vindas__erro {
    @apply -mt-2 text-legenda font-bold text-barro-600;
}
/* #endregion */

/* #region Página em duas colunas no desktop */
.boas-vindas {
    @apply mx-auto grid min-h-screen w-full max-w-6xl grid-cols-[minmax(0,1fr)] items-center gap-10 overflow-x-clip px-5 py-12 lg:grid-cols-[1.4fr_1fr] lg:gap-16;
}
.boas-vindas__capa {
    @apply relative flex flex-col gap-6;
}
/* #endregion */

/* #region Cordas que vibram atrás da manchete */
.boas-vindas__cordas {
    @apply pointer-events-none absolute -inset-x-10 top-24 -z-10 flex flex-col gap-5 opacity-40;
}
.boas-vindas__corda {
    @apply block bg-destaque;
    height: calc(0.5px + var(--i) * 0.35px);
    animation: vibrar 2.4s var(--ease-corda) calc(var(--i) * 0.12s) infinite;
}
/* #endregion */

/* #region Marca e manchete */
.boas-vindas__marca {
    @apply flex items-center gap-3;
}
.boas-vindas__nome {
    @apply font-display text-4xl font-black tracking-[-0.05em] text-texto italic;
}
.boas-vindas__titulo {
    @apply font-display text-[min(2.6rem,13vw)] leading-[0.95] wrap-anywhere font-black tracking-[-0.045em] text-texto sm:text-[3.75rem];
}
.boas-vindas__enfase {
    @apply font-serifa font-normal text-marca;
}
.boas-vindas__subtitulo {
    @apply max-w-xl text-lg text-texto-2;
}
/* #endregion */

/* #region Promessas numeradas */
.boas-vindas__promessas {
    @apply flex flex-col gap-3 border-t border-borda pt-6;
}
.boas-vindas__promessa {
    @apply flex items-baseline gap-4 text-corpo text-texto-2;
}
.boas-vindas__numero {
    @apply font-mono text-sm text-destaque;
}
/* #endregion */

/* #region Folha de caderno com o formulário */
.boas-vindas__folha {
    @apply flex -rotate-1 flex-col gap-4 rounded-cartao bg-papel p-7 text-tinta shadow-elevada;
    background-image:
        linear-gradient(90deg, transparent 2.2rem, rgb(255 106 61 / 0.35) 2.2rem 2.3rem, transparent 2.3rem),
        repeating-linear-gradient(180deg, transparent 0 31px, rgb(29 23 18 / 0.08) 31px 32px);
}
.boas-vindas__rotulo {
    @apply pl-8 font-serifa text-2xl text-tinta italic;
}
.boas-vindas__campo {
    @apply h-12 rounded-controle border-2 border-tinta/20 bg-white/60 px-4 text-lg font-semibold text-tinta placeholder:text-tinta/70 focus:border-marca focus:outline-none;
}
.boas-vindas__botao {
    @apply h-12 w-full text-base;
}
.boas-vindas__girando {
    @apply animate-spin motion-reduce:animate-none;
}
.boas-vindas__nota {
    @apply text-center text-legenda text-tinta/80;
}
/* #endregion */
</style>

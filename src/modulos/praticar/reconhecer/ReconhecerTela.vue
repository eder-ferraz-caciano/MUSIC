<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { Mic, MicOff, Shuffle, Square } from 'lucide-vue-next'
import Pagina from '../../../componentes/Pagina.vue'
import CabecalhoPagina from '../../../componentes/CabecalhoPagina.vue'
import Cartao from '../../../componentes/Cartao.vue'
import Botao from '../../../componentes/Botao.vue'
import EstadoVazio from '../../../componentes/EstadoVazio.vue'
import DiagramaAcorde from '../../../componentes/DiagramaAcorde.vue'
import NavegacaoPratica from '../componentes/NavegacaoPratica.vue'
import BarraCroma from './componentes/BarraCroma.vue'
import { chordById } from '../../dicionario/dados/acordes'
import { formulaDaCifra, mod12 } from '../../../compartilhado/teoria'
import { usePreferencias } from '../../../compartilhado/preferencias.estado'
import { useReconhecimentoAcorde, type Verificacao } from './useReconhecimentoAcorde'

// #region Acorde-alvo (sorteado ou escolhido)
const OPCOES = ['Em', 'Am', 'G', 'C', 'D', 'E', 'A', 'Dm'] as const
const preferencias = usePreferencias()
type Opcao = (typeof OPCOES)[number]
const sortear = (atual?: Opcao): Opcao => {
    const resto = OPCOES.filter((o) => o !== atual)
    return resto[Math.floor(Math.random() * resto.length)]!
}
// A trilha abre com ?acorde=Em para conferir um acorde específico
const pedido = useRoute().query.acorde
const alvo = ref<Opcao>(OPCOES.find((o) => o === pedido) ?? sortear())
const acorde = computed(() => chordById[alvo.value])
const notasAlvo = computed(() => {
    const f = formulaDaCifra(alvo.value)
    return f ? [...f.obrigatorios, ...f.opcionais].map((i) => mod12(f.raiz + i)) : []
})
// #endregion

// #region Microfone e julgamento quando o som estabiliza
const { estado, resultado, iniciar, parar, verificarAlvo } = useReconhecimentoAcorde()
const veredito = ref<Verificacao | null>(null)

watch(resultado, (r) => {
    // Depois do acerto, mantém o "Acertou!" até o próximo acorde
    if (!r?.estavel || veredito.value?.acertou) return
    veredito.value = verificarAlvo(alvo.value)
})

const escolher = (o: Opcao) => {
    alvo.value = o
    veredito.value = null
}
const proximo = () => escolher(sortear(alvo.value))

const mensagem = computed(() => {
    if (estado.value !== 'ouvindo') return 'Ative o microfone para começar'
    const v = veredito.value
    if (!v) return resultado.value ? 'Ouvindo…' : `Toque um ${preferencias.rotulo(alvo.value)}`
    if (v.acertou) return 'Acertou!'
    return v.notasFaltando.length
        ? `Quase: faltou ${v.notasFaltando.map(preferencias.rotulo).join(' e ')}`
        : 'Quase: tem nota sobrando'
})

const ERROS = {
    negado: {
        titulo: 'Microfone bloqueado',
        texto: 'Permita o acesso ao microfone nas configurações do navegador e tente de novo.',
    },
    'sem-suporte': {
        titulo: 'Navegador sem suporte',
        texto: 'Este navegador não permite captar áudio. Use um navegador atual em HTTPS.',
    },
    'sem-microfone': { titulo: 'Nenhum microfone encontrado', texto: 'Conecte um microfone e tente novamente.' },
} as const
const erro = computed(() => (estado.value in ERROS ? ERROS[estado.value as keyof typeof ERROS] : null))
// #endregion
</script>

<template>
    <Pagina largura="ampla">
        <CabecalhoPagina sobretitulo="Praticar" titulo="Toque o acorde" />
        <NavegacaoPratica />

        <!-- #region Aviso de beta -->
        <p class="reconhecer-aviso">
            <span class="reconhecer-aviso__selo">Beta</span>
            <span class="reconhecer-aviso__texto"
                >Funciona melhor em ambiente silencioso e com {{ preferencias.textoInstrumento.comArtigo }} afinad{{
                    preferencias.instrumento === 'guitarra' ? 'a' : 'o'
                }}
                —
                <RouterLink to="/praticar/afinador" class="reconhecer-aviso__link">abrir o afinador</RouterLink>.</span
            >
        </p>
        <!-- #endregion -->

        <!-- #region Erros de microfone -->
        <EstadoVazio v-if="erro" :titulo="erro.titulo" :texto="erro.texto" :icone="MicOff">
            <Botao variante="primario" @click="iniciar">Tentar de novo</Botao>
        </EstadoVazio>
        <!-- #endregion -->

        <!-- #region Desafio -->
        <Cartao v-else variante="destaque">
            <div class="reconhecer">
                <div class="reconhecer__opcoes" role="group" aria-label="Escolher acorde">
                    <Botao
                        v-for="o in OPCOES"
                        :key="o"
                        tamanho="sm"
                        :ativo="o === alvo"
                        :aria-pressed="o === alvo"
                        @click="escolher(o)"
                        >{{ preferencias.rotulo(o) }}</Botao
                    >
                </div>
                <div class="reconhecer__alvo">
                    <DiagramaAcorde v-if="acorde" :chord="acorde" size="sm" />
                    <p
                        class="reconhecer__mensagem"
                        :class="{
                            'reconhecer__mensagem--certo': veredito?.acertou,
                            'reconhecer__mensagem--quase': veredito && !veredito.acertou,
                        }"
                        aria-live="polite"
                    >
                        {{ mensagem }}
                    </p>
                </div>
                <BarraCroma :croma="resultado?.croma ?? null" :alvo="notasAlvo" />
                <div class="reconhecer__acoes">
                    <Botao v-if="estado === 'ouvindo'" variante="secundario" @click="parar"><Square />Parar</Botao>
                    <Botao v-else variante="primario" :disabled="estado === 'pedindo'" @click="iniciar"
                        ><Mic />Ativar microfone</Botao
                    >
                    <Botao variante="fantasma" @click="proximo"><Shuffle />Próximo</Botao>
                </div>
            </div>
        </Cartao>
        <!-- #endregion -->
    </Pagina>
</template>

<style scoped>
@reference "../../../estilos/principal.css";

/* #region Aviso beta com selo */
.reconhecer-aviso {
    @apply flex items-start gap-2 text-legenda text-texto-2;
}
.reconhecer-aviso__texto {
    @apply pt-0.5;
}
.reconhecer-aviso__selo {
    @apply shrink-0 rounded-full bg-destaque px-2.5 py-0.5 text-sobretitulo text-fundo uppercase;
}
.reconhecer-aviso__link {
    @apply font-semibold text-marca-clara underline;
}
/* #endregion */

/* #region Painel do desafio */
.reconhecer {
    @apply flex flex-col items-center gap-5 py-2 text-center;
}
.reconhecer__opcoes {
    @apply flex flex-wrap justify-center gap-1.5;
}
.reconhecer__alvo {
    @apply flex flex-col items-center gap-3 sm:flex-row sm:gap-6;
}
/* Mensagem do julgamento */
.reconhecer__mensagem {
    @apply min-w-[12rem] text-titulo text-texto-2;
}
.reconhecer__mensagem--certo {
    @apply text-sucesso;
}
.reconhecer__mensagem--quase {
    @apply text-destaque;
}
.reconhecer__acoes {
    @apply flex flex-wrap justify-center gap-2;
}
/* #endregion */
</style>

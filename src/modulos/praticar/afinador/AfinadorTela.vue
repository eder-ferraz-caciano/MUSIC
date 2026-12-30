<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'
import { Mic, MicOff, Square } from 'lucide-vue-next'
import Pagina from '../../../componentes/Pagina.vue'
import CabecalhoPagina from '../../../componentes/CabecalhoPagina.vue'
import Cartao from '../../../componentes/Cartao.vue'
import Botao from '../../../componentes/Botao.vue'
import SeletorTimbre from '../../../componentes/SeletorTimbre.vue'
import EstadoVazio from '../../../componentes/EstadoVazio.vue'
import NavegacaoPratica from '../componentes/NavegacaoPratica.vue'
import AvisoSom from '../../../componentes/AvisoSom.vue'
import MedidorCents from './componentes/MedidorCents.vue'
import CordasReferencia from './componentes/CordasReferencia.vue'
import { useAfinador } from './useAfinador'
import { afinacaoConcluida, cordaMaisProxima, sentidoAfinacao } from '../../../compartilhado/afinacao-mic'
import { useJornada } from '../../../compartilhado/jornada/jornada.estado'
import { usePreferencias } from '../../../compartilhado/preferencias.estado'
import type { StringNumber } from '../../../compartilhado/teoria'

// #region Estado e textos derivados
const { estado, leitura, iniciar, parar } = useAfinador()
const instrumento = usePreferencias()

const ROTULO = { afinado: 'Afinado', aperte: 'Aperte', afrouxe: 'Afrouxe' } as const
const sentido = computed(() => (leitura.value ? sentidoAfinacao(leitura.value.cents) : null))
const corda = computed(() => (leitura.value ? cordaMaisProxima(leitura.value.midi) : null))

// Mensagens amigáveis para os estados de erro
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

// #region Conquista: cordas afinadas no microfone ou referências ouvidas
const jornada = useJornada()
const afinadas = reactive(new Set<StringNumber>())
const ouvidas = reactive(new Set<StringNumber>())
const concluiu = ref(false)
/** Só diz que afinou se o microfone conferiu; de ouvido, conta que as referências foram ouvidas. */
const textoConquista = computed(() =>
    afinadas.size >= 6
        ? `${instrumento.textoInstrumento.Nome} afinad${instrumento.instrumento === 'guitarra' ? 'a' : 'o'} — conquista registrada!`
        : 'Você ouviu as 6 cordas de referência — conquista registrada!',
)
watch(sentido, (s) => s === 'afinado' && corda.value && afinadas.add(corda.value))
watch([afinadas, ouvidas], () => {
    if (concluiu.value || !afinacaoConcluida(afinadas, ouvidas)) return
    concluiu.value = true
    jornada.registrarAfinacao()
})
// #endregion
</script>

<template>
    <Pagina largura="ampla">
        <CabecalhoPagina sobretitulo="Praticar" titulo="Afinador" />
        <NavegacaoPratica />
        <SeletorTimbre />

        <!-- #region Erros de microfone -->
        <EstadoVazio v-if="erro" :titulo="erro.titulo" :texto="erro.texto" :icone="MicOff">
            <Botao variante="primario" @click="iniciar">Tentar de novo</Botao>
        </EstadoVazio>
        <!-- Sem microfone ainda dá para afinar de ouvido pelas cordas de referência -->
        <Cartao v-if="erro" class="afinador__referencia">
            <p class="afinador__sentido">Afine de ouvido: toque uma corda para ouvir a nota certa</p>
            <AvisoSom />
            <CordasReferencia :destaque="null" @ouviu="ouvidas.add($event)" />
            <p v-if="concluiu" class="afinador__detalhe" role="status">
                {{ textoConquista }}
            </p>
        </Cartao>
        <!-- #endregion -->

        <!-- #region Painel do afinador -->
        <Cartao v-else variante="destaque">
            <div class="afinador">
                <p class="afinador__nota" :class="{ 'afinador__nota--afinada': sentido === 'afinado' }">
                    {{ leitura?.nota ?? '—' }}<span class="afinador__oitava">{{ leitura?.oitava }}</span>
                </p>
                <p class="afinador__sentido" aria-live="polite">
                    <template v-if="estado === 'ouvindo'">{{
                        sentido ? ROTULO[sentido] : 'Toque uma corda…'
                    }}</template>
                    <template v-else-if="estado === 'pedindo'">Aguardando permissão do microfone…</template>
                    <template v-else>Ative o microfone para afinar</template>
                </p>
                <MedidorCents :cents="leitura?.cents ?? null" />
                <p class="afinador__detalhe">
                    {{
                        leitura
                            ? `${leitura.frequencia.toFixed(1)} Hz · ${leitura.cents > 0 ? '+' : ''}${leitura.cents} cents`
                            : '— Hz'
                    }}
                </p>
                <AvisoSom />
                <CordasReferencia :destaque="corda" @ouviu="ouvidas.add($event)" />
                <p v-if="concluiu" class="afinador__detalhe" role="status">
                    {{ textoConquista }}
                </p>
                <Botao v-if="estado === 'ouvindo'" variante="secundario" @click="parar"><Square />Parar</Botao>
                <Botao v-else variante="primario" :disabled="estado === 'pedindo'" @click="iniciar"
                    ><Mic />Ativar microfone</Botao
                >
            </div>
        </Cartao>
        <!-- #endregion -->
    </Pagina>
</template>

<style scoped>
@reference "../../../estilos/principal.css";

/* #region Painel centrado */
.afinador {
    @apply flex flex-col items-center gap-5 py-4 text-center;
}
/* Nome da nota em destaque */
.afinador__nota {
    @apply text-[5rem] leading-none font-extrabold text-texto transition-colors;
}
.afinador__nota--afinada {
    @apply text-sucesso;
}
.afinador__oitava {
    @apply ml-1 text-titulo text-texto-3;
}
.afinador__sentido {
    @apply text-subtitulo text-texto-2;
}
.afinador__referencia {
    @apply flex flex-col items-center gap-4 text-center;
}
.afinador__detalhe {
    @apply text-legenda text-texto-3 tabular-nums;
}
/* #endregion */
</style>

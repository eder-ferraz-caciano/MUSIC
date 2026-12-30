<script setup lang="ts">
import { Check, Mic, Volume2 } from 'lucide-vue-next'
import { usePedidoSom } from '../../../compartilhado/pedido-som'
import { computed } from 'vue'
import Botao from '../../../componentes/Botao.vue'
import DiagramaAcorde from '../../../componentes/DiagramaAcorde.vue'
import MaoNoBraco from '../../../componentes/MaoNoBraco.vue'
import { audio } from '../../../compartilhado/audio'
import { usePreferencias } from '../../../compartilhado/preferencias.estado'
import { useJornada } from '../../../compartilhado/jornada/jornada.estado'
import { chordById } from '../../dicionario/dados/acordes'

// #region Passo de acorde: diagrama, som, dicas e autoavaliação
// `espiando`: dia ainda não liberado; o passo anda, mas o acorde não conta como aprendido
const props = defineProps<{ acorde: string; dicas: string[]; espiando?: boolean }>()
const emit = defineEmits<{ concluir: [] }>()
const jornada = useJornada()
const { rotulo } = usePreferencias()
const chord = computed(() => chordById[props.acorde])

const som = usePedidoSom()
// Toca as cordas soltas/pressionadas (sem as abafadas)
async function ouvir() {
    const c = chord.value
    if (!c) return
    if (!(await som.ligar())) return
    const notas = c.positions
        .filter((p) => !c.mutedStrings.includes(p.string))
        .map((p) => audio.notaDaCasa(p.string, p.fret))
    audio.tocarAcorde(notas)
}

function consigo() {
    if (!props.espiando) jornada.registrarAcordeAprendido(props.acorde)
    emit('concluir')
}
// #endregion
</script>

<template>
    <div class="passo-acorde">
        <div v-if="chord" class="passo-acorde__figuras">
            <div class="passo-acorde__diagrama">
                <DiagramaAcorde :chord="chord" size="md" animar-dedos :chave="acorde" />
            </div>
            <figure class="passo-acorde__mao">
                <MaoNoBraco :chord="chord" />
                <figcaption class="passo-acorde__legenda">
                    Sua mão, na mesma posição do diagrama: dedos arqueados, polegar atrás do braço.
                </figcaption>
            </figure>
        </div>
        <div class="passo-acorde__lado">
            <ul class="passo-acorde__dicas">
                <li v-for="(d, i) in dicas" :key="i" class="passo-acorde__dica">{{ d }}</li>
            </ul>
            <div class="passo-acorde__acoes">
                <Botao :aria-label="`Ouvir o acorde ${rotulo(acorde)}`" @click="ouvir">
                    <Volume2 aria-hidden="true" />
                    Ouvir
                </Botao>
                <RouterLink :to="`/praticar/reconhecer?acorde=${acorde}`" class="passo-acorde__link">
                    <Mic aria-hidden="true" class="passo-acorde__icone" />
                    Verificar no microfone (beta)
                </RouterLink>
            </div>
            <Botao variante="primario" @click="consigo">
                <Check aria-hidden="true" />
                {{ espiando ? 'Vi como é (ainda não conta)' : 'Consigo tocar limpo' }}
            </Botao>
        </div>
    </div>
</template>

<style scoped>
@reference "../../../estilos/principal.css";

/* #region Diagrama ao lado das dicas (empilha no celular) */
.passo-acorde {
    @apply flex flex-col gap-5 lg:flex-row lg:items-start;
}
.passo-acorde__figuras {
    @apply flex w-full flex-wrap items-start justify-center gap-3 lg:w-auto lg:shrink-0;
}
.passo-acorde__diagrama {
    @apply w-52 max-w-full shrink-0;
}
.passo-acorde__mao {
    @apply w-56 max-w-full min-w-[min(180px,100%)];
}
.passo-acorde__legenda {
    @apply text-center text-legenda text-texto-3;
}
.passo-acorde__lado {
    @apply flex min-w-0 flex-col items-start gap-4;
}
.passo-acorde__dicas {
    @apply flex list-disc flex-col gap-2 pl-5 text-corpo text-texto-2;
}
.passo-acorde__dica {
    @apply leading-relaxed;
}
.passo-acorde__acoes {
    @apply flex flex-wrap items-center gap-3;
}
.passo-acorde__link {
    @apply alvo-toque gap-1.5 text-legenda font-semibold text-marca-clara hover:underline;
}
.passo-acorde__icone {
    @apply h-4 w-4;
}
/* #endregion */
</style>

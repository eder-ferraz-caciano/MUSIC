<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue'
import { Play, Square } from 'lucide-vue-next'
import { audio } from '../../../../compartilhado/audio'
import { usePreferencias } from '../../../../compartilhado/preferencias.estado'
import { useAgendador } from '../../../../compartilhado/agendador'
import { chordById, type DictChord } from '../../../dicionario/dados/acordes'
import { lerNotacao, msColcheia, RIFFS_GUITARRA, type RiffGuitarra } from '../guitarra.riffs'

const { rotulo, notar } = usePreferencias()

// #region Tocar um riff duas vezes, acendendo o golpe da vez
const agendador = useAgendador()
const tocando = ref<string | null>(null)
const golpeAtual = ref(-1)
/** Parar, trocar de riff ou sair da tela durante o carregamento invalida o pedido. */
let ultimoPedido = 0
onBeforeUnmount(() => ultimoPedido++)

const porNome = (nome: string): DictChord | undefined => Object.values(chordById).find((c) => c.name === nome)
const notas = (c: DictChord) =>
    c.positions.filter((p) => !c.mutedStrings.includes(p.string)).map((p) => audio.notaDaCasa(p.string, p.fret))

async function alternar(r: RiffGuitarra) {
    agendador.cancelarTudo()
    golpeAtual.value = -1
    if (tocando.value === r.id) {
        tocando.value = null
        ultimoPedido++
        return audio.silenciar()
    }
    tocando.value = r.id
    const pedido = ++ultimoPedido
    // Espera o som ligar: sem isso, a primeira volta passaria muda
    await audio.iniciar()
    if (pedido !== ultimoPedido || tocando.value !== r.id) return
    const golpes = lerNotacao(r.notacao)
    const passo = msColcheia(r.bpm)
    for (let i = 0; i < golpes.length * 2; i++) {
        const g = golpes[i % golpes.length]!
        agendador.agendar(() => {
            golpeAtual.value = i % golpes.length
            const c = g.acorde ? porNome(g.acorde) : undefined
            // Abafado: só as duas cordas graves, curtas, como a palma deixa soar
            if (c && g.abafado) audio.tocarAbafado(notas(c).slice(0, 2))
            else if (c) audio.tocarAcorde(notas(c))
        }, i * passo)
    }
    agendador.agendar(() => ((tocando.value = null), (golpeAtual.value = -1)), golpes.length * 2 * passo)
}
// #endregion
</script>

<template>
    <ul class="riffs">
        <li v-for="r in RIFFS_GUITARRA" :key="r.id" class="riff">
            <button
                type="button"
                class="riff__tocar"
                :aria-label="tocando === r.id ? `Parar ${r.titulo}` : `Tocar ${r.titulo}`"
                @click="alternar(r)"
            >
                <Square v-if="tocando === r.id" class="riff__icone" aria-hidden="true" />
                <Play v-else class="riff__icone" aria-hidden="true" />
            </button>
            <div class="riff__corpo">
                <p class="riff__titulo">
                    {{ r.titulo }} <span class="riff__bpm">{{ r.bpm }} bpm</span>
                </p>
                <p class="riff__dica">{{ notar(r.dica) }}</p>
                <ol class="riff__golpes" :aria-label="`Golpes de ${r.titulo}`">
                    <li
                        v-for="(g, i) in lerNotacao(r.notacao)"
                        :key="i"
                        class="riff__golpe"
                        :class="{
                            'riff__golpe--agora': tocando === r.id && golpeAtual === i,
                            'riff__golpe--abafado': g.abafado,
                        }"
                    >
                        {{ g.acorde ? rotulo(g.acorde) : '·' }}
                    </li>
                </ol>
            </div>
        </li>
    </ul>
    <p class="riffs__legenda">Golpe sublinhado = abafado com a palma. Riffs escritos para o Music.</p>
</template>

<style scoped>
@reference "../../../../estilos/principal.css";

/* #region Lista de riffs com golpes em linha */
.riffs {
    @apply flex flex-col gap-4;
}
.riff {
    @apply flex items-start gap-3;
}
.riff__tocar {
    @apply grid size-11 shrink-0 place-items-center rounded-full bg-marca text-tinta;
}
.riff__icone {
    @apply size-5;
}
.riff__corpo {
    @apply flex min-w-0 flex-col gap-1;
}
.riff__titulo {
    @apply font-semibold text-texto;
}
.riff__bpm {
    @apply ml-2 font-mono text-legenda text-texto-2;
}
.riff__dica {
    @apply text-corpo text-texto-2;
}
.riff__golpes {
    @apply mt-1 grid grid-cols-4 gap-1 sm:grid-cols-8;
}
.riff__golpe {
    @apply rounded border border-borda py-1 text-center font-mono text-legenda text-texto;
}
.riff__golpe--abafado {
    @apply underline decoration-2 underline-offset-4;
}
.riff__golpe--agora {
    @apply border-marca bg-marca text-tinta;
}
.riffs__legenda {
    @apply mt-3 text-legenda text-texto-2;
}
/* #endregion */
</style>

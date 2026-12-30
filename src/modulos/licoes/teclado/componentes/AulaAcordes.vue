<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { AudioLines, Play } from 'lucide-vue-next'
import { audio } from '../../../../compartilhado/audio'
import { usePreferencias } from '../../../../compartilhado/preferencias.estado'
import { useTocadorVozes } from '../../../../compartilhado/melodias/useTocadorVozes'
import {
    acordeNoTeclado,
    brancaAPartirDe,
    dedosDoAcorde,
    DO_CENTRAL,
    grauNoAcorde,
    midiToNote,
    nomearNoTom,
    TIPOS_ACORDE_TECLADO,
    tonicaParaNotas,
    type Mao,
} from '../../../../compartilhado/teoria'
import Botao from '../../../../componentes/Botao.vue'
import Cartao from '../../../../componentes/Cartao.vue'
import SeletorOpcoes from '../../../../componentes/SeletorOpcoes.vue'
import TecladoPiano from '../../../../componentes/TecladoPiano.vue'
import type { MarcasTeclado } from '../../../../componentes/TecladoPiano.tipos'

// #region Aula 4: qualquer acorde, com inversão, dedos e notas na grafia certa
const NOMES_INVERSAO = ['Fundamental', '1ª inversão', '2ª inversão', '3ª inversão']
const preferencias = usePreferencias()
const raiz = ref(0)
const sufixo = ref('')
const inversao = ref(0)
const mao = ref<Mao>('direita')

const tipo = computed(() => TIPOS_ACORDE_TECLADO.find((t) => t.sufixo === sufixo.value)!)
const tonica = computed(() =>
    tonicaParaNotas(raiz.value, sufixo.value.startsWith('m') && sufixo.value !== 'maj7', tipo.value.intervalos),
)
const nomePc = computed(() => nomearNoTom(tonica.value, tipo.value.intervalos))
const nomear = (midi: number) => nomePc.value(midi % 12)
const base = computed(() => DO_CENTRAL - (mao.value === 'direita' ? 0 : 12))
const notas = computed(() => acordeNoTeclado(raiz.value, tipo.value.intervalos, inversao.value, base.value))
// Inversões agudas passam das duas oitavas: o desenho cresce com elas
const ate = computed(() => brancaAPartirDe(Math.max(base.value + 24, ...notas.value), 1))
const dedos = computed(() => dedosDoAcorde(notas.value.length, inversao.value, mao.value))
const cifra = computed(() => {
    const baixo = inversao.value ? `/${nomear(notas.value[0]!)}` : ''
    return preferencias.rotulo(`${tonica.value}${sufixo.value}${baixo}`)
})
const marcas = computed<MarcasTeclado>(() =>
    Object.fromEntries(notas.value.map((m, i) => [m, { tom: 'nota', dedo: dedos.value[i] } as const])),
)
const graus = computed(() =>
    notas.value.map((m) => `${preferencias.rotulo(nomear(m))} = ${grauNoAcorde(m, raiz.value, tipo.value.intervalos)}`),
)
// Tríade não tem 3ª inversão
watch(tipo, (t) => (inversao.value = Math.min(inversao.value, t.intervalos.length - 1)))
const TONICAS = computed(() =>
    Array.from({ length: 12 }, (_, pc) => ({
        id: pc,
        rotulo: preferencias.rotulo(tonicaParaNotas(pc, false, [0, 4, 7])),
    })),
)
/** Ré♭ vira Dó♯ no menor: avisa que a tecla é a mesma. */
const outroNome = computed(() => {
    const escolhida = TONICAS.value[raiz.value]!.rotulo
    const escrita = preferencias.rotulo(tonica.value)
    return escolhida === escrita
        ? ''
        : `${escolhida} e ${escrita} são a mesma tecla. Neste acorde, o usual é ${escrita}.`
})
// #endregion

// #region Ouvir: junto ou uma nota por vez
const bpm = ref(120)
const { tocar, parar } = useTocadorVozes({ bpm })
const junto = () => {
    parar()
    audio.tocarAcorde(notas.value.map(midiToNote))
}
const separado = () => void tocar([[...notas.value.map((midi) => ({ midi, tempos: 1 })), { midi: null, tempos: 1 }]])
// #endregion
</script>

<template>
    <Cartao titulo="Monte o acorde" subtitulo="Escolha a nota, o tipo e a inversão. O número na tecla é o dedo.">
        <SeletorOpcoes v-model="raiz" rotulo="Nota" :opcoes="TONICAS" />
        <SeletorOpcoes
            v-model="sufixo"
            rotulo="Tipo"
            :opcoes="TIPOS_ACORDE_TECLADO.map((t) => ({ id: t.sufixo, rotulo: t.nome }))"
        />
        <SeletorOpcoes
            v-model="inversao"
            rotulo="Posição"
            :opcoes="tipo.intervalos.map((_, i) => ({ id: i, rotulo: NOMES_INVERSAO[i]! }))"
        />
        <SeletorOpcoes
            v-model="mao"
            rotulo="Mão"
            :opcoes="[
                { id: 'direita', rotulo: 'Direita' },
                { id: 'esquerda', rotulo: 'Esquerda' },
            ]"
        />
        <div class="aula-acordes__resultado" role="status">
            <p class="aula-acordes__cifra">{{ cifra }}</p>
            <p class="aula-acordes__notas">Notas e graus: {{ graus.join(' · ') }}</p>
            <p v-if="outroNome" class="aula-acordes__notas">{{ outroNome }}</p>
        </div>
        <TecladoPiano :de="base" :ate="ate" :marcas="marcas" :nomear="nomear" />
        <div class="aula-acordes__acoes">
            <Botao variante="primario" @click="junto"><Play aria-hidden="true" />Ouvir junto</Botao>
            <Botao @click="separado"><AudioLines aria-hidden="true" />Nota por nota</Botao>
        </div>
    </Cartao>
    <Cartao titulo="Como funciona">
        <ul class="aula-acordes__lista">
            <li>
                <strong>Grau</strong> é a distância até a nota que dá nome ao acorde: ela é o 1; o 3 (ou ♭3) diz se é
                maior ou menor.
            </li>
            <li>
                <strong>Maior e menor</strong> mudam uma tecla só: a do meio. No menor, ela desce para a tecla vizinha.
            </li>
            <li>
                <strong>Inverter</strong> é tocar as mesmas notas em outra ordem. O acorde é o mesmo, e a mão anda menos
                na troca.
            </li>
            <li>
                <strong>Cifra com barra</strong>, como {{ preferencias.rotulo('C/E') }}, diz qual nota fica no baixo. É
                a mesma cifra que o violão lê.
            </li>
        </ul>
    </Cartao>
</template>

<style scoped>
@reference "../../../../estilos/principal.css";

/* #region Cifra grande, notas e ações */
.aula-acordes__resultado {
    @apply flex flex-wrap items-baseline gap-x-4 gap-y-1;
}
.aula-acordes__cifra {
    @apply font-display text-display text-texto;
}
.aula-acordes__notas {
    @apply font-mono text-corpo text-texto-2;
}
.aula-acordes__acoes {
    @apply flex flex-wrap gap-2;
}
.aula-acordes__lista {
    @apply flex max-w-prose list-disc flex-col gap-2 pl-5 text-corpo text-texto-2 marker:text-marca;
}
/* #endregion */
</style>

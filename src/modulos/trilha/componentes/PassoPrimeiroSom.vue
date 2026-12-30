<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { usePedidoSom } from '../../../compartilhado/pedido-som'
import { Check, Mic, Volume2 } from 'lucide-vue-next'
import Botao from '../../../componentes/Botao.vue'
import { audio } from '../../../compartilhado/audio'
import { useAfinador } from '../../praticar/afinador/useAfinador'
import { usePreferencias } from '../../../compartilhado/preferencias.estado'
import { instrucaoDaCorda, lerCorda } from '../../../compartilhado/afinacao-mic'
import { erroDoMicrofone } from '../../../compartilhado/microfone'
import { acertouPrimeiroSom } from '../trilha.regras'

// #region Primeiro som: ouvir a corda, tocar e ganhar o primeiro acerto
const emit = defineEmits<{ concluir: [] }>()
const { estado, leitura, iniciar, parar } = useAfinador()
const acertou = ref(false)
const instrumento = usePreferencias()

watch(leitura, (l) => {
    if (!acertou.value && l && acertouPrimeiroSom(l.midi)) {
        acertou.value = true
        parar()
    }
})

/** Última instrução enquanto o som não é o Mi grave (fica na tela no silêncio entre toques). */
const desafinada = ref('')
watch(leitura, (l) => {
    if (acertou.value) desafinada.value = ''
    else if (l) desafinada.value = instrucaoDaCorda(lerCorda(l.frequencia, 6))
})

const som = usePedidoSom()
async function ouvirModelo() {
    if (!(await som.ligar())) return
    audio.tocarNota(audio.notaDaCasa(6, 0))
}

const AVISO = computed(() =>
    erroDoMicrofone(estado.value) ? 'Sem microfone por aqui: toque a corda, ouça o som e siga quando soar limpo.' : '',
)
// #endregion
</script>

<template>
    <div class="primeiro-som" :class="{ 'primeiro-som--acerto': acertou }">
        <!-- #region Retorno no centro: o que o app ouviu -->
        <div class="primeiro-som__palco" aria-live="polite">
            <!-- Desenho: as seis cordas, com a 6ª (a mais grossa) acesa e vibrando, e a palheta nela -->
            <svg class="primeiro-som__cena" viewBox="0 0 260 90" aria-hidden="true">
                <rect class="primeiro-som__braco" x="0" y="12" width="260" height="66" rx="4" />
                <line
                    v-for="c in 6"
                    :key="c"
                    class="primeiro-som__corda"
                    :class="{ 'primeiro-som__corda--alvo': c === 6 }"
                    x1="0"
                    :y1="18 + (c - 1) * 11"
                    x2="260"
                    :y2="18 + (c - 1) * 11"
                    :stroke-width="0.8 + (c - 1) * 0.9"
                />
                <path
                    class="primeiro-som__vibra"
                    :class="{ 'primeiro-som__vibra--acerto': acertou }"
                    d="M40 73 Q70 67 100 73 T160 73 T220 73"
                />
                <path class="primeiro-som__palheta" d="M176 58c8-6 20-4 24 4 3 6-6 18-12 22-6-6-16-16-12-26z" />
                <text class="primeiro-som__rotulo" x="6" y="88">6ª corda · Mi grave (E)</text>
            </svg>
            <p v-if="acertou" class="primeiro-som__grande">Acertou! Esse é o Mi grave.</p>
            <p v-else-if="estado === 'ouvindo'" class="primeiro-som__grande">
                {{ leitura ? `Ouvindo ${instrumento.rotulo(leitura.nota)}…` : 'Pode tocar.' }}
            </p>
            <p v-else class="primeiro-som__grande">6ª corda, solta</p>
        </div>
        <!-- #endregion -->
        <!-- Corda fora do tom: diz o que fazer, em vez de só repetir a nota ouvida -->
        <p v-if="desafinada" class="primeiro-som__aviso" role="status">
            {{ desafinada }}. A corda pode estar desafinada: gire a tarraxa dela aos poucos ou
            <RouterLink class="primeiro-som__link" to="/praticar/afinador">abra o afinador</RouterLink>. Se preferir,
            siga: afinar é o último passo de hoje.
        </p>
        <p v-if="AVISO" class="primeiro-som__aviso">{{ AVISO }}</p>
        <div class="primeiro-som__acoes">
            <Botao variante="secundario" @click="ouvirModelo">
                <Volume2 aria-hidden="true" />
                Ouvir como soa
            </Botao>
            <Botao v-if="!acertou && estado !== 'ouvindo'" variante="primario" @click="iniciar">
                <Mic aria-hidden="true" />
                Escutar {{ instrumento.instrumento === 'guitarra' ? 'minha guitarra' : 'meu violão' }}
            </Botao>
            <Botao :variante="acertou || AVISO ? 'primario' : 'fantasma'" @click="(parar(), emit('concluir'))">
                <Check aria-hidden="true" />
                {{ acertou ? 'Continuar' : 'Toquei, seguir' }}
            </Botao>
        </div>
    </div>
</template>

<style scoped>
@reference "../../../estilos/principal.css";

/* #region Palco grande no centro e ações */
.primeiro-som {
    @apply flex flex-col gap-4;
}
.primeiro-som__palco {
    @apply grid place-items-center gap-3 rounded-cartao border-2 border-borda-forte bg-superficie-1 p-5 text-center transition-colors;
}
.primeiro-som__cena {
    @apply w-full max-w-md;
}
.primeiro-som__braco {
    fill: var(--color-superficie-2);
}
.primeiro-som__corda {
    stroke: var(--color-ocre-300);
    opacity: 0.55;
}
.primeiro-som__corda--alvo {
    stroke: var(--color-marca);
    opacity: 1;
}
.primeiro-som__vibra {
    fill: none;
    stroke: var(--color-marca);
    stroke-width: 2;
    opacity: 0.5;
    animation: vibrar-corda 0.35s ease-in-out infinite alternate;
}
.primeiro-som__vibra--acerto {
    stroke: var(--color-sucesso);
    opacity: 1;
}
@keyframes vibrar-corda {
    to {
        transform: translateY(-2px);
    }
}
@media (prefers-reduced-motion: reduce) {
    .primeiro-som__vibra {
        animation: none;
    }
}
.primeiro-som__palheta {
    fill: var(--color-marca);
}
.primeiro-som__rotulo {
    @apply font-mono text-[9px];
    fill: var(--color-texto-3);
}
.primeiro-som--acerto .primeiro-som__palco {
    @apply border-sucesso bg-sucesso/10;
}
.primeiro-som__grande {
    @apply font-display text-2xl font-black text-texto;
}
.primeiro-som--acerto .primeiro-som__grande {
    @apply text-sucesso;
}
.primeiro-som__aviso {
    @apply text-legenda text-texto-2;
}
.primeiro-som__link {
    @apply font-semibold text-marca-clara underline;
}
.primeiro-som__acoes {
    @apply flex flex-wrap gap-2;
}
/* #endregion */
</style>

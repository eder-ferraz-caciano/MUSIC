<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { Check, Mic, Volume2 } from 'lucide-vue-next'
import Botao from '../../../componentes/Botao.vue'
import { audio } from '../../../compartilhado/audio'
import { useAfinador } from '../../praticar/afinador/useAfinador'
import { acertouPrimeiroSom } from '../trilha.regras'

// #region Primeiro som: ouvir a corda, tocar e ganhar o primeiro acerto
const emit = defineEmits<{ concluir: [] }>()
const { estado, leitura, iniciar, parar } = useAfinador()
const acertou = ref(false)

watch(leitura, (l) => {
    if (!acertou.value && l && acertouPrimeiroSom(l.midi)) {
        acertou.value = true
        parar()
    }
})

async function ouvirModelo() {
    await audio.iniciar()
    audio.tocarNota(audio.notaDaCasa(6, 0))
}

const AVISO = computed(() =>
    estado.value === 'negado' || estado.value === 'sem-microfone' || estado.value === 'sem-suporte'
        ? 'Sem microfone por aqui: toque a corda, ouça o som e siga quando soar limpo.'
        : '',
)
// #endregion
</script>

<template>
    <div class="primeiro-som" :class="{ 'primeiro-som--acerto': acertou }">
        <!-- #region Retorno no centro: o que o app ouviu -->
        <div class="primeiro-som__palco" aria-live="polite">
            <p v-if="acertou" class="primeiro-som__grande">Acertou! Esse é o Mi grave.</p>
            <p v-else-if="estado === 'ouvindo'" class="primeiro-som__grande">
                {{ leitura ? `Ouvindo ${leitura.nota}…` : 'Pode tocar.' }}
            </p>
            <p v-else class="primeiro-som__grande">6ª corda, solta</p>
        </div>
        <!-- #endregion -->
        <p v-if="AVISO" class="primeiro-som__aviso">{{ AVISO }}</p>
        <div class="primeiro-som__acoes">
            <Botao variante="secundario" @click="ouvirModelo">
                <Volume2 aria-hidden="true" />
                Ouvir como soa
            </Botao>
            <Botao v-if="!acertou && estado !== 'ouvindo'" variante="primario" @click="iniciar">
                <Mic aria-hidden="true" />
                Escutar meu violão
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
    @apply grid min-h-32 place-items-center rounded-cartao border-2 border-borda-forte bg-superficie-2 p-6 text-center transition-colors;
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
.primeiro-som__acoes {
    @apply flex flex-wrap gap-2;
}
/* #endregion */
</style>

<script setup lang="ts">
// #region Uma pergunta "ache a nota no braço" (nível iniciante: naturais nas cordas 6 e 5)
import { ref } from 'vue'
import { audio } from '../../../compartilhado/audio'
import { noteNameAt } from '../../../compartilhado/teoria'
import {
    CASA_MAXIMA,
    nomeCompleto,
    notaCientifica,
    posicoesCorretas,
    verificarNota,
    type PerguntaNota,
} from '../../../compartilhado/treino/perguntas'
import BracoGuitarra from '../../../componentes/BracoGuitarra.vue'
import type { NotaBraco, SelecaoCasa } from '../../../componentes/BracoGuitarra.tipos'

const props = defineProps<{ pergunta: PerguntaNota }>()
const emit = defineEmits<{ responder: [acerto: boolean] }>()

const marcas = ref<NotaBraco[]>([])
const respondida = ref(false)

const marca = (casa: number, certo: boolean, corda = props.pergunta.corda): NotaBraco => ({
    string: corda,
    fret: casa,
    label: noteNameAt(corda, casa) ?? '',
    matiz: certo ? 'emerald' : 'rose',
    enfase: 'raiz',
})

/** Marca a casa clicada e revela a certa quando erra. */
async function escolher({ string: corda, fret: casa }: SelecaoCasa) {
    if (respondida.value) return
    const p = props.pergunta
    const acerto = corda === p.corda && verificarNota(p, casa)
    respondida.value = true
    const certas = posicoesCorretas(p)
    marcas.value = acerto ? [marca(casa, true)] : [marca(casa, false, corda), ...certas.map((c) => marca(c, true))]
    await audio.init()
    audio.playNote(notaCientifica(p.corda, acerto ? casa : certas[0]!))
    emit('responder', acerto)
}
// #endregion
</script>

<template>
    <div class="exercicio-nota">
        <p class="exercicio-nota__pergunta">
            Encontre o {{ nomeCompleto(pergunta.nota) }} na {{ pergunta.corda }}ª corda
        </p>
        <BracoGuitarra
            :frets="CASA_MAXIMA"
            :active-notes="marcas"
            selecionavel
            :desabilitado="respondida"
            @selecionar="escolher"
        />
    </div>
</template>

<style scoped>
@reference "../../../estilos/principal.css";

/* #region Pergunta acima do braço */
.exercicio-nota {
    @apply flex flex-col gap-3;
}
.exercicio-nota__pergunta {
    @apply text-subtitulo text-texto;
}
/* #endregion */
</style>

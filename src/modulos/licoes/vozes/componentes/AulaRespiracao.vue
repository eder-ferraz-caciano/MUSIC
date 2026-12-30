<script setup lang="ts">
import { computed, onUnmounted, ref } from 'vue'
import { Play, Square } from 'lucide-vue-next'
import Botao from '../../../../componentes/Botao.vue'
import Cartao from '../../../../componentes/Cartao.vue'
import SeletorOpcoes from '../../../../componentes/SeletorOpcoes.vue'
import { faseDaRespiracao, INSPIRE_S, NIVEIS_RESPIRACAO, VOLTAS_RESPIRACAO } from '../vozes.dados'

// #region Aula 1: respiração guiada, contada pelo relógio (sem atrasar com a tela ocupada)
const nivel = ref<(typeof NIVEIS_RESPIRACAO)[number]['id']>('leve')
const solte = computed(() => NIVEIS_RESPIRACAO.find((n) => n.id === nivel.value)!.solte)
const segundos = ref(0)
const ativa = ref(false)
const completou = ref(false)
const fase = computed(() => (ativa.value ? faseDaRespiracao(segundos.value, solte.value) : null))
let inicio = 0
let relogio: ReturnType<typeof setInterval> | undefined

const parar = () => {
    clearInterval(relogio)
    ativa.value = false
    segundos.value = 0
}
const comecar = () => {
    parar()
    completou.value = false
    ativa.value = true
    inicio = performance.now()
    relogio = setInterval(() => {
        segundos.value = (performance.now() - inicio) / 1000
        if (fase.value) return
        completou.value = true
        parar()
    }, 100)
}
onUnmounted(() => clearInterval(relogio))
const TEXTO = { inspire: 'Inspire pelo nariz', solte: 'Solte em “sss”' } as const
const mensagem = computed(() => {
    if (fase.value) return TEXTO[fase.value.fase]
    return completou.value ? 'Pronto! Sinta o corpo mais solto.' : `${VOLTAS_RESPIRACAO} voltas, no seu ritmo.`
})
// #endregion
</script>

<template>
    <Cartao titulo="O corpo antes da voz">
        <ul class="respiracao__lista">
            <li>Pés na largura dos ombros, joelhos soltos, peito aberto.</li>
            <li>Ombros parados: quem se mexe é a barriga e a lateral das costelas.</li>
            <li>Solte o maxilar: abra a boca como num bocejo e deixe a língua descansar.</li>
        </ul>
    </Cartao>
    <Cartao
        id="exercicio"
        titulo="Respiração guiada"
        subtitulo="O som de “sss” deve sair igual do começo ao fim, sem empurrar."
    >
        <SeletorOpcoes
            v-model="nivel"
            rotulo="Quanto tempo soltar"
            :opcoes="NIVEIS_RESPIRACAO.map((n) => ({ id: n.id, rotulo: `${n.rotulo}: ${n.solte} s` }))"
            @update:model-value="parar"
        />
        <div class="respiracao__palco">
            <div
                class="respiracao__balao"
                :class="{ 'respiracao__balao--cheio': fase?.fase === 'inspire' }"
                :style="{ '--duracao': `${fase?.fase === 'solte' ? solte : INSPIRE_S}s` }"
                aria-hidden="true"
            />
            <span class="respiracao__contagem" aria-hidden="true">{{ fase?.resta ?? '' }}</span>
        </div>
        <p class="respiracao__fase" role="status">{{ mensagem }}</p>
        <p v-if="fase" class="respiracao__volta">Volta {{ fase.volta }} de {{ VOLTAS_RESPIRACAO }}</p>
        <Botao class="respiracao__botao" variante="primario" @click="ativa ? parar() : comecar()">
            <component :is="ativa ? Square : Play" aria-hidden="true" />{{ ativa ? 'Parar' : 'Começar' }}
        </Botao>
        <p class="respiracao__volta">Ficou tonto? Pare e respire normal. Volte num nível mais curto.</p>
    </Cartao>
</template>

<style scoped>
@reference "../../../../estilos/principal.css";

/* #region Balão que enche e esvazia no tempo da fase */
.respiracao__palco {
    @apply relative mx-auto flex h-52 w-52 items-center justify-center;
}
.respiracao__balao {
    @apply absolute inset-0 rounded-full border-2 border-destaque bg-destaque/20;
    transform: scale(0.45);
    transition: transform var(--duracao) linear;
}
.respiracao__balao--cheio {
    transform: scale(1);
}
.respiracao__contagem {
    @apply relative font-display text-display text-texto tabular-nums;
}
/* #endregion */

/* #region Textos e botão */
.respiracao__lista {
    @apply flex max-w-prose list-disc flex-col gap-2 pl-5 text-corpo text-texto-2 marker:text-marca;
}
.respiracao__fase {
    @apply text-center text-titulo text-texto;
}
.respiracao__volta {
    @apply text-center text-legenda text-texto-2;
}
.respiracao__botao {
    @apply self-center;
}
/* #endregion */
</style>

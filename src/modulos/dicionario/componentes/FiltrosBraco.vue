<script setup lang="ts">
import { computed } from 'vue'
import Abas from '../../../componentes/Abas.vue'
import Botao from '../../../componentes/Botao.vue'
import { usePreferencias } from '../../../compartilhado/preferencias.estado'
import { tonicaParaNotas } from '../../../compartilhado/teoria'
import { ESCALA_POR_ID, ESCALAS, QUALIDADES } from '../../../compartilhado/teoria/formas'
import { NOME_FAMILIA } from '../formas.apresentacao'
import type { UsoFormas } from '../formas.estado'

// #region O que ver no braço: acorde, arpejo ou escala; tônica, tipo e família
const props = defineProps<{ formas: UsoFormas }>()
const { ver, raiz, qualidade, escala, sistema, familia, familias, menor, intervalos } = props.formas
const preferencias = usePreferencias()

const VER = [
    { id: 'acordes', rotulo: 'Acordes' },
    { id: 'arpejos', rotulo: 'Arpejos' },
    { id: 'escalas', rotulo: 'Escalas' },
] as const
const SISTEMAS = [
    { id: 'caged', rotulo: '5 do CAGED' },
    { id: '3nps', rotulo: '3 notas por corda' },
] as const

const tonicas = computed(() =>
    Array.from({ length: 12 }, (_, pc) => ({
        pc,
        nome: preferencias.rotulo(tonicaParaNotas(pc, menor.value, intervalos.value)),
    })),
)
/** Só as escalas de 7 notas têm desenhos de 3 por corda. */
const seteNotas = computed(() => ver.value === 'escalas' && ESCALA_POR_ID[escala.value].intervalos.length === 7)
// #endregion
</script>

<template>
    <div class="filtros-braco">
        <div class="filtros-braco__linha">
            <Abas v-model="ver" :itens="VER" rotulo-grupo="O que ver no braço" />
            <label class="filtros-braco__campo">
                <span class="filtros-braco__rotulo">Tônica</span>
                <select v-model.number="raiz" class="filtros-braco__lista">
                    <option v-for="t in tonicas" :key="t.pc" :value="t.pc">{{ t.nome }}</option>
                </select>
            </label>
            <label class="filtros-braco__campo filtros-braco__campo--largo">
                <span class="filtros-braco__rotulo">{{ ver === 'escalas' ? 'Escala' : 'Tipo' }}</span>
                <select v-if="ver === 'escalas'" v-model="escala" class="filtros-braco__lista">
                    <option v-for="e in ESCALAS" :key="e.id" :value="e.id">{{ e.nome }}</option>
                </select>
                <select v-else v-model="qualidade" class="filtros-braco__lista">
                    <option v-for="q in QUALIDADES" :key="q.id" :value="q.id">
                        {{ q.nome }}{{ q.sufixo ? ` (${q.sufixo})` : '' }}
                    </option>
                </select>
            </label>
        </div>

        <div
            v-if="ver === 'acordes' && familias.length > 1"
            class="filtros-braco__familias"
            role="group"
            aria-label="Formas"
        >
            <Botao
                v-for="f in ['todas', ...familias] as const"
                :key="f"
                tamanho="sm"
                forma="pilula"
                :ativo="familia === f"
                :aria-pressed="familia === f"
                @click="familia = f"
            >
                {{ f === 'todas' ? 'Todas' : NOME_FAMILIA[f] }}
            </Botao>
        </div>
        <Abas
            v-if="seteNotas"
            v-model="sistema"
            class="filtros-braco__sistema"
            :itens="SISTEMAS"
            rotulo-grupo="Sistema"
        />
    </div>
</template>

<style scoped>
@reference "../../../estilos/principal.css";

/* #region Linha principal: abas, tônica e tipo */
.filtros-braco {
    @apply flex min-w-0 flex-col gap-4;
}
.filtros-braco__linha {
    @apply flex flex-wrap items-end gap-x-4 gap-y-3;
}
.filtros-braco__campo {
    @apply flex w-24 max-w-full flex-col gap-1;
}
.filtros-braco__campo--largo {
    @apply w-auto max-w-full min-w-0 flex-[1_1_10rem] sm:max-w-64;
}
.filtros-braco__rotulo {
    @apply text-legenda text-texto-3;
}
.filtros-braco__lista {
    @apply h-10 w-full min-w-0 rounded-controle border border-borda bg-superficie-2 px-2 text-sm font-semibold text-texto;
}
/* #endregion */

/* #region Famílias e sistema de desenhos */
.filtros-braco__familias {
    @apply flex flex-wrap gap-2;
}
.filtros-braco__sistema {
    @apply self-start;
}
/* #endregion */
</style>

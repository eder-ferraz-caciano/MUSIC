<script setup lang="ts">
import { META_SEMANAL } from '../../../compartilhado/treino/sequencia'
// #region "Seu treino": sequência, precisão, meta de hoje e itens para revisar
import { Flame, RotateCcw, Target } from 'lucide-vue-next'
import { storeToRefs } from 'pinia'
import { computed } from 'vue'
import { usePreferencias } from '../../../compartilhado/preferencias.estado'
import { UNIDADE_CURSO } from '../../../compartilhado/treino/meta'
import { useRouter } from 'vue-router'
import { useJornada } from '../../../compartilhado/jornada/jornada.estado'
import { METAS, useEstatisticasTreino } from '../../../compartilhado/treino/estatisticas.estado'
import BarraMeta from '../../../componentes/BarraMeta.vue'
import Botao from '../../../componentes/Botao.vue'
import Cartao from '../../../componentes/Cartao.vue'
import EstadoVazio from '../../../componentes/EstadoVazio.vue'

const estatisticas = useEstatisticasTreino()
const router = useRouter()
const { curso } = storeToRefs(usePreferencias())
// Sequência única do app (mesma do topo e da jornada)
const jornada = useJornada()
const resumo = computed(() => estatisticas.resumo)
const revisar = computed(() => estatisticas.revisaoHoje.length)
const abrirTreino = () => router.push('/praticar/treino')

/** Troca a meta diária pelo seletor. */
const trocarMeta = (e: Event) => estatisticas.definirMeta(Number((e.target as HTMLSelectElement).value))
// #endregion
</script>

<template>
    <Cartao titulo="Seu treino">
        <EstadoVazio
            v-if="!resumo.tentativas"
            cena="notas"
            :icone="Target"
            :titulo="curso ? 'Treine também o ouvido' : 'Você ainda não treinou'"
            :texto="`Alguns minutos por dia de ${curso ? 'ouvido' : 'notas e ouvido'} fazem diferença. Que tal começar agora?`"
        >
            <Botao variante="secundario" @click="abrirTreino">Começar a treinar</Botao>
        </EstadoVazio>
        <div v-else class="seu-treino">
            <dl class="seu-treino__numeros">
                <div class="seu-treino__item">
                    <dt class="seu-treino__rotulo">Sequência</dt>
                    <dd class="seu-treino__valor seu-treino__valor--fogo">
                        <Flame class="seu-treino__icone" aria-hidden="true" />
                        {{ Math.min(jornada.diasNaSemanaAtual, META_SEMANAL) }}/{{ META_SEMANAL }} dias na semana
                    </dd>
                </div>
                <div class="seu-treino__item">
                    <dt class="seu-treino__rotulo">Precisão</dt>
                    <dd class="seu-treino__valor">{{ Math.round(resumo.precisao * 100) }}%</dd>
                </div>
            </dl>
            <BarraMeta
                :feitas="estatisticas.respostasHoje"
                :meta="estatisticas.dados.meta"
                :unidade="curso ? UNIDADE_CURSO : undefined"
            />
            <label class="seu-treino__meta">
                Meta diária
                <select class="seu-treino__seletor" :value="estatisticas.dados.meta" @change="trocarMeta">
                    <option v-for="m in METAS" :key="m" :value="m">{{ m }} respostas</option>
                </select>
            </label>
            <div class="seu-treino__revisao">
                <p class="seu-treino__texto">
                    {{
                        revisar
                            ? `${revisar} ${revisar === 1 ? 'item' : 'itens'} para revisar hoje`
                            : 'Nada para revisar hoje.'
                    }}
                </p>
                <Botao :variante="revisar ? 'primario' : 'secundario'" @click="abrirTreino">
                    <RotateCcw aria-hidden="true" />
                    {{ revisar ? 'Revisar agora' : 'Treinar' }}
                </Botao>
            </div>
        </div>
    </Cartao>
</template>

<style scoped>
@reference "../../../estilos/principal.css";

/* #region Números, meta e chamada para revisão */
.seu-treino {
    @apply flex flex-col gap-4;
}
.seu-treino__numeros {
    @apply grid grid-cols-2 gap-3;
}
.seu-treino__item {
    @apply rounded-controle border border-borda bg-superficie-2 px-3 py-2;
}
.seu-treino__rotulo {
    @apply text-legenda text-texto-3;
}
.seu-treino__valor {
    @apply text-titulo text-texto tabular-nums;
}
.seu-treino__valor--fogo {
    @apply flex items-center gap-1 text-destaque;
}
.seu-treino__icone {
    @apply size-5;
}
.seu-treino__meta {
    @apply flex items-center gap-2 text-legenda text-texto-2;
}
.seu-treino__seletor {
    @apply rounded-controle border border-borda-forte bg-superficie-2 px-2 py-1 text-legenda text-texto;
}
.seu-treino__revisao {
    @apply flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between;
}
.seu-treino__texto {
    @apply text-corpo text-texto-2;
}
/* #endregion */
</style>

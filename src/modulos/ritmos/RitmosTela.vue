<script setup lang="ts">
import { computed, ref } from 'vue'
import Pagina from '../../componentes/Pagina.vue'
import CabecalhoPagina from '../../componentes/CabecalhoPagina.vue'
import Botao from '../../componentes/Botao.vue'
import { NIVEIS_RITMO, ORIGENS_RITMO, RITMOS, type NivelRitmo, type OrigemRitmo } from '../../compartilhado/ritmos'
import { usePreferencias } from '../../compartilhado/preferencias.estado'
import { lateralizar } from '../../compartilhado/texto'
import LinhaRitmo from './componentes/LinhaRitmo.vue'

const preferencias = usePreferencias()

// #region Filtro por origem; a numeração segue a ordem de aprendizado completa
const FILTROS: { valor: OrigemRitmo | null; rotulo: string }[] = [
    { valor: null, rotulo: 'Todos' },
    { valor: 'brasil', rotulo: ORIGENS_RITMO.brasil },
    { valor: 'mundo', rotulo: ORIGENS_RITMO.mundo },
]
const origem = ref<OrigemRitmo | null>(null)
const niveis = computed(() =>
    ([1, 2, 3, 4] as NivelRitmo[])
        .map((nivel) => ({
            nivel,
            rotulo: NIVEIS_RITMO[nivel],
            ritmos: RITMOS.map((ritmo, i) => ({ ritmo, numero: i + 1 })).filter(
                ({ ritmo }) => ritmo.nivel === nivel && (!origem.value || ritmo.origem === origem.value),
            ),
        }))
        .filter((n) => n.ritmos.length),
)
// #endregion
</script>

<template>
    <Pagina largura="ampla">
        <CabecalhoPagina
            :sobretitulo="lateralizar('A mão direita', preferencias.canhoto)"
            titulo="Ritmos"
            :descricao="`${RITMOS.length} levadas, do primeiro golpe ao samba. Siga a ordem: cada uma usa o que a anterior ensinou.`"
        />
        <div class="ritmos__filtro" role="group" aria-label="Filtrar por origem">
            <Botao
                v-for="f in FILTROS"
                :key="f.rotulo"
                tamanho="sm"
                forma="pilula"
                :ativo="origem === f.valor"
                :aria-pressed="origem === f.valor"
                @click="origem = f.valor"
            >
                {{ f.rotulo }}
            </Botao>
        </div>
        <section v-for="n in niveis" :key="n.nivel" class="ritmos__nivel" :aria-labelledby="`nivel-${n.nivel}`">
            <h2 :id="`nivel-${n.nivel}`" class="ritmos__titulo">{{ n.rotulo }}</h2>
            <ol class="ritmos__indice">
                <LinhaRitmo v-for="r in n.ritmos" :key="r.ritmo.id" :ritmo="r.ritmo" :numero="r.numero" />
            </ol>
        </section>
    </Pagina>
</template>

<style scoped>
@reference "../../estilos/principal.css";

/* #region Filtro e índice por nível */
.ritmos__filtro {
    @apply -mt-4 flex flex-wrap gap-2;
}
.ritmos__nivel {
    @apply flex flex-col gap-2;
}
.ritmos__titulo {
    @apply font-serifa text-lg text-marca-clara italic;
}
.ritmos__indice {
    @apply flex flex-col border-t border-borda-forte;
}
/* #endregion */
</style>

<script setup lang="ts">
import { Lightbulb, Star } from 'lucide-vue-next'
import { computed, nextTick, ref, useTemplateRef, watch, type ComponentPublicInstance } from 'vue'
import CabecalhoPagina from '../../componentes/CabecalhoPagina.vue'
import Cartao from '../../componentes/Cartao.vue'
import EstadoVazio from '../../componentes/EstadoVazio.vue'
import Pagina from '../../componentes/Pagina.vue'
import SeletorTimbre from '../../componentes/SeletorTimbre.vue'
import { conquistaPorId, diaLiberado, TOTAL_DIAS_TRILHA, type Conquista } from '../../compartilhado/jornada/jornada'
import { useJornada } from '../../compartilhado/jornada/jornada.estado'
import CelebracaoDia from './componentes/CelebracaoDia.vue'
import PassoAcorde from './componentes/PassoAcorde.vue'
import PassoBatida from './componentes/PassoBatida.vue'
import PassoLeitura from './componentes/PassoLeitura.vue'
import PassoMusica from './componentes/PassoMusica.vue'
import PassosDia from './componentes/PassosDia.vue'
import PassoTroca from './componentes/PassoTroca.vue'
import PassoRitmo from './componentes/PassoRitmo.vue'
import PassoPrimeiroSom from './componentes/PassoPrimeiroSom.vue'
import { useRoute, useRouter } from 'vue-router'
import { diaDaTrilha, diaLateralizado, idPasso } from './trilha.dados'
import { MENU_TOPO_PX } from '../../compartilhado/rolagem'
import { usePreferencias } from '../../compartilhado/preferencias.estado'
import { concluirPassoDaTrilha, passoInicial, passoSeguinte, xpGanhoNoDia } from './trilha.regras'

// #region Dia da rota e estado
const props = defineProps<{ dia: string }>()
const jornada = useJornada()
const rota = useRoute()
const roteador = useRouter()

// Só número inteiro puro ("2abc" não é dia)
const numero = computed(() => (/^\d+$/.test(props.dia) ? Number(props.dia) : NaN))
const preferencias = usePreferencias()
const info = computed(() => {
    const d = diaDaTrilha(numero.value, preferencias.instrumento, preferencias.notacao)
    return d && diaLateralizado(d, preferencias.canhoto)
})
const passo = computed(() => info.value?.passos[atual.value])
const liberado = computed(() => diaLiberado(numero.value, jornada.vencidos))

const atual = ref(0)
// XP do dia vem dos passos salvos (vale ao reabrir a página)
const xpGanho = computed(() => (info.value ? xpGanhoNoDia(info.value, jornada.dados.passosConcluidos) : 0))
const novas = ref<Conquista[]>([])
const celebrando = ref(false)
// Conquistas já existentes ao abrir o dia (para mostrar as novas no fim)
let antes = new Set<string>()

const feitos = computed(
    () => info.value?.passos.map((_, i) => jornada.dados.passosConcluidos.includes(idPasso(numero.value, i))) ?? [],
)

// Ao trocar de dia: começa no primeiro passo pendente
watch(
    numero,
    () => {
        atual.value = passoInicial(feitos.value, rota.query.passo)
        novas.value = []
        celebrando.value = false
        antes = new Set(Object.keys(jornada.dados.conquistas))
    },
    { immediate: true },
)
// #endregion

// Saiu do passo pedido pelo plano: recarregar a página não volta a ele
watch(atual, () => rota.query.passo && void roteador.replace({ path: rota.path }))

// #region Conclusão de passo e de dia
// Clique duplo não conclui o passo seguinte sem o aluno vê-lo
const PAUSA_ENTRE_PASSOS_MS = 600
let ultimoPasso = 0

function concluirPasso() {
    const d = info.value
    const agora = performance.now()
    if (!d || agora - ultimoPasso < PAUSA_ENTRE_PASSOS_MS) return
    ultimoPasso = agora
    // Música só conclui depois que o player registrou a execução inteira
    const r = concluirPassoDaTrilha(jornada, d, atual.value)
    if (r === 'bloqueado') return
    if (r === 'dia') {
        novas.value = Object.keys(jornada.dados.conquistas)
            .filter((id) => !antes.has(id))
            .map(conquistaPorId)
            .filter((c): c is Conquista => !!c)
        celebrando.value = true
    } else {
        atual.value = passoSeguinte(feitos.value, atual.value)
    }
    void focarEtapa()
}

/** O botão de concluir sumiu com o passo: o foco vai para o cartão novo, não para o começo da página. */
const etapa = useTemplateRef<ComponentPublicInstance>('etapa')
async function focarEtapa() {
    await nextTick()
    const el = etapa.value?.$el as HTMLElement | undefined
    if (!el?.focus) return
    el.tabIndex = -1
    el.focus({ preventScroll: true })
    // Passo novo começa pelo título, não pelo ponto em que o anterior terminou
    if (el.getBoundingClientRect().top >= MENU_TOPO_PX) return
    el.style.scrollMarginTop = `${MENU_TOPO_PX + 16}px`
    el.scrollIntoView({ block: 'start' })
}
// #endregion
</script>

<template>
    <Pagina largura="leitura">
        <EstadoVazio v-if="!info" titulo="Dia não encontrado" texto="A trilha tem 7 dias.">
            <RouterLink to="/painel" class="dia-trilha__voltar">Voltar à jornada</RouterLink>
        </EstadoVazio>
        <template v-else>
            <CabecalhoPagina
                :sobretitulo="`Dia ${info.dia} de ${TOTAL_DIAS_TRILHA}`"
                :titulo="info.titulo"
                :descricao="`Cerca de ${info.minutos} minutos`"
            />
            <p v-if="!liberado" class="dia-trilha__aviso">
                <Lightbulb class="dia-trilha__icone" aria-hidden="true" />
                Recomendado: concluir o Dia {{ info.dia - 1 }} antes — mas fique à vontade para espiar.
            </p>

            <CelebracaoDia
                v-if="celebrando"
                ref="etapa"
                :dia="info.dia"
                :xp="xpGanho"
                :conquistas="novas"
                :ultimo="info.dia === TOTAL_DIAS_TRILHA"
            />
            <template v-else>
                <SeletorTimbre />
                <PassosDia :passos="info.passos" :atual="atual" :feitos="feitos" @ir="atual = $event" />
                <Cartao v-if="passo" ref="etapa" :key="`${info.dia}-${atual}`" :titulo="passo.titulo">
                    <template #acoes>
                        <span class="dia-trilha__xp"
                            ><Star class="dia-trilha__icone" aria-hidden="true" />+{{ passo.xp }} XP</span
                        >
                    </template>
                    <p
                        v-if="passo.tipo !== 'leitura' && passo.tipo !== 'afinar' && passo.tipo !== 'musica'"
                        class="dia-trilha__texto"
                    >
                        {{ passo.texto.join(' ') }}
                    </p>
                    <PassoLeitura
                        v-if="passo.tipo === 'leitura' || passo.tipo === 'afinar'"
                        :texto="passo.texto"
                        :afinar="passo.tipo === 'afinar'"
                        :ilustracao="passo.ilustracao"
                        @concluir="concluirPasso"
                    />
                    <PassoAcorde
                        v-else-if="passo.tipo === 'acorde'"
                        :acorde="passo.acorde"
                        :dicas="passo.dicas"
                        :espiando="!liberado"
                        @concluir="concluirPasso"
                    />
                    <PassoTroca
                        v-else-if="passo.tipo === 'troca'"
                        :de="passo.de"
                        :para="passo.para"
                        @concluir="concluirPasso"
                    />
                    <PassoBatida
                        v-else-if="passo.tipo === 'batida'"
                        :batida="passo.batida"
                        :bpm="passo.bpm"
                        :acordes="passo.acordes"
                        @concluir="concluirPasso"
                    />
                    <PassoPrimeiroSom v-else-if="passo.tipo === 'primeiro-som'" @concluir="concluirPasso" />
                    <PassoRitmo v-else-if="passo.tipo === 'ritmo'" :meta="passo.meta" @concluir="concluirPasso" />
                    <PassoMusica v-else :texto="passo.texto" :rota="passo.rota" @concluir="concluirPasso" />
                </Cartao>
            </template>
        </template>
    </Pagina>
</template>

<style scoped>
@reference "../../estilos/principal.css";

/* #region Aviso, XP do passo e texto */
/* Saída quando o dia não existe */
.dia-trilha__voltar {
    @apply alvo-toque font-medium text-destaque hover:underline;
}
.dia-trilha__aviso {
    @apply flex items-center gap-2 text-legenda text-texto-3;
}
.dia-trilha__icone {
    @apply h-4 w-4 shrink-0;
}
.dia-trilha__xp {
    @apply flex items-center gap-1 text-legenda font-semibold text-destaque;
}
.dia-trilha__texto {
    @apply text-corpo text-texto-2;
}
/* #endregion */
</style>

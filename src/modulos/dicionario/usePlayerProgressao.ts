import { computed, onUnmounted, reactive, ref } from 'vue'
import { audio } from '../../compartilhado/audio'
import { useBandaPreferida } from '../../compartilhado/banda.preferida'
import { metronomo } from '../../compartilhado/metronomo'
import { limitarBpm } from '../../compartilhado/metronomo-calculo'
import { RITMO_POR_ID, type IdRitmo } from '../../compartilhado/ritmos'
import { criarCondutor } from '../../compartilhado/ritmos/condutor'
import type { DictChord } from './dados/acordes'
import { vozDoDiagrama } from './dicionario.voz'
import { ligarProgressaoAoRelogio, PROGRESSAO_PARADA, type QuadroProgressao } from './progressao.sincronia'

// #region Player das progressões: levada, andamento, loop, metrônomo e banda, tudo editável tocando

/** Escolhas do aluno para uma progressão (valem enquanto a tela estiver aberta). */
export interface AjusteProgressao {
    ritmo: IdRitmo
    bpm: number
    /** Andamento que o aluno ajustou em cada unidade: passar pelo 6/8 não perde o do 4/4. */
    escolhidos?: Record<string, number>
}

const unidadeDe = (id: IdRitmo) => (RITMO_POR_ID[id].compasso === '6/8' ? 'colcheias/min' : 'bpm')

export function usePlayerProgressao() {
    /** Progressão com os controles abertos: a última que tocou. */
    const aberta = ref<string | null>(null)
    const tocando = ref(false)
    const preparando = ref(false)
    const loop = ref(true)
    const comClique = ref(false)
    const banda = useBandaPreferida()
    const quadro = ref<QuadroProgressao>(PROGRESSAO_PARADA)
    const acordes = ref<readonly DictChord[]>([])
    const ajustes = reactive(new Map<string, AjusteProgressao>())
    /** Levada que soa agora: a pedida só entra no próximo compasso. */
    const soando = ref<IdRitmo | null>(null)
    /** Andamento que soa agora; o dos ajustes é o da levada pedida. */
    let bpmSoando = 80

    const ajusteDe = (id: string, sugerido: IdRitmo): AjusteProgressao =>
        ajustes.get(id) ?? { ritmo: sugerido, bpm: RITMO_POR_ID[sugerido].bpm }
    const atual = computed(() => (aberta.value ? ajustes.get(aberta.value) : undefined))

    const condutor = criarCondutor()
    const ligacao = ligarProgressaoAoRelogio(
        metronomo,
        {
            tocarCelula: (r, e, i, hora, volta) =>
                condutor.tocar(r, e, vozDoDiagrama(acordes.value[i]!), hora, bpmSoando, {
                    violao: true,
                    banda: banda.soa(volta),
                }),
            aoTrocarRitmo: (r) => {
                soando.value = r.id
                bpmSoando = atual.value?.bpm ?? r.bpm
                metronomo.definirBpm(bpmSoando)
            },
            // Fora do callback do loop; o último acorde soa até sumir
            aoFim: () => queueMicrotask(encerrar),
        },
        {
            ativo: () => tocando.value,
            ritmo: () => RITMO_POR_ID[atual.value?.ritmo ?? 'pop'],
            bpm: () => bpmSoando,
            quantidade: () => acordes.value.length,
            loop: () => loop.value,
        },
        quadro,
    )

    let pedido = 0

    /** Para o relógio e apaga os destaques, sem calar as cordas. */
    function encerrar() {
        pedido++
        if (tocando.value) metronomo.parar()
        preparando.value = tocando.value = false
        soando.value = null
        quadro.value = PROGRESSAO_PARADA
    }

    function parar() {
        encerrar()
        audio.silenciar()
    }

    async function tocar(id: string, lista: readonly DictChord[], sugerido: IdRitmo) {
        parar()
        if (!lista.length) return
        const este = pedido
        aberta.value = id
        ajustes.set(id, ajusteDe(id, sugerido))
        acordes.value = lista
        preparando.value = true
        try {
            await Promise.all([audio.iniciar(), banda.preparar()])
        } catch {
            // Som não baixou: o AvisoSom explica; o botão volta a "Tocar"
            if (este === pedido) encerrar()
            return
        }
        if (este !== pedido) return
        preparando.value = false
        const { ritmo, bpm } = ajusteDe(id, sugerido)
        soando.value = ritmo
        bpmSoando = bpm
        condutor.reiniciar()
        ligacao.reiniciar()
        banda.reiniciar()
        metronomo.definirCompasso(RITMO_POR_ID[ritmo].compasso)
        metronomo.definirBpm(bpm)
        metronomo.definirClique(comClique.value)
        tocando.value = true
        await metronomo.iniciar().catch(() => este === pedido && encerrar())
        if (este !== pedido) metronomo.parar()
    }

    /** Esta progressão está tocando (ou carregando o som para tocar)? */
    const emUso = (id: string) => aberta.value === id && (tocando.value || preparando.value)

    // #region Ajustes ao vivo
    function definirBpm(id: string, sugerido: IdRitmo, valor: number) {
        const bpm = limitarBpm(valor)
        const antes = ajusteDe(id, sugerido)
        const unidade = unidadeDe(antes.ritmo)
        ajustes.set(id, { ...antes, bpm, escolhidos: { ...antes.escolhidos, [unidade]: bpm } })
        // Levada de outra unidade (6/8) ainda por entrar: o andamento dela espera o compasso virar
        if (!emUso(id) || unidade !== unidadeDe(soando.value ?? antes.ritmo)) return
        bpmSoando = bpm
        metronomo.definirBpm(bpm)
    }

    /** Tocando, a levada entra no próximo compasso; o andamento só muda se a unidade mudar (6/8). */
    function definirRitmo(id: string, sugerido: IdRitmo, ritmo: IdRitmo) {
        const antes = ajusteDe(id, sugerido)
        const unidade = unidadeDe(ritmo)
        const guardado = antes.escolhidos?.[unidade] ?? RITMO_POR_ID[ritmo].bpm
        const continua = emUso(id) && soando.value && unidadeDe(soando.value) === unidade
        ajustes.set(id, { ...antes, ritmo, bpm: continua ? bpmSoando : guardado })
        if (emUso(id)) metronomo.definirCompassoSeguinte(RITMO_POR_ID[ritmo].compasso)
    }

    function alternarClique() {
        comClique.value = !comClique.value
        if (tocando.value) metronomo.definirClique(comClique.value)
    }
    // #endregion

    onUnmounted(() => {
        ligacao.desligar()
        parar()
        metronomo.definirClique(true)
    })

    return {
        aberta,
        tocando,
        preparando,
        loop,
        comClique,
        banda,
        quadro,
        acordes,
        soando,
        ajusteDe,
        unidadeDe,
        emUso,
        tocar,
        parar,
        definirBpm,
        definirRitmo,
        alternarClique,
    }
}

export type UsoPlayerProgressao = ReturnType<typeof usePlayerProgressao>

// #endregion

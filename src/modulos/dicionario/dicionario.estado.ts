import { computed, inject, provide, ref, watch, type InjectionKey } from 'vue'
import { usePedidoSom } from '../../compartilhado/pedido-som'
import { audio } from '../../compartilhado/audio'
import { useAgendador } from '../../compartilhado/agendador'
import { chordById, chordDictionary, type DictChord } from './dados/acordes'
import { RHYTHMS, type StringedNote } from './dados/ritmos'
import type { PedidoForma } from '../../compartilhado/teoria/formas'
import type { OpcaoTempo } from './dicionario.tipos'
import { criarMinhaProgressao } from './minha-progressao.estado'
import { usePlayerProgressao } from './usePlayerProgressao'

// #region Constantes de reprodução

export const OPCOES_TEMPO: readonly OpcaoTempo[] = [
    { valor: 0.75, rotulo: 'Lento' },
    { valor: 1, rotulo: 'Normal' },
    { valor: 1.25, rotulo: 'Rápido' },
]

/** Duração base de um acorde isolado e da prévia de ritmo (ms, antes do andamento). */
const SLOT_ACORDE_MS = 1800
const SLOT_PREVIA_MS = 2000
/** Id de reprodução da progressão do usuário (não colide com as prontas). */
export const ID_MINHA_PROGRESSAO = 'minha-progressao'

// #endregion

// #region Conversão acorde → notas tocáveis

/** Notas do acorde (sem cordas abafadas), prontas para o padrão de ritmo. */
export function notasDoAcorde(c: DictChord): StringedNote[] {
    return c.positions
        .filter((pos) => !c.mutedStrings.includes(pos.string))
        .map((pos) => ({ string: pos.string, note: audio.notaDaCasa(pos.string, pos.fret) }))
        .filter((x) => !!x.note)
}

// #endregion

// #region Estado e reprodução do dicionário

/** Cria o estado compartilhado pelas abas: ritmo, andamento, seleção e reprodução. */
export function criarEstadoDicionario() {
    const agendador = useAgendador()

    const som = usePedidoSom()
    const ritmoId = ref('dedilhado')
    const andamento = ref(0.75)
    const acordeSelecionado = ref<DictChord | null>(null)
    /** Progressões (prontas e a do aluno) tocam na levada, pelo relógio do metrônomo. */
    const player = usePlayerProgressao()
    /** Transposição (capo) do acorde selecionado; volta a 0 ao trocar de acorde. */
    const transposicao = ref(0)
    /** Popover "Como tocar" aberto (abre pelo cabeçalho ou pelo painel do acorde). */
    const comoTocarAberto = ref(false)
    /** Acorde pedido em "Todas as formas": a tela abre a aba Braço nele. */
    const formaPedida = ref<PedidoForma | null>(null)
    const minhaProgressao = criarMinhaProgressao()
    watch(
        () => acordeSelecionado.value?.id,
        () => (transposicao.value = 0),
    )

    const ritmoAtual = computed(() => RHYTHMS.find((r) => r.id === ritmoId.value) ?? RHYTHMS[0]!)

    /** Interrompe acorde e progressão, cala as cordas e limpa os destaques. */
    const parar = () => {
        som.cancelar()
        agendador.cancelarTudo()
        player.parar()
    }

    /** Agenda as notas de um acorde no ritmo atual, a partir de `inicioMs`. */
    const agendarAcorde = (c: DictChord, slotMs: number, inicioMs = 0) =>
        ritmoAtual.value.play(notasDoAcorde(c), slotMs, (nota, atraso) =>
            agendador.agendar(() => audio.tocarNota(nota), inicioMs + atraso),
        )

    /** Toca um acorde isolado e, por padrão, o seleciona. */
    const tocarAcorde = async (c: DictChord, selecionar = true) => {
        // A digitação aparece na hora; o som chega quando carregar
        if (selecionar) acordeSelecionado.value = c
        if (!(await som.ligar())) return
        parar()
        agendarAcorde(c, SLOT_ACORDE_MS / andamento.value)
    }

    /** Demonstra o ritmo atual com o acorde de Sol. */
    const previaRitmo = async () => {
        if (!(await som.ligar())) return
        const demo = chordById['G'] ?? chordDictionary[0]
        if (!demo) return
        parar()
        agendarAcorde(demo, SLOT_PREVIA_MS / andamento.value)
    }

    return {
        ritmoId,
        comoTocarAberto,
        andamento,
        acordeSelecionado,
        player,
        transposicao,
        formaPedida,
        minhaProgressao,
        ritmoAtual,
        parar,
        tocarAcorde,
        previaRitmo,
    }
}

export type EstadoDicionario = ReturnType<typeof criarEstadoDicionario>

const CHAVE: InjectionKey<EstadoDicionario> = Symbol('estado-dicionario')

/** Cria o estado na tela e o disponibiliza aos componentes filhos. */
export function proverEstadoDicionario(): EstadoDicionario {
    const estado = criarEstadoDicionario()
    provide(CHAVE, estado)
    return estado
}

/** Obtém o estado provido pela DicionarioTela. */
export function useEstadoDicionario(): EstadoDicionario {
    const estado = inject(CHAVE)
    if (!estado) throw new Error('useEstadoDicionario fora da DicionarioTela')
    return estado
}

// #endregion

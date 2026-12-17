import { computed, inject, provide, ref, type InjectionKey } from 'vue'
import { audio } from '../../compartilhado/audio'
import { useAgendador } from '../../compartilhado/agendador'
import { chordById, chordDictionary, type DictChord } from './dados/acordes'
import type { Progression } from './dados/progressoes'
import { RHYTHMS, type StringedNote } from './dados/ritmos'
import type { OpcaoTempo } from './dicionario.tipos'

// #region Constantes de reprodução

export const OPCOES_TEMPO: readonly OpcaoTempo[] = [
    { valor: 0.75, rotulo: '0.75×' },
    { valor: 1, rotulo: '1×' },
    { valor: 1.25, rotulo: '1.25×' },
    { valor: 1.5, rotulo: '1.5×' },
]

/** Duração base de um acorde isolado e da prévia de ritmo (ms, antes do andamento). */
const SLOT_ACORDE_MS = 1800
const SLOT_PREVIA_MS = 2000
/** Folga após o último acorde antes de limpar o destaque. */
const FOLGA_FIM_MS = 400

// #endregion

// #region Conversão acorde → notas tocáveis

/** Notas do acorde (sem cordas abafadas), prontas para o padrão de ritmo. */
export function notasDoAcorde(c: DictChord): StringedNote[] {
    return c.positions
        .filter((pos) => !c.mutedStrings.includes(pos.string))
        .map((pos) => ({ string: pos.string, note: audio.getFretNote(pos.string, pos.fret) }))
        .filter((x) => !!x.note)
}

// #endregion

// #region Estado e reprodução do dicionário

/** Cria o estado compartilhado pelas abas: ritmo, andamento, seleção e reprodução. */
export function criarEstadoDicionario() {
    const agendador = useAgendador()

    const ritmoId = ref('dedilhado')
    const andamento = ref(0.75)
    const acordeSelecionado = ref<DictChord | null>(null)
    const progressaoTocando = ref<string | null>(null)
    const indiceTocando = ref(-1)

    const ritmoAtual = computed(() => RHYTHMS.find((r) => r.id === ritmoId.value) ?? RHYTHMS[0]!)

    /** Interrompe qualquer reprodução em andamento e limpa os destaques. */
    const parar = () => {
        agendador.cancelarTudo()
        progressaoTocando.value = null
        indiceTocando.value = -1
    }

    /** Agenda as notas de um acorde no ritmo atual, a partir de `inicioMs`. */
    const agendarAcorde = (c: DictChord, slotMs: number, inicioMs = 0) =>
        ritmoAtual.value.play(notasDoAcorde(c), slotMs, (nota, atraso) =>
            agendador.agendar(() => audio.playNote(nota), inicioMs + atraso),
        )

    /** Toca um acorde isolado e o seleciona. */
    const tocarAcorde = async (c: DictChord) => {
        await audio.init()
        acordeSelecionado.value = c
        parar()
        agendarAcorde(c, SLOT_ACORDE_MS / andamento.value)
    }

    /** Toca a progressão inteira; se já estiver tocando, para. */
    const alternarProgressao = async (p: Progression) => {
        await audio.init()
        const jaTocando = progressaoTocando.value === p.id
        parar()
        if (jaTocando) return

        progressaoTocando.value = p.id
        const slotMs = p.msPerChord / andamento.value
        p.chordIds.forEach((id, i) => {
            const inicio = i * slotMs
            agendador.agendar(() => (indiceTocando.value = i), inicio)
            const c = chordById[id]
            if (c) agendarAcorde(c, slotMs, inicio)
        })
        agendador.agendar(parar, p.chordIds.length * slotMs + FOLGA_FIM_MS)
    }

    /** Demonstra o ritmo atual com o acorde de Sol. */
    const previaRitmo = async () => {
        await audio.init()
        const demo = chordById['G'] ?? chordDictionary[0]
        if (!demo) return
        parar()
        agendarAcorde(demo, SLOT_PREVIA_MS / andamento.value)
    }

    return {
        ritmoId,
        andamento,
        acordeSelecionado,
        progressaoTocando,
        indiceTocando,
        ritmoAtual,
        parar,
        tocarAcorde,
        alternarProgressao,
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

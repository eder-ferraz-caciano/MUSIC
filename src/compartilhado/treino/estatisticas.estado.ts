import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { dataLocal, marcarDia, sequenciaDiaria } from './sequencia'
import { itensParaHoje, lerCaixas, registrarResposta, type Caixas } from './revisao'

// #region Tipos e persistência

export const MODOS_TREINO = ['notas', 'intervalos', 'maior-menor'] as const
export type ModoTreino = (typeof MODOS_TREINO)[number]

export interface Contagem {
    acertos: number
    tentativas: number
}

export interface DadosEstatisticas {
    porModo: Record<ModoTreino, Contagem>
    melhorSequencia: number
    dias: string[]
    /** Caixas de Leitner dos itens respondidos. */
    caixas: Caixas
    /** Meta diária de respostas. */
    meta: number
    /** Respostas dadas no dia `respostasDia`. */
    respostasHoje: number
    respostasDia: string
}

/** Resumo para o Painel. */
export interface ResumoTreino extends Contagem {
    precisao: number
    melhorSequencia: number
    diasSeguidos: number
}

export const META_PADRAO = 20
export const METAS = [10, 20, 30, 50] as const

export const CHAVE_ESTATISTICAS = 'music-site-treino'

const num = (v: unknown): number => (typeof v === 'number' && Number.isFinite(v) && v >= 0 ? Math.floor(v) : 0)

const vazio = (): DadosEstatisticas => ({
    porModo: {
        notas: { acertos: 0, tentativas: 0 },
        intervalos: { acertos: 0, tentativas: 0 },
        'maior-menor': { acertos: 0, tentativas: 0 },
    },
    melhorSequencia: 0,
    dias: [],
    caixas: {},
    meta: META_PADRAO,
    respostasHoje: 0,
    respostasDia: '',
})

/** Lê as estatísticas salvas, tolerando JSON inválido ou campos ausentes. */
export function lerEstatisticas(bruto: string | null): DadosEstatisticas {
    const d = vazio()
    try {
        const s: unknown = JSON.parse(bruto ?? '{}')
        if (!s || typeof s !== 'object') return d
        const o = s as Record<string, unknown>
        const pm = (o.porModo ?? {}) as Record<string, Record<string, unknown> | undefined>
        for (const m of MODOS_TREINO)
            d.porModo[m] = { acertos: num(pm[m]?.acertos), tentativas: num(pm[m]?.tentativas) }
        d.melhorSequencia = num(o.melhorSequencia)
        if (Array.isArray(o.dias))
            d.dias = o.dias.filter((x): x is string => typeof x === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(x))
        d.caixas = lerCaixas(o.caixas)
        d.meta = num(o.meta) || META_PADRAO
        d.respostasHoje = num(o.respostasHoje)
        d.respostasDia = typeof o.respostasDia === 'string' ? o.respostasDia : ''
    } catch {
        /* mantém vazio */
    }
    return d
}

// #endregion

// #region Store de estatísticas do treino (salva no navegador)

export const useEstatisticasTreino = defineStore('estatisticas-treino', () => {
    const dados = ref<DadosEstatisticas>(lerEstatisticas(localStorage.getItem(CHAVE_ESTATISTICAS)))
    const hoje = ref(dataLocal(new Date()))

    const salvar = () => localStorage.setItem(CHAVE_ESTATISTICAS, JSON.stringify(dados.value))

    /** Registra uma resposta, a sequência da sessão e (opcional) o item para revisão espaçada. */
    function registrar(modo: ModoTreino, acerto: boolean, sequenciaAtual = 0, item?: string) {
        const d = dados.value
        const c = d.porModo[modo]
        c.tentativas++
        if (acerto) c.acertos++
        d.melhorSequencia = Math.max(d.melhorSequencia, sequenciaAtual)
        hoje.value = dataLocal(new Date())
        d.dias = marcarDia(d.dias, hoje.value)
        d.respostasHoje = d.respostasDia === hoje.value ? d.respostasHoje + 1 : 1
        d.respostasDia = hoje.value
        if (item) d.caixas = registrarResposta(d.caixas, item, acerto, hoje.value)
        salvar()
    }

    /** Altera a meta diária de respostas. */
    function definirMeta(meta: number) {
        dados.value.meta = Math.max(1, Math.floor(meta))
        salvar()
    }

    const diasSeguidos = computed(() => sequenciaDiaria(dados.value.dias, hoje.value))
    const respostasHoje = computed(() => (dados.value.respostasDia === hoje.value ? dados.value.respostasHoje : 0))
    const revisaoHoje = computed(() => itensParaHoje(dados.value.caixas, hoje.value))

    const resumo = computed<ResumoTreino>(() => {
        const acertos = MODOS_TREINO.reduce((t, m) => t + dados.value.porModo[m].acertos, 0)
        const tentativas = MODOS_TREINO.reduce((t, m) => t + dados.value.porModo[m].tentativas, 0)
        return {
            acertos,
            tentativas,
            precisao: tentativas ? acertos / tentativas : 0,
            melhorSequencia: dados.value.melhorSequencia,
            diasSeguidos: diasSeguidos.value,
        }
    })

    return { dados, diasSeguidos, respostasHoje, revisaoHoje, resumo, registrar, definirMeta }
})

// #endregion

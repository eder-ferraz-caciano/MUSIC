import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { dataLocal, marcarDia, sequenciaDiaria } from './sequencia'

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
}

/** Resumo para o Painel. */
export interface ResumoTreino extends Contagem {
    precisao: number
    melhorSequencia: number
    diasSeguidos: number
}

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

    /** Registra uma resposta e a sequência atual da sessão. */
    function registrar(modo: ModoTreino, acerto: boolean, sequenciaAtual = 0) {
        const c = dados.value.porModo[modo]
        c.tentativas++
        if (acerto) c.acertos++
        dados.value.melhorSequencia = Math.max(dados.value.melhorSequencia, sequenciaAtual)
        hoje.value = dataLocal(new Date())
        dados.value.dias = marcarDia(dados.value.dias, hoje.value)
        salvar()
    }

    const diasSeguidos = computed(() => sequenciaDiaria(dados.value.dias, hoje.value))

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

    return { dados, diasSeguidos, resumo, registrar }
})

// #endregion

import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { gravarJson, lerTexto, ouvirChave } from '../armazenamento'
import { dataLocal, marcarDia, sequenciaDiaria } from './sequencia'
import { itensParaHoje, lerCaixas, registrarResposta, type Caixas } from './revisao'

// #region Tipos e persistência

export const MODOS_TREINO = ['notas', 'intervalos', 'maior-menor'] as const
export type ModoTreino = (typeof MODOS_TREINO)[number]

export interface Contagem {
    acertos: number
    tentativas: number
}

export const VERSAO_ESTATISTICAS = 1

export interface DadosEstatisticas {
    versao: typeof VERSAO_ESTATISTICAS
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
    versao: VERSAO_ESTATISTICAS,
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
        // Sem versão (v0) tem os mesmos campos da v1: só lê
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

// #region Mescla entre abas

/**
 * Une as estatísticas salvas por outra aba com as locais. Contadores: salvo + o que
 * esta aba somou desde `base` (sem base, o maior). Dias em união, recorde no máximo,
 * caixa de cada item pela resposta mais recente; meta fica a local.
 */
export function mesclarEstatisticas(
    salvo: DadosEstatisticas,
    local: DadosEstatisticas,
    base?: DadosEstatisticas,
): DadosEstatisticas {
    const somar = (s: number, l: number, b: number | undefined) =>
        b === undefined ? Math.max(s, l) : s + Math.max(0, l - b)
    const porModo = { ...vazio().porModo }
    for (const m of MODOS_TREINO)
        porModo[m] = {
            acertos: somar(salvo.porModo[m].acertos, local.porModo[m].acertos, base?.porModo[m].acertos),
            tentativas: somar(salvo.porModo[m].tentativas, local.porModo[m].tentativas, base?.porModo[m].tentativas),
        }
    const caixas: Caixas = { ...salvo.caixas }
    for (const [k, v] of Object.entries(local.caixas)) if (!caixas[k] || v.ultima >= caixas[k].ultima) caixas[k] = v
    const mesmoDia = salvo.respostasDia === local.respostasDia
    const respostasDia = mesmoDia || local.respostasDia > salvo.respostasDia ? local.respostasDia : salvo.respostasDia
    const baseHoje = base && base.respostasDia === respostasDia ? base.respostasHoje : 0
    const respostasHoje = mesmoDia
        ? somar(salvo.respostasHoje, local.respostasHoje, base ? baseHoje : undefined)
        : respostasDia === local.respostasDia
          ? local.respostasHoje
          : salvo.respostasHoje
    return {
        versao: VERSAO_ESTATISTICAS,
        porModo,
        melhorSequencia: Math.max(salvo.melhorSequencia, local.melhorSequencia),
        dias: [...new Set([...salvo.dias, ...local.dias])].sort(),
        caixas,
        meta: local.meta,
        respostasHoje,
        respostasDia,
    }
}

const copiar = (d: DadosEstatisticas): DadosEstatisticas => JSON.parse(JSON.stringify(d)) as DadosEstatisticas

// #endregion

// #region Store de estatísticas do treino (salva no navegador)

export const useEstatisticasTreino = defineStore('estatisticas-treino', () => {
    const dados = ref<DadosEstatisticas>(lerEstatisticas(lerTexto(CHAVE_ESTATISTICAS)))
    const hoje = ref(dataLocal(new Date()))
    /** Retrato da última sincronia: a diferença para ele é o que esta aba somou. */
    let base = copiar(dados.value)

    // Une com o salvo por outra aba e grava; sem storage, segue em memória
    function salvar() {
        dados.value = mesclarEstatisticas(lerEstatisticas(lerTexto(CHAVE_ESTATISTICAS)), dados.value, base)
        base = copiar(dados.value)
        gravarJson(CHAVE_ESTATISTICAS, dados.value)
    }

    ouvirChave(CHAVE_ESTATISTICAS, (novo) => {
        const salvo = lerEstatisticas(novo)
        dados.value = mesclarEstatisticas(salvo, dados.value, base)
        base = salvo
    })

    // App aberto de um dia para o outro: ao voltar, a meta e a revisão já são as de hoje
    if (typeof document !== 'undefined')
        document.addEventListener('visibilitychange', () => (hoje.value = dataLocal(new Date())))

    /** Soma um à meta de hoje e marca o dia. */
    function contarHoje() {
        const d = dados.value
        hoje.value = dataLocal(new Date())
        d.dias = marcarDia(d.dias, hoje.value)
        d.respostasHoje = d.respostasDia === hoje.value ? d.respostasHoje + 1 : 1
        d.respostasDia = hoje.value
    }

    /** Nota achada no teclado ou cantada: vale para a meta, fora da precisão do treino. */
    function registrarNota() {
        contarHoje()
        salvar()
    }

    /** Registra uma resposta, a sequência da sessão e (opcional) o item para revisão espaçada. */
    function registrar(modo: ModoTreino, acerto: boolean, sequenciaAtual = 0, item?: string) {
        const d = dados.value
        const c = d.porModo[modo]
        c.tentativas++
        if (acerto) c.acertos++
        d.melhorSequencia = Math.max(d.melhorSequencia, sequenciaAtual)
        contarHoje()
        if (item) d.caixas = registrarResposta(d.caixas, item, acerto, hoje.value)
        salvar()
    }

    /** Altera a meta diária de respostas. */
    function definirMeta(meta: number) {
        dados.value.meta = Math.max(1, Math.floor(meta))
        salvar()
    }

    /** Só os dias do treino. Para a sequência do app use `useJornada().diasSeguidos`. */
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

    return { dados, diasSeguidos, respostasHoje, revisaoHoje, resumo, registrar, registrarNota, definirMeta }
})

// #endregion

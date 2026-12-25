import { armazemSeguro } from '../../compartilhado/armazenamento'
import { ref, watch } from 'vue'
import { chordById } from './dados/acordes'

// #region Tipos e persistência tolerante

/** Acorde da progressão do usuário: id do dicionário + transposição (capo). */
export interface ItemProgressao {
    id: string
    semitons: number
}

export const CHAVE_MINHA_PROGRESSAO = 'music-site-minha-progressao'
const MAX_ITENS = 32
/** Mesmo acorde adicionado de novo antes disso é clique duplo, não repetição. */
export const JANELA_CLIQUE_DUPLO_MS = 800

/** Lê a progressão salva, descartando JSON inválido, ids inexistentes e campos ruins. */
export function lerMinhaProgressao(bruto: string | null): ItemProgressao[] {
    try {
        const v: unknown = JSON.parse(bruto ?? '[]')
        if (!Array.isArray(v)) return []
        return v
            .filter((x): x is Record<string, unknown> => !!x && typeof x === 'object')
            .filter((x) => typeof x.id === 'string' && !!chordById[x.id])
            .map((x) => ({
                id: x.id as string,
                semitons:
                    typeof x.semitons === 'number' && Number.isInteger(x.semitons) ? ((x.semitons % 12) + 12) % 12 : 0,
            }))
            .slice(0, MAX_ITENS)
    } catch {
        return []
    }
}

/** Move o item `i` em `passo` posições (fora dos limites, não muda). */
export function moverItem<T>(lista: readonly T[], i: number, passo: number): T[] {
    const j = i + passo
    if (i < 0 || i >= lista.length || j < 0 || j >= lista.length) return [...lista]
    const out = [...lista]
    ;[out[i], out[j]] = [out[j]!, out[i]!]
    return out
}

// #endregion

// #region Estado reativo salvo no localStorage

/** Lista editável da progressão do usuário, salva a cada mudança. */
export function criarMinhaProgressao(
    armazenamento: Pick<Storage, 'getItem' | 'setItem'> = armazemSeguro,
    agora: () => number = () => Date.now(),
) {
    const itens = ref<ItemProgressao[]>(lerMinhaProgressao(armazenamento.getItem(CHAVE_MINHA_PROGRESSAO)))
    watch(itens, (v) => armazenamento.setItem(CHAVE_MINHA_PROGRESSAO, JSON.stringify(v)), { deep: true, flush: 'sync' })

    let ultimo: { id: string; semitons: number; ms: number } | null = null

    return {
        itens,
        /** Adiciona ao fim; devolve false se foi ignorado (lista cheia ou clique duplo). */
        adicionar: (id: string, semitons = 0): boolean => {
            const ms = agora()
            const duplo = ultimo?.id === id && ultimo.semitons === semitons && ms - ultimo.ms < JANELA_CLIQUE_DUPLO_MS
            if (duplo || itens.value.length >= MAX_ITENS) return false
            ultimo = { id, semitons, ms }
            itens.value = [...itens.value, { id, semitons }]
            return true
        },
        remover: (i: number) => (itens.value = itens.value.filter((_, k) => k !== i)),
        mover: (i: number, passo: number) => (itens.value = moverItem(itens.value, i, passo)),
        limpar: () => (itens.value = []),
    }
}

// #endregion

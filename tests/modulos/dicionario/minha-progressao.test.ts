import { describe, expect, it } from 'vitest'
import {
    CHAVE_MINHA_PROGRESSAO,
    criarMinhaProgressao,
    JANELA_CLIQUE_DUPLO_MS,
    lerMinhaProgressao,
    moverItem,
} from '../../../src/modulos/dicionario/minha-progressao.estado'

// #region Leitura tolerante
describe('lerMinhaProgressao', () => {
    it('tolera vazio, JSON inválido e formato errado', () => {
        expect(lerMinhaProgressao(null)).toEqual([])
        expect(lerMinhaProgressao('{oops')).toEqual([])
        expect(lerMinhaProgressao('{"id":"C"}')).toEqual([])
    })
    it('descarta ids inexistentes e normaliza semitons', () => {
        const bruto = JSON.stringify([{ id: 'C', semitons: 14 }, { id: 'nada' }, { id: 'G' }, 3, null])
        expect(lerMinhaProgressao(bruto)).toEqual([
            { id: 'C', semitons: 2 },
            { id: 'G', semitons: 0 },
        ])
    })
})
// #endregion

// #region Edição e persistência
describe('criarMinhaProgressao', () => {
    it('adiciona, move, remove e salva', () => {
        const dados = new Map<string, string>()
        const mem = {
            getItem: (k: string) => dados.get(k) ?? null,
            setItem: (k: string, v: string) => void dados.set(k, v),
        }
        const p = criarMinhaProgressao(mem)
        p.adicionar('C')
        p.adicionar('G', 2)
        p.mover(1, -1)
        expect(p.itens.value.map((i) => i.id)).toEqual(['G', 'C'])
        p.remover(1)
        expect(lerMinhaProgressao(dados.get(CHAVE_MINHA_PROGRESSAO) ?? null)).toEqual([{ id: 'G', semitons: 2 }])
        expect(criarMinhaProgressao(mem).itens.value).toHaveLength(1)
        p.limpar()
        expect(dados.get(CHAVE_MINHA_PROGRESSAO)).toBe('[]')
    })
    it('moverItem ignora limites', () => {
        expect(moverItem([1, 2], 0, -1)).toEqual([1, 2])
    })
})
// #endregion

// #region Clique duplo em "Adicionar"
describe('adicionar com clique duplo', () => {
    it('três cliques rápidos no mesmo acorde adicionam uma vez; repetir depois continua valendo', () => {
        const mem = { getItem: () => null, setItem: () => undefined }
        let t = 0
        const p = criarMinhaProgressao(mem, () => t)
        expect(p.adicionar('G')).toBe(true)
        t = 100
        expect(p.adicionar('G')).toBe(false)
        t = 200
        expect(p.adicionar('G')).toBe(false)
        expect(p.itens.value).toHaveLength(1)
        t = 200 + JANELA_CLIQUE_DUPLO_MS
        expect(p.adicionar('G')).toBe(true)
        expect(p.adicionar('C')).toBe(true)
        expect(p.itens.value.map((i) => i.id)).toEqual(['G', 'G', 'C'])
    })
})
// #endregion

import { describe, expect, it } from 'vitest'
import { rotuloNota } from '../../../src/compartilhado/preferencias'
import {
    casaNomeExtenso,
    chaveBusca,
    chaveFalada,
    cifrasDaFrase,
    parseListaNotas,
} from '../../../src/compartilhado/teoria'
import { chordDictionary } from '../../../src/modulos/dicionario/dados/acordes'
import { chordDefinitions } from '../../../src/modulos/licoes/acordes/acordes.dados'
import { buscarAcordesPorTexto } from '../../../src/modulos/dicionario/dicionario.acordes'

// #region Busca do Dicionário sem acentos

const nomes = (busca: string): string[] => buscarAcordesPorTexto(chordDictionary, busca).map((c) => c.fullName)

describe('busca do Dicionário', () => {
    it.each([
        ['E7(9)', 'E9'],
        ['Am7(9)', 'Am9'],
        ['C7M(9)', 'Cmaj9'],
        ['Bm7(b5)', 'Bm7♭5'],
        ['Bm7(5-)', 'Bm7♭5'],
        ['Bø', 'Bm7♭5'],
        ['E7(#9)', 'E7♯9'],
        ['Cº', 'C°7'],
        ['C(9)', 'Cadd9'],
        ['Cm(9)', 'Cm(add9)'],
        ['Lám7(9)', 'Am9'],
        ['C7(9)', 'C9'],
        ['F#m7(b5)', 'F♯m7♭5'],
        ['C4', 'Csus4'],
        ['C-7', 'Cm7'],
    ])('cifra brasileira: %s acha %s', (busca, nome) => {
        expect(buscarAcordesPorTexto(chordDictionary, busca).map((c) => c.name)).toContain(nome)
    })

    it('o acorde pedido vem primeiro', () => {
        for (const b of ['C7M', 'Dómaj7', 'C', 'Am'])
            expect(buscarAcordesPorTexto(chordDictionary, b)[0]?.name, b).toBe(
                { C7M: 'Cmaj7', Dómaj7: 'Cmaj7', C: 'C', Am: 'Am' }[b],
            )
    })
    it.each([
        ['sol sustenido menor', 'G♯m'],
        ['lá bemol menor', 'A♭m'],
        ['dó sustenido menor', 'C♯m'],
        ['F#dim7', 'F♯°7'],
        ['Bbdim7', 'B♭°7'],
        ['dó com sétima e nona', 'C9'],
        ['dó com nona', 'Cadd9'],
        ['dó quinta', 'C5'],
        ['ré sus4', 'Dsus4'],
        ['lá com quarta suspensa', 'Asus4'],
        ['dó com quinta aumentada', 'C+'],
        ['si meio diminuto', 'Bm7♭5'],
        ['dó com baixo em mi', 'C/E'],
        ['la menor 7', 'Am7'],
        ['C add9', 'Cadd9'],
        ['CΔ', 'Cmaj7'],
        ['Cma7', 'Cmaj7'],
        ['Cmaj', 'C'],
        ['si bemol', 'B♭'],
        ['si diminuto', 'Bdim'],
        ['C-7', 'Cm7'],
        ['D-', 'Dm'],
        ['Lá Menor (Am)', 'Am'],
        ['Dó com 7ª Dominante (C7)', 'C7'],
        ['Lá Menor com 7ª (Am7)', 'Am7'],
        ['Dó com 7ª Maior (Cmaj7)', 'Cmaj7'],
        ['Am (Lá menor)', 'Am'],
        ['sol c/ 7ª', 'G7'],
        ['dó c/ mi', 'C/E'],
        ['Am c/ G', 'Am/G'],
        ['dó com 7ª dominante', 'C7'],
        ['dó com 7ª menor', 'C7'],
        ['ré com 4ª suspensa', 'Dsus4'],
        ['A-11', 'Am11'],
        ['dó com 9ª', 'Cadd9'],
        ['mi com sétima e nona aumentada', 'E7♯9'],
        ['lá com sétima e nona menor', 'A7♭9'],
        ['sol com sétima e quinta aumentada', 'G7♯5'],
        ['dó com sétima menor', 'C7'],
        ['dó 7ª', 'C7'],
        ['dó com 5ª', 'C5'],
        ['D / F#', 'D/F♯'],
        ['ré/fá sustenido', 'D/F♯'],
        ['G7+5', 'G7♯5'],
        ['AmM7', 'Am(maj7)'],
        ['Am7 b5', 'Am7♭5'],
        ['Amaj 7', 'Amaj7'],
        ['Cmadd9', 'Cm(add9)'],
        ['C (Dó)', 'C'],
        ['C major', 'C'],
        ['acorde de dó', 'C'],
        ['fá menor', 'Fm'],
        ['Am/G', 'Am/G'],
        ['E7(9)', 'E9'],
        ['C7M', 'Cmaj7'],
    ])('nome por extenso: %s abre com %s', (busca, nome) => {
        expect(chaveBusca(buscarAcordesPorTexto(chordDictionary, busca)[0]?.name ?? '')).toBe(chaveBusca(nome))
    })

    it('todo nome das Lições de acordes acha o acorde quando ele existe no Dicionário', () => {
        const cifras = new Set(chordDictionary.map((c) => chaveBusca(c.name)))
        for (const d of Object.values(chordDefinitions)) {
            const nome = d.name.replace(/[{}]/g, '')
            const cifra = /\(([^()/]+)/.exec(nome)?.[1]
            if (!cifra || !cifras.has(chaveBusca(cifra))) continue
            expect(chaveBusca(buscarAcordesPorTexto(chordDictionary, nome)[0]?.name ?? ''), nome).toBe(
                chaveBusca(cifra),
            )
        }
    })

    it('palavra solta não vira acorde', () => {
        for (const b of ['dominante', 'pestana', 'aberto']) expect(cifrasDaFrase(b), b).toEqual([])
    })
    it('notas com hífen são lista de notas; cifra com hífen não', () => {
        expect(parseListaNotas('C-E-G')).toEqual(['C', 'E', 'G'])
        expect(parseListaNotas('C-7')).toBeUndefined()
    })
    it('entende a sétima maior como se escreve no Brasil', () => {
        const cifras = (b: string) => buscarAcordesPorTexto(chordDictionary, b).map((c) => c.name)
        for (const b of ['C7M', 'C7+', 'CM7', 'dó7M']) expect(cifras(b), b).toContain('Cmaj7')
        // C7 continua sendo a dominante, e m minúsculo continua menor
        expect(cifras('C7')).toContain('C7')
        expect(cifras('Cm7')).not.toContain('Cmaj7')
    })

    it('ignora acentos e caixa', () => {
        expect(chaveBusca('Lá MENOR')).toBe('la menor')
        expect(nomes('la menor')).toEqual(nomes('lá menor'))
        expect(nomes('la menor')).toContain('Lá Menor')
        expect(nomes('re menor')).toContain('Ré Menor')
        expect(nomes('do maior')).toEqual(nomes('dó maior'))
    })

    it('"do maior" não traz Dó Sustenido, Fá Sustenido nem Sol Sustenido', () => {
        const r = nomes('do maior')
        expect(r).toContain('Dó Maior')
        for (const n of r) expect(n, n).not.toMatch(/Sustenido/)
    })

    it('palavras precisam ser seguidas no nome', () => {
        expect(casaNomeExtenso('do maior', 'Dó Sustenido Maior (pestana)')).toBe(false)
        expect(casaNomeExtenso('do sustenido', 'Dó Sustenido Maior (pestana)')).toBe(true)
        expect(casaNomeExtenso('mi men', 'Lá Menor com Mi no baixo')).toBe(false)
    })

    it('cifra continua funcionando', () => {
        expect(buscarAcordesPorTexto(chordDictionary, 'Cmaj7').map((c) => c.name)).toContain('Cmaj7')
        expect(buscarAcordesPorTexto(chordDictionary, 'Db').map((c) => c.name)).toContain('C♯')
    })
})

describe('busca pelo nome em Dó Ré Mi', () => {
    const cifras = (busca: string): string[] => buscarAcordesPorTexto(chordDictionary, busca).map((c) => c.name)

    it('todo acorde é achado pelo nome que aparece no cartão', () => {
        for (const c of chordDictionary) expect(cifras(rotuloNota(c.name, 'solfejo')), c.name).toContain(c.name)
    })

    it('"Dóm" traz só Dó menor, e "dom" continua achando dominante', () => {
        expect(cifras('Dóm').every((n) => n.startsWith('Cm'))).toBe(true)
        expect(nomes('dominante').length).toBeGreaterThan(5)
    })

    it('notas em solfejo viram lista de notas', () => {
        expect(parseListaNotas('Dó Mi Sol')).toEqual(['C', 'E', 'G'])
        expect(parseListaNotas('lá menor')).toBeUndefined()
    })
})

describe('sustenidos e bemóis em todas as grafias', () => {
    const ids = (busca: string): string[] =>
        buscarAcordesPorTexto(chordDictionary, busca)
            .map((c) => c.id)
            .sort()
    // [solfejo, cifra] de cada nota com acidente, nas duas grafias enarmônicas
    const notas: [string, string, string, string][] = [
        ['dó', 'C', 'ré', 'D'],
        ['ré', 'D', 'mi', 'E'],
        ['fá', 'F', 'sol', 'G'],
        ['sol', 'G', 'lá', 'A'],
        ['lá', 'A', 'si', 'B'],
    ]
    it('♯, #, "sustenido", ♭, b e "bemol" devolvem o mesmo conjunto nas 5 notas pretas (12 tons cobertos)', () => {
        for (const [sol, cif, solSup, cifSup] of notas) {
            const base = ids(`${cif}#`)
            expect(base.length, cif).toBeGreaterThan(0)
            for (const g of [
                `${cif}♯`,
                `${sol} sustenido`,
                `${sol}#`,
                `${sol}♯`,
                `${cifSup}b`,
                `${cifSup}♭`,
                `${solSup} bemol`,
                `${solSup}b`,
            ])
                expect(ids(g), g).toEqual(base)
        }
    })

    it('notas naturais: solfejo e cifra são a mesma busca', () => {
        const pares = [
            ['do', 'C'],
            ['re', 'D'],
            ['mi', 'E'],
            ['fa', 'F'],
            ['sol', 'G'],
            ['la', 'A'],
            ['si', 'B'],
        ]
        for (const [sol, cif] of pares) expect(chaveFalada(sol!), sol).toBe(chaveFalada(cif!))
        expect(ids('fá sustenido menor')).toEqual(ids('F# menor'))
        expect(ids('fá sustenido menor').length).toBeGreaterThan(0)
    })

    it('palavras comuns não viram nota', () => {
        expect(chaveFalada('Dominante')).toBe('dominante')
        expect(chaveFalada('abafado')).toBe('abafado')
        expect(chaveFalada('Dó Sustenido Maior')).toBe('c# maior')
    })
})

// #endregion

// #region Outras escritas da mesma cifra

describe('escritas brasileiras e com espaço', () => {
    const primeiro = (b: string) => buscarAcordesPorTexto(chordDictionary, b)[0]?.name
    it.each([
        ['C(#5)', 'C+'],
        ['C(5+)', 'C+'],
        ['Dó(#5)', 'C+'],
        ['C7/9', 'C9'],
        ['C 7', 'C7'],
        ['La m', 'Am'],
        ['mi m', 'Em'],
        ['lá m7', 'Am7'],
        ['dó com sétima', 'C7'],
        ['sol sétima', 'G7'],
        ['lá menor com sétima', 'Am7'],
        ['dó com sétima maior', 'Cmaj7'],
        ['fá sustenido com sétima', 'F♯7'],
        ['si bemol com sétima', 'B♭7'],
        ['dó com nona', 'Cadd9'],
        ['C(add9)', 'Cadd9'],
        ['G7/13b', 'G7♭13'],
        ['C5+', 'C+'],
        ['E7/9+', 'E7♯9'],
        ['Cmin', 'Cm'],
        ['CM', 'C'],
        ['B°', 'Bdim'],
    ])('%s acha %s primeiro', (busca, nome) => expect(primeiro(busca)).toBe(nome))

    it('alteração escrita depois do número', () => {
        expect(primeiro('Gm7(5b)')).toBe(primeiro('Gm7(b5)'))
        expect(primeiro('Gm7-5')).toBe(primeiro('Gm7(b5)'))
        expect(primeiro('Gm7(-5)')).toBe(primeiro('Gm7(b5)'))
        expect(primeiro('G7(13b)')).toBe(primeiro('G7(b13)'))
        expect(primeiro('G7(13b)')).toBeDefined()
        expect(primeiro('Gm7(5b)')).toBeDefined()
    })

    it('"mi menor" e "lá maior" seguem por extenso', () => {
        expect(primeiro('mi menor')).toBe('Em')
        expect(primeiro('lá maior')).toBe('A')
    })
})

// #endregion

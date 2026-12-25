import { describe, expect, it } from 'vitest'
import { formulaDaCifra, mod12, noteName, pitchClassAt } from '../../../src/compartilhado/teoria'
import { chordDictionary } from '../../../src/modulos/dicionario/dados/acordes'
import { posicoesSoando } from '../../../src/modulos/dicionario/dicionario.acordes'

/** Problemas de um diagrama: notas contra a fórmula do nome, baixo, marcações e casas visíveis. */
function problemas(id: string): string[] {
    const c = chordDictionary.find((x) => x.id === id)!
    const out: string[] = []
    const f = formulaDaCifra(c.name)
    if (!f) return [`cifra não reconhecida: ${c.name}`]
    const soando = posicoesSoando(c)
    const intervalos = new Set(soando.map((p) => mod12(pitchClassAt(p.string, p.fret) - f.raiz)))
    for (const i of f.obrigatorios) if (!intervalos.has(i)) out.push(`falta ${noteName(f.raiz + i)}`)
    for (const i of intervalos)
        if (!f.obrigatorios.includes(i) && !f.opcionais.includes(i)) out.push(`sobra ${noteName(f.raiz + i)}`)
    const grave = [...soando].sort((a, b) => b.string - a.string)[0]
    if (f.baixo !== undefined && grave && pitchClassAt(grave.string, grave.fret) !== f.baixo)
        out.push(`baixo ${noteName(pitchClassAt(grave.string, grave.fret))} ≠ ${noteName(f.baixo)}`)
    for (let s = 1; s <= 6; s++)
        if (!c.mutedStrings.includes(s) && !soando.some((p) => p.string === s)) out.push(`corda ${s} sem marcação`)
    for (const p of c.positions)
        if (p.fret > 0 && (p.fret < c.baseFret || p.fret > c.baseFret + 3))
            out.push(`casa ${p.fret} fora do diagrama (base ${c.baseFret})`)
    return out
}

describe('dicionário de acordes', () => {
    it('todo diagrama bate com a fórmula do nome', () => {
        const erros = chordDictionary.map((c) => [c.id, problemas(c.id)] as const).filter(([, e]) => e.length)
        expect(Object.fromEntries(erros)).toEqual({})
    })
    it('a função marcada em cada nota bate com o intervalo real até a fundamental', () => {
        // funções aceitas por intervalo (semitons a partir da fundamental)
        const aceitas: Record<number, string[]> = {
            0: ['root'],
            1: ['ninth', 'tension'],
            2: ['ninth', 'tension'],
            3: ['third', 'tension'],
            4: ['third'],
            5: ['third', 'tension'],
            6: ['fifth', 'tension'],
            7: ['fifth'],
            8: ['fifth', 'tension'],
            9: ['seventh', 'tension'],
            10: ['seventh'],
            11: ['seventh'],
        }
        const erros: string[] = []
        for (const c of chordDictionary) {
            const f = formulaDaCifra(c.name)
            if (!f) continue
            for (const p of posicoesSoando(c)) {
                const i = mod12(pitchClassAt(p.string, p.fret) - f.raiz)
                if (!aceitas[i]!.includes(p.role)) erros.push(`${c.id} corda ${p.string}: ${p.role} (intervalo ${i})`)
            }
        }
        expect(erros).toEqual([])
    })
    it('acorde sem barra tem a fundamental no baixo (inversão precisa aparecer no nome)', () => {
        const erros: string[] = []
        for (const c of chordDictionary) {
            const f = formulaDaCifra(c.name)
            // °7 é simétrico (qualquer nota serve de baixo), exceto o C♯°7 de passagem, conferido abaixo
            if (!f || f.baixo !== undefined || (c.name.includes('°7') && c.id !== 'Csdim7')) continue
            const grave = [...posicoesSoando(c)].sort((a, b) => b.string - a.string)[0]!
            if (pitchClassAt(grave.string, grave.fret) !== f.raiz)
                erros.push(`${c.name}: baixo ${noteName(pitchClassAt(grave.string, grave.fret))}`)
        }
        expect(erros).toEqual([])
    })
    it('não há acordes duplicados na mesma categoria', () => {
        const chaves = chordDictionary.map((c) => `${c.category}:${c.name}`)
        expect(chaves.filter((k, i) => chaves.indexOf(k) !== i)).toEqual([])
    })
})

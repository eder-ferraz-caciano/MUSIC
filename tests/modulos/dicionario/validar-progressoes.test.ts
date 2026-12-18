import { describe, expect, it } from 'vitest'
import { formulaDaCifra, mod12 } from '../../../src/compartilhado/teoria'
import { chordById } from '../../../src/modulos/dicionario/dados/acordes'
import { progressions } from '../../../src/modulos/dicionario/dados/progressoes'

// #region Graus romanos: duas convenções aceitas (relativa à escala maior ou à menor natural)
const MAIOR: Record<string, number> = { I: 0, II: 2, III: 4, IV: 5, V: 7, VI: 9, VII: 11 }
const MENOR: Record<string, number> = { I: 0, II: 2, III: 3, IV: 5, V: 7, VI: 8, VII: 10 }

/** Expande "I7×2" / "I7 × 4" em graus individuais. */
function graus(roman: string): string[] {
    const toks = roman
        .replace(/\s*×\s*/g, '×')
        .split(/\s*[–—]\s*|\s+/)
        .filter(Boolean)
    return toks.flatMap((t) => {
        const [g, n] = t.split('×')
        return Array.from({ length: Number(n ?? 1) }, () => g!)
    })
}

/** Problemas de uma progressão numa convenção de graus. */
function problemas(id: string, escala: Record<string, number>): string[] {
    const p = progressions.find((x) => x.id === id)!
    const toks = graus(p.roman)
    if (toks.length !== p.chordIds.length) return [`${toks.length} graus para ${p.chordIds.length} acordes`]
    const out: string[] = []
    let tonica: number | undefined
    toks.forEach((t, i) => {
        const m = /^([♭♯]?)(VII|VI|IV|V|III|II|I|vii|vi|iv|v|iii|ii|i)(.*)$/.exec(t)
        const nome = chordById[p.chordIds[i]!]!.name
        const f = formulaDaCifra(nome)
        if (!m || !f) return void out.push(`grau ou cifra ilegível: ${t} / ${nome}`)
        const [, acid, num, sufixo] = m
        const grau = mod12(escala[num!.toUpperCase()]! + (acid === '♭' ? -1 : acid === '♯' ? 1 : 0))
        tonica ??= mod12(f.raiz - grau)
        if (mod12(f.raiz - tonica) !== grau) out.push(`${t} não é ${nome}`)
        const tem = (n: number) => f.obrigatorios.includes(n)
        const diminuto = /[°ø]/.test(sufixo!)
        if (diminuto && !tem(6)) out.push(`${t}: ${nome} não é diminuto`)
        if (/°7/.test(sufixo!) && !tem(9)) out.push(`${t}: ${nome} não é °7`)
        if (/ø/.test(sufixo!) && !tem(10)) out.push(`${t}: ${nome} não é meio-diminuto`)
        if (!diminuto && (tem(3) || tem(4)) && (num === num!.toLowerCase()) !== (tem(3) && !tem(4)))
            out.push(`${t}: qualidade diferente de ${nome}`)
        if (/maj7/.test(sufixo!) && !tem(11)) out.push(`${t}: ${nome} sem 7ª maior`)
        if (/(^|[^j])7/.test(sufixo!.replace(/maj7/, '')) && !/°7/.test(sufixo!) && !tem(10) && !tem(11))
            out.push(`${t}: ${nome} sem 7ª`)
    })
    return out
}
// #endregion

describe('progressões', () => {
    it('graus batem com os acordes (em alguma das convenções)', () => {
        const erros = progressions
            .map((p) => [p.id, problemas(p.id, MAIOR), problemas(p.id, MENOR)] as const)
            .filter(([, a, b]) => a.length && b.length)
            .map(([id, a, b]) => [id, a.length <= b.length ? a : b])
        expect(Object.fromEntries(erros)).toEqual({})
    })
})

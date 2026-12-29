import {
    mod12,
    noteName,
    pitchClassAt,
    isStringNumber,
    type NoteName,
    type PitchClass,
} from '../../compartilhado/teoria'
import { casaNomeExtenso, chaveBusca, chaveFalada, cifraDeSolfejo } from '../../compartilhado/teoria'
import { QUALIDADES, type PedidoForma } from '../../compartilhado/teoria/formas'
import { transporNomeAcorde } from '../../compartilhado/teoria/transposicao'
import type { DictChord, Position } from './dados/acordes'

// #region Notas do acorde a partir do diagrama (corda/casa → nota)

/** Posições soando: diagrama + cordas cobertas só pela pestana, sem as abafadas. */
export function posicoesSoando(c: DictChord): Position[] {
    const out = c.positions.filter((p) => !c.mutedStrings.includes(p.string))
    const b = c.barre
    if (b) {
        for (let s = b.toString; s <= b.fromString; s++) {
            if (!isStringNumber(s) || c.mutedStrings.includes(s) || out.some((p) => p.string === s)) continue
            out.push({ string: s, fret: b.fret, role: b.role ?? 'root' })
        }
    }
    return out
}

/** Classe de altura da tônica: posição "root" mais grave; senão, a nota mais grave. */
export function tonicaDoAcorde(c: DictChord): PitchClass {
    const soando = posicoesSoando(c).sort((a, b) => b.string - a.string)
    const raiz = soando.find((p) => p.role === 'root') ?? soando[0]
    return raiz ? pitchClassAt(raiz.string, raiz.fret) : 0
}

/** Notas distintas do acorde, ordenadas a partir da tônica (ex.: C → C E G). */
export function notasDoDiagrama(c: DictChord, semitons = 0): NoteName[] {
    const raiz = tonicaDoAcorde(c)
    const pcs = new Set(posicoesSoando(c).map((p) => pitchClassAt(p.string, p.fret)))
    return [...pcs].sort((a, b) => mod12(a - raiz) - mod12(b - raiz)).map((pc) => noteName(pc + semitons))
}

/** Intervalos (semitons a partir da tônica) presentes no acorde. */
export const intervalosDoAcorde = (c: DictChord): number[] => {
    const raiz = tonicaDoAcorde(c)
    return [...new Set(posicoesSoando(c).map((p) => mod12(pitchClassAt(p.string, p.fret) - raiz)))].sort(
        (a, b) => a - b,
    )
}

// #endregion

// #region Ligação com as formas no braço

/** Tônica e tipo do acorde para a aba Braço; undefined quando o tipo não tem formas (ex.: 7♯9). */
export function pedidoDeFormas(c: DictChord, semitons = 0): PedidoForma | undefined {
    const intervalos = intervalosDoAcorde(c).join()
    const tipo = QUALIDADES.find((q) => q.intervalos.join() === intervalos)
    return tipo && { raiz: mod12(tonicaDoAcorde(c) + semitons), qualidade: tipo.id }
}

// #endregion

// #region Busca por notas e transposição com capotraste

/** Acordes cujo conjunto de notas contém todas as notas pedidas. */
export const acordesComNotas = (acordes: readonly DictChord[], notas: readonly NoteName[]): DictChord[] =>
    acordes.filter((c) => {
        const conjunto = new Set(notasDoDiagrama(c))
        return notas.every((n) => conjunto.has(n))
    })

/** Última casa aceita para o capotraste. */
export const CAPO_MAX = 11

/** Casa do capotraste: limitada a 0–11 (não dá a volta). */
export const casaDoCapo = (semitons: number): number => Math.min(CAPO_MAX, Math.max(0, Math.round(semitons)))

/** Mesmo shape com capotraste: casas deslocadas e nome transposto (usado para tocar). */
export function aplicarCapo(c: DictChord, semitons: number): DictChord {
    const capo = casaDoCapo(semitons)
    if (capo === 0) return c
    return {
        ...c,
        name: transporNomeAcorde(c.name, capo),
        baseFret: c.baseFret + capo,
        positions: c.positions.map((p) => ({ ...p, fret: p.fret + capo })),
        barre: c.barre ? { ...c.barre, fret: c.barre.fret + capo } : undefined,
    }
}

// #endregion

// #region Busca textual por cifra ou nome por extenso

/** Acordes cuja cifra/id contém a busca, ou cujo nome por extenso casa palavra a palavra (sem acento). */
export function buscarAcordesPorTexto(lista: readonly DictChord[], busca: string): DictChord[] {
    // a consulta vai para a forma única: "dó sustenido", "do#" e "C#" buscam igual
    const q = chaveFalada(busca)
    if (!q) return [...lista]
    // Nome como aparece na tela em Dó Ré Mi: "Lám", "Dómaj7", "Sol/Si"
    const cifra = cifraDeSolfejo(busca)
    if (cifra && cifra !== q) return lista.filter((c) => [c.name, c.id].some((t) => chaveBusca(t).startsWith(cifra)))
    return lista.filter(
        (c) => [c.name, c.id].some((t) => chaveBusca(t).includes(q)) || casaNomeExtenso(busca, c.fullName),
    )
}

// #endregion

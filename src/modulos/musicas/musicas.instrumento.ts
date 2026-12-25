import type { InstrumentoAluno } from '../../compartilhado/preferencias'
import type { AcordeTocavel, Musica, PowerChordId } from './musicas.tipos'

// #region Música no instrumento do aluno: na guitarra, cada acorde vira o power chord da mesma fundamental

const POWER: Record<string, PowerChordId> = { E: 'E5', A: 'A5', G: 'G5', C: 'C5', D: 'D5' }

/** Power chord equivalente (mesma fundamental); acordes sem equivalente ficam como estão. */
export const acordeNaGuitarra = (a: AcordeTocavel): AcordeTocavel => POWER[a.charAt(0)] ?? a

/** Letra na guitarra: os versos que citam o violão ou o acorde menor seguem o instrumento. */
const LETRA_GUITARRA: [RegExp, string][] = [
    [/meu violão/gi, 'minha guitarra'],
    // Concordância do verso seguinte ("minha guitarra / não está sozinha")
    [/não está sozinho/g, 'não está sozinha'],
    [/\bviolão\b/gi, 'guitarra'],
    [/Mi menor/g, 'Mi'],
    [/Lá menor/g, 'Lá'],
]
export const letraNaGuitarra = (letra: string): string =>
    LETRA_GUITARRA.reduce((t, [de, para]) => t.replace(de, para), letra)

/** Música com os acordes trocados para o instrumento (violão devolve a mesma música). */
export function musicaNoInstrumento(m: Musica, instrumento: InstrumentoAluno): Musica {
    if (instrumento !== 'guitarra') return m
    return {
        ...m,
        acordes: [...new Set(m.acordes.map(acordeNaGuitarra))],
        secoes: m.secoes.map((s) => ({
            ...s,
            linhas: s.linhas.map((l) => ({
                compassos: l.compassos.map((c) => ({
                    ...c,
                    acorde: acordeNaGuitarra(c.acorde),
                    ...(c.letra ? { letra: letraNaGuitarra(c.letra) } : {}),
                })),
            })),
        })),
    }
}

// #endregion

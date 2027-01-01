import {
    mod12,
    nomearNoTom,
    nomeDoGrau,
    noteName,
    type Intervals,
    type PitchClass,
} from '../../../compartilhado/teoria'
import { formasCaged, QUALIDADES, type LetraCaged } from '../../../compartilhado/teoria/formas'
import { pintarTons, type EstiloNota, type NotaBraco } from '../../../componentes/BracoGuitarra.tipos'

// #region Tipos do modelo de acordes das lições

export type ChordNote = NotaBraco
export interface ChordShape {
    name: string
    desc: string
    notes: ChordNote[]
}
export interface ChordDef {
    name: string
    desc: string
    shapes: ChordShape[]
    /** Nome de cada nota do braço na grafia do acorde. */
    nomeDaCasa: (pc: PitchClass) => string
}

// #endregion

// ── Chromatic roots ──────────────────────────────────────
const C = 0,
    D = 2,
    E = 4,
    F = 5,
    G = 7,
    A = 9,
    B = 11

// ── Intervals ────────────────────────────────────────────
const MAJ = [0, 4, 7] // 1 3 5
const MIN = [0, 3, 7] // 1 b3 5
const MAJ7 = [0, 4, 7, 11] // 1 3 5 7
const MIN7 = [0, 3, 7, 10] // 1 b3 5 b7
const DOM7 = [0, 4, 7, 10] // 1 3 5 b7

// ── Color tokens ─────────────────────────────────────────
const R: EstiloNota = { matiz: 'indigo', enfase: 'raiz' }
const T3: EstiloNota = { matiz: 'sky', enfase: 'normal' }
const N5: EstiloNota = { matiz: 'zinc', enfase: 'normal' }
const S7: EstiloNota = { matiz: 'amber', enfase: 'especial' }

// #region CAGED: cada forma é o acorde aberto (C, A, G, E, D) deslocado até a tônica

const DESC_CAGED: Record<LetraCaged, string> = {
    C: 'Formato de Dó: tônica na 5ª corda, notas descendo em escada',
    A: 'Formato de Lá: tônica na 5ª corda',
    G: 'Formato de Sol: tônica na 6ª corda, posição ampla',
    E: 'Formato de Mi: tônica na 6ª corda',
    D: 'Formato de Ré: tônica na 4ª corda, notas agudas',
}

/** Texto do shape: onde fica a tônica e quanto o acorde aberto andou. */
function descreverShape(f: ReturnType<typeof formasCaged>[number]): string {
    const temSolta = f.cordas.some((c) => c.casa === 0)
    const dedoDaTonica = f.letra === 'A' || f.letra === 'E' ? (temSolta ? ' solta' : ' sob o indicador') : ''
    const lugar = f.casa
        ? `É o acorde aberto levado ${f.casa} ${f.casa === 1 ? 'casa' : 'casas'} acima.`
        : temSolta
          ? 'Aqui é o próprio acorde aberto.'
          : 'Aqui fica no começo do braço, sem cordas soltas.'
    return `${DESC_CAGED[f.letra]}${dedoDaTonica}. ${lugar}`
}

/** Tônicas alteradas como os títulos desta lição as escrevem. */
const TONICA_ALTERADA: Record<number, string> = { 1: 'C#', 3: 'Eb', 6: 'F#', 8: 'Ab', 10: 'Bb' }

/** Formas e nomes de nota do acorde: uma nota por corda, como a mão toca. */
function caged(raiz: number, intervals: Intervals): Pick<ChordDef, 'shapes' | 'nomeDaCasa'> {
    const qualidade = QUALIDADES.find((q) => q.intervalos.join() === intervals.join())!.id
    const tonica = TONICA_ALTERADA[raiz] ?? noteName(raiz)
    const shapes = formasCaged({ raiz, qualidade }).map((f) => {
        const tons = f.cordas.map((c) => ({
            string: c.corda,
            fret: c.casa,
            interval: c.intervalo,
            pitchClass: mod12(raiz + c.intervalo),
            name: noteName(raiz + c.intervalo),
        }))
        return {
            // A casa do nome é a primeira com nota no desenho
            name: `Forma de {${f.letra}} (${f.cordas.some((c) => c.casa === 0) ? 'aberto' : `Casa ${f.menorCasa}`})`,
            desc: descreverShape(f),
            notes: pintarTons(tons, {
                raiz: R,
                terca: T3,
                outras: N5,
                especiais: [10, 11].map((interval) => ({ interval, estilo: S7 })),
                nome: (i) => nomeDoGrau(tonica, i, intervals),
            }),
        }
    })
    return { shapes, nomeDaCasa: nomearNoTom(tonica, intervals) }
}

// #endregion

// ── Open Chord Definitions (hardcoded fingerings) ────────
// Notes: {string, fret} where fret=0 means open string, fret=-1 means muted (not shown)
export interface OpenChordDef {
    name: string
    desc: string
    tip: string
    notes: ChordNote[]
}

export const openChordDefinitions: Record<string, OpenChordDef> = {
    E_open: {
        name: 'Mi Maior ({E}) — Aberto',
        desc: 'Um dos primeiros acordes que se aprende. Tônica na 6ª corda, todas as cordas soam.',
        tip: 'Dedo 1 na 1ª casa da 3ª corda ({G♯}), dedo 2 na 2ª casa da 5ª corda ({B}), dedo 3 na 2ª casa da 4ª corda ({E}). Todas as 6 cordas soam!',
        notes: [
            { string: 6, fret: 0, label: 'E', ...R },
            { string: 5, fret: 2, label: 'B', ...N5 },
            { string: 4, fret: 2, label: 'E', ...R },
            { string: 3, fret: 1, label: 'G#', ...T3 },
            { string: 2, fret: 0, label: 'B', ...N5 },
            { string: 1, fret: 0, label: 'E', ...R },
        ],
    },
    Em_open: {
        name: 'Mi Menor ({Em}) — Aberto',
        desc: 'O mais fácil de todos — apenas 2 dedos. Som melancólico e rico.',
        tip: 'Dedo 2 na 2ª casa da 5ª corda ({B}), dedo 3 na 2ª casa da 4ª corda ({E}). Simples assim!',
        notes: [
            { string: 6, fret: 0, label: 'E', ...R },
            { string: 5, fret: 2, label: 'B', ...N5 },
            { string: 4, fret: 2, label: 'E', ...R },
            { string: 3, fret: 0, label: 'G', ...T3 },
            { string: 2, fret: 0, label: 'B', ...N5 },
            { string: 1, fret: 0, label: 'E', ...R },
        ],
    },
    Am_open: {
        name: 'Lá Menor ({Am}) — Aberto',
        desc: 'O acorde triste por excelência. Tônica na 5ª corda, 5 cordas soam.',
        tip: 'Dedo 1 na 1ª casa da 2ª corda ({C}), dedo 2 na 2ª casa da 4ª corda ({E}), dedo 3 na 2ª casa da 3ª corda ({A}). A 6ª corda ({E} grave) não toca.',
        notes: [
            { string: 5, fret: 0, label: 'A', ...R },
            { string: 4, fret: 2, label: 'E', ...N5 },
            { string: 3, fret: 2, label: 'A', ...R },
            { string: 2, fret: 1, label: 'C', ...T3 },
            { string: 1, fret: 0, label: 'E', ...N5 },
        ],
    },
    C_open: {
        name: 'Dó Maior ({C}) — Aberto',
        desc: 'Um dos acordes mais usados em toda música popular. Base do sistema CAGED.',
        tip: 'Dedo 1 na 1ª casa da 2ª corda ({C}), dedo 2 na 2ª casa da 4ª corda ({E}), dedo 3 na 3ª casa da 5ª corda ({C}). A 6ª corda não toca. 1ª corda ({E}) soa solta.',
        notes: [
            { string: 5, fret: 3, label: 'C', ...R },
            { string: 4, fret: 2, label: 'E', ...T3 },
            { string: 3, fret: 0, label: 'G', ...N5 },
            { string: 2, fret: 1, label: 'C', ...R },
            { string: 1, fret: 0, label: 'E', ...T3 },
        ],
    },
    G_open: {
        name: 'Sol Maior ({G}) — Aberto',
        desc: 'Som aberto e cheio — todas as 6 cordas soam. Muito versátil.',
        tip: 'Dedo 1 na 2ª casa da 5ª corda ({B}), dedo 2 na 3ª casa da 6ª corda ({G}), dedo 3 na 3ª casa da 1ª corda ({G}). Cordas 4ª, 3ª e 2ª soam abertas.',
        notes: [
            { string: 6, fret: 3, label: 'G', ...R },
            { string: 5, fret: 2, label: 'B', ...T3 },
            { string: 4, fret: 0, label: 'D', ...N5 },
            { string: 3, fret: 0, label: 'G', ...R },
            { string: 2, fret: 0, label: 'B', ...T3 },
            { string: 1, fret: 3, label: 'G', ...R },
        ],
    },
    D_open: {
        name: 'Ré Maior ({D}) — Aberto',
        desc: 'Posição compacta e brilhante na região das casas 2-3. Muito comum em pop e rock.',
        tip: 'Dedo 1 na 2ª casa da 3ª corda ({A}), dedo 2 na 2ª casa da 1ª corda ({F♯}), dedo 3 na 3ª casa da 2ª corda ({D}). Apenas as 4 cordas agudas soam.',
        notes: [
            { string: 4, fret: 0, label: 'D', ...R },
            { string: 3, fret: 2, label: 'A', ...N5 },
            { string: 2, fret: 3, label: 'D', ...R },
            { string: 1, fret: 2, label: 'F#', ...T3 },
        ],
    },
}

// ── Chord Definitions ────────────────────────────────────
export const chordDefinitions: Record<string, ChordDef> = {
    // ── Dó (C) ──
    C_maj: {
        name: 'Dó Maior ({C})',
        desc: 'O acorde mais fundamental. Tríade: Dó + Mi + Sol (1 + 3 + 5).',
        ...caged(C, MAJ),
    },
    C_min: {
        name: 'Dó Menor ({Cm})',
        desc: 'A terça menor transforma o som alegre em melancólico: Dó + Mi♭ + Sol.',
        ...caged(C, MIN),
    },
    C_maj7: {
        name: 'Dó com 7ª Maior ({Cmaj7})',
        desc: 'Acorde jazz elegante: Dó + Mi + Sol + Si (1 + 3 + 5 + 7M).',
        ...caged(C, MAJ7),
    },
    C_min7: {
        name: 'Dó Menor com 7ª ({Cm7})',
        desc: 'Menor com sétima menor: Dó + Mi♭ + Sol + Si♭.',
        ...caged(C, MIN7),
    },
    C_dom7: {
        name: 'Dó com 7ª Dominante ({C7})',
        desc: 'O dominante: Dó + Mi + Sol + Si♭ — resolve para Fá Maior.',
        ...caged(C, DOM7),
    },

    // ── Ré (D) ──
    D_maj: {
        name: 'Ré Maior ({D})',
        desc: 'Tríade: Ré + Fá♯ + Lá (1 + 3 + 5).',
        ...caged(D, MAJ),
    },
    D_min: {
        name: 'Ré Menor ({Dm})',
        desc: 'Tríade menor: Ré + Fá + Lá.',
        ...caged(D, MIN),
    },
    D_dom7: {
        name: 'Ré com 7ª Dominante ({D7})',
        desc: 'O dominante: Ré + Fá♯ + Lá + Dó.',
        ...caged(D, DOM7),
    },

    // ── Mi (E) ──
    E_maj: {
        name: 'Mi Maior ({E})',
        desc: 'Tríade: Mi + Sol♯ + Si (1 + 3 + 5).',
        ...caged(E, MAJ),
    },
    E_min: {
        name: 'Mi Menor ({Em})',
        desc: 'Tríade menor: Mi + Sol + Si.',
        ...caged(E, MIN),
    },
    E_dom7: {
        name: 'Mi com 7ª Dominante ({E7})',
        desc: 'O dominante: Mi + Sol♯ + Si + Ré.',
        ...caged(E, DOM7),
    },

    // ── Fá (F) ──
    F_maj: {
        name: 'Fá Maior ({F})',
        desc: 'Tríade: Fá + Lá + Dó (1 + 3 + 5).',
        ...caged(F, MAJ),
    },
    F_min: {
        name: 'Fá Menor ({Fm})',
        desc: 'Tríade menor: Fá + Lá♭ + Dó.',
        ...caged(F, MIN),
    },

    // ── Sol (G) ──
    G_maj: {
        name: 'Sol Maior ({G})',
        desc: 'Tríade: Sol + Si + Ré (1 + 3 + 5).',
        ...caged(G, MAJ),
    },
    G_min: {
        name: 'Sol Menor ({Gm})',
        desc: 'Tríade menor: Sol + Si♭ + Ré.',
        ...caged(G, MIN),
    },
    G_dom7: {
        name: 'Sol com 7ª Dominante ({G7})',
        desc: 'O dominante: Sol + Si + Ré + Fá.',
        ...caged(G, DOM7),
    },

    // ── Lá (A) ──
    A_maj: {
        name: 'Lá Maior ({A})',
        desc: 'Tríade: Lá + Dó♯ + Mi (1 + 3 + 5).',
        ...caged(A, MAJ),
    },
    A_min: {
        name: 'Lá Menor ({Am})',
        desc: 'Tríade menor: Lá + Dó + Mi.',
        ...caged(A, MIN),
    },
    A_maj7: {
        name: 'Lá com 7ª Maior ({Amaj7})',
        desc: 'Acorde jazz: Lá + Dó♯ + Mi + Sol♯.',
        ...caged(A, MAJ7),
    },
    A_min7: {
        name: 'Lá Menor com 7ª ({Am7})',
        desc: 'Menor com sétima menor: Lá + Dó + Mi + Sol.',
        ...caged(A, MIN7),
    },

    // ── Si (B) ──
    B_maj: {
        name: 'Si Maior ({B})',
        desc: 'Tríade: Si + Ré♯ + Fá♯ (1 + 3 + 5).',
        ...caged(B, MAJ),
    },
    B_min: {
        name: 'Si Menor ({Bm})',
        desc: 'Tríade menor: Si + Ré + Fá♯.',
        ...caged(B, MIN),
    },
    B_dom7: {
        name: 'Si com 7ª Dominante ({B7})',
        desc: 'O dominante: Si + Ré♯ + Fá♯ + Lá.',
        ...caged(B, DOM7),
    },

    // ══════════════════════════════════════════════
    // ── SUSTENIDOS / BEMÓIS ──────────────────────
    // ══════════════════════════════════════════════

    // ── Dó# / Ré♭ ──
    Cs_maj: {
        name: 'Dó♯ Maior / Ré♭ ({C♯/D♭})',
        desc: 'Tríade: Dó♯ + Mi♯ + Sol♯ (enarmônico de Ré♭ Maior).',
        ...caged(1, MAJ),
    },
    Cs_min: {
        name: 'Dó♯ Menor / Ré♭m ({C♯m/D♭m})',
        desc: 'Tríade menor: Dó♯ + Mi + Sol♯.',
        ...caged(1, MIN),
    },
    Cs_dom7: {
        name: 'Dó♯ com 7ª Dom. ({C♯7/D♭7})',
        desc: 'Dominante: Dó♯ + Mi♯ + Sol♯ + Si.',
        ...caged(1, DOM7),
    },

    // ── Ré# / Mi♭ ──
    Eb_maj: {
        name: 'Mi♭ Maior / Ré♯ ({E♭/D♯})',
        desc: 'Tríade: Mi♭ + Sol + Si♭.',
        ...caged(3, MAJ),
    },
    Eb_min: {
        name: 'Mi♭ Menor ({E♭m/D♯m})',
        desc: 'Tríade menor: Mi♭ + Sol♭ + Si♭.',
        ...caged(3, MIN),
    },
    Eb_dom7: {
        name: 'Mi♭ com 7ª Dom. ({E♭7/D♯7})',
        desc: 'Dominante: Mi♭ + Sol + Si♭ + Ré♭.',
        ...caged(3, DOM7),
    },

    // ── Fá# / Sol♭ ──
    Fs_maj: {
        name: 'Fá♯ Maior / Sol♭ ({F♯/G♭})',
        desc: 'Tríade: Fá♯ + Lá♯ + Dó♯.',
        ...caged(6, MAJ),
    },
    Fs_min: {
        name: 'Fá♯ Menor ({F♯m/G♭m})',
        desc: 'Tríade menor: Fá♯ + Lá + Dó♯. Muito usado em worship!',
        ...caged(6, MIN),
    },
    Fs_dom7: {
        name: 'Fá♯ com 7ª Dom. ({F♯7/G♭7})',
        desc: 'Dominante: Fá♯ + Lá♯ + Dó♯ + Mi.',
        ...caged(6, DOM7),
    },

    // ── Sol# / Lá♭ ──
    Ab_maj: {
        name: 'Lá♭ Maior / Sol♯ ({A♭/G♯})',
        desc: 'Tríade: Lá♭ + Dó + Mi♭.',
        ...caged(8, MAJ),
    },
    Ab_min: {
        name: 'Lá♭ Menor ({A♭m/G♯m})',
        desc: 'Tríade menor: Lá♭ + Dó♭ + Mi♭.',
        ...caged(8, MIN),
    },
    Ab_dom7: {
        name: 'Lá♭ com 7ª Dom. ({A♭7/G♯7})',
        desc: 'Dominante: Lá♭ + Dó + Mi♭ + Sol♭.',
        ...caged(8, DOM7),
    },

    // ── Lá# / Si♭ ──
    Bb_maj: {
        name: 'Si♭ Maior / Lá♯ ({B♭/A♯})',
        desc: 'Tríade: Si♭ + Ré + Fá. Tonalidade frequente em Jazz e Worship.',
        ...caged(10, MAJ),
    },
    Bb_min: {
        name: 'Si♭ Menor ({B♭m/A♯m})',
        desc: 'Tríade menor: Si♭ + Ré♭ + Fá.',
        ...caged(10, MIN),
    },
    Bb_dom7: {
        name: 'Si♭ com 7ª Dom. ({B♭7/A♯7})',
        desc: 'Dominante: Si♭ + Ré + Fá + Lá♭.',
        ...caged(10, DOM7),
    },
}

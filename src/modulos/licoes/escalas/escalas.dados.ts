import { nomeDuplo, rotuloNota, type Notacao } from '../../../compartilhado/preferencias'
import {
    formatarAcidentes,
    mod12,
    nomearNoTom,
    nomeDoGrau,
    tonesInRange,
    tonesThreePerString,
    tonicaParaNotas,
    type Intervals,
    type PitchClass,
} from '../../../compartilhado/teoria'
import type { Matiz } from '../../../compartilhado/tema/matizes'
import { pintarTons, type EstiloNota, type NotaBraco } from '../../../componentes/BracoGuitarra.tipos'

// #region Tipos do modelo de escalas

export type ScaleNote = NotaBraco
export interface ScaleShape {
    name: string
    notes: ScaleNote[]
}
export interface ScaleDef {
    name: string
    desc: string
    matiz: Matiz // cor de destaque da escala (raiz, botões, brilho)
    shapes: ScaleShape[]
    /** Nome de cada nota do braço na grafia da escala. */
    nomeDaCasa: (pc: PitchClass) => string
}

// #endregion

// All 12 chromatic roots for the selector
export const ROOT_NOTES = [
    { value: 0, nota: 'C' },
    { value: 1, nota: 'C#', outra: 'D♭' },
    { value: 2, nota: 'D' },
    { value: 3, nota: 'D#', outra: 'E♭' },
    { value: 4, nota: 'E' },
    { value: 5, nota: 'F' },
    { value: 6, nota: 'F#', outra: 'G♭' },
    { value: 7, nota: 'G' },
    { value: 8, nota: 'G#', outra: 'A♭' },
    { value: 9, nota: 'A' },
    { value: 10, nota: 'A#', outra: 'B♭' },
    { value: 11, nota: 'B' },
] as const

/** Nome do tom na notação do aluno: "C (Dó)", "Dó (C)", "C♯ / D♭". */
export function rotuloDoTom(tom: number, notacao: Notacao): string {
    const r = ROOT_NOTES[mod12(tom)]!
    if (!('outra' in r)) return nomeDuplo(r.nota, notacao)
    return `${rotuloNota(formatarAcidentes(r.nota), notacao)} / ${rotuloNota(r.outra, notacao)}`
}

/** Tons da escala dentro da faixa: raiz destacada, demais neutras (sem cor de terça). */
function gen(
    root: number,
    intervals: Intervals,
    range: [number, number],
    rootClr: EstiloNota,
    noteClr: EstiloNota,
    specials?: { interval: number; estilo: EstiloNota }[],
): ScaleNote[] {
    return pintarTons(tonesInRange(root, intervals, range), {
        raiz: rootClr,
        outras: noteClr,
        especiais: specials,
        nome: nomeador(root, intervals),
    })
}

/** Tônica escrita como a escala pede (Dó menor com bemóis, Mi maior com sustenidos). */
const tonicaDaEscala = (root: number, intervals: Intervals) =>
    tonicaParaNotas(root, intervals.includes(3) && !intervals.includes(4), intervals)
const nomeador = (root: number, intervals: Intervals) => {
    const tonica = tonicaDaEscala(root, intervals)
    return (i: number) => nomeDoGrau(tonica, i, intervals)
}

const G: EstiloNota = { matiz: 'zinc', enfase: 'normal' }

// ── Intervals ────────────────────────────────────────────
const PENTA_MAJ = [0, 2, 4, 7, 9]
const PENTA_MIN = [0, 3, 5, 7, 10]
const BLUES = [0, 3, 5, 6, 7, 10]
const MAJOR = [0, 2, 4, 5, 7, 9, 11]
const DORIAN = [0, 2, 3, 5, 7, 9, 10]
const PHRYGIAN = [0, 1, 3, 5, 7, 8, 10]
const LYDIAN = [0, 2, 4, 6, 7, 9, 11]
const MIXOLYDIAN = [0, 2, 4, 5, 7, 9, 10]
const MINOR_NAT = [0, 2, 3, 5, 7, 8, 10]
const HARM_MIN = [0, 2, 3, 5, 7, 8, 11]
const MELOD_MIN = [0, 2, 3, 5, 7, 9, 11]
const DIMINISHED = [0, 2, 3, 5, 6, 8, 9, 11]
const WHOLE_TONE = [0, 2, 4, 6, 8, 10]

// ── Color tokens ─────────────────────────────────────────
const BLUE_NOTE: EstiloNota = { matiz: 'yellow', enfase: 'especial' }
const SPECIAL: EstiloNota = { matiz: 'amber', enfase: 'especial' }

// ── Shape position offsets (relative to root on 6th string) ──
// For each scale we define offsets from the root fret on the 6th string
// The root fret on 6th string = (root - 4 + 12) % 12 for E standard tuning

interface ScaleTemplate {
    name: string
    desc: string
    matiz: Matiz // cor de destaque da escala (raiz, botões, brilho)
    intervals: number[]
    specials?: { interval: number; estilo: EstiloNota }[]
    // Caixas (pentatônicas): deslocamento da casa da tônica na 6ª corda e largura em casas
    shapeOffsets?: { label: string; offset: number; span: number }[]
    // Escalas de 6+ notas: um desenho de 3 notas por corda a partir de cada grau na 6ª corda
    tresPorCorda?: boolean
}

const templates: Record<string, ScaleTemplate> = {
    major_pentatonic: {
        name: 'Pentatônica Maior',
        desc: 'A companheira brilhante da pentatônica menor — 5 notas com som alegre e melódico. Muito usada em pop, country, rock melódico e solos de blues com sentimento “maior”. Toque sobre acordes maiores e dominantes.',
        intervals: PENTA_MAJ,
        matiz: 'fuchsia',
        shapeOffsets: [
            { label: 'Forma 1', offset: -1, span: 3 },
            { label: 'Forma 2', offset: 1, span: 4 },
            { label: 'Forma 3', offset: 4, span: 3 },
            { label: 'Forma 4', offset: 6, span: 3 },
            { label: 'Forma 5', offset: -3, span: 3 },
        ],
    },
    minor_pentatonic: {
        name: 'Pentatônica Menor',
        desc: 'A rainha do Rock & Blues — apenas 5 notas que soam perfeitas sobre qualquer progressão menor. Decore as 5 formas e o braço inteiro vira seu playground!',
        intervals: PENTA_MIN,
        matiz: 'red',
        shapeOffsets: [
            { label: 'Forma 1', offset: 0, span: 3 },
            { label: 'Forma 2', offset: 2, span: 3 },
            { label: 'Forma 3', offset: 4, span: 4 },
            { label: 'Forma 4', offset: 7, span: 3 },
            { label: 'Forma 5', offset: -3, span: 3 },
        ],
    },
    blues: {
        name: 'Pentatônica Blues',
        desc: 'A Pentatônica Menor turbinada com a famosa “Blue Note” (♭5) — aquela nota tensa e chorosa que define o Blues, Jazz e o Soul.',
        intervals: BLUES,
        matiz: 'sky',
        specials: [{ interval: 6, estilo: BLUE_NOTE }],
        shapeOffsets: [
            { label: 'Forma 1', offset: 0, span: 3 },
            { label: 'Forma 2', offset: 2, span: 4 },
            { label: 'Forma 3', offset: 4, span: 4 },
            { label: 'Forma 4', offset: 7, span: 4 },
            { label: 'Forma 5', offset: -3, span: 4 },
        ],
    },
    major: {
        name: 'Maior Natural (Diatônica)',
        desc: 'A escala-mãe de toda a harmonia ocidental. Sete notas, sete desenhos de 3 notas por corda. Domine-a e entenderá qualquer música!',
        intervals: MAJOR,
        matiz: 'blue',
        tresPorCorda: true,
    },
    dorian: {
        name: 'Dórico (2º Modo)',
        desc: 'Menor com a 6ª elevada — aquela nota que dá o toque “jazzy” e suave. O modo favorito do rock e do jazz: Carlos Santana, Miles Davis e praticamente todo o funk moram aqui. Toque sobre acordes m7.',
        intervals: DORIAN,
        matiz: 'cyan',
        tresPorCorda: true,
    },
    mixolydian: {
        name: 'Mixolídio (5º Modo)',
        desc: 'Maior com a 7ª abaixada — o modo do Blues, do Rock e do Funk. Toda progressão I7 pede Mixolídio. Jimi Hendrix, Eric Clapton, Led Zeppelin. Também a base dos riffs de blues sobre acorde dominante.',
        intervals: MIXOLYDIAN,
        matiz: 'amber',
        tresPorCorda: true,
    },
    phrygian: {
        name: 'Frígio (3º Modo)',
        desc: 'Menor com a 2ª abaixada — aquele semitom descendente que define o flamenco, o metal e a música oriental. O riff de “Wherever I May Roam” do Metallica? Frígio puro.',
        intervals: PHRYGIAN,
        matiz: 'rose',
        tresPorCorda: true,
    },
    lydian: {
        name: 'Lídio (4º Modo)',
        desc: 'Maior com a 4ª elevada — aquele som “flutuante” e onírico. Favorito de Joe Satriani, Steve Vai e das trilhas cinematográficas de John Williams. Cria tensão suave e etérea sobre acordes maiores.',
        intervals: LYDIAN,
        matiz: 'violet',
        specials: [{ interval: 6, estilo: SPECIAL }],
        tresPorCorda: true,
    },
    minor: {
        name: 'Menor Natural (Eólio)',
        desc: 'O relativo menor da escala Maior — mesmas notas, porém iniciando na sexta nota. Produz um som melancólico e introspectivo.',
        intervals: MINOR_NAT,
        matiz: 'emerald',
        tresPorCorda: true,
    },
    harmonic_minor: {
        name: 'Menor Harmônica',
        desc: 'A Menor Natural com a 7ª elevada — cria a 2ª aumentada (salto “árabe”) entre a 6ª e a 7ª. Base do Metal neoclássico e da música oriental.',
        intervals: HARM_MIN,
        matiz: 'purple',
        specials: [{ interval: 11, estilo: SPECIAL }],
        tresPorCorda: true,
    },
    melodic_minor: {
        name: 'Menor Melódica',
        desc: 'A 6ª e 7ª elevadas eliminam o salto árabe, criando uma subida suave — essencial no Jazz e na Bossa Nova.',
        intervals: MELOD_MIN,
        matiz: 'pink',
        specials: [
            { interval: 9, estilo: SPECIAL },
            { interval: 11, estilo: SPECIAL },
        ],
        tresPorCorda: true,
    },
    diminished: {
        name: 'Diminuta (Tom-Semitom)',
        desc: 'Escala simétrica de 8 notas alternando Tom e Semitom. Gera altíssima tensão. Repete-se a cada 3 casas!',
        intervals: DIMINISHED,
        matiz: 'orange',
        tresPorCorda: true,
    },
    whole_tone: {
        name: 'Tons Inteiros (Hexafônica)',
        desc: 'Cada nota separada por 1 tom inteiro — sem semitons! Cria aquele efeito “sonho” usado em trilhas de cinema e jazz impressionista.',
        intervals: WHOLE_TONE,
        matiz: 'teal',
        tresPorCorda: true,
    },
}

/** "Posição aberta" para a casa 0 (cordas soltas); "Casa N" nas demais. */
export const rotuloCasa = (casa: number): string => (casa === 0 ? 'Posição aberta' : `Casa ${casa}`)

/** Um shape por grau da escala, em ordem a partir da tônica na 6ª corda. */
function desenhosTresPorCorda(root: number, rootFret6: number, tpl: ScaleTemplate): ScaleShape[] {
    return tpl.intervals.map((intervalo, i) => {
        // posição mais baixa (casas 0–11); se não couber antes da pestana, sobe uma oitava
        const inicio = (rootFret6 + intervalo) % 12
        let tons = tonesThreePerString(root, tpl.intervals, inicio)
        // desenho que cairia antes da pestana vai uma oitava acima
        if (tons.some((t) => t.fret < 0)) tons = tonesThreePerString(root, tpl.intervals, inicio + 12)
        const notes = pintarTons(tons, {
            raiz: { matiz: tpl.matiz, enfase: 'raiz' },
            outras: G,
            especiais: tpl.specials,
            nome: nomeador(root, tpl.intervals),
        })
        const casa = Math.min(...notes.map((n) => n.fret))
        return { name: `Forma ${i + 1} (${rotuloCasa(casa)})`, notes }
    })
}

/**
 * Generate all scale definitions for a given root note (0-11 chromatic).
 * Shapes are recalculated based on the root's position on the 6th string.
 */
export function buildScalesForRoot(root: number): Record<string, ScaleDef> {
    // Root fret on 6th string (E = chromatic 4)
    const rootFret6 = (root - 4 + 120) % 12 // +120 to avoid negative modulo

    const result: Record<string, ScaleDef> = {}

    for (const [key, tpl] of Object.entries(templates)) {
        const shapes: ScaleShape[] = tpl.tresPorCorda
            ? desenhosTresPorCorda(root, rootFret6, tpl)
            : (tpl.shapeOffsets ?? [])
                  .map((so) => {
                      // sempre a posição mais baixa tocável (casas 0–11), nunca a mesma uma oitava acima
                      const startFret = (((rootFret6 + so.offset) % 12) + 12) % 12
                      const endFret = startFret + so.span
                      const notes = gen(
                          root,
                          tpl.intervals,
                          [startFret, endFret],
                          { matiz: tpl.matiz, enfase: 'raiz' },
                          G,
                          tpl.specials,
                      )
                      // rótulo mostra a casa da nota mais grave do desenho, não o início da janela
                      const casa = notes.length ? Math.min(...notes.map((n) => n.fret)) : startFret
                      return { name: `${so.label} (${rotuloCasa(casa)})`, notes }
                  })
                  .filter((s) => s.notes.length >= 4)

        result[key] = {
            name: tpl.name,
            desc: tpl.desc,
            matiz: tpl.matiz,
            shapes,
            nomeDaCasa: nomearNoTom(tonicaDaEscala(root, tpl.intervals), tpl.intervals),
        }
    }

    return result
}

// Export template keys for iteration
export const scaleTemplateKeys = Object.keys(templates)

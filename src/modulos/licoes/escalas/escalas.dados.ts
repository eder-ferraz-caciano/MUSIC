import { tonesInRange, type Intervals } from '../../../compartilhado/teoria'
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
}

// #endregion

// All 12 chromatic roots for the selector
export const ROOT_NOTES = [
    { value: 0, label: 'C (Dó)' },
    { value: 1, label: 'C# / D♭' },
    { value: 2, label: 'D (Ré)' },
    { value: 3, label: 'D# / E♭' },
    { value: 4, label: 'E (Mi)' },
    { value: 5, label: 'F (Fá)' },
    { value: 6, label: 'F# / G♭' },
    { value: 7, label: 'G (Sol)' },
    { value: 8, label: 'G# / A♭' },
    { value: 9, label: 'A (Lá)' },
    { value: 10, label: 'A# / B♭' },
    { value: 11, label: 'B (Si)' },
]

/** Tons da escala dentro da faixa: raiz destacada, demais neutras (sem cor de terça). */
function gen(
    root: number,
    intervals: Intervals,
    range: [number, number],
    rootClr: EstiloNota,
    noteClr: EstiloNota,
    specials?: { interval: number; estilo: EstiloNota }[],
): ScaleNote[] {
    return pintarTons(tonesInRange(root, intervals, range), { raiz: rootClr, outras: noteClr, especiais: specials })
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
    // Each shape: [name suffix, fret offset from root6, span]
    shapeOffsets: { label: string; offset: number; span: number }[]
}

const templates: Record<string, ScaleTemplate> = {
    major_pentatonic: {
        name: 'Pentatônica Maior',
        desc: 'A companheira brilhante da pentatônica menor — 5 notas com som alegre e melódico. Muito usada em pop, country, rock melódico e solos de blues com sentimento "maior". Toque sobre acordes maiores e dominantes.',
        intervals: PENTA_MAJ,
        matiz: 'fuchsia',
        shapeOffsets: [
            { label: 'Shape 1', offset: -2, span: 3 },
            { label: 'Shape 2', offset: 0, span: 3 },
            { label: 'Shape 3', offset: 2, span: 4 },
            { label: 'Shape 4', offset: 5, span: 3 },
            { label: 'Shape 5', offset: -5, span: 3 },
        ],
    },
    minor_pentatonic: {
        name: 'Pentatônica Menor',
        desc: 'A rainha do Rock & Blues — apenas 5 notas que soam perfeitas sobre qualquer progressão menor. Decore os 5 shapes e o braço inteiro vira seu playground!',
        intervals: PENTA_MIN,
        matiz: 'red',
        shapeOffsets: [
            { label: 'Shape 1', offset: 0, span: 3 },
            { label: 'Shape 2', offset: 2, span: 3 },
            { label: 'Shape 3', offset: 4, span: 4 },
            { label: 'Shape 4', offset: 7, span: 3 },
            { label: 'Shape 5', offset: -5, span: 3 },
        ],
    },
    blues: {
        name: 'Pentatônica Blues',
        desc: 'A Pentatônica Menor turbinada com a famosa "Blue Note" (b5) — aquela nota tensa e chorosa que define o Blues, Jazz e o Soul.',
        intervals: BLUES,
        matiz: 'sky',
        specials: [{ interval: 6, estilo: BLUE_NOTE }],
        shapeOffsets: [
            { label: 'Shape 1', offset: 0, span: 3 },
            { label: 'Shape 2', offset: 2, span: 4 },
            { label: 'Shape 3', offset: 4, span: 4 },
            { label: 'Shape 4', offset: 7, span: 4 },
            { label: 'Shape 5', offset: -5, span: 4 },
        ],
    },
    major: {
        name: 'Maior Natural (Diatônica)',
        desc: 'A escala-mãe de toda a harmonia ocidental. Sete notas, cinco shapes no sistema CAGED. Domine-a e entenderá qualquer música!',
        intervals: MAJOR,
        matiz: 'blue',
        shapeOffsets: [
            { label: 'Shape 1', offset: -4, span: 4 },
            { label: 'Shape 2', offset: -2, span: 3 },
            { label: 'Shape 3', offset: 0, span: 5 },
            { label: 'Shape 4', offset: 3, span: 3 },
            { label: 'Shape 5', offset: 5, span: 4 },
        ],
    },
    dorian: {
        name: 'Dórico (2º Modo)',
        desc: 'Menor com a 6ª elevada — aquela nota que dá o toque "jazzy" e suave. O modo favorito do rock e do jazz: Carlos Santana, Miles Davis e praticamente todo o funk moram aqui. Toque sobre acordes m7.',
        intervals: DORIAN,
        matiz: 'cyan',
        shapeOffsets: [
            { label: 'Shape 1', offset: 0, span: 4 },
            { label: 'Shape 2', offset: 2, span: 3 },
            { label: 'Shape 3', offset: 4, span: 4 },
            { label: 'Shape 4', offset: 7, span: 3 },
            { label: 'Shape 5', offset: -5, span: 4 },
        ],
    },
    mixolydian: {
        name: 'Mixolídio (5º Modo)',
        desc: 'Maior com a 7ª abaixada — o modo do Blues, do Rock e do Funk. Toda progressão I7 pede Mixolídio. Jimi Hendrix, Eric Clapton, Led Zeppelin. Também a base dos riffs de blues sobre acorde dominante.',
        intervals: MIXOLYDIAN,
        matiz: 'amber',
        shapeOffsets: [
            { label: 'Shape 1', offset: -4, span: 4 },
            { label: 'Shape 2', offset: -2, span: 3 },
            { label: 'Shape 3', offset: 0, span: 5 },
            { label: 'Shape 4', offset: 3, span: 3 },
            { label: 'Shape 5', offset: 5, span: 4 },
        ],
    },
    phrygian: {
        name: 'Frígio (3º Modo)',
        desc: 'Menor com a 2ª abaixada — aquele semitom descendente que define o flamenco, o metal e a música oriental. O riff de "Wherever I May Roam" do Metallica? Frígio puro.',
        intervals: PHRYGIAN,
        matiz: 'rose',
        shapeOffsets: [
            { label: 'Shape 1', offset: 0, span: 4 },
            { label: 'Shape 2', offset: 3, span: 3 },
            { label: 'Shape 3', offset: 5, span: 4 },
            { label: 'Shape 4', offset: 8, span: 4 },
            { label: 'Shape 5', offset: -4, span: 3 },
        ],
    },
    lydian: {
        name: 'Lídio (4º Modo)',
        desc: 'Maior com a 4ª elevada — aquele som "flutuante" e onírico. Favorito de Joe Satriani, Steve Vai e das trilhas cinematográficas de John Williams. Cria tensão suave e etérea sobre acordes maiores.',
        intervals: LYDIAN,
        matiz: 'violet',
        specials: [{ interval: 6, estilo: SPECIAL }],
        shapeOffsets: [
            { label: 'Shape 1', offset: -4, span: 4 },
            { label: 'Shape 2', offset: -2, span: 4 },
            { label: 'Shape 3', offset: 1, span: 4 },
            { label: 'Shape 4', offset: 3, span: 3 },
            { label: 'Shape 5', offset: 5, span: 5 },
        ],
    },
    minor: {
        name: 'Menor Natural (Eólia)',
        desc: 'O relativo menor da escala Maior — mesmas notas, porém iniciando na sexta nota. Produz um som melancólico e introspectivo.',
        intervals: MINOR_NAT,
        matiz: 'emerald',
        shapeOffsets: [
            { label: 'Shape 1', offset: 0, span: 4 },
            { label: 'Shape 2', offset: 2, span: 3 },
            { label: 'Shape 3', offset: 4, span: 4 },
            { label: 'Shape 4', offset: 7, span: 3 },
            { label: 'Shape 5', offset: -5, span: 4 },
        ],
    },
    harmonic_minor: {
        name: 'Menor Harmônica',
        desc: 'A Menor Natural com a 7ª elevada — aquele salto "árabe/neoclássico" exótico. Base do Metal neoclássico e da música oriental.',
        intervals: HARM_MIN,
        matiz: 'purple',
        specials: [{ interval: 11, estilo: SPECIAL }],
        shapeOffsets: [
            { label: 'Shape 1', offset: -1, span: 5 },
            { label: 'Shape 2', offset: 2, span: 4 },
            { label: 'Shape 3', offset: 4, span: 4 },
            { label: 'Shape 4', offset: 7, span: 4 },
            { label: 'Shape 5', offset: -5, span: 4 },
        ],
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
        shapeOffsets: [
            { label: 'Shape 1', offset: -1, span: 5 },
            { label: 'Shape 2', offset: 2, span: 4 },
            { label: 'Shape 3', offset: 4, span: 4 },
            { label: 'Shape 4', offset: 7, span: 4 },
            { label: 'Shape 5', offset: -5, span: 4 },
        ],
    },
    diminished: {
        name: 'Diminuta (Tom-Semitom)',
        desc: 'Escala simétrica de 8 notas alternando Tom e Semitom. Gera altíssima tensão. Repete-se a cada 3 casas!',
        intervals: DIMINISHED,
        matiz: 'orange',
        shapeOffsets: [
            { label: 'Shape 1', offset: -1, span: 5 },
            { label: 'Shape 2', offset: 2, span: 4 },
            { label: 'Shape 3', offset: 5, span: 4 },
        ],
    },
    whole_tone: {
        name: 'Tons Inteiros (Hexafônica)',
        desc: 'Cada nota separada por 1 tom inteiro — sem semitons! Cria aquele efeito "sonho" usado em trilhas de cinema e jazz impressionista.',
        intervals: WHOLE_TONE,
        matiz: 'teal',
        shapeOffsets: [
            { label: 'Shape 1', offset: -4, span: 6 },
            { label: 'Shape 2', offset: 2, span: 6 },
        ],
    },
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
        const shapes: ScaleShape[] = tpl.shapeOffsets
            .map((so) => {
                let startFret = rootFret6 + so.offset
                // Wrap to valid range, prefer frets 0-15
                if (startFret < 0) startFret += 12
                if (startFret > 15) startFret -= 12
                const endFret = startFret + so.span

                return {
                    name: `${so.label} (Casa ${startFret})`,
                    notes: gen(
                        root,
                        tpl.intervals,
                        [startFret, endFret],
                        { matiz: tpl.matiz, enfase: 'raiz' },
                        G,
                        tpl.specials,
                    ),
                }
            })
            .filter((s) => s.notes.length >= 4)

        result[key] = {
            name: tpl.name,
            desc: tpl.desc,
            matiz: tpl.matiz,
            shapes,
        }
    }

    return result
}

// Export template keys for iteration
export const scaleTemplateKeys = Object.keys(templates)

import type { Melodia, NotaMelodia } from './melodias.tipos'

// #region Escrita curta: "E4:3 D4:2/1.5" = nota:dedo/tempos (sem "/", 1 tempo)

const LETRA: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }

/** Lê a escrita curta das melodias em Dó maior; "-" é pausa. */
export function lerMelodia(texto: string): NotaMelodia[] {
    return texto
        .trim()
        .split(/\s+/)
        .map((parte) => {
            const m = /^(?:([A-G])(\d)|-)(?::([1-5]))?(?:\/([\d.]+))?$/.exec(parte)
            if (!m) throw new Error(`Nota inválida: ${parte}`)
            const midi = m[1] ? 12 * (Number(m[2]) + 1) + LETRA[m[1]]! : null
            return { midi, tempos: m[4] ? Number(m[4]) : 1, ...(m[3] ? { dedo: Number(m[3]) } : {}) }
        })
}

// #endregion

// #region Repertório: melodias em domínio público, sem letra

const ODE_A = 'E4:3 E4:3 F4:4 G4:5 G4:5 F4:4 E4:3 D4:2 C4:1 C4:1 D4:2 E4:3'
const ESTRELA_A = 'C4:1 C4:1 G4:4 G4:4 A4:5 A4:5 G4:4/2 F4:4 F4:4 E4:3 E4:3 D4:2 D4:2 C4:1/2'
const ESTRELA_B = 'G4:5 G4:5 F4:4 F4:4 E4:3 E4:3 D4:2/2'

export const MELODIAS: readonly Melodia[] = [
    {
        id: 'ode-a-alegria',
        titulo: 'Ode à Alegria',
        origem: 'Beethoven, 1824 — domínio público',
        bpm: 84,
        compasso: 4,
        anacruse: 0,
        tonica: 0,
        notas: lerMelodia(`${ODE_A} E4:3/1.5 D4:2/0.5 D4:2/2 ${ODE_A} D4:2/1.5 C4:1/0.5 C4:1/2`),
    },
    {
        id: 'brilha-estrelinha',
        titulo: 'Brilha, Brilha, Estrelinha',
        origem: 'Melodia francesa do século XVIII — domínio público',
        bpm: 88,
        compasso: 4,
        anacruse: 0,
        tonica: 0,
        notas: lerMelodia(`${ESTRELA_A} ${ESTRELA_B} ${ESTRELA_B} ${ESTRELA_A}`),
    },
    {
        id: 'amazing-grace',
        titulo: 'Amazing Grace',
        origem: 'Melodia “New Britain”, 1829 — domínio público',
        bpm: 80,
        compasso: 3,
        anacruse: 1,
        tonica: 0,
        notas: lerMelodia(`
            G4:1 C5:3/2 E5:5/0.5 C5:3/0.5 E5:5/2 D5:4 C5:3/2 A4:2 G4:1/2
            G4:1 C5:3/2 E5:5/0.5 C5:3/0.5 E5:5/2 D5:4 G5:5/5
            E5:3 G5:5/2 E5:3/0.5 C5:1/0.5 E5:3/2 D5:2 C5:1/2 A4:2 G4:1/2
            G4:1 C5:3/2 E5:5/0.5 C5:3/0.5 E5:5/2 D5:4 C5:3/2
        `),
    },
]

export const melodiaPorId = (id: string): Melodia => MELODIAS.find((m) => m.id === id) ?? MELODIAS[0]!

// #endregion

import type { BandaRitmo } from './ritmos/ritmos.tipos'

// #region Bateria gravada (public/samples/bateria): peças, volumes e como a levada as escolhe

export type PecaBateria = 'bumbo' | 'caixa' | 'aro' | 'chimbal' | 'aberto' | 'conducao'
/** Duas gravações por peça: o toque leve tem outro timbre, não é só mais baixo. */
export type ToqueBateria = 'leve' | 'forte'

export interface GolpeBateria {
    peca: PecaBateria
    toque: ToqueBateria
}

/** Volume do toque forte em dB (as gravações têm todas o mesmo pico). */
const VOLUME_DB: Record<PecaBateria, number> = {
    bumbo: -6,
    caixa: -11,
    aro: -11,
    chimbal: -21,
    aberto: -22,
    conducao: -17,
}
const LEVE_DB = -6

export const PECAS_BATERIA = Object.keys(VOLUME_DB) as PecaBateria[]
export const TOQUES_BATERIA: readonly ToqueBateria[] = ['leve', 'forte']

/** Ganho linear (0–1) do golpe. */
export const ganhoDoGolpe = ({ peca, toque }: GolpeBateria): number =>
    10 ** ((VOLUME_DB[peca] + (toque === 'leve' ? LEVE_DB : 0)) / 20)

/** Letras da levada além do `x` (peça da própria linha); maiúscula é forte. */
const PECA_DA_LETRA: Record<string, PecaBateria> = { a: 'aro', o: 'aberto', c: 'conducao' }

function golpeDaLetra(linha: string, celula: number, daLinha: PecaBateria): GolpeBateria[] {
    const letra = linha[celula] ?? '-'
    const peca = letra.toLowerCase() === 'x' ? daLinha : PECA_DA_LETRA[letra.toLowerCase()]
    return peca ? [{ peca, toque: letra === letra.toUpperCase() ? 'forte' : 'leve' }] : []
}

/** Peças que soam juntas numa célula da levada. */
export const golpesDaCelula = (levada: BandaRitmo, celula: number): GolpeBateria[] => [
    ...golpeDaLetra(levada.bumbo, celula, 'bumbo'),
    ...golpeDaLetra(levada.caixa, celula, 'caixa'),
    ...golpeDaLetra(levada.chimbal, celula, 'chimbal'),
]

// #endregion

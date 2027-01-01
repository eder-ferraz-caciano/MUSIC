import type { PastaSamples } from './samples'

// #region Desafino de cada gravação, em cents, medido pelo fundamental (janela de 1 s depois do ataque)

/**
 * Os bancos de cordas vieram com notas vizinhas até 30 cents distantes entre si.
 * O piano fica de fora: a pequena subida no agudo é a afinação "esticada" normal do instrumento.
 * Arquivo novo ou trocado em public/samples precisa de medida nova aqui.
 */
export const DESAFINO_CENTS: Record<Exclude<PastaSamples, 'piano'>, Record<string, number>> = {
    nylon: {
        E2: -9,
        G2: 21,
        As2: 2,
        Cs3: -4,
        E3: -10,
        G3: 6,
        As3: -2,
        Cs4: -10,
        E4: -4,
        G4: -12,
        As4: -23,
        Cs5: -21,
        E5: -24,
        G5: -18,
        As5: -20,
    },
    steel: {
        E2: -20,
        G2: 10,
        As2: -10,
        Cs3: -14,
        E3: -26,
        G3: -4,
        As3: -11,
        Cs4: -11,
        E4: -15,
        Gs4: -12,
        B4: -13,
        D5: -14,
        F5: -16,
        Gs5: -14,
        B5: -16,
    },
    electric: {
        E2: 0,
        F2: 13,
        G2: 7,
        A2: -1,
        B2: 5,
        C3: 4,
        D3: 2,
        E3: 7,
        F3: 4,
        G3: 9,
        A3: 9,
        B3: 4,
        C4: 6,
        D4: 5,
        E4: 5,
        F4: 7,
        G4: 5,
        A4: 1,
        B4: -2,
        C5: -4,
        D5: -4,
        E5: -7,
        F5: -10,
        G5: -9,
        A5: -7,
        B5: -12,
        C6: -10,
        D6: -12,
    },
}

// #endregion

// #region Correção: a mesma gravação lida numa taxa um pouco diferente soa na altura certa

/** Desafino do arquivo ("Cs4.webm") na pasta; 0 quando não há o que corrigir. */
export function desafinoDoArquivo(pasta: string, arquivo: string): number {
    const daPasta = (DESAFINO_CENTS as Record<string, Record<string, number> | undefined>)[pasta]
    return daPasta?.[arquivo.replace(/\.\w+$/, '')] ?? 0
}

/** Taxa de leitura que desfaz o desafino: gravação baixa (cents < 0) é lida mais depressa. */
export const taxaAfinada = (taxa: number, desafino: number): number => Math.round(taxa * 2 ** (-desafino / 1200))

// #endregion

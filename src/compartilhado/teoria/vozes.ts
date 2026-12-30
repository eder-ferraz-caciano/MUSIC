import { mod12, type PitchClass } from './notas'
import { ESCALA_MAIOR } from './teclado'

// #region Naipes do coral e extensão da voz

export const NAIPES = ['soprano', 'contralto', 'tenor', 'baixo'] as const
export type Naipe = (typeof NAIPES)[number]

export interface DadosNaipe {
    nome: string
    descricao: string
    /** Extensão usual em coral amador (MIDI). */
    grave: number
    aguda: number
}

export const DADOS_NAIPE: Record<Naipe, DadosNaipe> = {
    soprano: { nome: 'Soprano', descricao: 'voz feminina ou infantil aguda', grave: 60, aguda: 81 },
    contralto: { nome: 'Contralto', descricao: 'voz feminina ou infantil grave', grave: 55, aguda: 74 },
    tenor: { nome: 'Tenor', descricao: 'voz masculina aguda', grave: 48, aguda: 69 },
    baixo: { nome: 'Baixo', descricao: 'voz masculina grave', grave: 40, aguda: 62 },
}

export interface Extensao {
    grave: number
    aguda: number
}

/** Fora desta faixa (uma quinta a duas oitavas e meia) a extensão não diz o naipe. */
export const FAIXA_PARA_SUGERIR = { minimo: 7, maximo: 30 }

/** Naipes do mais ao menos provável, pelo meio da extensão; vazio se ela for curta ou larga demais. */
export function naipesProvaveis({ grave, aguda }: Extensao): Naipe[] {
    if (aguda - grave < FAIXA_PARA_SUGERIR.minimo || aguda - grave > FAIXA_PARA_SUGERIR.maximo) return []
    const distancia = (n: Naipe) => {
        const d = DADOS_NAIPE[n]
        return Math.abs(d.grave - grave) + Math.abs(d.aguda - aguda)
    }
    return [...NAIPES].sort((a, b) => distancia(a) - distancia(b))
}

/** Região confortável para exercícios: o miolo do naipe, longe das pontas. */
export function regiaoConfortavel(naipe: Naipe): Extensao {
    const { grave, aguda } = DADOS_NAIPE[naipe]
    return { grave: grave + 4, aguda: aguda - 5 }
}

// #endregion

// #region Leitura da voz cantada

/** Faixa em que a voz conta como afinada (a voz oscila mais que uma corda). */
export const TOLERANCIA_VOZ = 30

/** Desvio em cents até o alvo na oitava mais próxima, e quantas oitavas de diferença. */
export function lerVoz(frequencia: number, alvo: number): { cents: number; oitavas: number } {
    const distancia = 69 + 12 * Math.log2(frequencia / 440) - alvo
    const oitavas = Math.round(distancia / 12)
    return { cents: Math.round((distancia - oitavas * 12) * 100), oitavas }
}

// #endregion

// #region Segunda voz: terça dentro da escala maior

export type Direcao = 'acima' | 'abaixo'

/** Nota a dois graus de distância na escala; fora da escala, a própria nota. */
export function tercaNaEscala(midi: number, tonica: PitchClass, direcao: Direcao): number {
    const grau = ESCALA_MAIOR.indexOf(mod12(midi - tonica))
    if (grau < 0) return midi
    const novo = grau + (direcao === 'acima' ? 2 : -2)
    const oitava = Math.floor(novo / 7)
    return midi - ESCALA_MAIOR[grau]! + ESCALA_MAIOR[(novo + 7) % 7]! + 12 * oitava
}

// #endregion

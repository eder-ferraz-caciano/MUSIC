import { fretOf, midiAt, type StringNumber } from '../afinacao'
import type { FretTone } from '../braco'
import { mod12, noteName } from '../notas'
import { RAIZ_DA_LETRA } from './acordes'
import { QUALIDADE_POR_ID, type AlcanceBraco, type LetraCaged, type PedidoForma } from './formas.tipos'

// #region Escalas com desenhos no braço

export type IdEscala =
    'penta-maior' | 'penta-menor' | 'maior' | 'dorico' | 'frigio' | 'lidio' | 'mixolidio' | 'menor' | 'locrio'

export interface Escala {
    id: IdEscala
    nome: string
    intervalos: readonly number[]
    /** Acorde da tônica: decide se as formas CAGED são as maiores ou as menores. */
    acorde: 'maior' | 'menor'
}

export const ESCALAS: readonly Escala[] = [
    { id: 'penta-maior', nome: 'Pentatônica maior', intervalos: [0, 2, 4, 7, 9], acorde: 'maior' },
    { id: 'penta-menor', nome: 'Pentatônica menor', intervalos: [0, 3, 5, 7, 10], acorde: 'menor' },
    { id: 'maior', nome: 'Maior (jônio)', intervalos: [0, 2, 4, 5, 7, 9, 11], acorde: 'maior' },
    { id: 'dorico', nome: 'Dórico', intervalos: [0, 2, 3, 5, 7, 9, 10], acorde: 'menor' },
    { id: 'frigio', nome: 'Frígio', intervalos: [0, 1, 3, 5, 7, 8, 10], acorde: 'menor' },
    { id: 'lidio', nome: 'Lídio', intervalos: [0, 2, 4, 6, 7, 9, 11], acorde: 'maior' },
    { id: 'mixolidio', nome: 'Mixolídio', intervalos: [0, 2, 4, 5, 7, 9, 10], acorde: 'maior' },
    { id: 'menor', nome: 'Menor natural (eólio)', intervalos: [0, 2, 3, 5, 7, 8, 10], acorde: 'menor' },
    { id: 'locrio', nome: 'Lócrio', intervalos: [0, 1, 3, 5, 6, 8, 10], acorde: 'menor' },
]

export const ESCALA_POR_ID = Object.fromEntries(ESCALAS.map((e) => [e.id, e])) as Record<IdEscala, Escala>

export type SistemaEscala = 'caged' | '3nps'

/** Trecho do braço com as notas de uma escala ou arpejo, sem nota repetida. */
export interface DesenhoBraco {
    id: string
    /** Forma CAGED em volta da qual o desenho fica; os de 3 por corda não têm. */
    letra?: LetraCaged
    /** Número do desenho na ordem do sistema (1 = começa na tônica, nos de 3 por corda). */
    numero: number
    tons: FretTone[]
    menorCasa: number
    maiorCasa: number
}

// #endregion

// #region Construção: uma nota depois da outra, cada uma na corda que a posição pede

const GRAVE_AO_AGUDO: readonly StringNumber[] = [6, 5, 4, 3, 2, 1]
const ORDEM_CAGED: readonly LetraCaged[] = ['E', 'D', 'C', 'A', 'G']

function tom(raiz: number, corda: StringNumber, casa: number): FretTone {
    const pc = mod12(midiAt(corda, casa)!)
    return { string: corda, fret: casa, pitchClass: pc, name: noteName(pc), interval: mod12(pc - raiz) }
}

/**
 * Notas a partir da casa `inicio`: cada altura fica na corda mais aguda que a alcança sem sair da posição.
 * Assim a escala sobe sem repetir nota e o desenho nunca passa de 5 casas.
 */
export function tonsNaPosicao(raiz: number, intervalos: readonly number[], inicio: number): FretTone[] {
    return GRAVE_AO_AGUDO.flatMap((corda) => {
        const proxima = corda > 1 ? midiAt(corda - 1, inicio)! : midiAt(1, inicio)! + 5
        const tons: FretTone[] = []
        for (let casa = inicio; midiAt(corda, casa)! < proxima; casa++) {
            const t = tom(raiz, corda, casa)
            if (intervalos.includes(t.interval)) tons.push(t)
        }
        return tons
    })
}

/** `n` notas seguidas em cada corda, começando na casa `inicio` da 6ª. */
export function tonsPorCorda(raiz: number, intervalos: readonly number[], inicio: number, n: number): FretTone[] {
    let midi = midiAt(6, inicio)!
    return GRAVE_AO_AGUDO.flatMap((corda) => {
        const tons: FretTone[] = []
        while (tons.length < n) {
            const t = tom(raiz, corda, midi - midiAt(corda, 0)!)
            if (intervalos.includes(t.interval)) tons.push(t)
            midi++
        }
        return tons
    })
}

function desenho(id: string, numero: number, tons: FretTone[], letra?: LetraCaged): DesenhoBraco {
    const casas = tons.map((t) => t.fret)
    return { id, letra, numero, tons, menorCasa: Math.min(...casas), maiorCasa: Math.max(...casas) }
}

/** Posição mais baixa que cabe e, quando o instrumento alcança, a mesma uma oitava acima. */
function repetir(alcance: AlcanceBraco, fazer: (oitava: number) => DesenhoBraco | undefined): DesenhoBraco[] {
    const cabem = [0, 12]
        .flatMap((o) => fazer(o) ?? [])
        .filter((d) => d.menorCasa >= 0 && d.maiorCasa <= alcance.casaMaxima)
    return alcance.repeteOitava ? cabem : cabem.slice(0, 1)
}

const ordenar = (ds: DesenhoBraco[]) => ds.sort((a, b) => a.menorCasa - b.menorCasa || a.maiorCasa - b.maiorCasa)

// #endregion

// #region Os 5 desenhos CAGED e os 7 de três notas por corda

/** Casa da "pestana" de uma forma CAGED para a tônica (0–11). */
const casaDaForma = (raiz: number, letra: LetraCaged): number => mod12(raiz - RAIZ_DA_LETRA[letra])

/** Escala maior com as mesmas notas do modo: é dela que saem as 5 posições. */
function tonicaMaior(raiz: number, intervalos: readonly number[]): number {
    const maior = ESCALA_POR_ID.maior.intervalos
    const notas = new Set(intervalos.map((i) => mod12(raiz + i)))
    return Array.from({ length: 12 }, (_, pc) => pc).find((pc) => maior.every((i) => notas.has(mod12(pc + i))))!
}

/** Início de cada posição da escala maior em relação à sua forma: a mão recua uma casa, menos na de Dó. */
const inicioMaior = (raiz: number, letra: LetraCaged): number =>
    mod12(casaDaForma(raiz, letra) - (letra === 'C' ? 0 : 1))

/** Posição da escala que abraça a forma do modo (diferença de no máximo uma casa). */
function inicioDaForma(raiz: number, intervalos: readonly number[], letra: LetraCaged): number {
    const maior = tonicaMaior(raiz, intervalos)
    const casa = casaDaForma(raiz, letra)
    const distancia = (inicio: number) => Math.min(mod12(casa - inicio), mod12(inicio - casa))
    return ORDEM_CAGED.map((l) => inicioMaior(maior, l)).sort((a, b) => distancia(a) - distancia(b))[0]!
}

/** Grau que abre cada desenho da pentatônica na 6ª corda, na ordem E, D, C, A, G. */
function desenhosPenta(raiz: number, e: Escala, alcance: AlcanceBraco): DesenhoBraco[] {
    return ORDEM_CAGED.flatMap((letra, i) =>
        repetir(alcance, (oitava) => {
            const inicio = fretOf(6, mod12(raiz + e.intervalos[i]!)) + oitava
            return desenho(`caged-${letra}-${oitava}`, i + 1, tonsPorCorda(raiz, e.intervalos, inicio, 2), letra)
        }),
    )
}

export function desenhosDaEscala(
    raiz: number,
    id: IdEscala,
    sistema: SistemaEscala,
    alcance: AlcanceBraco,
): DesenhoBraco[] {
    const e = ESCALA_POR_ID[id]
    if (e.intervalos.length === 5) return ordenar(desenhosPenta(raiz, e, alcance))
    if (sistema === '3nps')
        return ordenar(
            e.intervalos.flatMap((intervalo, i) =>
                repetir(alcance, (oitava) =>
                    desenho(
                        `3nps-${i + 1}-${oitava}`,
                        i + 1,
                        tonsPorCorda(raiz, e.intervalos, fretOf(6, mod12(raiz + intervalo)) + oitava, 3),
                    ),
                ),
            ),
        )
    return ordenar(
        ORDEM_CAGED.flatMap((letra, i) => {
            const inicio = inicioDaForma(raiz, e.intervalos, letra)
            return repetir(alcance, (oitava) =>
                desenho(`caged-${letra}-${oitava}`, i + 1, tonsNaPosicao(raiz, e.intervalos, inicio + oitava), letra),
            )
        }),
    )
}

// #endregion

// #region Arpejos: as notas do acorde na mesma posição da escala que o contém

/** Escala de onde saem as posições do arpejo. */
const ESCALA_DO_ARPEJO: Record<PedidoForma['qualidade'], IdEscala> = {
    maior: 'maior',
    menor: 'menor',
    '7': 'mixolidio',
    '7M': 'maior',
    m7: 'menor',
    m7b5: 'locrio',
    dim7: 'locrio',
    dim: 'locrio',
    aum: 'maior',
}

export function desenhosDoArpejo(p: PedidoForma, alcance: AlcanceBraco): DesenhoBraco[] {
    const { intervalos } = QUALIDADE_POR_ID[p.qualidade]
    const base = ESCALA_POR_ID[ESCALA_DO_ARPEJO[p.qualidade]].intervalos
    return ordenar(
        ORDEM_CAGED.flatMap((letra, i) => {
            const inicio = inicioDaForma(p.raiz, base, letra)
            return repetir(alcance, (oitava) =>
                desenho(`arpejo-${letra}-${oitava}`, i + 1, tonsNaPosicao(p.raiz, intervalos, inicio + oitava), letra),
            )
        }),
    )
}

// #endregion

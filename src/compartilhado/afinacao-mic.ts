import { midiAt, midiToNote, noteName, STRING_NUMBERS, type NoteName, type StringNumber } from './teoria'

// #region Tipos da leitura do afinador

export interface LeituraNota {
    nota: NoteName
    oitava: number
    midi: number
    /** Desvio em cents para a nota temperada mais próxima (-50..+50). */
    cents: number
    frequencia: number
}

export type Sentido = 'afinado' | 'aperte' | 'afrouxe'

/** Faixa de cents considerada afinada. */
export const TOLERANCIA_CENTS = 5

// #endregion

// #region Detecção da fundamental (YIN simplificado)

/** RMS do sinal: abaixo do limiar é tratado como silêncio. */
export const rms = (sinal: Float32Array): number => {
    let soma = 0
    for (const v of sinal) soma += v * v
    return Math.sqrt(soma / Math.max(1, sinal.length))
}

/** Frequência fundamental em Hz, ou null em silêncio/sinal sem periodicidade. */
export const detectarFrequencia = (
    sinal: Float32Array,
    taxa: number,
    opcoes: { limiarRms?: number; minHz?: number; maxHz?: number; limiarYin?: number } = {},
): number | null => {
    const { limiarRms = 0.01, minHz = 60, maxHz = 1400, limiarYin = 0.15 } = opcoes
    if (rms(sinal) < limiarRms) return null
    const tauMin = Math.max(2, Math.floor(taxa / maxHz))
    const tauMax = Math.min(Math.floor(sinal.length / 2), Math.ceil(taxa / minHz))
    if (tauMax <= tauMin) return null
    const janela = sinal.length - tauMax

    // Diferença normalizada pela média acumulada
    const d = new Float32Array(tauMax + 1)
    d[0] = 1
    let acumulado = 0
    for (let tau = 1; tau <= tauMax; tau++) {
        let soma = 0
        for (let i = 0; i < janela; i++) {
            const dif = sinal[i]! - sinal[i + tau]!
            soma += dif * dif
        }
        acumulado += soma
        d[tau] = acumulado === 0 ? 1 : (soma * tau) / acumulado
    }

    // Primeiro vale abaixo do limiar (evita erros de oitava)
    let tau = -1
    for (let t = tauMin; t < tauMax; t++) {
        if (d[t]! < limiarYin) {
            while (t + 1 < tauMax && d[t + 1]! < d[t]!) t++
            tau = t
            break
        }
    }
    if (tau < 0) return null

    // Interpolação parabólica para precisão abaixo de uma amostra
    const a = d[tau - 1]!
    const b = d[tau]!
    const c = d[tau + 1] ?? b
    const den = a - 2 * b + c
    const ajuste = den === 0 ? 0 : (0.5 * (a - c)) / den
    return taxa / (tau + ajuste)
}

// #endregion

// #region Conversões de frequência

/** Nota temperada mais próxima (A4 = 440 Hz) e desvio em cents. */
export const frequenciaParaNota = (frequencia: number, la = 440): LeituraNota => {
    const midiReal = 69 + 12 * Math.log2(frequencia / la)
    const midi = Math.round(midiReal)
    return {
        nota: noteName(midi),
        oitava: Math.floor(midi / 12) - 1,
        midi,
        cents: Math.round((midiReal - midi) * 100),
        frequencia,
    }
}

/** Corda solta (afinação padrão) mais próxima do MIDI. */
export const cordaMaisProxima = (midi: number): StringNumber => {
    let melhor: StringNumber = 1
    for (const s of STRING_NUMBERS) {
        if (Math.abs(midiAt(s, 0)! - midi) < Math.abs(midiAt(melhor, 0)! - midi)) melhor = s
    }
    return melhor
}

/** Leitura comparada com uma corda: é ela que precisa chegar ao tom, não a nota mais próxima. */
export interface LeituraCorda {
    corda: StringNumber
    /** Distância até a corda solta, em cents (pode passar de ±50: a corda está longe). */
    cents: number
}

/** Compara o som com a corda escolhida ou, sem escolha, com a mais próxima. */
export const lerCorda = (frequencia: number, escolhida: StringNumber | null = null, la = 440): LeituraCorda => {
    const midi = 69 + 12 * Math.log2(frequencia / la)
    const corda = escolhida ?? cordaMaisProxima(midi)
    return { corda, cents: Math.round((midi - midiAt(corda, 0)!) * 100) }
}

/** O que fazer com a corda, dizendo quanto falta quando ela está longe do tom. */
export const instrucaoDaCorda = ({ cents }: LeituraCorda): string => {
    const sentido = sentidoAfinacao(cents)
    if (sentido === 'afinado') return 'Afinado'
    const verbo = sentido === 'aperte' ? 'Aperte' : 'Afrouxe'
    const semitons = Math.round(Math.abs(cents) / 100)
    if (semitons < 1) return verbo
    return `${verbo} bastante: ${semitons === 1 ? 'falta cerca de 1 semitom' : `faltam cerca de ${semitons} semitons`}`
}

/** Nota científica da corda solta (ex.: "E2"). */
export const notaDaCorda = (s: StringNumber): string => midiToNote(midiAt(s, 0)!)

/** Instrução para o músico: acima da nota = afrouxe. */
export const sentidoAfinacao = (cents: number): Sentido =>
    Math.abs(cents) <= TOLERANCIA_CENTS ? 'afinado' : cents > 0 ? 'afrouxe' : 'aperte'

/** Mediana para suavizar leituras ruidosas. */
export const mediana = (valores: readonly number[]): number => {
    if (valores.length === 0) return NaN
    const o = [...valores].sort((x, y) => x - y)
    const m = Math.floor(o.length / 2)
    return o.length % 2 ? o[m]! : (o[m - 1]! + o[m]!) / 2
}

// #endregion

// #region Conquista "Afinou o violão": só vale usando o afinador

/** Afinou de verdade: as 6 cordas chegaram a "afinado" no microfone, ou as 6 referências foram ouvidas. */
export const afinacaoConcluida = (
    afinadasNoMic: ReadonlySet<StringNumber>,
    ouvidas: ReadonlySet<StringNumber>,
): boolean => afinadasNoMic.size >= 6 || ouvidas.size >= 6

// #endregion

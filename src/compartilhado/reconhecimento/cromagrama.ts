// #region Cromagrama: espectro → energia por classe de altura (C..B)

/** Faixa analisada: da 6ª corda solta (E2 ≈ 82 Hz) com folga até ~G6. */
export const FAIXA_HZ = [70, 1500] as const
/** Picos abaixo desta fração do maior pico são ignorados (ruído de fundo). */
export const LIMIAR_PICO = 0.08
/** Expoente do peso decrescente por frequência: (fMin / f)^k reduz harmônicos agudos. */
export const EXPOENTE_PESO = 0.5
/** Fração de um pico atribuída a harmônico quando há pico forte em f/3 (3º harmônico). */
export const SUPRESSAO_3H = 0.4

export type Croma = number[]

/** Frequência → classe de altura (0 = C) e distância em semitons até a nota temperada. */
const classeDe = (f: number): { classe: number; desvio: number } => {
    const midi = 69 + 12 * Math.log2(f / 440)
    const perto = Math.round(midi)
    return { classe: ((perto % 12) + 12) % 12, desvio: Math.abs(midi - perto) }
}

/**
 * 12 energias normalizadas (máximo = 1; tudo 0 em silêncio) a partir do espectro
 * de magnitude linear com `tamanhoFFT / 2` bins.
 */
export function cromagrama(espectroMagnitude: Float32Array, taxaAmostragem: number, tamanhoFFT: number): Croma {
    const croma: Croma = new Array<number>(12).fill(0)
    const hzPorBin = taxaAmostragem / tamanhoFFT
    const kMin = Math.max(1, Math.floor(FAIXA_HZ[0] / hzPorBin))
    const kMax = Math.min(espectroMagnitude.length - 2, Math.ceil(FAIXA_HZ[1] / hzPorBin))

    let maior = 0
    for (let k = kMin; k <= kMax; k++) maior = Math.max(maior, espectroMagnitude[k]!)
    if (maior <= 0) return croma
    const limiar = maior * LIMIAR_PICO

    // Só picos locais acima do limiar contam (ignora o "chão" de ruído)
    const picos: { f: number; m: number }[] = []
    for (let k = kMin; k <= kMax; k++) {
        const m = espectroMagnitude[k]!
        if (m < limiar || m < espectroMagnitude[k - 1]! || m < espectroMagnitude[k + 1]!) continue
        // Interpolação parabólica para a frequência real do pico
        const a = espectroMagnitude[k - 1]!
        const c = espectroMagnitude[k + 1]!
        const den = a - 2 * m + c
        const ajuste = den === 0 ? 0 : (0.5 * (a - c)) / den
        picos.push({ f: (k + ajuste) * hzPorBin, m })
    }

    for (const p of picos) {
        const { classe, desvio } = classeDe(p.f)
        // Pico desafinado demais (entre duas notas) não é nota
        if (desvio > 0.4) continue
        // 3º harmônico de uma nota grave forte soa como a quinta: atenua
        const fundamental = picos.find((q) => Math.abs(q.f * 3 - p.f) < p.f * 0.02 && q.m >= p.m * 0.5)
        const peso = Math.pow(FAIXA_HZ[0] / p.f, EXPOENTE_PESO) * (fundamental ? SUPRESSAO_3H : 1)
        croma[classe] = croma[classe]! + p.m * peso
    }

    const topo = Math.max(...croma)
    return topo > 0 ? croma.map((v) => v / topo) : croma
}

// #endregion

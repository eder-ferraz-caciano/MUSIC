// #region FFT radix-2 (usada nos testes e disponível para análise offline)

/** Janela de Hann aplicada a uma cópia do sinal. */
export function janelaHann(sinal: Float32Array): Float32Array {
    const n = sinal.length
    const saida = new Float32Array(n)
    for (let i = 0; i < n; i++) saida[i] = sinal[i]! * 0.5 * (1 - Math.cos((2 * Math.PI * i) / (n - 1)))
    return saida
}

/** Espectro de magnitude (n/2 bins) de um sinal real de tamanho potência de 2. */
export function espectroMagnitude(sinal: Float32Array): Float32Array {
    const n = sinal.length
    if (n === 0 || (n & (n - 1)) !== 0) throw new Error('Tamanho da FFT precisa ser potência de 2')
    const re = Float64Array.from(sinal)
    const im = new Float64Array(n)

    // Reordenação por bits invertidos
    for (let i = 1, j = 0; i < n; i++) {
        let bit = n >> 1
        for (; j & bit; bit >>= 1) j ^= bit
        j ^= bit
        if (i < j) {
            ;[re[i], re[j]] = [re[j]!, re[i]!]
        }
    }

    // Borboletas
    for (let tam = 2; tam <= n; tam <<= 1) {
        const ang = (-2 * Math.PI) / tam
        const wr = Math.cos(ang)
        const wi = Math.sin(ang)
        for (let inicio = 0; inicio < n; inicio += tam) {
            let cr = 1
            let ci = 0
            for (let k = 0; k < tam / 2; k++) {
                const a = inicio + k
                const b = a + tam / 2
                const tr = re[b]! * cr - im[b]! * ci
                const ti = re[b]! * ci + im[b]! * cr
                re[b] = re[a]! - tr
                im[b] = im[a]! - ti
                re[a] = re[a]! + tr
                im[a] = im[a]! + ti
                const ncr = cr * wr - ci * wi
                ci = cr * wi + ci * wr
                cr = ncr
            }
        }
    }

    const mag = new Float32Array(n / 2)
    for (let k = 0; k < n / 2; k++) mag[k] = Math.hypot(re[k]!, im[k]!)
    return mag
}

// #endregion

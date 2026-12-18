import { describe, expect, it } from 'vitest'
import {
    cromagrama,
    espectroMagnitude,
    LIMIAR_ACERTO,
    modeloDoAcorde,
    reconhecer,
    verificar,
} from '../../../src/compartilhado/reconhecimento'
import { espectro, N, sinalAcorde, TAXA, VOZES } from './sinais'

const croma = (notas: string[], ruido = 0.05) => cromagrama(espectro(sinalAcorde(notas, ruido)), TAXA, N)

// #region FFT e cromagrama

describe('espectroMagnitude', () => {
    it('concentra uma senoide no bin certo', () => {
        const s = new Float32Array(1024).map((_, i) => Math.sin((2 * Math.PI * 64 * i) / 1024))
        const m = espectroMagnitude(s)
        expect(m.indexOf(Math.max(...m))).toBe(64)
    })
    it('recusa tamanho fora de potência de 2', () => {
        expect(() => espectroMagnitude(new Float32Array(1000))).toThrow()
    })
})

describe('cromagrama', () => {
    it('silêncio vira vetor nulo', () => {
        expect(cromagrama(new Float32Array(N / 2), TAXA, N)).toEqual(new Array(12).fill(0))
    })
    it('normaliza com máximo 1', () => {
        expect(Math.max(...croma(VOZES.G!))).toBeCloseTo(1)
    })
    // Sem limiar/peso/supressão o 3º harmônico de B2 gerava F# = 0.25 no G
    // e o E do Am chegava a 0.97 (quase igual à tônica)
    it('atenua harmônicos: F# fantasma no G fica abaixo de 0.1', () => {
        expect(croma(VOZES.G!)[6]).toBeLessThan(0.1)
    })
})

// #endregion

// #region Modelos e reconhecimento

describe('modeloDoAcorde', () => {
    it('G7 tem tônica, terça, quinta e sétima', () => {
        expect(modeloDoAcorde('G7')).toEqual([0, 0, 0.8, 0, 0, 0.6, 0, 1, 0, 0, 0, 0.8])
    })
})

describe('reconhecer: vozes abertas de violão', () => {
    // Margens medidas (1º − 2º): G .069 (G7), C .069 (C7), Em .154 (E),
    // Am .179 (A), D .069 (D7), E .068 (E7), A .070 (A7), Dm .185 (D).
    // Similaridade do 1º sempre ≥ .958 (limiar de acerto .80).
    for (const [nome, vozes] of Object.entries(VOZES)) {
        it(`${nome} em 1º lugar e verificado`, () => {
            const c = croma(vozes)
            const [primeiro, segundo] = reconhecer(c)
            expect(primeiro!.nome).toBe(nome)
            expect(primeiro!.similaridade - segundo!.similaridade).toBeGreaterThan(0.05)
            expect(verificar(c, nome)).toMatchObject({ acertou: true, notasFaltando: [] })
        })
    }

    it('distingue vizinhos: G ≠ Em e C ≠ Am', () => {
        // Em tocado contra alvo G: sim .46, falta D
        expect(verificar(croma(VOZES.Em!), 'G')).toMatchObject({ acertou: false, notasFaltando: ['D'] })
        expect(verificar(croma(VOZES.G!), 'Em').acertou).toBe(false)
        expect(verificar(croma(VOZES.C!), 'Am').acertou).toBe(false)
        expect(verificar(croma(VOZES.Am!), 'C').acertou).toBe(false)
    })

    it('com ruído forte (0.3) ainda acerta G', () => {
        expect(verificar(croma(VOZES.G!, 0.3), 'G').acertou).toBe(true)
    })
})

// #endregion

// #region Rejeições

describe('verificar: rejeita', () => {
    it('silêncio', () => {
        const v = verificar(new Array(12).fill(0), 'G')
        expect(v).toMatchObject({ acertou: false, notasPresentes: [], notasFaltando: ['G', 'B', 'D'] })
    })
    it('ruído puro (sim .57, margem .23 abaixo do limiar)', () => {
        const v = verificar(croma([], 0.5), 'G')
        expect(v.acertou).toBe(false)
        expect(v.similaridade).toBeLessThan(LIMIAR_ACERTO - 0.15)
    })
    it('C tocado com alvo G: falta B e D', () => {
        const v = verificar(croma(VOZES.C!), 'G')
        expect(v.acertou).toBe(false)
        expect(v.notasFaltando).toEqual(['B', 'D'])
    })
    it('cifra desconhecida', () => {
        expect(verificar(croma(VOZES.G!), 'xyz').acertou).toBe(false)
    })
})

// #endregion

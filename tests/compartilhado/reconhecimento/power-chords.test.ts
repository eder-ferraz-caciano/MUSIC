import { describe, expect, it } from 'vitest'
import { cromagrama, verificar } from '../../../src/compartilhado/reconhecimento'
import { espectro, N, sinalAcorde, TAXA } from './sinais'

const croma = (notas: string[]) => cromagrama(espectro(sinalAcorde(notas, 0.05)), TAXA, N)

// A trilha de guitarra manda conferir power chords no microfone
describe('power chords', () => {
    it.each([
        ['E5', ['E2', 'B2', 'E3']],
        ['A5', ['A2', 'E3', 'A3']],
        ['G5', ['G2', 'D3', 'G3']],
        ['C5', ['C3', 'G3', 'C4']],
        ['D5', ['D3', 'A3', 'D4']],
    ])('%s tocado certo é aceito', (nome, notas) => expect(verificar(croma(notas), nome).acertou).toBe(true))

    it('outro power chord não passa', () => {
        expect(verificar(croma(['A2', 'E3', 'A3']), 'G5').acertou).toBe(false)
        expect(verificar(croma(['E2', 'B2', 'E3']), 'A5').acertou).toBe(false)
    })
})

import { describe, expect, it } from 'vitest'
import { ataquesDoGolpe, type AcaoGolpe } from '../../../src/compartilhado/ritmos'
import { criarTocador, type SomCordas } from '../../../src/compartilhado/ritmos/tocador'
import { chordDictionary } from '../../../src/modulos/dicionario/dados/acordes'
import { vozDoAcorde } from '../../../src/modulos/dicionario/dicionario.voz'

const golpe = (acao: AcaoGolpe, acento = false, curto = false) => ({ acao, acento, curto })
const cordas = (acao: AcaoGolpe, id: string) => ataquesDoGolpe(golpe(acao), vozDoAcorde(id)!, 0.3).map((a) => a.corda)

describe('mão direita', () => {
    it('para baixo varre das graves às agudas; para cima só as agudas, ao contrário', () => {
        expect(cordas('baixo', 'E')).toEqual([6, 5, 4, 3, 2, 1])
        expect(cordas('cima', 'E')).toEqual([1, 2, 3, 4])
        const atrasos = ataquesDoGolpe(golpe('baixo'), vozDoAcorde('E')!, 0.3).map((a) => a.atraso)
        expect(atrasos).toEqual([...atrasos].sort((a, b) => a - b))
        // Em célula curta a varredura não invade a próxima
        expect(ataquesDoGolpe(golpe('baixo'), vozDoAcorde('E')!, 0.1).at(-1)!.atraso).toBeLessThan(0.04)
    })

    it('polegar toca a tônica e alterna para a quinta', () => {
        const nota = (acao: AcaoGolpe, id: string) => ataquesDoGolpe(golpe(acao), vozDoAcorde(id)!, 0.3)[0]!.nota
        expect([nota('polegar', 'G'), nota('polegar-alternado', 'G')]).toEqual(['G2', 'D3'])
        expect([nota('polegar', 'D'), nota('polegar-alternado', 'D')]).toEqual(['D3', 'A2'])
        expect([nota('polegar', 'Am'), nota('polegar-alternado', 'Am')]).toEqual(['A2', 'E3'])
    })

    it('todo acorde do dicionário aceita todo golpe, sem repetir corda', () => {
        const acoes: AcaoGolpe[] = ['baixo', 'baixo-agudo', 'cima', 'polegar', 'dedos', 'polegar-dedos']
        const mais: AcaoGolpe[] = ['polegar-alternado', 'alternado-dedos', 'indicador', 'medio', 'anelar']
        for (const c of chordDictionary)
            for (const acao of [...acoes, ...mais]) {
                const tocadas = cordas(acao, c.id)
                expect(tocadas.length, `${c.id} ${acao}`).toBeGreaterThan(0)
                expect(new Set(tocadas).size, `${c.id} ${acao}`).toBe(tocadas.length)
            }
    })

    it('acento é mais forte', () => {
        const forca = (acento: boolean) => ataquesDoGolpe(golpe('baixo', acento), vozDoAcorde('E')!, 0.3)[0]!.forca
        expect(forca(true)).toBeGreaterThan(forca(false))
    })
})

describe('tocador', () => {
    function montar() {
        const eventos: string[] = []
        const som: SomCordas = {
            pulsarCorda: (corda) => eventos.push(`corda ${corda}`),
            abafarCordas: (hora) => eventos.push(`abafa ${hora.toFixed(2)}`),
            rasparCordas: () => eventos.push('raspa'),
        }
        return { tocador: criarTocador(som), eventos }
    }

    it('curto cala logo depois; abafado raspa sem nota; passar não faz nada', () => {
        const { tocador, eventos } = montar()
        const em = vozDoAcorde('Em')!
        tocador.tocar(golpe('polegar', false, true), em, 1, 0.2)
        expect(eventos).toEqual(['corda 6', 'abafa 1.11'])
        eventos.length = 0
        tocador.tocar(golpe('abafado-baixo'), em, 2, 0.2)
        expect(eventos).toEqual(['abafa 2.00', 'raspa'])
        eventos.length = 0
        tocador.tocar(golpe('passa'), em, 3, 0.2)
        expect(eventos).toEqual([])
    })

    it('na troca de acorde solta as cordas do anterior', () => {
        const { tocador, eventos } = montar()
        tocador.tocar(golpe('polegar'), vozDoAcorde('Em')!, 1, 0.2)
        tocador.tocar(golpe('polegar'), vozDoAcorde('Am')!, 2, 0.2)
        expect(eventos).toEqual(['corda 6', 'abafa 2.00', 'corda 5'])
    })
})

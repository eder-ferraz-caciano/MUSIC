import { describe, expect, it } from 'vitest'
import { cabeNoCompasso, RITMO_POR_ID } from '../../../src/compartilhado/ritmos'
import { chordById } from '../../../src/modulos/dicionario/dados/acordes'
import { MUSICAS, musicaPorId } from '../../../src/modulos/musicas/musicas.dados'
import {
    bpmEfetivo,
    compassoNoInstante,
    criarPlayerMusica,
    planificar,
    proximoIndice,
    trechoDaSecao,
} from '../../../src/modulos/musicas/musicas.player'

describe('repertório', () => {
    it('tem entre 8 e 12 músicas com ids únicos', () => {
        expect(MUSICAS.length).toBeGreaterThanOrEqual(8)
        expect(MUSICAS.length).toBeLessThanOrEqual(12)
        expect(new Set(MUSICAS.map((m) => m.id)).size).toBe(MUSICAS.length)
    })

    it.each(MUSICAS.map((m) => [m.id, m] as const))('%s: acordes válidos e coerentes', (_, m) => {
        const usados = new Set(planificar(m).map((c) => c.acorde))
        usados.forEach((id) => expect(chordById[id], id).toBeDefined())
        expect(usados.size).toBeGreaterThanOrEqual(2)
        expect(usados.size).toBeLessThanOrEqual(4)
        expect(new Set(m.acordes)).toEqual(usados)
        expect(cabeNoCompasso(RITMO_POR_ID[m.ritmo], m.compasso)).toBe(true)
    })

    it('primeiros-passos: Em e G, 4/4, 70 bpm, 4 para baixo', () => {
        const m = musicaPorId('primeiros-passos')!
        expect(m).toBeDefined()
        expect(new Set(planificar(m).map((c) => c.acorde))).toEqual(new Set(['Em', 'G']))
        expect([m.compasso, m.bpm, m.ritmo]).toEqual([4, 70, 'primeira-batida'])
    })
})

describe('tempo puro', () => {
    it('velocidade e próximo compasso com loop', () => {
        expect(bpmEfetivo(80, 75)).toBe(60)
        expect(proximoIndice(3, 4, null)).toBeNull()
        expect(proximoIndice(5, 10, { inicio: 2, fim: 5 })).toBe(2)
    })

    it('compasso no instante: contagem, avanço e loop', () => {
        // 60 bpm, 4/4 → 4 s por compasso; os primeiros 4 s são contagem
        expect(compassoNoInstante(2, 60, 4, 8)).toBe(-1)
        expect(compassoNoInstante(4, 60, 4, 8)).toBe(0)
        expect(compassoNoInstante(13, 60, 4, 8)).toBe(2)
        expect(compassoNoInstante(40, 60, 4, 8)).toBeNull()
        expect(compassoNoInstante(12, 60, 4, 8, 2, { inicio: 2, fim: 3 })).toBe(2)
    })

    it('trecho da seção', () => {
        const plano = planificar(musicaPorId('primeiros-passos')!)
        expect(trechoDaSecao(plano, 1)).toEqual({ inicio: 8, fim: 15 })
    })
})

describe('criarPlayerMusica', () => {
    const tocarTempos = (p: ReturnType<typeof criarPlayerMusica>, n: number) =>
        Array.from({ length: n }, () => p.aoTempo())

    it('conta 1 compasso, depois avança a cada compasso', () => {
        const p = criarPlayerMusica(musicaPorId('primeiros-passos')!)
        p.iniciar()
        expect(tocarTempos(p, 5)).toEqual(['contagem', 'contagem', 'contagem', 'contagem', 'novo-compasso'])
        tocarTempos(p, 3)
        expect(p.indice.value).toBe(0)
        expect(p.aoTempo()).toBe('novo-compasso')
        expect(p.indice.value).toBe(1)
    })

    it('loop volta ao início do trecho e fim encerra', () => {
        const p = criarPlayerMusica(musicaPorId('marcha-soldado')!)
        p.definirLoop({ inicio: 1, fim: 2 })
        p.iniciar()
        tocarTempos(p, 4 + 1 + 4 + 4)
        expect(p.indice.value).toBe(1)
        p.definirLoop(null)
        p.irPara(3)
        expect(p.avancarCompasso()).toBe(false)
        expect(p.tocando.value).toBe(false)
    })

    it('modo microfone só avança via avancarCompasso', () => {
        const p = criarPlayerMusica(musicaPorId('primeiros-passos')!)
        p.modoMicrofone.value = true
        p.iniciar()
        tocarTempos(p, 20)
        expect(p.indice.value).toBe(0)
        p.avancarCompasso()
        expect(p.atual.value.indice).toBe(1)
    })

    it('velocidade muda o bpm efetivo', () => {
        const p = criarPlayerMusica(musicaPorId('primeiros-passos')!)
        p.velocidade.value = 50
        expect(p.bpm.value).toBe(35)
    })
})

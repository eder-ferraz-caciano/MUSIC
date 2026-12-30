import { describe, expect, it } from 'vitest'
import { musicaPorId } from '../../../src/modulos/musicas/musicas.dados'
import {
    criarPlayerMusica,
    novaExecucao,
    percorrer,
    tocouInteira,
    trechoDaSecao,
    velocidadeDaQuery,
} from '../../../src/modulos/musicas/musicas.player'

const musica = musicaPorId('primeiros-passos')!

// Toca até o fim chamando aoTempo como o metrônomo faria
const tocarAteOFim = (p: ReturnType<typeof criarPlayerMusica>) => {
    for (let n = 0; n < 10000 && p.tocando.value; n++) p.aoTempo()
}

describe('regra "tocada inteira" (função pura)', () => {
    it('vale só do 0, avançando de 1 em 1, sem loop, por todos os compassos', () => {
        let e = novaExecucao(0)
        for (let i = 0; i < 3; i++) e = percorrer(e, i, i + 1)
        expect(tocouInteira(e, 4)).toBe(true)
        expect(tocouInteira(e, 5)).toBe(false)
        expect(tocouInteira(percorrer(novaExecucao(1), 1, 2), 2)).toBe(false)
        expect(tocouInteira(percorrer(novaExecucao(0), 0, 2), 2)).toBe(false)
        expect(tocouInteira(null, 1)).toBe(false)
    })
})

describe('player: quando conta como tocada', () => {
    it('do início ao fim conta', () => {
        const p = criarPlayerMusica(musica)
        p.iniciar()
        tocarAteOFim(p)
        expect(p.tocadaInteira()).toBe(true)
    })

    it('pausar e retomar no mesmo ponto continua valendo', () => {
        const p = criarPlayerMusica(musica)
        p.iniciar()
        for (let n = 0; n < musica.compasso * 3; n++) p.aoTempo()
        p.pausar()
        p.iniciar()
        tocarAteOFim(p)
        expect(p.tocadaInteira()).toBe(true)
    })

    it('irPara durante a música invalida', () => {
        const p = criarPlayerMusica(musica)
        p.iniciar()
        p.aoTempo()
        p.irPara(p.plano.length - 2)
        tocarAteOFim(p)
        expect(p.tocadaInteira()).toBe(false)
    })

    it('começar no meio (irPara parado) não conta', () => {
        const p = criarPlayerMusica(musica)
        p.irPara(p.plano.length - 1)
        p.iniciar()
        tocarAteOFim(p)
        expect(p.tocadaInteira()).toBe(false)
    })

    it('loop na música toda, desligado no meio: conta quando a última volta vai do 1º ao último compasso', () => {
        const p = criarPlayerMusica(musica)
        p.definirLoop({ inicio: 0, fim: p.plano.length - 1 })
        p.iniciar()
        for (let n = 0; n < 500; n++) p.aoTempo()
        p.definirLoop(null)
        tocarAteOFim(p)
        expect(p.tocadaInteira()).toBe(true)
        expect(trechoDaSecao(p.plano, 0)).not.toBeNull()
    })

    it('repetir um trecho no meio e seguir até o fim conta; o loop começado no meio não', () => {
        const p = criarPlayerMusica(musica)
        p.iniciar()
        for (let n = 0; n < musica.compasso * 3; n++) p.aoTempo()
        p.definirLoop({ inicio: 2, fim: 4 })
        for (let n = 0; n < 100; n++) p.aoTempo()
        p.definirLoop(null)
        tocarAteOFim(p)
        expect(p.tocadaInteira()).toBe(true)

        const q = criarPlayerMusica(musica)
        q.definirLoop({ inicio: 2, fim: 4 })
        q.iniciar()
        for (let n = 0; n < 100; n++) q.aoTempo()
        q.definirLoop(null)
        tocarAteOFim(q)
        expect(q.tocadaInteira()).toBe(false)
    })

    it('em pausa: voltar um compasso conta; pular adiante não', () => {
        const comPausa = (...saltos: number[]) => {
            const p = criarPlayerMusica(musica)
            p.iniciar()
            for (let n = 0; n < musica.compasso * 4; n++) p.aoTempo()
            p.pausar()
            for (const s of saltos) p.irPara(p.indice.value + s)
            p.iniciar()
            tocarAteOFim(p)
            return p.tocadaInteira()
        }
        expect(comPausa(-1)).toBe(true)
        expect(comPausa(2)).toBe(false)
        // olhar adiante e voltar, sem tocar, não pula nada
        expect(comPausa(3, -3)).toBe(true)
    })

    it('voltar um compasso, ou tocar no atual, continua valendo', () => {
        const p = criarPlayerMusica(musica)
        p.iniciar()
        for (let n = 0; n < musica.compasso * 4; n++) p.aoTempo()
        p.irPara(p.indice.value)
        p.irPara(p.indice.value - 1)
        tocarAteOFim(p)
        expect(p.tocadaInteira()).toBe(true)
    })

    it('tocar no 1º compasso durante a música recomeça e conta', () => {
        const p = criarPlayerMusica(musica)
        p.iniciar()
        for (let n = 0; n < musica.compasso * 4; n++) p.aoTempo()
        p.irPara(0)
        tocarAteOFim(p)
        expect(p.tocadaInteira()).toBe(true)
    })

    it('voltar ao início zera a execução e permite uma nova válida', () => {
        const p = criarPlayerMusica(musica)
        p.irPara(3)
        p.iniciar()
        p.voltarAoInicio()
        p.iniciar()
        tocarAteOFim(p)
        expect(p.tocadaInteira()).toBe(true)
    })

    it('modo microfone: acertando todos em ordem conta; pular um não', () => {
        const p = criarPlayerMusica(musica)
        p.modoMicrofone.value = true
        p.iniciar()
        while (p.avancarCompasso());
        expect(p.tocadaInteira()).toBe(true)

        const q = criarPlayerMusica(musica)
        q.modoMicrofone.value = true
        q.iniciar()
        q.irPara(2)
        while (q.avancarCompasso());
        expect(q.tocadaInteira()).toBe(false)
    })
})

describe('tocar de novo depois do fim', () => {
    it('recomeça do início, mas respeita o compasso escolhido à mão', () => {
        const p = criarPlayerMusica(musicaPorId('primeiros-passos')!)
        const ateOFim = () => {
            while (p.tocando.value) p.aoTempo()
        }
        p.iniciar()
        ateOFim()
        expect(p.indice.value).toBe(p.plano.length - 1)
        p.iniciar()
        expect(p.indice.value).toBe(0)
        ateOFim()
        expect(p.tocadaInteira()).toBe(true)
        p.irPara(3)
        p.iniciar()
        expect(p.indice.value).toBe(3)
    })
})

describe('?velocidade= na rota', () => {
    it('aceita 50, 75 e 100; o resto vira null', () => {
        expect(velocidadeDaQuery('50')).toBe(50)
        expect(velocidadeDaQuery(['75'])).toBe(75)
        expect(velocidadeDaQuery('100')).toBe(100)
        expect(velocidadeDaQuery('60')).toBeNull()
        expect(velocidadeDaQuery(undefined)).toBeNull()
    })
})

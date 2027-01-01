import { existsSync, readFileSync, statSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import {
    extensaoSuportada,
    levasDeCarregamento,
    midiDaNota,
    NOTAS_POR_PASTA,
    notaDoArquivo,
} from '../../src/compartilhado/samples'
import { DESAFINO_CENTS, desafinoDoArquivo, taxaAfinada } from '../../src/compartilhado/samples.afinacao'
import { PECAS_BATERIA, TOQUES_BATERIA } from '../../src/compartilhado/bateria'
import { CREDITOS } from '../../src/modulos/creditos/creditos.dados'

const PASTAS = Object.keys(NOTAS_POR_PASTA) as (keyof typeof NOTAS_POR_PASTA)[]

describe('samples locais', () => {
    it('escolhe Opus quando o navegador toca, senão AAC', () => {
        expect(extensaoSuportada(() => 'probably')).toBe('webm')
        expect(extensaoSuportada(() => '')).toBe('m4a')
    })
    it('converte nomes e números MIDI', () => {
        expect(notaDoArquivo('Cs4')).toBe('C#4')
        expect(midiDaNota('C4')).toBe(60)
        expect(midiDaNota('E2')).toBe(40)
    })
    it.each(PASTAS)('%s: o centro (C3–C5) vem na primeira leva e nada se perde', (pasta) => {
        const { centro, resto } = levasDeCarregamento(pasta, 'webm')
        expect(Object.keys(centro).length).toBeGreaterThan(2)
        expect(Object.keys(centro).every((n) => midiDaNota(n) >= 48 && midiDaNota(n) <= 72)).toBe(true)
        expect(Object.keys(centro).length + Object.keys(resto).length).toBe(NOTAS_POR_PASTA[pasta].length)
    })
    it.each(PASTAS)('%s: todo arquivo existe nos dois formatos', (pasta) => {
        for (const n of NOTAS_POR_PASTA[pasta])
            for (const ext of ['webm', 'm4a'])
                expect(existsSync(`public/samples/${pasta}/${n}.${ext}`), `${pasta}/${n}.${ext}`).toBe(true)
    })
    it.each(['nylon', 'steel', 'electric'] as const)('%s: toda gravação tem o desafino medido', (pasta) => {
        expect(Object.keys(DESAFINO_CENTS[pasta]).sort()).toEqual([...NOTAS_POR_PASTA[pasta]].sort())
    })
    it('a correção desfaz o desafino nos dois sentidos, e o piano não muda', () => {
        expect(desafinoDoArquivo('nylon', 'G2.webm')).toBe(21)
        expect(desafinoDoArquivo('piano', 'A4.m4a')).toBe(0)
        expect(desafinoDoArquivo('bateria', 'bumbo-leve.webm')).toBe(0)
        for (const cents of [-26, 21, 0])
            expect(1200 * Math.log2(taxaAfinada(48000, cents) / 48000) + cents).toBeCloseTo(0, 1)
    })
    it('bateria: cada peça existe leve e forte, nos dois formatos', () => {
        for (const p of PECAS_BATERIA)
            for (const t of TOQUES_BATERIA)
                for (const ext of ['webm', 'm4a'])
                    expect(existsSync(`public/samples/bateria/${p}-${t}.${ext}`), `${p}-${t}.${ext}`).toBe(true)
    })
    it('licença e créditos citam cada banco, e o total fica abaixo de 10 MB', () => {
        const licenca = readFileSync('public/samples/LICENSE-SAMPLES.txt', 'utf8')
        for (const banco of [
            'SalamanderGrandPiano',
            'Discord-SFZ-GM-Bank',
            'karoryfer.black-and-green-guitars',
            'Meta-open-sound',
            'virtuosity_drums',
        ]) {
            expect(licenca).toContain(banco)
            expect(CREDITOS.some((c) => c.linkObra.includes(banco))).toBe(true)
        }
        const total = PASTAS.flatMap((p) =>
            NOTAS_POR_PASTA[p].flatMap((n) =>
                ['webm', 'm4a'].map((e) => statSync(`public/samples/${p}/${n}.${e}`).size),
            ),
        ).reduce((a, b) => a + b, 0)
        expect(total).toBeLessThan(10 * 1024 * 1024)
    })
})

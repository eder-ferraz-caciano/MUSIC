import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
    CHAVES_DA_COPIA,
    gerarCopia,
    lerCopia,
    nomeDaCopia,
    restaurarCopia,
} from '../../src/compartilhado/copia-progresso'

// #region localStorage em memória; `cheio` recusa a chave indicada
const memoria = new Map<string, string>()
let cheio = ''
beforeEach(() => {
    memoria.clear()
    cheio = ''
    vi.stubGlobal('localStorage', {
        getItem: (k: string) => memoria.get(k) ?? null,
        setItem: (k: string, v: string) => {
            if (k === cheio) throw new Error('QuotaExceededError')
            memoria.set(k, v)
        },
        removeItem: (k: string) => void memoria.delete(k),
    })
})
afterEach(() => vi.unstubAllGlobals())
// #endregion

describe('cópia do progresso', () => {
    it('guarda e devolve tudo em outro aparelho, substituindo o que havia lá', () => {
        memoria.set('music-site-username', 'Ana')
        memoria.set('music-site-jornada', '{"xp":120}')
        const arquivo = gerarCopia('2027-01-01')

        memoria.clear()
        memoria.set('music-site-username', 'Outra pessoa')
        memoria.set('music-site-treino', '{"meta":5}')
        memoria.set('roda:evolucao', '[]')
        const copia = lerCopia(arquivo)!
        expect(nomeDaCopia(copia)).toBe('Ana')
        expect(restaurarCopia(copia)).toBe(true)
        expect(Object.fromEntries(memoria)).toEqual({
            'music-site-username': 'Ana',
            'music-site-jornada': '{"xp":120}',
        })
    })

    it.each([
        ['não é JSON', 'oi'],
        ['é de outro app', '{"app":"x","versao":1,"data":"2027-01-01","dados":{"music-site-username":"Ana"}}'],
        ['está vazio', '{"app":"music","versao":1,"data":"2027-01-01","dados":{}}'],
        ['tem dado estragado', '{"app":"music","versao":1,"data":"2027-01-01","dados":{"music-site-jornada":"{xp"}}'],
        ['tem dado nulo', '{"app":"music","versao":1,"data":"2027-01-01","dados":{"music-site-jornada":"null"}}'],
        ['é de versão futura', '{"app":"music","versao":2,"data":"2027-01-01","dados":{"music-site-username":"Ana"}}'],
    ])('recusa arquivo que %s', (_, texto) => expect(lerCopia(texto)).toBeNull())

    it('ignora chaves desconhecidas do arquivo', () => {
        const c = lerCopia(
            '{"app":"music","versao":1,"data":"2027-01-01","dados":{"music-site-username":"Ana","outra":"x"}}',
        )!
        expect(Object.keys(c.dados)).toEqual(['music-site-username'])
    })

    it('navegador cheio: o progresso que havia continua como estava', () => {
        memoria.set('music-site-username', 'Ana')
        memoria.set('music-site-jornada', '{"xp":1}')
        const copia = lerCopia(gerarCopia('2027-01-01'))!
        memoria.set('music-site-username', 'Bia')
        cheio = 'music-site-jornada'
        memoria.set('music-site-treino', '{}')
        memoria.delete('music-site-jornada')
        expect(restaurarCopia(copia)).toBe(false)
        expect(Object.fromEntries(memoria)).toEqual({ 'music-site-username': 'Bia', 'music-site-treino': '{}' })
    })

    it('toda chave do aluno gravada pelo app está na cópia', () => {
        // Do aparelho ou passageiras: não vão para outro lugar
        const FORA = [
            'music-site-latencia-ms',
            'music-site-teste-armazenamento',
            'music-site-restaurada',
            'music-site-boas-vindas',
        ]
        const arquivos = readdirSync('src', { recursive: true, encoding: 'utf8' }).filter((f) => /\.(ts|vue)$/.test(f))
        const usadas = new Set(
            arquivos.flatMap((f) => readFileSync(join('src', f), 'utf8').match(/music-site-[a-z-]+/g) ?? []),
        )
        expect([...usadas].filter((c) => !FORA.includes(c)).sort()).toEqual([...CHAVES_DA_COPIA].sort())
    })
})

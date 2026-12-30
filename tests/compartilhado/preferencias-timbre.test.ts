import { describe, expect, it } from 'vitest'
import { TIMBRES } from '../../src/compartilhado/audio'
import {
    lerPreferencias,
    timbreDoAluno,
    trocarInstrumento,
    type InstrumentoAluno,
} from '../../src/compartilhado/preferencias'

describe('timbre salvo nas preferências', () => {
    it.each(TIMBRES)('%s: grava e volta igual ao recarregar', (timbre) => {
        const instrumento: InstrumentoAluno = timbre === 'nylon' || timbre === 'steel' ? 'violao' : 'guitarra'
        const lido = lerPreferencias(JSON.stringify({ instrumento, timbre }))
        expect(lido.timbre).toBe(timbre)
        expect(timbreDoAluno(lido)).toBe(timbre)
    })
    it('escolha vale em qualquer perfil; inválido ou ausente cai no padrão', () => {
        expect(lerPreferencias(JSON.stringify({ timbre: 'banjo' })).timbre).toBeUndefined()
        expect(timbreDoAluno({ instrumento: 'guitarra', timbre: 'steel' })).toBe('steel')
        expect(timbreDoAluno({ instrumento: 'guitarra' })).toBe('electric')
        expect(timbreDoAluno({ instrumento: 'violao' })).toBe('steel')
    })
})

describe('alternar violão e guitarra', () => {
    it('devolve o som escolhido em cada instrumento', () => {
        const inicio = { instrumento: 'violao', timbre: 'nylon' } as const
        const guitarra = trocarInstrumento(inicio, 'guitarra')
        expect(timbreDoAluno(guitarra)).toBe('electric')
        expect(timbreDoAluno(trocarInstrumento(guitarra, 'violao'))).toBe('nylon')
    })
    it('piano e som que já é do novo instrumento ficam', () => {
        expect(trocarInstrumento({ instrumento: 'violao', timbre: 'piano' }, 'guitarra').timbre).toBe('piano')
        expect(trocarInstrumento({ instrumento: 'violao', timbre: 'dist' }, 'guitarra').timbre).toBe('dist')
        expect(trocarInstrumento({ instrumento: 'violao', timbre: 'dist' }, 'violao').timbre).toBe('dist')
    })
})

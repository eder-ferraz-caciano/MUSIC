import { describe, expect, it } from 'vitest'
import { TIMBRES } from '../../src/compartilhado/audio'
import { lerPreferencias, timbreDoAluno, type InstrumentoAluno } from '../../src/compartilhado/preferencias'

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

import { expect, it } from 'vitest'
import { lerJornada, progressoNivel } from '../../../src/compartilhado/jornada/jornada'

it('XP absurdo no arquivo salvo não trava a conta do nível', () => {
    const { xp } = lerJornada('{"versao":1,"xp":1e300}')
    expect(xp).toBe(10_000_000)
    expect(progressoNivel(xp).nivel).toBeGreaterThan(1)
    expect(lerJornada('{"versao":1,"xp":150}').xp).toBe(150)
})

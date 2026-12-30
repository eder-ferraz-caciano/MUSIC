import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, expect, it } from 'vitest'
import { usePreferencias } from '../../src/compartilhado/preferencias.estado'

// #region O que a pessoa estuda: cordas, teclado ou vozes
beforeEach(() => setActivePinia(createPinia()))

it('voltar do curso para o violão troca o piano pelo som do violão', () => {
    const p = usePreferencias()
    p.escolherTimbre('piano')
    p.definirEstudo('vozes')
    expect(p.curso).toBe('vozes')
    p.definirEstudo('violao')
    expect([p.curso, p.instrumento, p.timbreDasLicoes]).toEqual([undefined, 'violao', 'steel'])
})

it('piano escolhido por quem toca violão continua ao trocar de instrumento', () => {
    const p = usePreferencias()
    p.escolherTimbre('piano')
    p.definirEstudo('guitarra')
    expect(p.timbreDasLicoes).toBe('piano')
})
// #endregion

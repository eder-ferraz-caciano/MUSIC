import { createPinia, setActivePinia } from 'pinia'
import { expect, it } from 'vitest'
import { createSSRApp } from 'vue'
import { audio } from '../../src/compartilhado/audio'
import { usePreferencias } from '../../src/compartilhado/preferencias.estado'
import { useTimbreDaTela } from '../../src/compartilhado/timbre'

it('página aberta direto na lição mantém o som da tela quando as preferências chegam depois', () => {
    const pinia = createPinia()
    setActivePinia(pinia)
    createSSRApp({})
        .use(pinia)
        .runWithContext(() => {
            useTimbreDaTela('piano')
            usePreferencias()
        })
    expect(audio.timbreAtual.value).toBe('piano')
})

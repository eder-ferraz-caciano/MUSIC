import { defineStore } from 'pinia'
import { ref, watch } from 'vue'
import { formatarAcidentes } from './teoria/grafia'
import { CHAVE_PREFERENCIAS, lerPreferencias, rotuloNota, type Preferencias } from './preferencias'

export { rotuloNota, type Notacao, type Preferencias } from './preferencias'

// #region Leitura/escrita tolerante (sem localStorage não quebra)

const ler = (): string | null => {
    try {
        return localStorage.getItem(CHAVE_PREFERENCIAS)
    } catch {
        return null
    }
}

const gravar = (p: Preferencias) => {
    try {
        localStorage.setItem(CHAVE_PREFERENCIAS, JSON.stringify(p))
    } catch {
        /* armazenamento indisponível: só não persiste */
    }
}

// #endregion

// #region Store de preferências (canhoto e notação)

export const usePreferencias = defineStore('preferencias', () => {
    const inicial = lerPreferencias(ler())
    const canhoto = ref(inicial.canhoto)
    const notacao = ref(inicial.notacao)

    watch([canhoto, notacao], () => gravar({ canhoto: canhoto.value, notacao: notacao.value }))

    /** Rótulo da nota (ou cifra) na notação atual, com acidentes em ♯/♭. */
    const rotulo = (nome: string) => rotuloNota(formatarAcidentes(nome), notacao.value)

    return { canhoto, notacao, rotulo }
})

// #endregion

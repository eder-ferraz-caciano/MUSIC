import { defineStore } from 'pinia'
import { ref, watch } from 'vue'
import { gravarJson, lerTexto } from './armazenamento'
import { formatarAcidentes } from './teoria/grafia'
import { CHAVE_PREFERENCIAS, lerPreferencias, rotuloNota } from './preferencias'

export { rotuloNota, type Notacao, type Preferencias } from './preferencias'

// #region Store de preferências (canhoto e notação)

export const usePreferencias = defineStore('preferencias', () => {
    const inicial = lerPreferencias(lerTexto(CHAVE_PREFERENCIAS))
    const canhoto = ref(inicial.canhoto)
    const notacao = ref(inicial.notacao)

    watch([canhoto, notacao], () => gravarJson(CHAVE_PREFERENCIAS, { canhoto: canhoto.value, notacao: notacao.value }))

    /** Rótulo da nota (ou cifra) na notação atual, com acidentes em ♯/♭. */
    const rotulo = (nome: string) => rotuloNota(formatarAcidentes(nome), notacao.value)

    return { canhoto, notacao, rotulo }
})

// #endregion

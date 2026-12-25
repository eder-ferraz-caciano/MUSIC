import { defineStore } from 'pinia'
import { computed, ref, watch } from 'vue'
import { gravarJson, lerTexto } from './armazenamento'
import type { Timbre } from './audio'
import { formatarAcidentes } from './teoria/grafia'
import { CHAVE_PREFERENCIAS, lerPreferencias, NOME_INSTRUMENTO, rotuloNota } from './preferencias'

export { NOME_INSTRUMENTO, rotuloNota, type InstrumentoAluno, type Notacao, type Preferencias } from './preferencias'

// #region Store de preferências (canhoto e notação)

export const usePreferencias = defineStore('preferencias', () => {
    const inicial = lerPreferencias(lerTexto(CHAVE_PREFERENCIAS))
    const canhoto = ref(inicial.canhoto)
    const notacao = ref(inicial.notacao)
    const instrumento = ref(inicial.instrumento)

    watch([canhoto, notacao, instrumento], () =>
        gravarJson(CHAVE_PREFERENCIAS, {
            canhoto: canhoto.value,
            notacao: notacao.value,
            instrumento: instrumento.value,
        }),
    )

    /** Rótulo da nota (ou cifra) na notação atual, com acidentes em ♯/♭. */
    const rotulo = (nome: string) => rotuloNota(formatarAcidentes(nome), notacao.value)

    /** Textos do instrumento escolhido: "o violão" / "a guitarra" e o nome com maiúscula. */
    const textoInstrumento = computed(() => {
        const n = NOME_INSTRUMENTO[instrumento.value]
        return {
            comArtigo: `${n.artigo} ${n.nome}`,
            nome: n.nome,
            Nome: n.nome.charAt(0).toUpperCase() + n.nome.slice(1),
        }
    })

    /** Timbre das lições: aço para violão, elétrica limpa para guitarra. */
    const timbreDasLicoes = computed<Timbre>(() => (instrumento.value === 'guitarra' ? 'electric' : 'steel'))

    return { canhoto, notacao, instrumento, textoInstrumento, timbreDasLicoes, rotulo }
})

// #endregion

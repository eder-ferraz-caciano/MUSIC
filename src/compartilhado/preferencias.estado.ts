import { defineStore } from 'pinia'
import { computed, ref, watch } from 'vue'
import { gravarJson, lerTexto } from './armazenamento'
import type { IdCurso } from './aprendizados/aprendizados'
import { audio, type Timbre } from './audio'
import { formatarAcidentes } from './teoria/grafia'
import {
    CHAVE_PREFERENCIAS,
    type InstrumentoAluno,
    lerPreferencias,
    NOME_INSTRUMENTO,
    notarAcordes,
    rotuloNota,
    timbreDoAluno,
    trocarInstrumento,
} from './preferencias'

export { NOME_INSTRUMENTO, rotuloNota, type InstrumentoAluno, type Notacao, type Preferencias } from './preferencias'

// #region Store de preferências (canhoto e notação)

export const usePreferencias = defineStore('preferencias', () => {
    const inicial = lerPreferencias(lerTexto(CHAVE_PREFERENCIAS))
    const canhoto = ref(inicial.canhoto)
    const notacao = ref(inicial.notacao)
    const instrumento = ref(inicial.instrumento)
    const timbre = ref<Timbre | undefined>(inicial.timbre)
    const outroTimbre = ref<Timbre | undefined>(inicial.outroTimbre)

    const curso = ref<IdCurso | undefined>(inicial.curso)

    watch([canhoto, notacao, instrumento, timbre, outroTimbre, curso], () =>
        gravarJson(CHAVE_PREFERENCIAS, {
            canhoto: canhoto.value,
            notacao: notacao.value,
            instrumento: instrumento.value,
            timbre: timbre.value,
            outroTimbre: outroTimbre.value,
            curso: curso.value,
        }),
    )

    /** Rótulo da nota (ou cifra) na notação atual, com acidentes em ♯/♭. */
    const rotulo = (nome: string) => rotuloNota(formatarAcidentes(nome), notacao.value)
    /** Texto com acordes marcados ("{Em}") na notação escolhida. */
    const notar = (texto: string) => notarAcordes(texto, notacao.value)

    /** Textos do instrumento escolhido: "o violão" / "a guitarra" e o nome com maiúscula. */
    const textoInstrumento = computed(() => {
        const n = NOME_INSTRUMENTO[instrumento.value]
        return {
            comArtigo: `${n.artigo} ${n.nome}`,
            nome: n.nome,
            Nome: n.nome.charAt(0).toUpperCase() + n.nome.slice(1),
        }
    })

    /** Troca o instrumento do aluno; o som escolhido em cada um volta ao alternar (piano fica). */
    const definirInstrumento = (novo: InstrumentoAluno) => {
        const p = trocarInstrumento(
            { instrumento: instrumento.value, timbre: timbre.value, outroTimbre: outroTimbre.value },
            novo,
        )
        instrumento.value = p.instrumento
        timbre.value = p.timbre
        outroTimbre.value = p.outroTimbre
    }

    /** O que a pessoa estuda: um curso (teclado, vozes) ou o instrumento de cordas. */
    const definirEstudo = (novo: InstrumentoAluno | IdCurso) => {
        if (novo === 'teclado' || novo === 'vozes') return void (curso.value = novo)
        // O piano veio com o curso: de volta às cordas, vale o som do instrumento
        if (curso.value && timbre.value === 'piano') timbre.value = undefined
        curso.value = undefined
        definirInstrumento(novo)
    }

    /** Timbre das lições: o escolhido pelo aluno, se combina com o instrumento. */
    const timbreDasLicoes = computed<Timbre>(() =>
        timbreDoAluno({ instrumento: instrumento.value, timbre: timbre.value }),
    )
    // O som segue o timbre salvo desde o carregamento da página
    watch(timbreDasLicoes, (t) => audio.definirTimbre(t), { immediate: true })

    /** O aluno escolheu um som (Ajustes ou seletor da tela): grava, aplica já e vence a troca da tela. */
    const escolherTimbre = (t: Timbre) => {
        timbre.value = t
        audio.definirTimbre(t)
    }

    return {
        canhoto,
        notacao,
        instrumento,
        timbre,
        textoInstrumento,
        timbreDasLicoes,
        curso,
        definirInstrumento,
        definirEstudo,
        escolherTimbre,
        rotulo,
        notar,
    }
})

// #endregion

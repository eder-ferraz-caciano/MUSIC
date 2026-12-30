import { defineStore } from 'pinia'
import { ref } from 'vue'
import { gravarJson, lerTexto, ouvirChave } from '../armazenamento'
import { useJornada } from '../jornada/jornada.estado'
import type { Extensao, Naipe } from '../teoria'
import {
    CURSOS,
    rotaDaAula,
    lerAprendizados,
    mesclarAprendizados,
    proximaPorFazer,
    type Aula,
    type IdCurso,
} from './aprendizados'

export const CHAVE_APRENDIZADOS = 'music-site-aprendizados'
/** XP de cada aula concluída, só na primeira vez. */
const XP_AULA = 20

// #region Store de Teclado e Vozes (salva no navegador)

export const useAprendizados = defineStore('aprendizados', () => {
    const dados = ref(lerAprendizados(lerTexto(CHAVE_APRENDIZADOS)))

    const salvar = () => {
        dados.value = mesclarAprendizados(lerAprendizados(lerTexto(CHAVE_APRENDIZADOS)), dados.value)
        gravarJson(CHAVE_APRENDIZADOS, dados.value)
    }
    ouvirChave(CHAVE_APRENDIZADOS, (novo) => {
        // A outra aba acabou de gravar: a voz dela é a mais recente
        dados.value = mesclarAprendizados(dados.value, lerAprendizados(novo))
    })

    const concluida = (curso: IdCurso, aula: string) => dados.value.concluidas[curso].includes(aula)
    const totalConcluidas = (curso: IdCurso) => dados.value.concluidas[curso].length
    const cursoConcluido = (curso: IdCurso) => totalConcluidas(curso) === CURSOS[curso].aulas.length
    /** Primeira aula por fazer; undefined com o curso completo. */
    const proximaAula = (curso: IdCurso): Aula | undefined =>
        proximaPorFazer(curso, dados.value.concluidas[curso], dados.value.inicio[curso])

    /** Onde continuar o curso: a próxima aula ou, com tudo feito, o começo. */
    const rotaContinuar = (curso: IdCurso): string => {
        const proxima = proximaAula(curso)
        return proxima ? rotaDaAula(curso, proxima.id) : CURSOS[curso].rota
    }

    /** Marca a aula e conta o dia de prática. */
    const concluirAula = (curso: IdCurso, aula: string) => {
        if (!concluida(curso, aula)) dados.value.concluidas[curso].push(aula)
        salvar()
        useJornada().concluirPasso(`${curso}:${aula}`, XP_AULA)
    }

    const comecarEm = (curso: IdCurso, aula: string) => {
        dados.value.inicio[curso] = aula
        salvar()
    }
    const definirNaipe = (naipe: Naipe) => {
        dados.value.voz.naipe = naipe
        salvar()
    }
    const definirExtensao = (extensao: Extensao) => {
        dados.value.voz.extensao = extensao
        salvar()
    }

    return {
        dados,
        concluida,
        totalConcluidas,
        cursoConcluido,
        proximaAula,
        rotaContinuar,
        concluirAula,
        comecarEm,
        definirNaipe,
        definirExtensao,
    }
})

// #endregion

import { computed, ref, watch, type Ref } from 'vue'
import { useTocadorVozes } from '../../../compartilhado/melodias/useTocadorVozes'
import type { NotaMelodia } from '../../../compartilhado/melodias/melodias.tipos'
import { useEstatisticasTreino } from '../../../compartilhado/treino/estatisticas.estado'
import { mod12 } from '../../../compartilhado/teoria'
import { useAfinador } from '../../../compartilhado/useAfinador'
import { criarDetectorNotas } from './detector-notas'
import type { MarcasTeclado } from '../../../componentes/TecladoPiano.tipos'

// #region Melodia guiada: mostra a próxima tecla e espera; ou toca sozinha para ouvir

export function useMelodiaGuiada(notas: Ref<readonly NotaMelodia[]>, bpm: Ref<number>) {
    const estatisticas = useEstatisticasTreino()
    const posicao = ref(0)
    const erros = ref(0)
    const errada = ref<number | null>(null)
    const tocador = useTocadorVozes({ bpm })
    const total = computed(() => notas.value.length)
    const terminou = computed(() => posicao.value >= total.value)
    /** Nota da vez: a que soa, quando o app toca, ou a que o aluno deve tocar. */
    const indice = computed(() => (tocador.tocando.value ? (tocador.indices.value[0] ?? 0) : posicao.value))

    const recomecar = () => {
        tocador.parar()
        posicao.value = erros.value = 0
        errada.value = null
    }
    watch(notas, recomecar)

    /** Nota certa na tecla ou no microfone: também conta para a meta do dia. */
    const avancar = () => {
        errada.value = null
        posicao.value++
        estatisticas.registrarNota()
    }
    /** Tecla tocada na tela: precisa ser a nota na oitava certa. */
    const tocarTecla = (midi: number) => {
        if (terminou.value) return
        if (tocador.tocando.value) tocador.parar()
        if (midi === notas.value[posicao.value]!.midi) return avancar()
        // Repetir a nota que acabou de acertar não é erro
        if (midi === notas.value[posicao.value - 1]?.midi) return
        // Cada nota conta um erro só, por mais teclas que a pessoa tente
        if (errada.value === null) erros.value++
        errada.value = midi
    }

    const ouvir = () => (tocador.tocando.value ? tocador.parar() : void tocador.tocar([notas.value]))

    const marcas = computed<MarcasTeclado>(() => {
        const nota = notas.value[indice.value]
        const m: Record<number, MarcasTeclado[number]> = {}
        if (errada.value !== null && !tocador.tocando.value) m[errada.value] = { tom: 'erro' }
        if (nota?.midi != null) m[nota.midi] = { tom: tocador.tocando.value ? 'soando' : 'alvo', dedo: nota.dedo }
        return m
    })

    // Teclado de verdade pelo microfone: vale em qualquer oitava; nota errada só não avança
    const mic = useAfinador()
    const detectar = criarDetectorNotas()
    watch([mic.leitura, mic.nivel], ([leitura, nivel]) => {
        const pc = detectar({ midi: leitura?.midi ?? null, nivel, agora: performance.now() })
        if (pc === null || terminou.value || tocador.tocando.value) return
        if (pc === mod12(notas.value[posicao.value]!.midi ?? -1)) avancar()
    })

    return {
        posicao,
        erros,
        total,
        terminou,
        indice,
        marcas,
        tocando: tocador.tocando,
        mic,
        tocarTecla,
        ouvir,
        recomecar,
    }
}

// #endregion

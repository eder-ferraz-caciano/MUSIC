import { ref, watch } from 'vue'
import { chordById } from '../dicionario/dados/acordes'
import { useReconhecimentoAcorde } from '../praticar/reconhecer/useReconhecimentoAcorde'
import { ContadorTrocasMic, type LadoTroca } from './troca-microfone'

// #region Microfone escuta os dois acordes do par e chama `aoContar` a cada troca real
export function useTrocaPeloMicrofone(de: () => string, para: () => string, aoContar: () => void) {
    const { estado, resultado, iniciar, parar, verificarAlvo } = useReconhecimentoAcorde()
    const ligado = ref(false)
    const contador = new ContadorTrocasMic()
    /** Lado que está soando agora (para mostrar na tela). */
    const soando = ref<LadoTroca | null>(null)

    const lado = (): LadoTroca | null => {
        // Só dois acordes possíveis: dois quadros iguais bastam (o contador ainda confirma no seguinte)
        if (!resultado.value?.melhor || resultado.value.repeticoes < 2) return null
        if (verificarAlvo(chordById[de()]?.name ?? de())?.acertou) return 'de'
        if (verificarAlvo(chordById[para()]?.name ?? para())?.acertou) return 'para'
        return null
    }

    watch(resultado, () => {
        if (!ligado.value) return
        soando.value = lado()
        if (contador.ouvir(soando.value, performance.now())) aoContar()
    })

    async function alternar() {
        if (ligado.value) {
            parar()
            ligado.value = false
            return
        }
        await iniciar()
        ligado.value = estado.value === 'ouvindo'
    }

    return { ligado, estado, soando, alternar, zerar: () => contador.zerar() }
}
// #endregion

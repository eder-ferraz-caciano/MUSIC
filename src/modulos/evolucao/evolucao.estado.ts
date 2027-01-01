import { ref } from 'vue'
import { gravarJson, lerTexto, ouvirChave } from '../../compartilhado/armazenamento'
import { dataLocal } from '../../compartilhado/treino/sequencia'
import { registrar, type Medicao, type TipoMedicao } from './evolucao'

// #region Histórico salvo no aparelho (uma lista; telas leem e acrescentam)
const CHAVE = 'music-site-evolucao'

function ler(texto = lerTexto(CHAVE)): Medicao[] {
    try {
        const v: unknown = JSON.parse(texto ?? '[]')
        return Array.isArray(v)
            ? v.filter(
                  (m): m is Medicao =>
                      typeof m?.data === 'string' && typeof m?.chave === 'string' && Number.isFinite(m?.valor),
              )
            : []
    } catch {
        return []
    }
}

const historico = ref<Medicao[]>(ler())
// Outra aba mediu algo: mostra aqui também
ouvirChave(CHAVE, (novo) => (historico.value = ler(novo)))

export function useEvolucao() {
    const medir = (tipo: TipoMedicao, chave: string, valor: number) => {
        // Parte do que está salvo: outra aba pode ter medido depois
        const salvo = lerTexto(CHAVE) === null ? historico.value : ler()
        historico.value = registrar(salvo, { data: dataLocal(new Date()), tipo, chave, valor })
        gravarJson(CHAVE, historico.value)
    }
    return { historico, medir }
}
// #endregion

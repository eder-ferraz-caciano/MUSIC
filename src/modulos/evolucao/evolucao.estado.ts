import { ref } from 'vue'
import { gravarJson, lerTexto } from '../../compartilhado/armazenamento'
import { dataLocal } from '../../compartilhado/treino/sequencia'
import { registrar, type Medicao, type TipoMedicao } from './evolucao'

// #region Histórico salvo no aparelho (uma lista; telas leem e acrescentam)
const CHAVE = 'music-site-evolucao'

function ler(): Medicao[] {
    try {
        const v: unknown = JSON.parse(lerTexto(CHAVE) ?? '[]')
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

export function useEvolucao() {
    const medir = (tipo: TipoMedicao, chave: string, valor: number) => {
        historico.value = registrar(historico.value, { data: dataLocal(new Date()), tipo, chave, valor })
        gravarJson(CHAVE, historico.value)
    }
    return { historico, medir }
}
// #endregion

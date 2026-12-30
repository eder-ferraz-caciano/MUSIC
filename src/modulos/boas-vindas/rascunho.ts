import { armazemDaAba } from '../../compartilhado/armazenamento'
import { OPCOES_EXPERIENCIA, OPCOES_INSTRUMENTO, type RespostasDiagnostico } from './diagnostico'

// #region Rascunho das boas-vindas: vive só até fechar a aba
const CHAVE = 'music-site-boas-vindas'

export type Rascunho = RespostasDiagnostico & { nome: string }

/** Valida o texto salvo; null se faltar algo ou estiver estragado. */
export function interpretarRascunho(texto: string | null): Rascunho | null {
    try {
        const r = JSON.parse(texto ?? 'null') as Partial<Rascunho> | null
        const instrumento = OPCOES_INSTRUMENTO.find((o) => o.valor === r?.instrumento)?.valor
        const experiencia = OPCOES_EXPERIENCIA.find((o) => o.valor === r?.experiencia)?.valor
        if (!instrumento || !experiencia || typeof r?.nome !== 'string') return null
        return { nome: r.nome, instrumento, experiencia }
    } catch {
        return null
    }
}

export const lerRascunho = () => interpretarRascunho(armazemDaAba.ler(CHAVE))
export const gravarRascunho = (r: Rascunho) => armazemDaAba.gravar(CHAVE, JSON.stringify(r))
export const apagarRascunho = () => armazemDaAba.gravar(CHAVE, null)
// #endregion

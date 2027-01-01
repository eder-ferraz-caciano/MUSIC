import { apagarChave, gravarTexto, lerTexto, ouvirChave } from './armazenamento'

// #region Cópia do progresso em arquivo: troca de aparelho ou limpeza do navegador, sem conta

/** O que é do aluno. A latência fica de fora: é do aparelho (fone, caixa), não da pessoa. */
export const CHAVES_DA_COPIA = [
    'music-site-username',
    'music-site-progress',
    'music-site-jornada',
    'music-site-treino',
    'music-site-evolucao',
    'music-site-aprendizados',
    'music-site-preferencias',
    'music-site-minha-progressao',
    'music-site-banda',
] as const
type ChaveDaCopia = (typeof CHAVES_DA_COPIA)[number]

const CHAVE_NOME: ChaveDaCopia = 'music-site-username'
/** Aviso passageiro para as outras abas abertas. */
const CHAVE_AVISO = 'music-site-restaurada'
const VERSAO = 1
/** Folga larga: o progresso de anos cabe em poucas centenas de KB. */
export const TAMANHO_MAX_COPIA = 2_000_000

export interface CopiaProgresso {
    app: 'music'
    versao: number
    /** AAAA-MM-DD em que foi guardada. */
    data: string
    dados: Partial<Record<ChaveDaCopia, string>>
}

/** Texto do arquivo com tudo o que este aparelho guarda do aluno. */
export function gerarCopia(data: string): string {
    const dados: CopiaProgresso['dados'] = {}
    for (const chave of CHAVES_DA_COPIA) {
        const texto = lerTexto(chave)
        if (texto !== null) dados[chave] = texto
    }
    return JSON.stringify({ app: 'music', versao: VERSAO, data, dados } satisfies CopiaProgresso)
}

const ehObjeto = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v)

/** Fora o nome, todo valor guardado é JSON: o que não abre seria descartado e apagaria o progresso. */
function valorValido(chave: ChaveDaCopia, v: unknown): v is string {
    if (typeof v !== 'string') return false
    if (chave === CHAVE_NOME) return true
    try {
        const valor: unknown = JSON.parse(v)
        return !!valor && typeof valor === 'object'
    } catch {
        return false
    }
}

/** Lê o arquivo; null se não é uma cópia do Music ou se algum dado veio estragado. */
export function lerCopia(texto: string): CopiaProgresso | null {
    if (texto.length > TAMANHO_MAX_COPIA) return null
    try {
        const o: unknown = JSON.parse(texto)
        if (!ehObjeto(o) || o.app !== 'music' || o.versao !== VERSAO || !ehObjeto(o.dados)) return null
        if (typeof o.data !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(o.data)) return null
        const dados: CopiaProgresso['dados'] = {}
        for (const chave of CHAVES_DA_COPIA) {
            const v = o.dados[chave]
            if (v === undefined) continue
            if (!valorValido(chave, v)) return null
            dados[chave] = v
        }
        return Object.keys(dados).length ? { app: 'music', versao: VERSAO, data: o.data, dados } : null
    } catch {
        return null
    }
}

/** Nome de quem guardou a cópia ('' se ela não tem nome). */
export const nomeDaCopia = (c: CopiaProgresso): string => c.dados[CHAVE_NOME]?.trim() ?? ''

/** Troca o progresso do aparelho pelo da cópia; se não couber, deixa tudo como estava e devolve false. */
export function restaurarCopia(c: CopiaProgresso): boolean {
    const antes = CHAVES_DA_COPIA.map((chave) => [chave, lerTexto(chave)] as const)
    const por = (chave: ChaveDaCopia, v: string | null | undefined) =>
        v == null ? apagarChave(chave) : gravarTexto(chave, v)
    if (CHAVES_DA_COPIA.every((chave) => por(chave, c.dados[chave]))) {
        // Grava e apaga: o evento basta para as outras abas
        gravarTexto(CHAVE_AVISO, c.data)
        apagarChave(CHAVE_AVISO)
        return true
    }
    for (const [chave] of antes) apagarChave(chave)
    for (const [chave, v] of antes) por(chave, v)
    return false
}

/** Outra aba restaurou uma cópia: esta ainda tem o progresso antigo na memória e o misturaria ao novo. */
export const aoRestaurarEmOutraAba = (recarregar: () => void) =>
    ouvirChave(CHAVE_AVISO, (novo) => novo !== null && recarregar())

// #endregion

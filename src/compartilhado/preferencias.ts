import type { Timbre } from './audio'

// #region Tipos e rótulos de notação (lógica pura, sem Vue)

/** Notação dos nomes de nota: cifra (C) ou solfejo (Dó). */
export type Notacao = 'letras' | 'solfejo'

/** Instrumento do aluno: muda textos, plano e repertório. */
export type InstrumentoAluno = 'violao' | 'guitarra'

/** Preferências do usuário guardadas no navegador. */
export interface Preferencias {
    canhoto: boolean
    notacao: Notacao
    instrumento: InstrumentoAluno
    /** Timbre escolhido (nas boas-vindas ou nos ajustes); ausente = padrão do instrumento. */
    timbre?: Timbre
}

export const PREFERENCIAS_PADRAO: Preferencias = { canhoto: false, notacao: 'letras', instrumento: 'violao' }

/** Nome do instrumento para textos ("Afinar o violão" / "Afinar a guitarra"). */
export const NOME_INSTRUMENTO: Record<InstrumentoAluno, { artigo: string; nome: string }> = {
    violao: { artigo: 'o', nome: 'violão' },
    guitarra: { artigo: 'a', nome: 'guitarra' },
}

export const CHAVE_PREFERENCIAS = 'music-site-preferencias'

/** Letra da cifra -> sílaba do solfejo. */
const SOLFEJO: Record<string, string> = { C: 'Dó', D: 'Ré', E: 'Mi', F: 'Fá', G: 'Sol', A: 'Lá', B: 'Si' }

/**
 * Converte o nome (ou cifra, ex. "C#m7") para a notação escolhida,
 * trocando só a letra inicial e mantendo acidente e sufixo.
 */
export function rotuloNota(nome: string, notacao: Notacao): string {
    if (notacao === 'letras') return nome
    const silaba = SOLFEJO[nome.charAt(0)]
    return silaba ? silaba + nome.slice(1) : nome
}

/** Lê as preferências salvas, tolerando JSON inválido ou campos ruins. */
export function lerPreferencias(bruto: string | null): Preferencias {
    const p = { ...PREFERENCIAS_PADRAO }
    try {
        const o: unknown = JSON.parse(bruto ?? '{}')
        if (!o || typeof o !== 'object') return p
        const r = o as Record<string, unknown>
        if (typeof r.canhoto === 'boolean') p.canhoto = r.canhoto
        if (r.notacao === 'letras' || r.notacao === 'solfejo') p.notacao = r.notacao
        if (r.instrumento === 'violao' || r.instrumento === 'guitarra') p.instrumento = r.instrumento
        if (r.timbre === 'nylon' || r.timbre === 'steel' || r.timbre === 'electric' || r.timbre === 'dist')
            p.timbre = r.timbre
    } catch {
        /* mantém o padrão */
    }
    return p
}

/** Timbre das lições: o escolhido, se combina com o instrumento; senão aço (violão) ou elétrica (guitarra). */
export function timbreDoAluno(p: Pick<Preferencias, 'instrumento' | 'timbre'>): Timbre {
    const doViolao = p.timbre === 'nylon' || p.timbre === 'steel'
    if (p.timbre && (p.instrumento === 'violao') === doViolao) return p.timbre
    return p.instrumento === 'guitarra' ? 'electric' : 'steel'
}

// #endregion

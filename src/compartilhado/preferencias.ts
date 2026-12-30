import type { IdCurso } from './aprendizados/aprendizados'
import type { Timbre } from './audio'
import { formatarAcidentes } from './teoria/grafia'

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
    /** Som que o aluno usava no outro instrumento, para voltar igual ao alternar. */
    outroTimbre?: Timbre
    /** Curso que a pessoa estuda no lugar do violão ou da guitarra; ausente = instrumento de cordas. */
    curso?: IdCurso
}

const DO_INSTRUMENTO: Record<InstrumentoAluno, readonly Timbre[]> = {
    violao: ['nylon', 'steel'],
    guitarra: ['electric', 'dist'],
}

const ehTimbre = (t: unknown): t is Timbre =>
    t === 'piano' ||
    Object.values(DO_INSTRUMENTO)
        .flat()
        .includes(t as Timbre)

/** Alterna violão ↔ guitarra: o som acompanha, e o escolhido em cada um fica guardado. */
export function trocarInstrumento<P extends Pick<Preferencias, 'instrumento' | 'timbre' | 'outroTimbre'>>(
    p: P,
    novo: InstrumentoAluno,
): Pick<Preferencias, 'instrumento' | 'timbre' | 'outroTimbre'> {
    const { instrumento, timbre, outroTimbre } = p
    // Piano, ou um som que já é do novo instrumento, fica como está
    const fica = novo === instrumento || timbre === 'piano' || (timbre && DO_INSTRUMENTO[novo].includes(timbre))
    return fica
        ? { instrumento: novo, timbre, outroTimbre }
        : { instrumento: novo, timbre: outroTimbre, outroTimbre: timbre }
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
 * trocando a letra inicial (e a do baixo, em "G/B") e mantendo acidente e sufixo.
 */
export function rotuloNota(nome: string, notacao: Notacao): string {
    if (notacao === 'letras') return nome
    // Baixo da inversão também: "G/B" → "Sol/Si"
    return nome.replace(/(^|\/)([A-G])/g, (_, ini: string, letra: string) => ini + SOLFEJO[letra]!)
}

/** "Sol maior ({G})", "Mi power ({E5})": nome por extenso seguido da própria cifra. */
const NOME_E_CIFRA = /((?:Dó|Ré|Mi|Fá|Sol|Lá|Si)(?: (?:[Mm]aior|[Mm]enor|power))?) \(\{[^}]+\}\)/g

/**
 * Escreve os acordes marcados num texto ("Troca {Em} → {G}") na notação do aluno.
 * Em solfejo, a cifra entre parênteses depois do nome ("Sol maior ({G})") sai: repetiria o nome.
 */
export function notarAcordes(texto: string, notacao: Notacao): string {
    const base = notacao === 'solfejo' ? texto.replace(NOME_E_CIFRA, '$1') : texto
    return base.replace(/\{([^}]+)\}/g, (_, acorde: string) => rotuloNota(formatarAcidentes(acorde), notacao))
}

/** Nota natural com os dois nomes, o do aluno primeiro: "C (Dó)" ou "Dó (C)". */
export function nomeDuplo(nota: string, notacao: Notacao): string {
    const outra = notacao === 'letras' ? 'solfejo' : 'letras'
    return `${rotuloNota(nota, notacao)} (${rotuloNota(nota, outra)})`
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
        if (r.curso === 'teclado' || r.curso === 'vozes') p.curso = r.curso
        if (ehTimbre(r.timbre)) p.timbre = r.timbre
        if (ehTimbre(r.outroTimbre)) p.outroTimbre = r.outroTimbre
    } catch {
        /* mantém o padrão */
    }
    return p
}

/** Timbre das lições: o que o aluno escolheu (qualquer um, inclusive violão no perfil guitarra); senão o padrão do instrumento. */
export function timbreDoAluno(p: Pick<Preferencias, 'instrumento' | 'timbre'>): Timbre {
    return p.timbre ?? (p.instrumento === 'guitarra' ? 'electric' : 'steel')
}

// #endregion

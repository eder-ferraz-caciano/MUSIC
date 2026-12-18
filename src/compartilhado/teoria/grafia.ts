import { parseNota } from './transposicao'
import { noteName } from './notas'

// #region Grafia de acidentes: exibição (♯/♭) e chave de busca (# / b, enarmônicos)

/** Nota (letra + acidente ASCII) no início ou depois de "/"; o "b" só conta logo após a letra. */
const NOTA_ASCII = /(^|\/)([A-G])(#|b)/g

/** Formata acidentes para exibição: "C#m7b5" → "C♯m7♭5", "Bb/F#" → "B♭/F♯". */
export function formatarAcidentes(nome: string): string {
    return nome
        .replace(NOTA_ASCII, (_, ini: string, letra: string, ac: string) => `${ini}${letra}${ac === '#' ? '♯' : '♭'}`)
        .replace(/#/g, '♯')
        .replace(/b(?=\d)/g, '♭')
}

/** Nota no início ou depois de "/" (qualquer caixa, já com # ou b). */
const NOTA_BUSCA = /(^|\/)([a-g])(#|b)/gi

/**
 * Chave para comparar buscas: minúscula, acidentes em ASCII e notas com acidente
 * reescritas no sustenido equivalente ("Gb" e "F♯" → "f#"). Aplicar à consulta e aos nomes.
 */
export function chaveBusca(texto: string): string {
    return texto
        .trim()
        .replace(/♯/g, '#')
        .replace(/♭/g, 'b')
        .replace(NOTA_BUSCA, (_, ini: string, letra: string, ac: string) => {
            const pc = parseNota(letra + ac)
            return ini + (pc === undefined ? letra + ac : noteName(pc))
        })
        .toLowerCase()
}

// #endregion

import { chaveBusca } from './grafia'

// #region Acorde pedido por extenso na busca: "ré bemol menor", "dó com sétima e nona", "lá com quarta suspensa"

const LETRA: Record<string, string> = { do: 'C', re: 'D', mi: 'E', fa: 'F', sol: 'G', la: 'A', si: 'B' }
const TONICA = /^(do|re|mi|fa|sol|la|si|[a-g])\s*(#|sustenido|bemol|b)?\s*(.*)$/
const ORDINAL: Record<string, string> = {
    2: 'segunda',
    4: 'quarta',
    5: 'quinta',
    6: 'sexta',
    7: 'setima',
    9: 'nona',
}
/** "dó com baixo em mi", "dó com mi no baixo", "dó com mi". */
const BAIXO =
    /^(.*?)\s+(?:com )?(?:o )?baixo (?:em|de|no|na) (.+)$|^(.*?)\s+com (.+) no baixo$|^(.*?)\s+com ((?:do|re|mi|fa|sol|la|si|[a-g])(?:#|b| sustenido| bemol)?)$/

/** O que vem depois da tônica → finais possíveis da cifra no dicionário. */
const TIPOS: [RegExp, string[]][] = [
    [/^(maior|maj)?$/, ['']],
    [/^(m|menor|min)$/, ['m']],
    [/^(7|setima|setima menor|setima dominante|7 dominante|dominante)$/, ['7']],
    [/^(7|setima) (#9|9#|9\+|\+9|nona aumentada)$/, ['7#9']],
    [/^(7|setima) (b9|9b|nona menor|nona bemol)$/, ['7b9']],
    [/^(7|setima) (#5|5#|\+5|5\+|quinta aumentada)$/, ['7#5']],
    [/^(m|menor|min) (7|setima)$/, ['m7']],
    [/^(maj7|ma7|setima maior|maior setima maior)$/, ['maj7']],
    [/^(m|menor|min) (setima maior|maj7)$/, ['m(maj7)']],
    [/^(9|7 9|setima nona)$/, ['9']],
    [/^(m|menor|min) (9|7 9|setima nona)$/, ['m9']],
    [/^(m|menor|min) (11|setima 11)$/, ['m11']],
    [/^(maj9|setima maior nona)$/, ['maj9']],
    [/^(add9|add 9|nona|nona adicionada)$/, ['add9']],
    [/^(m|menor|min) (add9|nona|nona adicionada)$/, ['m(add9)']],
    [/^(6|sexta)$/, ['6']],
    [/^(m|menor|min) (6|sexta)$/, ['m6']],
    [/^(5|quinta|power chord)$/, ['5']],
    [/^(sus|sus4|sus 4|4|quarta|quarta suspensa|suspenso)$/, ['sus4']],
    [/^(sus2|sus 2|2|segunda|segunda suspensa)$/, ['sus2']],
    [/^(aug|aumentado|quinta aumentada)$/, ['+']],
    [/^(meio diminuto|(m|menor) (7|setima) (b5|quinta diminuta|quinta bemol))$/, ['m7b5']],
    [/^(dim|diminuto)$/, ['dim', '°7']],
    [/^(dim7|dim 7|diminuto (7|setima))$/, ['°7']],
]

/** Cifras que a frase pede ("si meio diminuto" → ["Bm7b5"]); vazio quando não é nome de acorde. */
export function cifrasDaFrase(texto: string): string[] {
    // "Lá Menor (Am)", "Am (Lá menor)": os parênteses só repetem o nome ("C (b9)" não: é tensão)
    const repetido = /^(.+?)\s+\((?!b)([^()]+)\)$/.exec(texto.trim())
    if (repetido && cifrasDaFrase(repetido[2]!).length) return cifrasDaFrase(repetido[1]!)
    const t = texto
        .trim()
        .replace(/[Δ△]7?/g, 'maj7')
        // "CM" e "CM7": só o M maiúsculo distingue
        .replace(/(?<=^[A-Ga-g][#b♯♭]?)M$|M(?=7)/, 'maj')
        .toLowerCase()
        .replace(/^acorde (de )?/, '')
        .replace(/([245679])ª/g, (_, n: string) => ORDINAL[n]!)
        .replace(/\sc\/\s*/g, ' com ')
        .replace(/major/g, 'maior')
        .replace(/\bdom\.?(?=$|\s)/g, 'dominante')
        .replace(/minor/g, 'menor')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/♯/g, '#')
        .replace(/♭/g, 'b')
    // "D / F#", "ré/fá sustenido": baixo depois da barra (em "7/9" a barra só separa)
    const [antes = '', depois] = t.split(/\s*\/\s*/)
    if (depois && !/^[#b+-]?\d/.test(depois)) {
        const [baixo] = cifrasDaFrase(depois)
        // "Dó♯ Maior / Ré♭": dois nomes do mesmo acorde, não um baixo
        const mesmo = (c: string) => chaveBusca(c) === chaveBusca(baixo!)
        return baixo ? cifrasDaFrase(antes).map((c) => (mesmo(c) ? c : `${c}/${baixo}`)) : []
    }
    const comBaixo = BAIXO.exec(t)
    if (comBaixo) {
        const [baixo] = cifrasDaFrase((comBaixo[2] ?? comBaixo[4] ?? comBaixo[6])!)
        return baixo ? cifrasDaFrase((comBaixo[1] ?? comBaixo[3] ?? comBaixo[5])!).map((c) => `${c}/${baixo}`) : []
    }
    const partes = TONICA.exec(t)
    if (!partes) return []
    const [, nota = '', acidente = '', resto = ''] = partes
    const tipo = resto
        // "C-" e "C-7": o traço é menor; "C (Dó)": o nome entre parênteses só repete a nota
        .replace(/^-(?=$|[679]|11)/, 'm ')
        .replace(/\((do|re|mi|fa|sol|la|si|[a-g])\)$/, '')
        .replace(/[-/()]/g, ' ')
        .replace(/\b(com|e)\b/g, ' ')
        .replace(/^m(?=\d|maj|add)/, 'm ')
        .replace(/maj (?=\d)/, 'maj')
        .replace(/7(?=[#b+]\d)/, '7 ')
        .replace(/\s+/g, ' ')
        .trim()
    const sinal = /^(#|s)/.test(acidente) ? '#' : acidente ? 'b' : ''
    const finais = TIPOS.find(([r]) => r.test(tipo))?.[1] ?? []
    return finais.map((f) => (LETRA[nota] ?? nota.toUpperCase()) + sinal + f)
}

// #endregion

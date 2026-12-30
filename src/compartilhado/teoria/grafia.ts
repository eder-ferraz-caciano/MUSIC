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
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '') // sem acentos: "lá" = "la"
        .replace(/♯/g, '#')
        .replace(/♭/g, 'b')
        .replace(NOTA_BUSCA, (_, ini: string, letra: string, ac: string) => {
            const pc = parseNota(letra + ac)
            return ini + (pc === undefined ? letra + ac : noteName(pc))
        })
        .toLowerCase()
}

// #endregion

// #region Casamento de busca por nome em português

/** Sétima maior como se escreve no Brasil: "C7M", "C7+", "CM7" → "Cmaj7" (o M maiúsculo é que distingue). */
const setimaMaior = (texto: string): string => texto.replace(/7M|7\+|(?<=[A-Ga-g][#b♯♭]?|[oóeéiíaál])M7/g, 'maj7')

/** Tônica no começo da busca, em letra ou solfejo, com acidente opcional. */
const TONICA = '([A-G]|d[oó]|r[eé]|mi|f[aá]|sol|l[aá]|si)([#b♯♭]?)'
const QUINTA_AUMENTADA = new RegExp(`^${TONICA}\\([#♯]5\\)`, 'i')
const TENSAO_NA_TONICA = new RegExp(`^${TONICA}(?=\\([#b♯♭](?:9|13)\\))`, 'i')
const ESPACO_NA_CIFRA = new RegExp(`^${TONICA}\\s+(?=(?:m?\\d+|m|maj7|7M)$)`, 'i')

const TERCA_MENOR = new RegExp(`^${TONICA}min(?=$|\\d)`, 'i')
const SO_DIMINUTO = new RegExp(`^${TONICA}°$`, 'i')
const NONA_SOMADA = new RegExp(`^${TONICA}\\(add9\\)`, 'i')
const POR_EXTENSO = new RegExp(
    `^${TONICA}(?:\\s+(sustenido|bemol))?(?:\\s+(maior|menor))?(?:\\s+com)?\\s+(s[eé]tima|sexta|nona)(?:\\s+(maior))?$`,
    'i',
)

/** "dó com sétima" → "dó7", "lá menor com sétima" → "lám7", "ré com sétima maior" → "rémaj7". */
const cifraPorExtenso = (texto: string): string =>
    texto.replace(
        POR_EXTENSO,
        (_, nota: string, ac: string, nome?: string, modo?: string, grau = '', maior?: string) => {
            const acidente = ac || (/sus/i.test(nome ?? '') ? '#' : nome ? 'b' : '')
            const menor = /menor/i.test(modo ?? '')
            const extensao = /^s[eé]t/i.test(grau)
                ? maior
                    ? 'maj7'
                    : '7'
                : /^sex/i.test(grau)
                  ? '6'
                  : menor
                    ? '9'
                    : 'add9'
            return nota + acidente + (menor ? 'm' : '') + extensao
        },
    )

/** Cifra como se escreve no Brasil, na forma do dicionário: "E7(9)" → "E9", "Bm7(b5)" → "Bm7b5", "Cº" → "C°". */
const cifraPadrao = (texto: string): string =>
    setimaMaior(
        cifraPorExtenso(texto)
            .replace(ESPACO_NA_CIFRA, '$1$2')
            // "CM" é Dó maior; só o M maiúsculo distingue
            .replace(/^([A-G][#b♯♭]?)M$/, '$1')
            .replace(TERCA_MENOR, '$1$2m')
            .replace(NONA_SOMADA, '$1$2add9')
            .replace(new RegExp(`^${TONICA}5\\+$`, 'i'), '$1$2+')
            // "7-5", "7(-5)" e "7/9+": o sinal vira bemol ou sustenido
            .replace(/7-(5|9|13)/g, '7(b$1)')
            .replace(/\(([+-])(\d+)\)/g, '($2$1)')
            .replace(/7\/(5|9|11|13)([+\-#b♯♭])/g, '7($1$2)'),
    )
        .replace(/º/g, '°')
        .replace(SO_DIMINUTO, '$1$2dim')
        .replace(/^([A-Ga-g][#b♯♭]?)-(?=7|$)/, '$1m')
        .replace(/^([A-Ga-g][#b♯♭]?)([24])$/, '$1sus$2')
        .replace(/ø7?/g, 'm7b5')
        .replace(/\((\d+)([+\-#b♯♭])\)/g, (_, n: string, s: string) => `(${/[+#♯]/.test(s) ? '#' : 'b'}${n})`)
        // Colada na tônica, a alteração viraria acidente dela: C(#5) é C+, C(b9) é C7(b9)
        .replace(QUINTA_AUMENTADA, '$1$2+')
        .replace(TENSAO_NA_TONICA, '$1$27')
        .replace(/7\/(?=[#b♯♭]?(?:9|11|13)(?!\d))([#b♯♭]?\d+)/g, '7($1)')
        .replace(/(7|maj7)\((9|11|13)\)/g, (_, setima: string, n: string) => setima.slice(0, -1) + n)
        .replace(/m\(9\)/g, 'm(add9)')
        .replace(/\(9\)/g, 'add9')
        .replace(/\(([#b♯♭]\d+)\)/g, '$1')

const SOLFEJO: Record<string, string> = { do: 'c', re: 'd', mi: 'e', fa: 'f', sol: 'g', la: 'a', si: 'b' }

/**
 * Forma única de nomes de nota para busca: sem acento, solfejo vira letra e acidentes
 * (♯, #, "sustenido", ♭, b, "bemol") viram o sustenido equivalente.
 * "Dó Sustenido", "do#", "réb" e "C♯" → "c#"; "Lá Menor" → "a menor".
 */
export function chaveFalada(texto: string): string {
    return cifraPadrao(texto.trim())
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/♯/g, '#')
        .replace(/♭/g, 'b')
        .replace(
            /(^|[^a-z])(do|re|mi|fa|sol|la|si)(?=[^a-z]|$|b(?![a-z]))/g,
            (_, ini: string, n: string) => ini + SOLFEJO[n]!,
        )
        .replace(
            /(^|[^a-z])([a-g])\s+(sustenido|bemol)(?![a-z])/g,
            (_, ini: string, l: string, a: string) => ini + l + (a === 'bemol' ? 'b' : '#'),
        )
        .replace(/(^|[^a-z])([a-g])(#|b)(?![a-ln-z])/g, (_, ini: string, l: string, a: string) => {
            const pc = parseNota(l + a)
            return ini + (pc === undefined ? l + a : noteName(pc).toLowerCase())
        })
}

/** Sílaba no início (ou no baixo) seguida de algo que só existe em cifra: "lám7", "dómaj7", "sol/si", "sib°". */
const CIFRA_SOLFEJO = /(^|\/)(do|re|mi|fa|sol|la|si)(?=$|[#b/°ø+(\d]|m(?:$|[\d(/]|aj)|sus|add|dim|aug)/g

/** Cifra escrita em solfejo, na forma única: "Lám" → "am", "Sol/Si" → "g/b". Outra coisa: undefined. */
export function cifraDeSolfejo(texto: string): string | undefined {
    const t = cifraPadrao(texto.trim())
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/♯/g, '#')
        .replace(/♭/g, 'b')
    const cifra = t.replace(CIFRA_SOLFEJO, (_, ini: string, n: string) => ini + SOLFEJO[n]!)
    return cifra === t ? undefined : chaveBusca(cifra)
}

/** Palavras da forma única ("Lá Menor (pestana)" → ["a", "menor", "pestana"]). */
const palavras = (texto: string): string[] =>
    chaveFalada(texto)
        .split(/[\s(),]+/)
        .filter(Boolean)

/**
 * A consulta casa com o nome por extenso quando suas palavras começam palavras seguidas do nome:
 * "la men" acha "Lá Menor", mas "do maior" não acha "Dó Sustenido Maior".
 */
export function casaNomeExtenso(consulta: string, nome: string): boolean {
    const q = palavras(consulta)
    const alvo = palavras(nome)
    if (!q.length) return true
    for (let i = 0; i + q.length <= alvo.length; i++) {
        // nota no meio da consulta casa inteira ("c" não pega "c#"); a última palavra pode estar pela metade
        const casa = (p: string, j: number) =>
            /^[a-g]#?$/.test(p) && j < q.length - 1 ? alvo[i + j] === p : alvo[i + j]!.startsWith(p)
        if (q.every(casa)) return true
    }
    return false
}

// #endregion

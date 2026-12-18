import { NOTE_NAMES, mod12, type PitchClass } from './notas'

// #region Leitura de cifras: nome do acorde → intervalos obrigatórios e permitidos
// Usado para validar diagramas (dados) contra a fórmula do nome.

/** Fórmula de uma cifra: tônica, baixo (slash) e intervalos em semitons a partir da tônica. */
export interface FormulaCifra {
    raiz: PitchClass
    baixo?: PitchClass
    /** Intervalos que precisam soar (tônica, terça/sus, sétima e a extensão/alteração do nome). */
    obrigatorios: number[]
    /** Intervalos que podem soar além dos obrigatórios (ex.: quinta justa, nonas implícitas). */
    opcionais: number[]
}

const ACIDENTE: Record<string, number> = { '♯': 1, '#': 1, '♭': -1, b: -1 }

/** Classe de altura de uma letra com acidente opcional ("F♯", "Bb"). */
export function alturaDaNota(nota: string): PitchClass | undefined {
    const letra = NOTE_NAMES.indexOf(nota[0] as (typeof NOTE_NAMES)[number])
    if (letra < 0) return undefined
    return mod12(letra + (nota[1] ? (ACIDENTE[nota[1]] ?? 0) : 0))
}

/** Separa "F♯m7♭5/E (shell)" em tônica, sufixo e baixo. */
function partes(nome: string): { raiz: string; sufixo: string; baixo?: string } | undefined {
    const limpo = nome.replace(/\s*\(shell\)\s*$/, '').trim()
    const m = /^([A-G][♯♭#b]?)(.*?)(?:\/([A-G][♯♭#b]?))?$/.exec(limpo)
    if (!m) return undefined
    // "Bb" ambíguo: um "b" logo após a letra é bemol
    return { raiz: m[1]!, sufixo: m[2] ?? '', baixo: m[3] }
}

/** Interpreta o sufixo da cifra em intervalos. */
function intervalosDoSufixo(sufixo: string): { obrigatorios: Set<number>; opcionais: Set<number> } | undefined {
    let s = sufixo.replace(/\s+/g, '')
    const obr = new Set<number>([0])
    const opc = new Set<number>()
    const tirar = (re: RegExp) => {
        const achou = re.test(s)
        s = s.replace(re, '')
        return achou
    }

    // Tríade base
    let terca = 4
    let quinta = 7
    let quintaObrigatoria = false
    if (tirar(/^m7♭5|^ø7?/)) {
        terca = 3
        quinta = 6
        quintaObrigatoria = true
        obr.add(10)
    } else if (tirar(/^(°|dim)/)) {
        terca = 3
        quinta = 6
        quintaObrigatoria = true
        if (tirar(/^7/)) obr.add(9)
    } else if (tirar(/^\+/)) {
        quinta = 8
        quintaObrigatoria = true
    } else if (tirar(/^m(?!aj)/)) {
        terca = 3
    }
    if (tirar(/^5$/)) return { obrigatorios: new Set([0, 7]), opcionais: new Set() }

    // Sétima / sexta / extensões principais
    const setimaMaior = tirar(/^\(maj7\)/) || tirar(/^maj(?=\d)/) ? 11 : undefined
    let setima: number | undefined = setimaMaior
    const ext = /^(\d+)/.exec(s)
    let extensao = 0
    if (ext) {
        extensao = Number(ext[1])
        s = s.slice(ext[1]!.length)
    }
    if (setimaMaior === 11 && extensao === 0) extensao = 7
    if (extensao === 6) {
        obr.add(9)
    } else if (extensao >= 7) {
        setima ??= 10
        obr.add(setima)
        if (extensao === 9) obr.add(2)
        if (extensao === 11) {
            obr.add(5)
            opc.add(2)
        }
        if (extensao === 13) {
            obr.add(9)
            opc.add(2)
            opc.add(5)
        }
    } else if (extensao !== 0) {
        return undefined
    }

    // sus / add / alterações, em qualquer ordem
    let semTerca = false
    for (;;) {
        if (tirar(/^sus2/)) {
            semTerca = true
            obr.add(2)
        } else if (tirar(/^sus4?/)) {
            semTerca = true
            obr.add(5)
        } else if (tirar(/^\(?add9\)?/)) obr.add(2)
        else if (tirar(/^\(?maj7\)?/)) obr.add(11)
        else if (tirar(/^♭9/)) obr.add(1)
        else if (tirar(/^♯9/)) obr.add(3)
        else if (tirar(/^♯11/)) obr.add(6)
        else if (tirar(/^♭13/)) obr.add(8)
        else if (tirar(/^♯5/)) {
            quinta = 8
            quintaObrigatoria = true
        } else if (tirar(/^♭5/)) {
            quinta = 6
            quintaObrigatoria = true
        } else break
    }
    if (s !== '') return undefined

    if (!semTerca) obr.add(terca)
    ;(quintaObrigatoria ? obr : opc).add(quinta)
    return { obrigatorios: obr, opcionais: opc }
}

/** Fórmula de uma cifra ("Am7♭5", "D/F♯", "Cmaj7♯11"); undefined se não reconhecida. */
export function formulaDaCifra(nome: string): FormulaCifra | undefined {
    const p = partes(nome)
    if (!p) return undefined
    const raiz = alturaDaNota(p.raiz)
    const intervalos = intervalosDoSufixo(p.sufixo)
    if (raiz === undefined || !intervalos) return undefined
    const baixo = p.baixo ? alturaDaNota(p.baixo) : undefined
    const opcionais = [...intervalos.opcionais].filter((i) => !intervalos.obrigatorios.has(i))
    // Baixo fora do acorde (ex.: G/F♯) passa a ser nota obrigatória
    const obrigatorios = [...intervalos.obrigatorios]
    if (baixo !== undefined && !obrigatorios.includes(mod12(baixo - raiz))) obrigatorios.push(mod12(baixo - raiz))
    return { raiz, baixo, obrigatorios: obrigatorios.sort((a, b) => a - b), opcionais: opcionais.sort((a, b) => a - b) }
}

// #endregion

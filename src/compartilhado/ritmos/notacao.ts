import type { AcaoGolpe, GolpeRitmo } from './ritmos.tipos'

// #region Notação curta dos dados: "B! . B C" vira golpes

const ACOES: Record<string, AcaoGolpe> = {
    B: 'baixo',
    b: 'baixo-agudo',
    C: 'cima',
    x: 'abafado-baixo',
    z: 'abafado-cima',
    P: 'polegar',
    Q: 'polegar-alternado',
    I: 'dedos',
    T: 'polegar-dedos',
    V: 'alternado-dedos',
    i: 'indicador',
    m: 'medio',
    a: 'anelar',
    '.': 'passa',
}

/** Lê o padrão: um símbolo por célula; `!` = acento, `'` = curto; `|` só separa compassos. */
export function lerGolpes(texto: string): GolpeRitmo[] {
    return texto
        .split(/\s+/)
        .filter((t) => t && t !== '|')
        .map((t) => {
            const partes = /^([BbCxzPQITVima.])(!?)('?)$/.exec(t)
            if (!partes) throw new Error(`Golpe desconhecido no ritmo: "${t}"`)
            return { acao: ACOES[partes[1]!]!, acento: partes[2] === '!', curto: partes[3] === "'" }
        })
}

// #endregion

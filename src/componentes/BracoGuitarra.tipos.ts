import type { FretPosition, FretTone, StringNumber } from '../compartilhado/teoria'
import type { Matiz } from '../compartilhado/tema/matizes'

// #region Contrato das notas desenhadas no braço

/** Peso visual da nota: raiz em destaque, especial com anel, normal sem efeito. */
export type Enfase = 'raiz' | 'normal' | 'especial'

/** Aparência de uma nota: matiz do tema + ênfase. */
export interface EstiloNota {
    matiz: Matiz
    enfase: Enfase
}

/** Nota a desenhar no BracoGuitarra. */
export interface NotaBraco extends FretPosition, EstiloNota {
    label: string
    /** Pertence ao desenho vizinho: aparece ao fundo. */
    apagada?: boolean
    /** Nome lido em voz alta ("A♭, tônica"); sem isso, o nome cromático. */
    descricao?: string
}

// #endregion

// #region Pintura de tons por função harmônica

/** Regra de estilo: sobrescritas por intervalo, raiz, terça (opcional) e demais. */
export interface RegraEstilo {
    raiz: EstiloNota
    outras: EstiloNota
    terca?: EstiloNota
    /** Grafia da nota no contexto; sem isso, sempre com sustenido. */
    nome?: (intervalo: number) => string
    especiais?: readonly { interval: number; estilo: EstiloNota }[]
}

/** Converte tons gerados pela teoria em notas desenháveis. */
export const pintarTons = (tons: FretTone[], r: RegraEstilo): NotaBraco[] =>
    tons.map((t) => {
        const especial = r.especiais?.find((e) => e.interval === t.interval)
        const terca = t.interval === 3 || t.interval === 4
        const estilo = especial ? especial.estilo : t.interval === 0 ? r.raiz : terca && r.terca ? r.terca : r.outras
        return {
            string: t.string,
            fret: t.fret,
            label: r.nome?.(t.interval) ?? t.name,
            descricao: r.nome && r.nome(t.interval) + (t.interval === 0 ? ', tônica' : ', em destaque'),
            ...estilo,
        }
    })

// #endregion

// #region Seleção de casa (modo selecionável)

/** Casa escolhida pelo usuário no braço (0 = corda solta). */
export interface SelecaoCasa {
    string: StringNumber
    fret: number
}

// #endregion

import { pitchClassAt } from '../afinacao'
import { mod12, type PitchClass } from '../notas'
import type { CordaForma, PestanaForma } from './formas.tipos'

// #region Conferência independente: não usa nada do gerador, só o braço e a mão

/** Casas entre o dedo mais baixo e o mais alto, contando as duas pontas. */
export const ABERTURA_MAXIMA = 5
/** Perto da pestana as casas são largas: a mão abre uma casa a menos. */
export const ABERTURA_NAS_PRIMEIRAS = 4

/** Casas que a mão abre a partir da casa mais baixa apertada. */
export const aberturaMaxima = (menorCasa: number): number => (menorCasa < 5 ? ABERTURA_NAS_PRIMEIRAS : ABERTURA_MAXIMA)

export interface AcordeAConferir {
    raiz: PitchClass
    /** Intervalos que precisam soar, todos; nenhum outro pode aparecer. */
    intervalos: readonly number[]
    cordas: readonly CordaForma[]
    pestana?: PestanaForma
}

/** Defeitos encontrados, em português; vazio = digitação correta. */
export function defeitosDaForma(a: AcordeAConferir): string[] {
    const erros: string[] = []
    const { cordas } = a

    // As notas formam o acorde, todas e só elas
    const soam = cordas.map((c) => mod12(pitchClassAt(c.corda, c.casa) - a.raiz))
    cordas.forEach((c, i) => {
        if (soam[i] !== c.intervalo) erros.push(`corda ${c.corda}: intervalo ${c.intervalo}, mas soa ${soam[i]}`)
        if (!a.intervalos.includes(soam[i]!)) erros.push(`corda ${c.corda}: nota fora do acorde`)
        if (c.casa < 0) erros.push(`corda ${c.corda}: casa negativa`)
    })
    a.intervalos.filter((i) => !soam.includes(i)).forEach((i) => erros.push(`falta o intervalo ${i}`))
    if (new Set(cordas.map((c) => c.corda)).size !== cordas.length) erros.push('corda repetida')

    // Abertura da mão
    const presas = cordas.filter((c) => c.casa > 0)
    if (presas.length) {
        const baixa = Math.min(...presas.map((c) => c.casa))
        const abertura = Math.max(...presas.map((c) => c.casa)) - baixa + 1
        if (abertura > aberturaMaxima(baixa)) erros.push(`abertura de ${abertura} casas`)
    }

    // Dedos: só em corda presa, um por casa, em ordem
    cordas.forEach((c) => {
        if (c.casa > 0 && !c.dedo) erros.push(`corda ${c.corda}: sem dedo`)
        if (c.casa === 0 && c.dedo) erros.push(`corda ${c.corda}: dedo em corda solta`)
    })
    presas.forEach((x) =>
        presas.forEach((y) => {
            if (!x.dedo || !y.dedo) return
            if (x.dedo < y.dedo && x.casa > y.casa) erros.push(`dedo ${x.dedo} à frente do ${y.dedo}`)
            if (x.dedo !== y.dedo || x.corda <= y.corda) return
            if (x.casa !== y.casa) return void erros.push(`dedo ${x.dedo} em duas casas`)
            // Mesmo dedo em duas cordas é pestana: nada no caminho pode soar abaixo dela nem ficar mudo
            for (let s = y.corda + 1; s < x.corda; s++) {
                const meio = cordas.find((c) => c.corda === s)
                if (!meio) erros.push(`pestana passa pela corda muda ${s}`)
                else if (meio.casa < x.casa) erros.push(`pestana cala a corda ${s}`)
            }
            const p = a.pestana
            if (!p || p.dedo !== x.dedo || p.casa !== x.casa || p.de < x.corda || p.ate > y.corda)
                erros.push(`pestana do dedo ${x.dedo} não declarada`)
        }),
    )
    if (a.pestana) {
        const p = a.pestana
        const nas = presas.filter((c) => c.dedo === p.dedo)
        if (nas.length < 2 || nas.some((c) => c.casa !== p.casa)) erros.push('pestana declarada sem cordas')
    }
    return [...new Set(erros)]
}

// #endregion

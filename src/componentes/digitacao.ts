import type { DictChord } from '../modulos/dicionario/dados/acordes'

// #region Digitação em texto: o que o diagrama mostra, corda a corda (leitor de tela)

/** "Pestana na casa 1, da 6ª à 1ª corda. 6ª corda: não toca; 5ª corda: casa 3, dedo 3; …", da mais grave à mais fina. */
export function descreverDigitacao(c: Pick<DictChord, 'positions' | 'mutedStrings' | 'barre'>): string {
    const cordas = [6, 5, 4, 3, 2, 1].map((corda) => {
        const p = c.positions.find((q) => q.string === corda)
        if (!p || c.mutedStrings.includes(corda)) return `${corda}ª corda: não toca`
        if (p.fret === 0) return `${corda}ª corda: solta`
        return `${corda}ª corda: casa ${p.fret}${p.finger ? `, dedo ${p.finger}` : ''}`
    })
    const pestana = c.barre
        ? `Pestana na casa ${c.barre.fret}, da ${c.barre.fromString}ª à ${c.barre.toString}ª corda. `
        : ''
    return `${pestana}${cordas.join('; ')}.`
}

// #endregion

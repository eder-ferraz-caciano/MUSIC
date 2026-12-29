import { alturaDaNota, mod12, scientificNoteAt } from '../../compartilhado/teoria'
import type { CordaSoando, VozAcorde } from '../../compartilhado/ritmos/mao-direita'
import { chordById, type DictChord } from './dados/acordes'

// #region Acorde do dicionário → cordas para a mão direita

const pc = (nota: string) => alturaDaNota(nota.replace(/\d+$/, ''))
const CORDAS_GRAVES = [6, 5, 4]

/**
 * Baixo alternado: a quinta nas cordas graves (soltas também valem), senão outra nota grave do acorde.
 * Fica fora das três agudas, que são dos dedos; sem opção, repete a tônica.
 */
function baixoAlternado(cordas: readonly CordaSoando[], baixo: CordaSoando): CordaSoando {
    const quinta = mod12((pc(baixo.nota) ?? 0) + 7)
    const dosDedos = cordas.length > 3 ? cordas.slice(-3) : []
    const graves = cordas.filter((c) => c.corda >= 4 && c !== baixo && !dosDedos.includes(c))
    const noAcorde = graves.find((c) => pc(c.nota) === quinta)
    if (noAcorde) return noAcorde
    const soltas = CORDAS_GRAVES.filter((n) => !cordas.some((c) => c.corda === n)).map((corda) => ({
        corda,
        nota: scientificNoteAt(corda, 0),
    }))
    const doAcorde = new Set(cordas.map((c) => pc(c.nota)))
    return (
        soltas.find((c) => pc(c.nota) === quinta) ?? graves[0] ?? soltas.find((c) => doAcorde.has(pc(c.nota))) ?? baixo
    )
}

function montarVoz(acorde: DictChord): VozAcorde | null {
    const cordas = acorde.positions
        .filter((p) => !acorde.mutedStrings.includes(p.string))
        .map((p) => ({ corda: p.string as number, nota: scientificNoteAt(p.string, p.fret), papel: p.role }))
        .sort((a, b) => b.corda - a.corda)
    if (!cordas.length) return null
    // Inversão (C/G) mantém o baixo escrito; nos demais o polegar procura a tônica
    const baixo = (acorde.category !== 'slash' && cordas.find((c) => c.papel === 'root')) || cordas[0]!
    const limpas = cordas.map(({ corda, nota }) => ({ corda, nota }))
    const doBaixo = limpas.find((c) => c.corda === baixo.corda)!
    return { cordas: limpas, baixo: doBaixo, alternado: baixoAlternado(limpas, doBaixo) }
}

const guardadas = new Map<string, VozAcorde | null>()

/** Voz do acorde pelo id; a mesma referência a cada chamada (o tocador percebe a troca por ela). */
export function vozDoAcorde(id: string): VozAcorde | null {
    if (!guardadas.has(id)) guardadas.set(id, chordById[id] ? montarVoz(chordById[id]) : null)
    return guardadas.get(id) ?? null
}

// #endregion

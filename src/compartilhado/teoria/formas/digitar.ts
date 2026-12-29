import type { StringNumber } from '../afinacao'
import type { DedoMao, PestanaForma } from './formas.tipos'

// #region Digitação: escolhe o dedo de cada corda pela posição natural da mão

/** Casa de cada corda, da 6ª à 1ª; null = não toca. */
export type Casas = readonly (number | null)[]

export interface Digitacao {
    /** Dedo de cada corda (da 6ª à 1ª); undefined em corda solta ou muda. */
    dedos: (DedoMao | undefined)[]
    pestana?: PestanaForma
}

/** Trecho apertado por um dedo: uma corda, ou várias seguidas na mesma casa (pestana). */
interface Toque {
    casa: number
    /** Índices em `Casas` que o dedo aperta. */
    cordas: number[]
}

/** Um dedo pode deitar de `a` a `b`? Tudo ali precisa soar na casa dele ou acima. */
function podeDeitar(casas: Casas, casa: number, a: number, b: number): boolean {
    for (let i = a; i <= b; i++) {
        const c = casas[i]
        if (c === null || c === undefined || c < casa) return false
    }
    return true
}

/** Divide as cordas apertadas em toques: com ou sem pestana na casa mais baixa e na mais alta. */
function divisoes(casas: Casas): Toque[][] {
    const apertadas = casas.flatMap((c, i) => (c ? [{ casa: c, i }] : []))
    const porCasa = [...new Set(apertadas.map((a) => a.casa))].sort((a, b) => a - b)
    let saidas: Toque[][] = [[]]
    porCasa.forEach((casa) => {
        const cordas = apertadas.filter((a) => a.casa === casa).map((a) => a.i)
        const opcoes: Toque[][] = [cordas.map((i) => ({ casa, cordas: [i] }))]
        if (cordas.length > 1 && podeDeitar(casas, casa, cordas[0]!, cordas[cordas.length - 1]!))
            opcoes.push([{ casa, cordas }])
        // Meia pestana só nas cordas vizinhas (Sol m7 em drop 3: baixo com o 2, resto com o 3 deitado)
        const grupos = cordas.reduce<number[][]>((gs, i) => {
            const ultimo = gs[gs.length - 1]
            if (ultimo?.[ultimo.length - 1] === i - 1) ultimo.push(i)
            else gs.push([i])
            return gs
        }, [])
        if (grupos.length > 1 && grupos.some((g) => g.length > 2)) opcoes.push(grupos.map((g) => ({ casa, cordas: g })))
        saidas = saidas.flatMap((s) => opcoes.map((o) => [...s, ...o]))
    })
    return saidas.filter((s) => s.length <= 4)
}

/** Permutações dos toques de uma mesma casa (a mão pode inclinar para os dois lados). */
const permutar = <T>(xs: readonly T[]): T[][] =>
    xs.length < 2
        ? [[...xs]]
        : xs.flatMap((x, i) => permutar([...xs.slice(0, i), ...xs.slice(i + 1)]).map((r) => [x, ...r]))

/** Ordens possíveis: casa crescente; na mesma casa, qualquer ordem. */
function ordens(toques: readonly Toque[]): Toque[][] {
    const casas = [...new Set(toques.map((t) => t.casa))]
    return casas.reduce<Toque[][]>(
        (acc, casa) => {
            const grupo = permutar(toques.filter((t) => t.casa === casa))
            return acc.flatMap((a) => grupo.map((g) => [...a, ...g]))
        },
        [[]],
    )
}

/** Escolhas de `n` dedos em ordem crescente. */
function escolhasDeDedos(n: number, de = 1): DedoMao[][] {
    if (n === 0) return [[]]
    const out: DedoMao[][] = []
    for (let d = de; d <= 5 - n; d++) for (const r of escolhasDeDedos(n - 1, d + 1)) out.push([d as DedoMao, ...r])
    return out
}

/** Custo da posição: 0 = mão relaxada, um dedo por casa. */
function custo(ordem: readonly Toque[], dedos: readonly DedoMao[], casas: Casas): number {
    const base = ordem[0]!.casa
    let total = dedos[0]! - 1
    // Corda muda logo depois do baixo: o médio aperta o baixo e a cala com a ponta
    const baixo = casas.findIndex((c) => c !== null)
    if (casas[baixo + 1] === null) {
        const k = ordem.findIndex((t) => t.cordas[0] === baixo)
        if (k >= 0) total += dedos[k] === 1 ? 6 : dedos[k]! - 2
        // Indicador deitado na mesma casa do médio torce a mão: ali quem deita é o anelar
        if (ordem.some((t, i) => dedos[i] === 1 && t.cordas.length > 1 && t.casa === casas[baixo])) total += 3
    }
    ordem.forEach((t, k) => {
        const dedo = dedos[k]!
        // Cada dedo cobre a sua casa a partir do primeiro
        total += Math.abs(t.casa - base - (dedo - dedos[0]!)) * 0.6
        if (t.cordas.length > 1) {
            // Pestana é do indicador; com os outros dedos, só curta e em último caso
            total += dedo === 1 ? 0.5 : 1.5 + t.cordas.length / 2
            // Deitar o dedo só vale a pena se faltaria dedo ou se cobre a forma
            if (casas.some((c) => c === 0)) total += 2
        }
        const anterior = ordem[k - 1]
        if (!anterior) return
        const lado = t.cordas[0]! - anterior.cordas[anterior.cordas.length - 1]!
        // Na mesma casa os dedos descem do grave para o agudo, sem pular corda
        if (anterior.casa === t.casa) total += lado < 0 ? 1.2 : 0.3 * (lado - 1)
        // Dedos vizinhos separados por mais de uma casa abrem demais a mão
        const abre = t.casa - anterior.casa - (dedo - dedos[k - 1]!)
        if (abre > 0) total += abre * 1.5
    })
    return total
}

const corda = (i: number) => (6 - i) as StringNumber

/** Melhor digitação para as casas pedidas; undefined quando quatro dedos não bastam. */
export function digitar(casas: Casas): Digitacao | undefined {
    if (!casas.some((c) => c)) return { dedos: casas.map(() => undefined) }
    let melhor: { custo: number; ordem: Toque[]; dedos: DedoMao[] } | undefined
    for (const toques of divisoes(casas))
        for (const ordem of ordens(toques))
            for (const dedos of escolhasDeDedos(ordem.length)) {
                const c = custo(ordem, dedos, casas)
                if (!melhor || c < melhor.custo - 1e-9) melhor = { custo: c, ordem, dedos }
            }
    if (!melhor) return undefined
    const saida: Digitacao = { dedos: casas.map(() => undefined) }
    melhor.ordem.forEach((t, k) => {
        const dedo = melhor.dedos[k]!
        t.cordas.forEach((i) => (saida.dedos[i] = dedo))
        if (t.cordas.length > 1)
            saida.pestana = { casa: t.casa, dedo, de: corda(t.cordas[0]!), ate: corda(t.cordas[t.cordas.length - 1]!) }
    })
    return saida
}

// #endregion

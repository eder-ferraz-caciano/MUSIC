import {
    mod12,
    noteName,
    pitchClassAt,
    isStringNumber,
    type FretPosition,
    type NoteName,
    type PitchClass,
} from '../../compartilhado/teoria'
import { nomeDoGrau, parseNota, tonicaParaNotas } from '../../compartilhado/teoria'
import { casaNomeExtenso, chaveBusca, chaveFalada, cifraDeSolfejo, cifrasDaFrase } from '../../compartilhado/teoria'
import { QUALIDADES, type PedidoForma } from '../../compartilhado/teoria/formas'
import type { DictChord, Position } from './dados/acordes'

// #region Notas do acorde a partir do diagrama (corda/casa → nota)

/** Posições soando: diagrama + cordas cobertas só pela pestana, sem as abafadas. */
export function posicoesSoando(c: DictChord): Position[] {
    const out = c.positions.filter((p) => !c.mutedStrings.includes(p.string))
    const b = c.barre
    if (b) {
        for (let s = b.toString; s <= b.fromString; s++) {
            if (!isStringNumber(s) || c.mutedStrings.includes(s) || out.some((p) => p.string === s)) continue
            out.push({ string: s, fret: b.fret, role: b.role ?? 'root' })
        }
    }
    return out
}

/** Classe de altura da tônica: posição "root" mais grave; senão, a nota mais grave. */
export function tonicaDoAcorde(c: DictChord): PitchClass {
    const soando = posicoesSoando(c).sort((a, b) => b.string - a.string)
    const raiz = soando.find((p) => p.role === 'root') ?? soando[0]
    return raiz ? pitchClassAt(raiz.string, raiz.fret) : 0
}

/** Notas distintas do acorde, ordenadas a partir da tônica (ex.: C → C E G). */
export function notasDoDiagrama(c: DictChord, semitons = 0): NoteName[] {
    const raiz = tonicaDoAcorde(c)
    const pcs = new Set(posicoesSoando(c).map((p) => pitchClassAt(p.string, p.fret)))
    return [...pcs].sort((a, b) => mod12(a - raiz) - mod12(b - raiz)).map((pc) => noteName(pc + semitons))
}

/** Nome da nota de cada intervalo do acorde, escrito como a cifra pede (C7 tem Si♭, não Lá♯). */
export function grafiaDoAcorde(c: DictChord, semitons = 0) {
    const intervalos = intervalosDoAcorde(c)
    const raiz = tonicaDoAcorde(c)
    const escrita = /^[A-G][♯♭#b]?/.exec(c.name)?.[0] ?? ''
    const menor = intervalos.includes(3) && !intervalos.includes(4)
    // Sem capo vale a tônica da própria cifra; com capo, a usual do novo tom
    const tonica =
        semitons === 0 && parseNota(escrita) === raiz
            ? escrita.replace('♯', '#').replace('♭', 'b')
            : tonicaParaNotas(mod12(raiz + semitons), menor, intervalos)
    // ♯11 e ♭13 são tensões, não quinta alterada, mesmo quando a forma omite a quinta
    const conjunto = /11|13/.test(c.name) ? [...intervalos, 7] : intervalos
    return { tonica, intervalos, nome: (intervalo: number) => nomeDoGrau(tonica, intervalo, conjunto) }
}

/** Cifra com o capo: tônica e baixo na grafia do novo tom. */
export function nomeComCapo(c: DictChord, semitons: number): string {
    if (mod12(semitons) === 0) return c.name
    const { tonica, nome } = grafiaDoAcorde(c, semitons)
    const [semBaixo = '', baixo] = c.name.split('/')
    const pcBaixo = baixo === undefined ? undefined : parseNota(baixo)
    const sufixo = semBaixo.replace(/^[A-G][♯♭#b]?/, '')
    return tonica + sufixo + (pcBaixo === undefined ? '' : `/${nome(mod12(pcBaixo - tonicaDoAcorde(c)))}`)
}

/** Intervalos (semitons a partir da tônica) presentes no acorde. */
export const intervalosDoAcorde = (c: DictChord): number[] => {
    const raiz = tonicaDoAcorde(c)
    return [...new Set(posicoesSoando(c).map((p) => mod12(pitchClassAt(p.string, p.fret) - raiz)))].sort(
        (a, b) => a - b,
    )
}

// #endregion

// #region Ligação com as formas no braço

/** Acorde pedido e onde ele está sendo tocado, para abrir na mesma forma. */
export interface PedidoDeAbertura extends PedidoForma {
    tons: readonly FretPosition[]
    diagrama: DictChord
}

/** Tônica e tipo do acorde para a aba Braço; undefined quando o tipo não tem formas (ex.: 7♯9). */
export function pedidoDeFormas(c: DictChord, semitons = 0): PedidoDeAbertura | undefined {
    const intervalos = intervalosDoAcorde(c).join()
    // Sétimas abertas costumam omitir a quinta (C7 x32310): o tipo é o mesmo
    const semQuinta = (q: readonly number[]) => (q.length === 4 ? q.filter((i) => i !== 7).join() : '')
    const tipo =
        QUALIDADES.find((q) => q.intervalos.join() === intervalos) ??
        QUALIDADES.find((q) => semQuinta(q.intervalos) === intervalos)
    if (!tipo) return undefined
    return {
        raiz: mod12(tonicaDoAcorde(c) + semitons),
        qualidade: tipo.id,
        tons: posicoesSoando(c).map((p) => ({ string: p.string, fret: p.fret + semitons })),
        diagrama: aplicarCapo(c, semitons),
    }
}

// #endregion

// #region Mesmo acorde, outro nome

/** Outras cifras do dicionário com o mesmo desenho e a mesma tônica (F♯7 ↔ G♭7). */
export function nomesDoMesmoDesenho(c: DictChord, todos: readonly DictChord[]): string[] {
    const desenho = (x: DictChord) =>
        [
            tonicaDoAcorde(x),
            ...posicoesSoando(x)
                .map((p) => `${p.string}:${p.fret}`)
                .sort(),
        ].join()
    const meu = desenho(c)
    return todos.filter((x) => x.name !== c.name && desenho(x) === meu).map((x) => x.name)
}

// #endregion

// #region Busca por notas e transposição com capotraste

/** Acordes cujo conjunto de notas contém todas as notas pedidas. */
export const acordesComNotas = (acordes: readonly DictChord[], notas: readonly NoteName[]): DictChord[] =>
    acordes.filter((c) => {
        const conjunto = new Set(notasDoDiagrama(c))
        return notas.every((n) => conjunto.has(n))
    })

/** Última casa aceita para o capotraste. */
export const CAPO_MAX = 11

/** Casa do capotraste: limitada a 0–11 (não dá a volta). */
export const casaDoCapo = (semitons: number): number => Math.min(CAPO_MAX, Math.max(0, Math.round(semitons)))

/** Mesmo shape com capotraste: casas deslocadas e nome transposto (usado para tocar). */
export function aplicarCapo(c: DictChord, semitons: number): DictChord {
    const capo = casaDoCapo(semitons)
    if (capo === 0) return c
    return {
        ...c,
        name: nomeComCapo(c, capo),
        baseFret: c.baseFret + capo,
        positions: c.positions.map((p) => ({ ...p, fret: p.fret + capo })),
        barre: c.barre ? { ...c.barre, fret: c.barre.fret + capo } : undefined,
    }
}

// #endregion

// #region Busca textual por cifra ou nome por extenso

/** "Cm" é menor: não acha "Cmaj7", que só começa com as mesmas letras. */
const contemCifra = (texto: string, q: string): boolean => {
    const i = texto.indexOf(q)
    return i >= 0 && !(/^[a-g][#b]?m$/.test(q) && texto.startsWith('aj', i + q.length))
}

/** Acordes cuja cifra/id contém a busca, ou cujo nome por extenso casa palavra a palavra (sem acento). */
export function buscarAcordesPorTexto(lista: readonly DictChord[], busca: string): DictChord[] {
    // a consulta vai para a forma única: "dó sustenido", "do#" e "C#" buscam igual
    const q = chaveFalada(busca)
    if (!q) return [...lista]
    // Nome como aparece na tela em Dó Ré Mi: "Lám", "Dómaj7", "Sol/Si"
    const cifra = cifraDeSolfejo(busca)
    const emSolfejo = cifra !== undefined && cifra !== q
    const achados = emSolfejo
        ? lista.filter((c) => [c.name, c.id].some((t) => chaveBusca(t).startsWith(cifra)))
        : lista.filter(
              (c) => [c.name, c.id].some((t) => contemCifra(chaveBusca(t), q)) || casaNomeExtenso(busca, c.fullName),
          )
    // O acorde pedido vem antes dos que só contêm o nome dele ("Cmaj7" antes de "Cmaj7/G")
    const pedidos = cifrasDaFrase(busca).map(chaveBusca)
    const exato = (c: DictChord) => [emSolfejo ? cifra : q, ...pedidos].includes(chaveBusca(c.name))
    return [...lista.filter(exato), ...achados.filter((c) => !exato(c))]
}

// #endregion

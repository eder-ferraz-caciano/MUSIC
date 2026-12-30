import type { NotaBraco } from '../../componentes/BracoGuitarra.tipos'
import {
    grauDoIntervalo,
    mod12,
    nomeDoGrau,
    pitchClassAt,
    tonicaParaNotas,
    type FretPosition,
} from '../../compartilhado/teoria'
import {
    ESCALA_POR_ID,
    QUALIDADE_POR_ID,
    type DesenhoBraco,
    type FamiliaForma,
    type FormaAcorde,
    type IdEscala,
    type IdQualidade,
    type PedidoForma,
} from '../../compartilhado/teoria/formas'
import type { DictChord, NoteRole } from './dados/acordes'
import { posicoesSoando, type PedidoDeAbertura } from './dicionario.acordes'

// #region Formas da teoria → o que a aba Braço mostra

/** Forma ou desenho pronto para o braço, a navegação e o som. */
export interface ItemBraco {
    id: string
    /** Nome completo; acordes entre chaves seguem a notação do aluno. */
    titulo: string
    /** Nome curto para o botão da lista. */
    curto: string
    tons: (FretPosition & { intervalo: number })[]
    menorCasa: number
    maiorCasa: number
    /** Só nas formas de acorde. */
    diagrama?: DictChord
    baixo?: string
}

export const NOME_FAMILIA: Record<FamiliaForma, string> = {
    caged: 'CAGED',
    pestana: 'Pestanas',
    triade: 'Tríades',
    drop2: 'Drop 2',
    drop3: 'Drop 3',
}

const NOME_INVERSAO = ['fundamental', '1ª inversão', '2ª inversão', '3ª inversão'] as const
const MENORES: readonly IdQualidade[] = ['menor', 'm7', 'm7b5', 'dim7', 'dim']

/** A tônica se escreve como num tom menor? */
export const ehMenor = (q: IdQualidade): boolean => MENORES.includes(q)

/** Tônica do pedido na grafia que não pede acidente dobrado. */
export const tonicaDoPedido = (p: PedidoForma): string =>
    tonicaParaNotas(p.raiz, ehMenor(p.qualidade), QUALIDADE_POR_ID[p.qualidade].intervalos)

/** Cifra do acorde pedido: "Eb" + "maj7". */
export const cifraDoPedido = (p: PedidoForma): string => tonicaDoPedido(p) + QUALIDADE_POR_ID[p.qualidade].sufixo

const papel = (intervalo: number): NoteRole =>
    intervalo === 0 ? 'root' : intervalo <= 4 ? 'third' : intervalo <= 8 ? 'fifth' : 'seventh'

const casaDe = (menorCasa: number) => (menorCasa === 0 ? 'aberta' : `casa ${menorCasa}`)

function diagramaDaForma(f: FormaAcorde, p: PedidoForma, nome: string): DictChord {
    const tocadas = new Set<number>(f.cordas.map((c) => c.corda))
    return {
        id: `forma-${p.raiz}-${p.qualidade}-${f.id}`,
        name: nome,
        fullName: nome,
        category: f.pestana ? 'triad_barre' : 'triad_open',
        baseFret: f.maiorCasa <= 4 ? 1 : f.menorCasa,
        positions: f.cordas.map((c) => ({
            string: c.corda,
            fret: c.casa,
            role: papel(c.intervalo),
            finger: c.dedo,
        })),
        mutedStrings: [6, 5, 4, 3, 2, 1].filter((s) => !tocadas.has(s)),
        barre: f.pestana && {
            fret: f.pestana.casa,
            fromString: f.pestana.de,
            toString: f.pestana.ate,
            role: papel(f.cordas.find((c) => c.corda === f.pestana!.de)!.intervalo),
        },
        desc: '',
    }
}

export function itemDaForma(f: FormaAcorde, p: PedidoForma): ItemBraco {
    const { intervalos } = QUALIDADE_POR_ID[p.qualidade]
    const tonica = tonicaDoPedido(p)
    const baixo = nomeDoGrau(tonica, f.cordas[0]!.intervalo, intervalos)
    const cifra = cifraDoPedido(p) + (f.inversao ? `/${baixo}` : '')
    const cordas = f.cordas.map((c) => c.corda).join('-')
    const nome = f.letra
        ? `Forma de {${f.letra}}`
        : `${f.familia === 'triade' ? 'Tríade' : NOME_FAMILIA[f.familia]}, ${NOME_INVERSAO[f.inversao]}, cordas ${cordas}`
    return {
        id: f.id,
        titulo: `${nome} · ${f.cordas.some((c) => c.casa === 0) ? 'com cordas soltas' : casaDe(f.menorCasa)}`,
        curto: f.letra ? `{${f.letra}}` : casaDe(f.menorCasa),
        tons: f.cordas.map((c) => ({ string: c.corda, fret: c.casa, intervalo: c.intervalo })),
        menorCasa: f.cordas.some((c) => c.casa === 0) ? 0 : f.menorCasa,
        maiorCasa: f.maiorCasa,
        diagrama: diagramaDaForma(f, p, cifra),
        baixo,
    }
}

export function itemDoDesenho(d: DesenhoBraco): ItemBraco {
    return {
        id: d.id,
        titulo: `${d.letra ? `Forma de {${d.letra}}` : `Desenho ${d.numero}`} · casas ${d.menorCasa} a ${d.maiorCasa}`,
        curto: d.letra ? `{${d.letra}}` : `${d.numero}`,
        tons: d.tons.map((t) => ({ string: t.string, fret: t.fret, intervalo: t.interval })),
        menorCasa: d.menorCasa,
        maiorCasa: d.maiorCasa,
    }
}

// #endregion

// #region Pintura no braço: tônica em destaque, vizinhos ao fundo

export type RotuloNota = 'notas' | 'graus'

export interface OpcoesPintura {
    tonica: string
    intervalos: readonly number[]
    rotulo: RotuloNota
}

const chave = (t: FretPosition) => `${t.string}:${t.fret}`

export function pintarItem(
    atual: ItemBraco | undefined,
    vizinhos: readonly (ItemBraco | undefined)[],
    o: OpcoesPintura,
): NotaBraco[] {
    if (!atual) return []
    const label = (i: number) =>
        o.rotulo === 'graus' ? grauDoIntervalo(i, o.intervalos) : nomeDoGrau(o.tonica, i, o.intervalos)
    const descricao = (i: number, extra = '') =>
        nomeDoGrau(o.tonica, i, o.intervalos) + (i === 0 ? ', tônica' : '') + extra
    const vistas = new Set(atual.tons.map(chave))
    const notas: NotaBraco[] = atual.tons.map((t) => ({
        string: t.string,
        fret: t.fret,
        label: label(t.intervalo),
        descricao: descricao(t.intervalo, ', na forma'),
        ...(t.intervalo === 0
            ? { matiz: 'orange' as const, enfase: 'raiz' as const }
            : { matiz: 'sky' as const, enfase: 'normal' as const }),
    }))
    vizinhos.forEach((v) =>
        v?.tons.forEach((t) => {
            if (vistas.has(chave(t))) return
            vistas.add(chave(t))
            notas.push({
                string: t.string,
                fret: t.fret,
                label: label(t.intervalo),
                descricao: descricao(t.intervalo, ', forma vizinha'),
                matiz: t.intervalo === 0 ? 'orange' : 'sky',
                enfase: 'normal',
                apagada: true,
            })
        }),
    )
    return notas
}

/** Forma mais parecida com as posições dadas (a mesma, se existir). */
export function formaMaisProxima(itens: readonly ItemBraco[], tons: readonly FretPosition[]): number {
    const alvo = new Set(tons.map(chave))
    const nota = (i: ItemBraco) => {
        const iguais = i.tons.filter((t) => alvo.has(chave(t))).length
        return 2 * iguais - i.tons.length
    }
    return itens.reduce((m, x, i) => (nota(x) > nota(itens[m]!) ? i : m), 0)
}

/** O próprio desenho do dicionário (C7 aberto, G/B), quando nenhuma forma gerada é igual a ele. */
export function itemDoDicionario(p: PedidoDeAbertura): ItemBraco {
    const { intervalos } = QUALIDADE_POR_ID[p.qualidade]
    const tons = p.tons
        .map((t) => ({ ...t, intervalo: mod12(pitchClassAt(t.string, t.fret) - p.raiz) }))
        .sort((a, b) => b.string - a.string)
    const presas = tons.map((t) => t.fret).filter((f) => f > 0)
    const menorCasa = tons.some((t) => t.fret === 0) ? 0 : Math.min(...presas)
    return {
        id: 'do-dicionario',
        titulo: `Forma do dicionário · ${menorCasa === 0 ? 'com cordas soltas' : casaDe(menorCasa)}`,
        curto: 'dicionário',
        tons,
        menorCasa,
        maiorCasa: Math.max(0, ...presas),
        diagrama: p.diagrama,
        baixo: nomeDoGrau(tonicaDoPedido(p), tons[0]!.intervalo, intervalos),
    }
}

/** Diagrama 12 casas abaixo; o que cai na casa 0 vira corda solta, sem dedo nem pestana. */
function diagramaOitavaAbaixo(d: DictChord): DictChord {
    const semPestana = d.barre?.fret === 12
    return {
        ...d,
        baseFret: Math.max(1, d.baseFret - 12),
        positions: (semPestana ? posicoesSoando(d) : d.positions).map((x) => ({
            ...x,
            fret: x.fret - 12,
            finger: x.fret === 12 ? undefined : x.finger,
        })),
        barre: d.barre && !semPestana ? { ...d.barre, fret: d.barre.fret - 12 } : undefined,
    }
}

/** Capo alto pode passar do fim do braço: a mesma forma 12 casas abaixo, ou undefined se nem assim couber. */
export function caberNoBraco(p: PedidoDeAbertura, casaMaxima: number): PedidoDeAbertura | undefined {
    if (p.tons.every((t) => t.fret <= casaMaxima)) return p
    if (p.tons.some((t) => t.fret < 12)) return undefined
    return {
        ...p,
        tons: p.tons.map((t) => ({ ...t, fret: t.fret - 12 })),
        diagrama: diagramaOitavaAbaixo(p.diagrama),
    }
}

/** Lista com o desenho do dicionário no lugar dele no braço, se ainda não estiver nela. */
export function comFormaDoDicionario(itens: readonly ItemBraco[], p: PedidoDeAbertura): ItemBraco[] {
    const igualA = (tons: readonly FretPosition[]) => {
        const alvo = new Set(tons.map(chave))
        return itens.find((i) => i.tons.length === alvo.size && i.tons.every((t) => alvo.has(chave(t))))
    }
    if (igualA(p.tons)) return [...itens]
    const novo = itemDoDicionario(p)
    // Forma conhecida, só que uma oitava acima: leva o nome dela ("Forma de A · casa 13")
    const conhecida = igualA(p.tons.map((t) => ({ ...t, fret: t.fret - 12 })))
    if (conhecida) {
        novo.titulo = `${conhecida.titulo.split(' · ')[0]} · ${casaDe(novo.menorCasa)}`
        novo.curto = conhecida.curto.startsWith('{') ? conhecida.curto : casaDe(novo.menorCasa)
    }
    const onde = itens.findIndex((i) => i.menorCasa >= novo.menorCasa)
    return onde < 0 ? [...itens, novo] : [...itens.slice(0, onde), novo, ...itens.slice(onde)]
}

/** Notas que dois desenhos dividem: por elas se passa de um ao outro. */
export function notasEmComum(a: ItemBraco | undefined, b: ItemBraco | undefined): number {
    if (!a || !b) return 0
    const deB = new Set(b.tons.map(chave))
    return a.tons.filter((t) => deB.has(chave(t))).length
}

/** Nome da escala no tom pedido: "{A} · Pentatônica menor". */
export const tituloDaEscala = (raiz: number, id: IdEscala): string =>
    `{${tonicaParaNotas(raiz, ESCALA_POR_ID[id].acorde === 'menor', ESCALA_POR_ID[id].intervalos)}} · ${ESCALA_POR_ID[id].nome}`

// #endregion

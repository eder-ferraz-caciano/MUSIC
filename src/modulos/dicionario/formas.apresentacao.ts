import type { NotaBraco } from '../../componentes/BracoGuitarra.tipos'
import { grauDoIntervalo, nomeDaTonica, nomeDoGrau, type FretPosition } from '../../compartilhado/teoria'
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

/** Cifra do acorde pedido: "Eb" + "maj7". */
export const cifraDoPedido = (p: PedidoForma): string =>
    nomeDaTonica(p.raiz, ehMenor(p.qualidade)) + QUALIDADE_POR_ID[p.qualidade].sufixo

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
    const tonica = nomeDaTonica(p.raiz, ehMenor(p.qualidade))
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
    const vistas = new Set(atual.tons.map(chave))
    const notas: NotaBraco[] = atual.tons.map((t) => ({
        string: t.string,
        fret: t.fret,
        label: label(t.intervalo),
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
                matiz: t.intervalo === 0 ? 'orange' : 'sky',
                enfase: 'normal',
                apagada: true,
            })
        }),
    )
    return notas
}

/** Notas que dois desenhos dividem: por elas se passa de um ao outro. */
export function notasEmComum(a: ItemBraco | undefined, b: ItemBraco | undefined): number {
    if (!a || !b) return 0
    const deB = new Set(b.tons.map(chave))
    return a.tons.filter((t) => deB.has(chave(t))).length
}

/** Nome da escala no tom pedido: "{A} · Pentatônica menor". */
export const tituloDaEscala = (raiz: number, id: IdEscala): string =>
    `{${nomeDaTonica(raiz, ESCALA_POR_ID[id].acorde === 'menor')}} · ${ESCALA_POR_ID[id].nome}`

// #endregion

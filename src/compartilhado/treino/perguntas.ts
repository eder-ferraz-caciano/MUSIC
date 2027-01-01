import {
    formatarAcidentes,
    NOTE_NAMES,
    fretOf,
    midiAt,
    midiToNote,
    noteNameAt,
    type NoteName,
    type StringNumber,
} from '../teoria'

// #region Tipos comuns do treino

/** Gerador de números em [0, 1) — injetável para testes determinísticos. */
export type Rng = () => number

/** Nível de dificuldade escolhido pelo aluno. */
export type Nivel = 'iniciante' | 'intermediario' | 'avancado'

export const NIVEIS: readonly { id: Nivel; rotulo: string }[] = [
    { id: 'iniciante', rotulo: 'Iniciante' },
    { id: 'intermediario', rotulo: 'Intermediário' },
    { id: 'avancado', rotulo: 'Avançado' },
]

/** Maior casa usada no quiz (0 = corda solta). */
export const CASA_MAXIMA = 12

/** Sorteia um item da lista. */
export const sortear = <T>(lista: readonly T[], rng: Rng): T => lista[Math.floor(rng() * lista.length) % lista.length]!

// #endregion

// #region Nomes das notas em português

const NOMES_PT: Record<string, string> = { C: 'Dó', D: 'Ré', E: 'Mi', F: 'Fá', G: 'Sol', A: 'Lá', B: 'Si' }

/** "C#" → "Dó#". */
export const nomePt = (n: NoteName): string => `${NOMES_PT[n[0]!]}${n.slice(1)}`

/** "C#" → "Dó# (C#)", formato usado nas perguntas. */
export const nomeCompleto = (n: NoteName): string => `${nomePt(n)} (${n})`

/** O mesmo nome com o acidente escrito como no resto do app: "Dó♯ (C♯)". */
export const nomeNaTela = (n: NoteName): string => formatarAcidentes(nomeCompleto(n))

// #endregion

// #region Quiz "Notas no braço"

export interface PerguntaNota {
    corda: StringNumber
    nota: NoteName
}

const NATURAIS = NOTE_NAMES.filter((n) => !n.includes('#'))

/** Notas e cordas sorteáveis em cada nível. */
export const CONFIG_NIVEL_NOTAS: Record<Nivel, { notas: readonly NoteName[]; cordas: readonly StringNumber[] }> = {
    iniciante: { notas: NATURAIS, cordas: [6, 5] },
    intermediario: { notas: NATURAIS, cordas: [1, 2, 3, 4, 5, 6] },
    avancado: { notas: NOTE_NAMES, cordas: [1, 2, 3, 4, 5, 6] },
}

const mesmaNota = (a: PerguntaNota, b?: PerguntaNota) => !!b && a.corda === b.corda && a.nota === b.nota

/** Chave de revisão do item (ex. "nota:C:5"). */
export const chaveNota = (p: PerguntaNota): string => `nota:${p.nota}:${p.corda}`

/** Converte a chave de volta em pergunta, se ela couber no nível. */
export function perguntaDaChave(chave: string, nivel: Nivel): PerguntaNota | undefined {
    const [tipo, nota, corda] = chave.split(':')
    const { notas, cordas } = CONFIG_NIVEL_NOTAS[nivel]
    const p = { nota: nota as NoteName, corda: Number(corda) as StringNumber }
    return tipo === 'nota' && notas.includes(p.nota) && cordas.includes(p.corda) ? p : undefined
}

/** Metade das vezes, devolve um item de revisão vencido (≠ anterior), se houver. */
function escolherRevisao<T>(candidatos: readonly T[], rng: Rng, igual: (p: T) => boolean): T | undefined {
    const livres = candidatos.filter((p) => !igual(p))
    return livres.length && rng() < 0.5 ? sortear(livres, rng) : undefined
}

/** Gera uma pergunta diferente da anterior; `revisao` (chaves vencidas) é priorizada em ~50%. */
export function gerarPerguntaNota(
    nivel: Nivel,
    rng: Rng,
    anterior?: PerguntaNota,
    revisao: readonly string[] = [],
): PerguntaNota {
    const { notas, cordas } = CONFIG_NIVEL_NOTAS[nivel]
    const candidatos = revisao.map((c) => perguntaDaChave(c, nivel)).filter((p) => p !== undefined)
    const revisar = escolherRevisao(candidatos, rng, (p) => mesmaNota(p, anterior))
    if (revisar) return revisar
    for (let i = 0; i < 50; i++) {
        const p = { corda: sortear(cordas, rng), nota: sortear(notas, rng) }
        if (!mesmaNota(p, anterior)) return p
    }
    // Fallback determinístico: troca a nota
    const nota = notas[(notas.indexOf(anterior!.nota) + 1) % notas.length]!
    return { corda: anterior!.corda, nota }
}

/** A casa clicada contém a nota pedida? */
export const verificarNota = (p: PerguntaNota, casa: number): boolean => noteNameAt(p.corda, casa) === p.nota

/** Casas (0–12) onde a nota aparece na corda pedida. */
export function posicoesCorretas(p: PerguntaNota): number[] {
    const casa = fretOf(p.corda, NOTE_NAMES.indexOf(p.nota))
    return casa + 12 <= CASA_MAXIMA ? [casa, casa + 12] : [casa]
}

/** Nota científica (ex. "A2") para tocar a casa. */
export const notaCientifica = (corda: StringNumber, casa: number): string => midiToNote(midiAt(corda, casa)!)

// #endregion

// #region Treino de ouvido

export interface Intervalo {
    semitons: number
    nome: string
    sigla: string
}

/** Catálogo de intervalos melódicos, da 2ª menor à oitava. */
export const INTERVALOS: readonly Intervalo[] = [
    { semitons: 1, nome: '2ª menor', sigla: '2m' },
    { semitons: 2, nome: '2ª maior', sigla: '2M' },
    { semitons: 3, nome: '3ª menor', sigla: '3m' },
    { semitons: 4, nome: '3ª maior', sigla: '3M' },
    { semitons: 5, nome: '4ª justa', sigla: '4J' },
    { semitons: 6, nome: 'Trítono', sigla: '4A' },
    { semitons: 7, nome: '5ª justa', sigla: '5J' },
    { semitons: 8, nome: '6ª menor', sigla: '6m' },
    { semitons: 9, nome: '6ª maior', sigla: '6M' },
    { semitons: 10, nome: '7ª menor', sigla: '7m' },
    { semitons: 11, nome: '7ª maior', sigla: '7M' },
    { semitons: 12, nome: 'Oitava', sigla: '8J' },
]

/** Intervalos oferecidos por nível. */
export function intervalosDoNivel(nivel: Nivel): readonly Intervalo[] {
    if (nivel === 'iniciante') return INTERVALOS.filter((i) => [4, 5, 7, 12].includes(i.semitons))
    if (nivel === 'intermediario') return INTERVALOS.filter((i) => [2, 3, 4, 5, 7, 9, 12].includes(i.semitons))
    return INTERVALOS
}

/** Modos do treino de ouvido. */
export type ModoOuvido = 'intervalos' | 'maior-menor'

/** Pergunta de ouvido: notas a tocar e id da resposta certa. */
export interface PerguntaOuvido {
    modo: ModoOuvido
    notas: string[]
    resposta: string
}

export interface OpcaoOuvido {
    id: string
    rotulo: string
}

/** Opções de resposta por modo/nível. */
export function opcoesOuvido(modo: ModoOuvido, nivel: Nivel): OpcaoOuvido[] {
    if (modo === 'maior-menor')
        return [
            { id: 'maior', rotulo: 'Maior' },
            { id: 'menor', rotulo: 'Menor' },
        ]
    return intervalosDoNivel(nivel).map((i) => ({ id: String(i.semitons), rotulo: i.nome }))
}

/** Chave de revisão (ex. "intervalo:7", "acorde:menor"). */
export const chaveOuvido = (p: PerguntaOuvido): string =>
    `${p.modo === 'intervalos' ? 'intervalo' : 'acorde'}:${p.resposta}`

/** Gera pergunta de ouvido (base entre C3 e B3), evitando repetir; `revisao` é priorizada em ~50%. */
export function gerarPerguntaOuvido(
    modo: ModoOuvido,
    nivel: Nivel,
    rng: Rng,
    anterior?: PerguntaOuvido,
    revisao: readonly string[] = [],
): PerguntaOuvido {
    const opcoes = opcoesOuvido(modo, nivel)
    const prefixo = modo === 'intervalos' ? 'intervalo:' : 'acorde:'
    const vencidas = opcoes.filter((o) => revisao.includes(prefixo + o.id)).map((o) => o.id)
    const revisar = escolherRevisao(vencidas, rng, (id) => id === anterior?.resposta)
    for (let i = 0; i < 50; i++) {
        const base = 48 + Math.floor(rng() * 12)
        const resposta = revisar ?? sortear(opcoes, rng).id
        const notas =
            modo === 'intervalos'
                ? [base, base + Number(resposta)]
                : [base, base + (resposta === 'maior' ? 4 : 3), base + 7]
        const p = { modo, notas: notas.map(midiToNote), resposta }
        if (!anterior || anterior.notas.join() !== p.notas.join()) return p
    }
    return anterior!
}

/** Rótulo da resposta certa. */
export const rotuloResposta = (p: PerguntaOuvido, nivel: Nivel): string =>
    opcoesOuvido(p.modo, nivel).find((o) => o.id === p.resposta)?.rotulo ?? p.resposta

// #endregion

// #region Casas por extenso

/** Onde a nota fica: "na corda solta e na casa 12". */
export const ondeFica = (casas: readonly number[], juncao = 'e'): string =>
    casas.map((c) => (c === 0 ? 'na corda solta' : `na casa ${c}`)).join(` ${juncao} `)

// #endregion

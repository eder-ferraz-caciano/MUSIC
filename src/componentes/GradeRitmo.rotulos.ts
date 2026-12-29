import { compassosDoPadrao } from '../compartilhado/ritmos/motor'
import type { AcaoGolpe, GolpeRitmo, Ritmo } from '../compartilhado/ritmos/ritmos.tipos'
import { temposDoCompasso } from '../compartilhado/metronomo-calculo'

// #region Grupos da grade: um por tempo (no 6/8, um a cada três colcheias)

export interface CelulaGrade {
    indice: number
    golpe: GolpeRitmo
    contagem: string
}

export interface GrupoGrade {
    celulas: CelulaGrade[]
    /** Primeiro tempo de um compasso (a grade marca a divisória). */
    abreCompasso: boolean
}

/** Contagem falada: número no tempo, "e" no meio do tempo, ponto nas semicolcheias. */
function contagemDaCelula(r: Ritmo, indice: number): string {
    const tempos = temposDoCompasso(r.compasso)
    const parte = indice % r.porTempo
    if (parte === 0) return String((Math.floor(indice / r.porTempo) % tempos) + 1)
    if (r.compasso === '6/8') return '·'
    return parte === r.porTempo / 2 ? 'e' : '·'
}

export function gruposDaGrade(r: Ritmo): GrupoGrade[] {
    const porGrupo = r.compasso === '6/8' ? r.porTempo * 3 : r.porTempo
    const porCompasso = r.golpes.length / compassosDoPadrao(r)
    return Array.from({ length: r.golpes.length / porGrupo }, (_, g) => ({
        abreCompasso: (g * porGrupo) % porCompasso === 0,
        celulas: r.golpes.slice(g * porGrupo, (g + 1) * porGrupo).map((golpe, i) => ({
            indice: g * porGrupo + i,
            golpe,
            contagem: contagemDaCelula(r, g * porGrupo + i),
        })),
    }))
}

// #endregion

// #region Símbolos e legenda

/** Como cada golpe aparece na grade; as setas e o × são ícones do componente. */
export type DesenhoGolpe = 'seta-baixo' | 'seta-cima' | 'x-baixo' | 'x-cima' | 'letras' | 'vazio'

export const DESENHO: Record<AcaoGolpe, DesenhoGolpe> = {
    baixo: 'seta-baixo',
    'baixo-agudo': 'seta-baixo',
    cima: 'seta-cima',
    'abafado-baixo': 'x-baixo',
    'abafado-cima': 'x-cima',
    polegar: 'letras',
    'polegar-alternado': 'letras',
    dedos: 'letras',
    'polegar-dedos': 'letras',
    'alternado-dedos': 'letras',
    indicador: 'letras',
    medio: 'letras',
    anelar: 'letras',
    passa: 'vazio',
}

/** Letras da mão direita: dedos em cima, polegar embaixo. */
export const LETRAS: Partial<Record<AcaoGolpe, { dedos?: string; polegar?: string }>> = {
    polegar: { polegar: 'P' },
    'polegar-alternado': { polegar: 'P′' },
    dedos: { dedos: 'ima' },
    'polegar-dedos': { dedos: 'ima', polegar: 'P' },
    'alternado-dedos': { dedos: 'ima', polegar: 'P′' },
    indicador: { dedos: 'i' },
    medio: { dedos: 'm' },
    anelar: { dedos: 'a' },
}

const NOMES: Record<AcaoGolpe, string> = {
    baixo: 'para baixo',
    'baixo-agudo': 'para baixo nas agudas',
    cima: 'para cima',
    'abafado-baixo': 'abafado para baixo',
    'abafado-cima': 'abafado para cima',
    polegar: 'polegar no baixo',
    'polegar-alternado': 'polegar no baixo alternado',
    dedos: 'dedos juntos',
    'polegar-dedos': 'polegar e dedos juntos',
    'alternado-dedos': 'baixo alternado e dedos juntos',
    indicador: 'indicador',
    medio: 'médio',
    anelar: 'anelar',
    passa: 'pausa',
}

export interface ItemLegenda {
    simbolo: string
    texto: string
}

/** Só os símbolos que aparecem neste ritmo. */
export function legendaDoRitmo(r: Ritmo): ItemLegenda[] {
    const tem = (...acoes: AcaoGolpe[]) => r.golpes.some((g) => acoes.includes(g.acao))
    const comPalheta = r.tecnica === 'baixo-e-batida'
    const itens: [boolean, string, string][] = [
        [tem('baixo', 'baixo-agudo'), '↓', 'para baixo'],
        [tem('cima'), '↑', 'para cima'],
        [tem('abafado-baixo', 'abafado-cima'), '×', 'abafado, só o chiado das cordas'],
        [
            tem('polegar', 'polegar-alternado', 'polegar-dedos', 'alternado-dedos'),
            'P',
            comPalheta ? 'baixo do acorde (polegar ou palheta)' : 'polegar no baixo do acorde',
        ],
        [tem('polegar-alternado', 'alternado-dedos'), 'P′', 'baixo alternado, em outra corda grave'],
        [tem('dedos', 'polegar-dedos', 'alternado-dedos'), 'ima', 'indicador, médio e anelar puxam juntos'],
        [tem('indicador', 'medio', 'anelar'), 'i m a', 'indicador, médio e anelar, um por vez'],
        [r.golpes.some((g) => g.acento), '>', 'acento, mais forte'],
        [r.golpes.some((g) => g.curto), '•', 'curto, cale as cordas'],
        [tem('passa'), '–', r.tecnica === 'dedilhado' ? 'pausa, nenhum dedo toca' : 'a mão passa sem tocar'],
    ]
    return itens.filter(([usa]) => usa).map(([, simbolo, texto]) => ({ simbolo, texto }))
}

/** Descrição para leitores de tela: "Xote, 2/4: 1 polegar no baixo com acento, …". */
export function descricaoDoRitmo(r: Ritmo): string {
    const golpes = gruposDaGrade(r)
        .flatMap((g) => g.celulas)
        .filter((c) => c.golpe.acao !== 'passa')
        .map((c) => {
            const extra = `${c.golpe.acento ? ' com acento' : ''}${c.golpe.curto ? ' curto' : ''}`
            const onde = `tempo ${tempoDaCelula(r, c.indice)}`
            return `${onde}, ${NOMES[c.golpe.acao]}${extra}`
        })
    return `Batida ${r.nome}, ${r.compasso}: ${golpes.join('; ')}`
}

/** "1", "1 e", "2, última parte"… com o compasso quando o padrão tem dois. */
function tempoDaCelula(r: Ritmo, indice: number): string {
    const tempos = temposDoCompasso(r.compasso)
    const total = Math.floor(indice / r.porTempo)
    const parte = (indice % r.porTempo) / r.porTempo
    const nomes: Record<number, string> = { 0: '', 0.25: ' logo depois', 0.5: ' e', 0.75: ' última parte' }
    const compasso = compassosDoPadrao(r) > 1 ? ` do compasso ${Math.floor(total / tempos) + 1}` : ''
    return `${(total % tempos) + 1}${nomes[parte] ?? ''}${compasso}`
}

/** Prévia curta do padrão para listas: "↓ · ↓↑ · ↑↓↑". */
export function previaDoRitmo(r: Ritmo): string {
    const simbolo = ({ acao }: GolpeRitmo): string => {
        const d = DESENHO[acao]
        if (d === 'seta-baixo') return '↓'
        if (d === 'seta-cima') return '↑'
        if (d === 'x-baixo' || d === 'x-cima') return '×'
        if (d === 'vazio') return '·'
        const l = LETRAS[acao]
        return l?.polegar ? 'P' : l?.dedos === 'ima' ? 'I' : (l?.dedos ?? '')
    }
    return gruposDaGrade(r)
        .map((g) => g.celulas.map((c) => simbolo(c.golpe)).join(''))
        .join(' ')
}

// #endregion

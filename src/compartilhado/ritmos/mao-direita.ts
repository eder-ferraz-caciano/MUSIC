import type { GolpeRitmo } from './ritmos.tipos'

// #region Voz do acorde: quais cordas cada parte da mão alcança

export interface CordaSoando {
    /** 6 = Mi grave, 1 = Mi agudo. */
    corda: number
    nota: string
}

export interface VozAcorde {
    /** Todas as cordas do acorde, da mais grave à mais aguda. */
    cordas: readonly CordaSoando[]
    baixo: CordaSoando
    alternado: CordaSoando
}

/** Uma corda atacada, com atraso (s) dentro do golpe e força de 0 a 1. */
export interface AtaqueCorda extends CordaSoando {
    atraso: number
    forca: number
}

/** Indicador, médio e anelar: as três cordas mais agudas fora do baixo. */
export function cordasDosDedos(voz: VozAcorde): CordaSoando[] {
    return voz.cordas.filter((c) => c.corda !== voz.baixo.corda).slice(-3)
}

/** Cordas agudas da palheta: até quatro, sem o baixo. */
const agudas = (voz: VozAcorde): CordaSoando[] => voz.cordas.filter((c) => c.corda !== voz.baixo.corda).slice(-4)

// #endregion

// #region Golpe → cordas atacadas

/** Tempo entre uma corda e outra na batida; encolhe em andamento rápido. */
const PASSO_BATIDA_S = 0.011

const varrer = (cordas: readonly CordaSoando[], duracao: number, forca: number): AtaqueCorda[] => {
    const passo = Math.min(PASSO_BATIDA_S, (duracao * 0.3) / Math.max(cordas.length, 1))
    return cordas.map((c, i) => ({ ...c, atraso: i * passo, forca }))
}

/** Cordas que o golpe ataca; `duracao` é a da célula em segundos. */
export function ataquesDoGolpe(g: GolpeRitmo, voz: VozAcorde, duracao: number): AtaqueCorda[] {
    const dedos = cordasDosDedos(voz)
    const pulsar = (c: CordaSoando, forca: number): AtaqueCorda => ({ ...c, atraso: 0, forca })
    const puxada = () => dedos.map((c) => pulsar(c, g.acento ? 0.85 : 0.65))
    const polegar = (c: CordaSoando) => pulsar(c, g.acento ? 0.95 : 0.8)
    switch (g.acao) {
        case 'baixo':
            return varrer(voz.cordas, duracao, g.acento ? 0.95 : 0.68)
        case 'baixo-agudo':
            return varrer(agudas(voz), duracao, g.acento ? 0.85 : 0.6)
        case 'cima':
            // Para cima a palheta pega só as agudas, e mais leve
            return varrer([...agudas(voz)].reverse(), duracao, g.acento ? 0.82 : 0.55)
        case 'polegar':
            return [polegar(voz.baixo)]
        case 'polegar-alternado':
            return [polegar(voz.alternado)]
        case 'dedos':
            return puxada()
        case 'polegar-dedos':
            return [polegar(voz.baixo), ...puxada()]
        case 'alternado-dedos':
            return [polegar(voz.alternado), ...puxada().filter((a) => a.corda !== voz.alternado.corda)]
        case 'indicador':
            return dedos.slice(0, 1).map((c) => pulsar(c, 0.65))
        case 'medio':
            return dedos.slice(-2, dedos.length > 1 ? -1 : undefined).map((c) => pulsar(c, 0.65))
        case 'anelar':
            return dedos.slice(-1).map((c) => pulsar(c, g.acento ? 0.85 : 0.7))
        default:
            return []
    }
}

export const ehAbafado = (g: GolpeRitmo): boolean => g.acao === 'abafado-baixo' || g.acao === 'abafado-cima'

/** Quanto dura uma nota curta: seca, mas audível em qualquer andamento. */
export const duracaoCurta = (duracaoCelula: number): number => Math.min(0.17, Math.max(0.07, duracaoCelula * 0.55))

// #endregion

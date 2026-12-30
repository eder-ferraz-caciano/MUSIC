import { audio } from './audio'
import { golpesDaCelula } from './bateria'
import type { VozAcorde } from './ritmos/mao-direita'
import type { BandaRitmo } from './ritmos/ritmos.tipos'

// #region Banda de apoio: bateria e baixo gravados (audio.ts), na levada de cada ritmo

/** "E2" → "E1". */
const umaOitavaAbaixo = (nota: string) => nota.replace(/-?\d+$/, (o) => String(Number(o) - 1))

export const banda = {
    /** Baixa as gravações (chamar num gesto do aluno, antes de tocar). */
    preparar: () => audio.prepararBanda(),

    /** Toca a célula da levada no horário do áudio; o baixo segue o acorde, uma oitava abaixo. */
    tocar(levada: BandaRitmo, celula: number, voz: VozAcorde | null, hora: number) {
        golpesDaCelula(levada, celula).forEach((g) => audio.tocarBateria(g, hora))
        const grau = levada.baixo[celula]
        if (voz && (grau === 'R' || grau === 'Q')) {
            const corda = grau === 'R' ? voz.baixo : voz.alternado
            audio.tocarBaixo(umaOitavaAbaixo(corda.nota), hora)
        }
    },
}
// #endregion

import { audio } from '../audio'
import { ataquesDoGolpe, duracaoCurta, ehAbafado, type VozAcorde } from './mao-direita'
import type { GolpeRitmo } from './ritmos.tipos'

// #region Violão virtual: aplica cada golpe às cordas, no horário do áudio

export interface SomCordas {
    pulsarCorda(corda: number, nota: string, hora: number, forca: number): void
    abafarCordas(hora: number): void
    rasparCordas(hora: number, forca: number): void
}

/** Guarda o acorde anterior: na troca, a mão esquerda solta as cordas que ainda soavam. */
export function criarTocador(som: SomCordas = audio) {
    let vozAnterior: VozAcorde | null = null
    return {
        /** `duracao` é a da célula, em segundos. */
        tocar(golpe: GolpeRitmo, voz: VozAcorde, hora: number, duracao: number) {
            if (vozAnterior && vozAnterior !== voz) som.abafarCordas(hora)
            vozAnterior = voz
            if (ehAbafado(golpe)) {
                som.abafarCordas(hora)
                som.rasparCordas(hora, golpe.acento ? 0.9 : golpe.acao === 'abafado-cima' ? 0.35 : 0.5)
                return
            }
            const ataques = ataquesDoGolpe(golpe, voz, duracao)
            ataques.forEach((a) => som.pulsarCorda(a.corda, a.nota, hora + a.atraso, a.forca))
            if (golpe.curto && ataques.length) som.abafarCordas(hora + duracaoCurta(duracao))
        },
        reiniciar() {
            vozAnterior = null
        },
    }
}

// #endregion

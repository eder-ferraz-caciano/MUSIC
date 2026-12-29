import { banda } from '../banda'
import type { VozAcorde } from './mao-direita'
import type { EventoRitmo } from './motor'
import type { Ritmo } from './ritmos.tipos'
import { criarTocador } from './tocador'

// #region Condutor: uma célula do ritmo vira violão e banda no mesmo horário

export interface Mixagem {
    violao: boolean
    banda: boolean
}

export function criarCondutor() {
    const tocador = criarTocador()
    return {
        /** `hora` já inclui o atraso da célula; `bpm` dá a duração em segundos. */
        tocar(r: Ritmo, e: EventoRitmo, voz: VozAcorde | null, hora: number, bpm: number, mix: Mixagem) {
            if (mix.violao && voz) tocador.tocar(e.golpe, voz, hora, (e.duracao * 60) / bpm)
            if (mix.banda) banda.tocar(r.banda, e.celula, voz, hora)
        },
        reiniciar: () => tocador.reiniciar(),
    }
}

// #endregion

// #region Fila de desenhos presos ao relógio do áudio

interface Desenho {
    hora: number
    fn: () => void
}

/**
 * Desenhos com horário no AudioContext. A cada quadro, roda em ordem TODOS os que já venceram:
 * um quadro atrasado nunca é descartado, então a tela volta ao tempo certo no quadro seguinte
 * em vez de ficar um tempo atrás (o Tone.Draw descarta eventos quando o quadro atrasa).
 */
export class FilaVisual {
    private pendentes: Desenho[] = []

    agendar(fn: () => void, hora: number) {
        this.pendentes.push({ fn, hora })
    }

    /** Roda os desenhos com hora ≤ agora (em ordem de hora); devolve quantos rodou. */
    descarregar(agora: number): number {
        if (!this.pendentes.length) return 0
        const vencidos = this.pendentes.filter((d) => d.hora <= agora).sort((a, b) => a.hora - b.hora)
        if (!vencidos.length) return 0
        this.pendentes = this.pendentes.filter((d) => d.hora > agora)
        vencidos.forEach((d) => d.fn())
        return vencidos.length
    }

    limpar() {
        this.pendentes = []
    }

    get tamanho(): number {
        return this.pendentes.length
    }
}

// #endregion

// #region One Minute Changes contado pelo microfone

/** Com o microfone confirmando cada acorde, o teto de recorde sobe (não há como "clicar"). */
export const MAX_TROCAS_MIC_POR_MINUTO = 90

/** O reconhecimento já exige som estável; aqui basta confirmar na leitura seguinte (evita o "meio do caminho"). */
export const SEGURAR_MS = 60

export type LadoTroca = 'de' | 'para'

/**
 * Conta trocas reais: só soma quando o acorde estável passa a ser o OUTRO do par.
 * Repetir o mesmo acorde, silêncio ou acorde errado não contam.
 */
export class ContadorTrocasMic {
    private atual: LadoTroca | null = null
    private candidato: { lado: LadoTroca; desde: number } | null = null
    trocas = 0

    /** Alimenta com o lado reconhecido agora (ou null) e o instante em ms; devolve true se contou uma troca. */
    ouvir(lado: LadoTroca | null, agoraMs: number): boolean {
        if (lado === null || lado === this.atual) {
            this.candidato = null
            return false
        }
        if (!this.candidato || this.candidato.lado !== lado) {
            this.candidato = { lado, desde: agoraMs }
            return false
        }
        if (agoraMs - this.candidato.desde < SEGURAR_MS) return false
        const anterior = this.atual
        this.atual = lado
        this.candidato = null
        if (anterior === null) return false
        this.trocas++
        return true
    }

    zerar() {
        this.atual = null
        this.candidato = null
        this.trocas = 0
    }
}

/** Recorde confirmado pelo microfone: só precisa ser fisicamente plausível. */
export const recordeMicPlausivel = (porMinuto: number): boolean =>
    Number.isFinite(porMinuto) && porMinuto >= 0 && porMinuto <= MAX_TROCAS_MIC_POR_MINUTO

/** Vale recorde: pelo microfone basta ser plausível; no botão, valem as regras contra clique em série. */
export const valeRecorde = (porMinuto: number, peloMicrofone: boolean, regraBotao: boolean): boolean =>
    peloMicrofone ? recordeMicPlausivel(porMinuto) : regraBotao

// #endregion

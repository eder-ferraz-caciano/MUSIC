// #region Abertura do microfone compatível com iOS/Safari (afinador e reconhecimento)

export type ErroMicrofone = 'negado' | 'sem-suporte' | 'sem-microfone'

export interface MicrofoneAberto {
    contexto: AudioContext
    stream: MediaStream
    fonte: MediaStreamAudioSourceNode
}

/** Captação crua: sem filtros que distorcem a altura/harmônicos. */
const RESTRICOES: MediaStreamConstraints = {
    audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
}

/**
 * Chamar direto do clique: o AudioContext nasce e recebe resume() ainda dentro do
 * gesto (antes do await getUserMedia); senão o Safari o deixa suspenso e mudo.
 * `cancelado()` true depois da permissão (saiu da tela) libera tudo e devolve null.
 */
export async function abrirMicrofone(
    cancelado: () => boolean = () => false,
): Promise<MicrofoneAberto | ErroMicrofone | null> {
    if (!globalThis.navigator?.mediaDevices?.getUserMedia || typeof globalThis.AudioContext === 'undefined')
        return 'sem-suporte'
    const contexto = new AudioContext()
    const retomada = contexto.resume().catch(() => undefined)
    let stream: MediaStream
    try {
        stream = await navigator.mediaDevices.getUserMedia(RESTRICOES)
    } catch (e) {
        void contexto.close()
        const nome = e instanceof Error ? e.name : ''
        return nome === 'NotFoundError' || nome === 'OverconstrainedError' ? 'sem-microfone' : 'negado'
    }
    if (cancelado()) {
        stream.getTracks().forEach((t) => t.stop())
        void contexto.close()
        return null
    }
    await retomada
    // Alguns Safari só retomam depois da permissão: tenta de novo
    if (contexto.state === 'suspended') await contexto.resume().catch(() => undefined)
    return { contexto, stream, fonte: contexto.createMediaStreamSource(stream) }
}

// #endregion

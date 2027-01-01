// #region Abertura do microfone compatível com iOS/Safari (afinador e reconhecimento)

export type ErroMicrofone = 'negado' | 'sem-suporte' | 'sem-microfone' | 'ocupado'

/** O que dizer ao aluno em cada falha (uma fonte só para todas as telas). */
export const MENSAGEM_MICROFONE: Record<ErroMicrofone, { titulo: string; texto: string }> = {
    negado: {
        titulo: 'Microfone bloqueado',
        texto: 'Permita o acesso ao microfone nas configurações do navegador e tente de novo.',
    },
    'sem-suporte': {
        titulo: 'Navegador sem suporte',
        texto: 'Este navegador não permite usar o microfone. Abra o app num navegador atual.',
    },
    'sem-microfone': { titulo: 'Nenhum microfone encontrado', texto: 'Conecte um microfone e tente de novo.' },
    ocupado: {
        titulo: 'Microfone em uso',
        texto: 'Outro programa está usando o microfone. Feche chamadas e gravadores e tente de novo.',
    },
}

/** Mensagem do estado atual, ou null se não é uma falha. */
export const erroDoMicrofone = (estado: string) =>
    estado in MENSAGEM_MICROFONE ? MENSAGEM_MICROFONE[estado as ErroMicrofone] : null

export interface MicrofoneAberto {
    contexto: AudioContext
    stream: MediaStream
    fonte: MediaStreamAudioSourceNode
}

/** Captação crua: sem filtros que distorcem a altura/harmônicos. */
const RESTRICOES: MediaStreamConstraints = {
    audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
}

/** Alguns navegadores deixam o `resume()` sem resposta: segue depois deste tempo. */
const ESPERA_RETOMADA_MS = 2000
const limitar = (retomada: Promise<void>) =>
    Promise.race([retomada, new Promise<void>((r) => setTimeout(r, ESPERA_RETOMADA_MS))])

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
        if (nome === 'NotFoundError' || nome === 'OverconstrainedError') return 'sem-microfone'
        return nome === 'NotReadableError' || nome === 'AbortError' ? 'ocupado' : 'negado'
    }
    const liberar = () => {
        stream.getTracks().forEach((t) => t.stop())
        void contexto.close()
        return null
    }
    if (cancelado()) return liberar()
    await limitar(retomada)
    // Alguns Safari só retomam depois da permissão: tenta de novo
    if (contexto.state === 'suspended') await limitar(contexto.resume().catch(() => undefined))
    // Saiu da tela enquanto o áudio retomava
    if (cancelado()) return liberar()
    return { contexto, stream, fonte: contexto.createMediaStreamSource(stream) }
}

// #endregion

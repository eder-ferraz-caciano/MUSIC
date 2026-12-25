// #region Riffs autorais de power chord (escritos para o Roda; sem música protegida)

/** Um golpe do riff: power chord (nome do dicionário) ou pausa, e se vai abafado com a palma. */
export interface GolpeRiff {
    acorde: string | null
    abafado: boolean
}

export interface RiffGuitarra {
    id: string
    titulo: string
    bpm: number
    /** Ideia do riff em uma frase. */
    dica: string
    /** Notação curta: "E5." = abafado, "-" = pausa; uma colcheia por item. */
    notacao: string
}

export const RIFFS_GUITARRA: readonly RiffGuitarra[] = [
    {
        id: 'galope-em-mi',
        titulo: 'Galope em Mi',
        bpm: 90,
        dica: 'Só E5 abafado, com acento no 1º golpe: a base de todo riff de rock.',
        notacao: 'E5 E5. E5. E5. E5 E5. E5. E5.',
    },
    {
        id: 'subida-de-garagem',
        titulo: 'Subida de garagem',
        bpm: 100,
        dica: 'A forma de G5 anda duas casas: o desenho da mão não muda.',
        notacao: 'E5. E5. G5 G5 A5. A5. G5 -',
    },
    {
        id: 'quinta-que-volta',
        titulo: 'A quinta que volta',
        bpm: 84,
        dica: 'Abafado nos graves, aberto no D5: o contraste é o riff.',
        notacao: 'A5. A5. A5. C5 D5 - C5 A5',
    },
]

/** Converte a notação curta em golpes ("E5." → abafado; "-" → pausa). */
export function lerNotacao(notacao: string): GolpeRiff[] {
    return notacao
        .trim()
        .split(/\s+/)
        .map((t) =>
            t === '-' ? { acorde: null, abafado: false } : { acorde: t.replace(/\.$/, ''), abafado: t.endsWith('.') },
        )
}

/** Duração de uma colcheia em ms no andamento dado. */
export const msColcheia = (bpm: number): number => 30000 / bpm

// #endregion

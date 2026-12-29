// #region Riffs autorais de power chord (escritos para o Music; sem música protegida)

/** Um golpe do riff: power chord (nome do dicionário) ou pausa, e se vai abafado com a palma. */
export interface GolpeRiff {
    acorde: string | null
    abafado: boolean
}

export interface RiffGuitarra {
    id: string
    titulo: string
    bpm: number
    /** Ideia do riff em uma frase; acordes entre chaves, para a notação do aluno. */
    dica: string
    /** Notação curta: "E5." = abafado, "-" = pausa; uma colcheia por item. */
    notacao: string
}

export const RIFFS_GUITARRA: readonly RiffGuitarra[] = [
    {
        id: 'mi-e-la-abertos',
        titulo: 'Mi e Lá abertos',
        bpm: 70,
        dica: 'Sem abafar: quatro golpes de {E5} e quatro de {A5}, deixando cada um soar inteiro.',
        notacao: 'E5 - E5 - A5 - A5 -',
    },
    {
        id: 'pulso-em-mi',
        titulo: 'Pulso em Mi',
        bpm: 90,
        dica: '{E5} abafado em colcheias; o 1º e o 5º golpes soam abertos, como acento: a base de todo riff de rock.',
        notacao: 'E5 E5. E5. E5. E5 E5. E5. E5.',
    },
    {
        id: 'subida-de-garagem',
        titulo: 'Subida de garagem',
        bpm: 100,
        dica: '{G5} e {C5} têm o mesmo desenho: a mão só desce uma corda.',
        notacao: 'E5. E5. G5 G5 C5. C5. G5 -',
    },
    {
        id: 'quinta-que-volta',
        titulo: 'A quinta que volta',
        bpm: 84,
        dica: 'Três power chords com corda solta: abafado no {A5}, aberto no {D5} e no {E5}. O contraste é o riff.',
        notacao: 'A5. A5. A5. D5 E5 - D5 A5.',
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

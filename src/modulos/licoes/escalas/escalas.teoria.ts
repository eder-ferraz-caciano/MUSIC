// #region Tipo do texto de teoria de cada escala

/** Texto explicativo exibido no cartão de teoria da escala. */
export interface TeoriaEscala {
    formula: string // graus da escala
    carater: string // adjetivos do som
    usadaEm: string // gêneros e contextos
    segredo: string // a lógica/segredo central da escala
}

// #endregion

// #region Teoria por escala (chave = chave do template em escalas.dados)

export const TEORIA_ESCALAS: Record<string, TeoriaEscala> = {
    major_pentatonic: {
        formula: '1 – 2 – 3 – 5 – 6',
        carater: 'Alegre · Melódico · Leve',
        usadaEm: 'Pop, Country, Rock melódico, solos de Blues "feliz"',
        segredo:
            'A escala maior sem a 4ª e a 7ª — as duas notas que causam mais tensão. O resultado é puro melodia sem atrito. Toque sobre qualquer acorde maior ou dominante e vai soar bem.',
    },
    minor_pentatonic: {
        formula: '1 – b3 – 4 – 5 – b7',
        carater: 'Escuro · Poderoso · Direto',
        usadaEm: 'Rock, Blues, Metal, Hard Rock, Funk',
        segredo:
            'A escala mais usada no mundo para improvisar no violão. Remove a 2ª e a 6ª da menor natural, eliminando as notas mais "instáveis". Cinco notas, cinco shapes — decore os shapes de cor e o braço inteiro vira playground.',
    },
    blues: {
        formula: '1 – b3 – 4 – b5 – 5 – b7',
        carater: 'Tenso · Expressivo · Choroso',
        usadaEm: 'Blues, Jazz, Rock, Soul, R&B',
        segredo:
            'É a pentatônica menor com um único acréscimo: o b5 (tritono), chamado de "Blue Note". Essa nota fica entre o 4 e o 5, criando uma tensão intensa que "quer" resolver. Use-a como passagem ou bend — não como nota de pouso.',
    },
    major: {
        formula: '1 – 2 – 3 – 4 – 5 – 6 – 7',
        carater: 'Alegre · Estável · Luminoso',
        usadaEm: 'Pop, Rock, Sertanejo, Clássico, MPB',
        segredo:
            'A escala-mãe de toda harmonia ocidental. Padrão de tons e semitons: T-T-S-T-T-T-S. Todo acorde de uma tonalidade maior nasce dela. Domine os 7 desenhos desta e você entende de onde todos os outros modos vêm.',
    },
    dorian: {
        formula: '1 – 2 – b3 – 4 – 5 – 6 – b7',
        carater: 'Menor com esperança · Groovy · Sofisticado',
        usadaEm: 'Jazz, Fusion, Rock Progressivo, Funk, Santana',
        segredo:
            'Pegue a escala menor natural e eleve a 6ª em um semitom. Esse único ajuste transforma um som sombrio em algo mais aberto e jazzístico. É o 2º modo da escala maior — em Dó maior, o Ré Dórico usa exatamente as mesmas notas.',
    },
    mixolydian: {
        formula: '1 – 2 – 3 – 4 – 5 – 6 – b7',
        carater: 'Maior com garra · Blues · Dominante',
        usadaEm: 'Blues, Rock clássico, Funk, sobre acordes dominantes (7)',
        segredo:
            'A escala maior com a 7ª abaixada. Essa mudança cria a tensão do acorde dominante (1-3-5-b7). Use Mixolídio sempre que o acorde do momento for um X7 (dominante). Hendrix, Clapton e Stevie Ray Vaughan vivem nela.',
    },
    phrygian: {
        formula: '1 – b2 – b3 – 4 – 5 – b6 – b7',
        carater: 'Sombrio · Exótico · Dramático',
        usadaEm: 'Metal, Flamenco, Música árabe/espanhola, Thrash',
        segredo:
            'A assinatura do Frígio é o intervalo de semitom entre a tônica e a 2ª (b2). Esse meio-passo descendente cria imediata tensão e exotismo. É o 3º modo da escala maior. O riff de "Wherever I May Roam" (Metallica) é Frígio puro.',
    },
    lydian: {
        formula: '1 – 2 – 3 – #4 – 5 – 6 – 7',
        carater: 'Etéreo · Mágico · Onírico',
        usadaEm: 'Rock progressivo, Cinema (John Williams), Satriani, Steve Vai',
        segredo:
            'A escala maior com a 4ª elevada um semitom (#4). Essa nota cria um tritono acima da tônica, gerando tensão "suspensa" sem resolução imediata — o som que você associa a voo, magia ou épico. É o 4º modo da escala maior.',
    },
    minor: {
        formula: '1 – 2 – b3 – 4 – 5 – b6 – b7',
        carater: 'Melancólico · Introspectivo · Sério',
        usadaEm: 'Rock, Metal, Música clássica, Baladas',
        segredo:
            'A escala menor natural é o 6º modo da escala maior (Modo Eólio). Em Dó maior, a escala de Lá menor natural usa as mesmas notas — são "relativas". A diferença é apenas qual nota você trata como tônica, o que muda todo o caráter.',
    },
    harmonic_minor: {
        formula: '1 – 2 – b3 – 4 – 5 – b6 – 7',
        carater: 'Dramático · Oriental · Neoclássico',
        usadaEm: 'Metal neoclássico, Música árabe, Bach, Yngwie Malmsteen',
        segredo:
            'A menor natural com a 7ª elevada. Isso cria um intervalo de 3 semitons entre b6 e 7 — o "salto árabe" característico. A motivação é harmônica: com a 7ª elevada, o acorde V vira um V7 (dominante), resolvendo muito mais fortemente para o i.',
    },
    melodic_minor: {
        formula: '1 – 2 – b3 – 4 – 5 – 6 – 7',
        carater: 'Suave · Jazzístico · Sofisticado',
        usadaEm: 'Jazz, Bossa Nova, MPB, música de câmara',
        segredo:
            'A menor harmônica resolve o "salto árabe" elevando também a 6ª. O resultado é uma escala que sobe suavemente como a maior, mas com o b3 que mantém o caráter menor. No jazz é usada também sobre acordes mMaj7 e outros acordes de tensão.',
    },
    diminished: {
        formula: '1 – 2 – b3 – 4 – b5 – b6 – 6 – 7',
        carater: 'Tenso · Instável · Suspense',
        usadaEm: 'Jazz (sobre acordes dim7), Metal, Trilhas sonoras',
        segredo:
            'Escala simétrica de 8 notas com padrão fixo de Tom-Semitom. Essa simetria tem uma consequência prática enorme: a escala se repete a cada 3 casas no braço. Existem apenas 3 formas únicas da escala diminuta — cada uma cobre 4 tônicas diferentes.',
    },
    whole_tone: {
        formula: '1 – 2 – 3 – #4 – #5 – b7',
        carater: 'Flutuante · Sem direção · Impressionista',
        usadaEm: 'Jazz (sobre dom7#5/dom7+), Debussy, trilhas de suspense',
        segredo:
            'Todos os intervalos são tons inteiros — não há semitons. Isso elimina qualquer sensação de repouso ou resolução. A escala também é completamente simétrica, repetindo a cada 2 casas. Só existem 2 formas únicas no mundo inteiro (C e C#).',
    },
}

// #endregion

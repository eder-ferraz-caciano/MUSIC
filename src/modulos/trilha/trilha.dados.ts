import type { IdBatida } from '../../compartilhado/batidas'

// #region Tipos dos passos da trilha

interface PassoBase {
    titulo: string
    /** Parágrafos curtos de explicação. */
    texto: string[]
    xp: number
}

export type PassoTrilha =
    | (PassoBase & { tipo: 'leitura' })
    | (PassoBase & { tipo: 'afinar' })
    | (PassoBase & { tipo: 'acorde'; acorde: string; dicas: string[] })
    | (PassoBase & { tipo: 'troca'; de: string; para: string })
    | (PassoBase & { tipo: 'batida'; batida: IdBatida; bpm: number; acordes: string[] })
    | (PassoBase & { tipo: 'musica'; rota: string })
    /** Treino de ritmo medido pelo app (calibra a latência e pontua os toques). */
    | (PassoBase & { tipo: 'ritmo'; meta: number })
    /** Primeiro minuto: tocar a 6ª corda solta e ouvir o acerto. */
    | (PassoBase & { tipo: 'primeiro-som' })

export type TipoPasso = PassoTrilha['tipo']

export interface DiaTrilha {
    dia: number
    titulo: string
    minutos: number
    passos: PassoTrilha[]
}

// #endregion

// #region Conteúdo: 7 dias até a primeira música

export const TRILHA: readonly DiaTrilha[] = [
    {
        dia: 1,
        titulo: 'Conhecendo o violão',
        minutos: 7,
        passos: [
            {
                tipo: 'primeiro-som',
                titulo: 'Seu primeiro som',
                xp: 10,
                texto: ['Toque a corda mais grossa, solta, sem apertar nada. O app escuta e avisa quando ouviu.'],
            },
            {
                tipo: 'leitura',
                titulo: 'Postura',
                xp: 10,
                texto: [
                    'Sente na ponta da cadeira, costas retas e ombros soltos.',
                    'Apoie o violão na perna direita, com o braço levemente para cima.',
                    'O polegar da mão esquerda fica atrás do braço, mais ou menos no meio.',
                ],
            },
            {
                tipo: 'leitura',
                titulo: 'Palheta ou dedos',
                xp: 10,
                texto: [
                    'Palheta: segure entre o polegar e a lateral do indicador, deixando só a pontinha para fora.',
                    'Dedos: polegar para as cordas graves; indicador, médio e anelar para as agudas.',
                    'Mão relaxada: força demais cansa e deixa o som duro.',
                ],
            },
            {
                tipo: 'leitura',
                titulo: 'Nomes das cordas',
                xp: 10,
                texto: [
                    'Da mais grossa para a mais fina: Mi, Lá, Ré, Sol, Si, Mi (E A D G B E).',
                    'A corda mais fina é a 1ª; a mais grossa é a 6ª.',
                    'Para decorar, use as sílabas das notas: "MIlton LÁ REzou SOLzinho SIM, MIlton".',
                ],
            },
            {
                tipo: 'afinar',
                titulo: 'Afine o violão',
                xp: 20,
                texto: [
                    'Violão desafinado faz até o acorde certo soar errado.',
                    'Abra o afinador e ajuste corda por corda.',
                ],
            },
        ],
    },
    {
        dia: 2,
        titulo: 'Uma forma, três acordes: Em, Am e E',
        minutos: 9,
        passos: [
            {
                tipo: 'acorde',
                titulo: 'Mi menor (Em)',
                acorde: 'Em',
                xp: 20,
                texto: ['O acorde mais fácil: só dois dedos e todas as cordas tocam.'],
                dicas: ['Dedos 2 e 3 na casa 2 das cordas 5 e 4.', 'Use a ponta dos dedos, bem perto do traste.'],
            },
            {
                tipo: 'acorde',
                titulo: 'Lá menor (Am)',
                acorde: 'Am',
                xp: 20,
                texto: ['Mesma forma do Em, uma corda abaixo, mais o dedo 1.'],
                dicas: ['Não toque a 6ª corda (marcada com X).', 'Arqueie os dedos para não abafar a 1ª corda.'],
            },
            {
                tipo: 'acorde',
                titulo: 'Mi maior (E)',
                acorde: 'E',
                xp: 20,
                texto: ['É o Am inteiro subindo uma corda: a mesma forma, agora com as seis cordas.'],
                dicas: ['Dedo 1 na casa 1 da 3ª corda.', 'Todas as cordas tocam.'],
            },
            {
                tipo: 'troca',
                titulo: 'Troca Em → Am',
                de: 'Em',
                para: 'Am',
                xp: 20,
                texto: ['Os dedos 2 e 3 só descem uma corda juntos. Quantas trocas você faz em 1 minuto?'],
            },
        ],
    },
    {
        dia: 3,
        titulo: 'D e A',
        minutos: 9,
        passos: [
            {
                tipo: 'acorde',
                titulo: 'Ré maior (D)',
                acorde: 'D',
                xp: 20,
                texto: ['Um triângulo de dedos nas três cordas mais finas.'],
                dicas: ['Toque só as 4 cordas mais finas.', 'Dedo 3 na casa 3 da 2ª corda.'],
            },
            {
                tipo: 'acorde',
                titulo: 'Lá maior (A)',
                acorde: 'A',
                xp: 20,
                texto: ['Três dedos lado a lado na casa 2: cabe apertado, e é assim mesmo.'],
                dicas: ['Não toque a 6ª corda.', 'Incline os dedos para a 1ª corda soar.'],
            },
            {
                tipo: 'troca',
                titulo: 'Troca D → A cronometrada',
                de: 'D',
                para: 'A',
                xp: 30,
                texto: ['Quantas trocas de D para A você faz em 1 minuto? Devagar e limpo vale mais.'],
            },
        ],
    },
    {
        dia: 4,
        titulo: 'G, C e a primeira batida',
        minutos: 10,
        passos: [
            {
                tipo: 'acorde',
                titulo: 'Sol maior (G)',
                acorde: 'G',
                xp: 20,
                texto: ['Um acorde aberto e cheio, presente em milhares de músicas.'],
                dicas: ['Comece pelo dedo da 6ª corda e vá descendo.', 'Todas as cordas tocam.'],
            },
            {
                tipo: 'acorde',
                titulo: 'Dó maior (C)',
                acorde: 'C',
                xp: 20,
                texto: ['Forma em "escada": cada dedo uma casa à frente. É o primeiro acorde que pede paciência.'],
                dicas: ['Não toque a 6ª corda.', 'O dedo 1 precisa deixar a 1ª corda soar.'],
            },
            {
                tipo: 'troca',
                titulo: 'Troca G → C cronometrada',
                de: 'G',
                para: 'C',
                xp: 30,
                texto: [
                    'Quantas trocas de G para C você faz em 1 minuto? Pense na forma do C antes de tirar os dedos do G.',
                ],
            },
            {
                tipo: 'batida',
                titulo: 'Batida: 4 para baixo',
                batida: 'quatro-baixo',
                bpm: 60,
                acordes: ['G'],
                xp: 20,
                texto: ['Um golpe para baixo em cada clique do metrônomo, segurando o G.'],
            },
        ],
    },
    {
        dia: 5,
        titulo: 'Batidas guiadas e o seu tempo medido',
        minutos: 10,
        passos: [
            {
                tipo: 'ritmo',
                titulo: 'Seu tempo, medido',
                meta: 50,
                xp: 25,
                texto: [
                    'Primeiro calibre: toque junto com 8 cliques. Depois treine: o app mede quanto dos seus toques cai no tempo.',
                ],
            },
            {
                tipo: 'batida',
                titulo: 'Baixo-cima',
                batida: 'basica',
                bpm: 60,
                acordes: ['Em'],
                xp: 25,
                texto: ['A mão nunca para: desce no tempo, sobe no contratempo.'],
            },
            {
                tipo: 'batida',
                titulo: 'Batida pop',
                batida: 'pop',
                bpm: 65,
                acordes: ['G'],
                xp: 30,
                texto: ['Nas pausas a mão continua se movendo, só não encosta nas cordas.'],
            },
        ],
    },
    {
        dia: 6,
        titulo: 'Trocas no tempo',
        minutos: 10,
        passos: [
            {
                tipo: 'ritmo',
                titulo: 'Ritmo medido: meta 60%',
                meta: 60,
                xp: 25,
                texto: ['Treine no tempo até 60% dos toques caírem na janela. Se o fone mudou, calibre de novo.'],
            },
            {
                tipo: 'batida',
                titulo: 'Em → G no metrônomo lento',
                batida: 'quatro-baixo',
                bpm: 55,
                acordes: ['Em', 'G'],
                xp: 30,
                texto: ['Um compasso de Em, um de G. Troque no último golpe, sem parar o tempo.'],
            },
            {
                tipo: 'troca',
                titulo: 'Troca Em → G',
                de: 'Em',
                para: 'G',
                xp: 20,
                texto: ['Quanto mais rápida a troca, mais fácil fica no tempo.'],
            },
            {
                tipo: 'batida',
                titulo: 'Ensaio do trecho: Em, G, D',
                batida: 'basica',
                bpm: 60,
                acordes: ['Em', 'G', 'D'],
                xp: 30,
                texto: ['Ensaie como na música: um compasso de cada acorde.'],
            },
        ],
    },
    {
        dia: 7,
        titulo: 'Sua primeira música',
        minutos: 10,
        passos: [
            {
                tipo: 'leitura',
                titulo: 'Aquecimento',
                xp: 10,
                texto: ['Afine o violão e toque Em e G algumas vezes.', 'Respire: errar faz parte, o tempo continua.'],
            },
            {
                tipo: 'musica',
                titulo: 'Primeiros passos (Em e G)',
                rota: '/musicas/primeiros-passos',
                xp: 50,
                texto: ['Toque a música inteira com a cifra sincronizada. Comece na velocidade 50%.'],
            },
        ],
    },
]

export const diaDaTrilha = (dia: number): DiaTrilha | undefined => TRILHA.find((d) => d.dia === dia)

/** Id estável de um passo ("d3-2"). */
export const idPasso = (dia: number, indice: number): string => `d${dia}-${indice}`

/** XP total de um dia. */
export const xpDoDia = (d: DiaTrilha): number => d.passos.reduce((t, p) => t + p.xp, 0)

// #endregion

import type { DiaTrilha } from './trilha.dados'

// #region Trilha de 7 dias para quem escolheu guitarra: power chords, palheta e palm mute

export const TRILHA_GUITARRA: readonly DiaTrilha[] = [
    {
        dia: 1,
        titulo: 'Conhecendo a guitarra',
        minutos: 7,
        passos: [
            {
                tipo: 'primeiro-som',
                titulo: 'Seu primeiro som',
                xp: 10,
                texto: ['Toque a corda mais grossa, solta, com a palheta. O app escuta e avisa quando ouviu.'],
            },
            {
                tipo: 'leitura',
                titulo: 'Postura',
                ilustracao: 'postura',
                xp: 10,
                texto: [
                    'Sentado: a guitarra apoia na perna direita, com o braço levemente para cima.',
                    'Em pé: ajuste a correia para a guitarra ficar na mesma altura de quando está sentado.',
                    'O polegar da mão esquerda fica atrás do braço, mais ou menos no meio.',
                ],
            },
            {
                tipo: 'leitura',
                titulo: 'Palheta',
                ilustracao: 'palheta',
                xp: 10,
                texto: [
                    'Segure entre o polegar e a lateral do indicador, deixando só a pontinha para fora.',
                    'Movimento curto, do pulso, não do braço inteiro.',
                    'Com distorção, palhetada leve já soa forte: não precisa bater.',
                ],
            },
            {
                tipo: 'afinar',
                titulo: 'Afine a guitarra',
                xp: 20,
                texto: [
                    'Guitarra desafinada com distorção soa suja na hora.',
                    'Da 6ª corda, a mais grossa, à 1ª, a mais fina: Mi, Lá, Ré, Sol, Si, Mi (E A D G B E).',
                    'Abra o afinador e ajuste corda por corda.',
                ],
            },
        ],
    },
    {
        dia: 2,
        titulo: 'Power chords {E5} e {A5}',
        minutos: 9,
        passos: [
            {
                tipo: 'acorde',
                titulo: 'Mi power ({E5})',
                acorde: 'E5',
                xp: 20,
                texto: ['Só tônica e quinta: a 6ª corda solta e dois dedos. Soa limpo até com muita distorção.'],
                dicas: ['Toque só as 3 cordas mais grossas.', 'Encoste a mão de leve nas outras para abafar.'],
            },
            {
                tipo: 'acorde',
                titulo: 'Lá power ({A5})',
                acorde: 'A5',
                xp: 20,
                texto: ['A mesma forma do {E5}, uma corda abaixo.'],
                dicas: [
                    'Dedos 2 e 3 na casa 2 das cordas 4 e 3; a 5ª corda soa solta.',
                    'A 6ª corda não toca: encoste nela o polegar, por cima do braço, ou a lateral da mão da palheta.',
                ],
            },
            {
                tipo: 'troca',
                titulo: 'Troca {E5} → {A5}',
                de: 'E5',
                para: 'A5',
                xp: 20,
                texto: ['A forma inteira desce uma corda. Quantas trocas você faz em 1 minuto?'],
            },
            {
                tipo: 'batida',
                titulo: 'Palhetada: 4 para baixo',
                batida: 'quatro-baixo',
                bpm: 70,
                acordes: ['E5'],
                xp: 20,
                texto: ['Uma palhetada para baixo em cada clique, segurando o {E5}.'],
            },
        ],
    },
    {
        dia: 3,
        titulo: 'A forma móvel: {G5} e {C5}',
        minutos: 9,
        passos: [
            {
                tipo: 'acorde',
                titulo: 'Sol power ({G5})',
                acorde: 'G5',
                xp: 20,
                texto: ['O dedo 1 na casa 3 da 6ª corda dá o nome. Esta forma anda pelo braço inteiro.'],
                dicas: ['Dedos 3 e 4 duas casas à frente, nas cordas 5 e 4.', 'Só três cordas tocam.'],
            },
            {
                tipo: 'acorde',
                titulo: 'Dó power ({C5})',
                acorde: 'C5',
                xp: 20,
                texto: ['A mesma forma do {G5}, uma corda abaixo: o desenho da mão não muda.'],
                dicas: ['Dedo 1 na casa 3 da 5ª corda.', 'A 6ª corda fica abafada pela ponta do dedo 1.'],
            },
            {
                tipo: 'troca',
                titulo: 'Troca {G5} → {C5} cronometrada',
                de: 'G5',
                para: 'C5',
                xp: 30,
                texto: ['A mão inteira desce uma corda, sem mudar o desenho. Quantas trocas em 1 minuto?'],
            },
        ],
    },
    {
        dia: 4,
        titulo: 'Abafado com a palma: o som “gordo” do rock',
        minutos: 9,
        passos: [
            {
                tipo: 'leitura',
                titulo: 'Abafado com a palma',
                ilustracao: 'palm-mute',
                xp: 10,
                texto: [
                    'Apoie a lateral da mão da palheta sobre as cordas, bem em cima da ponte.',
                    'Se a nota morrer, a mão está longe da ponte; se soar aberta, está em cima dela demais.',
                ],
            },
            {
                tipo: 'batida',
                titulo: '{E5} abafado, tudo para baixo',
                batida: 'quatro-baixo',
                bpm: 70,
                acordes: ['E5'],
                xp: 25,
                texto: [
                    'Todas as palhetadas para baixo e abafadas: é o “chug” do rock. Baixo-cima abafado fica para depois.',
                ],
            },
            {
                tipo: 'troca',
                titulo: 'Troca {E5} → {G5}',
                de: 'E5',
                para: 'G5',
                xp: 20,
                texto: ['Da corda solta para a forma móvel: o dedo 1 vai direto para a casa 3.'],
            },
        ],
    },
    {
        dia: 5,
        titulo: 'Seu tempo, medido',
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
                titulo: 'Abafado com a palma em colcheias',
                batida: 'oito-baixo',
                bpm: 70,
                acordes: ['E5'],
                xp: 25,
                texto: ['Mão apoiada na ponte, oito golpes para baixo por compasso, todos abafados.'],
            },
            {
                tipo: 'batida',
                titulo: 'Baixo-cima com {A5}',
                batida: 'basica',
                bpm: 70,
                acordes: ['A5'],
                xp: 25,
                texto: ['A mão nunca para: desce no tempo, sobe no contratempo.'],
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
                texto: ['Treine até 60% dos toques saírem no tempo.'],
            },
            {
                tipo: 'batida',
                titulo: '{E5} → {G5} no metrônomo',
                batida: 'quatro-baixo',
                bpm: 60,
                acordes: ['E5', 'G5'],
                xp: 30,
                texto: ['Um compasso de {E5}, um de {G5}. Troque no último golpe, sem parar o tempo.'],
            },
        ],
    },
    {
        dia: 7,
        titulo: 'Sua primeira música na guitarra',
        minutos: 10,
        passos: [
            {
                tipo: 'leitura',
                titulo: 'Power chords no lugar dos acordes',
                xp: 10,
                texto: [
                    'A música usa {Em} e {G}. Na guitarra, toque {E5} no lugar do {Em} e {G5} no lugar do {G}.',
                    'Afine antes e aqueça com algumas trocas {E5} → {G5}.',
                ],
            },
            {
                tipo: 'musica',
                titulo: 'Primeiros passos (com {E5} e {G5})',
                rota: '/musicas/primeiros-passos',
                xp: 50,
                texto: ['Toque a música inteira com a cifra sincronizada. Comece na velocidade 50%.'],
            },
        ],
    },
]

// #endregion

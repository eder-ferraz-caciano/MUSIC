import type { ChordId, CompassoMusica, LinhaMusica, Musica } from './musicas.tipos'

// #region Construtores curtos da cifra

/** Compasso: acorde + trecho de letra. */
const c = (acorde: ChordId, letra?: string): CompassoMusica => (letra ? { acorde, letra } : { acorde })

/** Linha a partir de compassos. */
const l = (...compassos: CompassoMusica[]): LinhaMusica => ({ compassos })

/** Linha instrumental: um compasso por acorde, sem letra. */
const inst = (...acordes: ChordId[]): LinhaMusica => l(...acordes.map((a) => c(a)))

// #endregion

// #region Repertório: só domínio público (1ª estrofe) ou composições originais

export const MUSICAS: readonly Musica[] = [
    {
        id: 'primeiros-passos',
        titulo: 'Primeiros Passos',
        origem: 'Composição original do Master Strings',
        nivel: 1,
        bpm: 70,
        compasso: 4,
        batida: 'quatro-baixo',
        acordes: ['Em', 'G'],
        secoes: [
            {
                nome: 'Parte A',
                linhas: [
                    l(c('Em', 'Um passo'), c('Em', 'de cada vez,'), c('G', 'a mão já'), c('G', 'sabe o caminho')),
                    l(c('Em', 'Mi menor,'), c('Em', 'depois Sol,'), c('G', 'meu violão'), c('G', 'não está sozinho')),
                ],
            },
            {
                nome: 'Parte B (instrumental)',
                linhas: [inst('G', 'G', 'Em', 'Em'), inst('G', 'G', 'Em', 'Em')],
            },
        ],
    },
    {
        id: 'ciranda-cirandinha',
        titulo: 'Ciranda, Cirandinha',
        origem: 'Domínio público — folclore brasileiro',
        nivel: 2,
        bpm: 90,
        compasso: 4,
        batida: 'basica',
        acordes: ['D', 'A'],
        secoes: [
            {
                nome: 'Estrofe',
                linhas: [
                    l(c('D', 'Ciranda,'), c('D', 'cirandinha,'), c('A', 'vamos todos'), c('D', 'cirandar')),
                    l(c('D', 'Vamos dar a'), c('D', 'meia volta,'), c('A', 'volta e meia'), c('D', 'vamos dar')),
                ],
            },
        ],
    },
    {
        id: 'atirei-o-pau-no-gato',
        titulo: 'Atirei o Pau no Gato',
        origem: 'Domínio público — folclore brasileiro',
        nivel: 1,
        bpm: 92,
        compasso: 4,
        batida: 'basica',
        acordes: ['C', 'G'],
        secoes: [
            {
                nome: 'Estrofe',
                linhas: [
                    l(
                        c('C', 'Atirei o pau no'),
                        c('C', 'gato-to,'),
                        c('G', 'mas o gato-to'),
                        c('C', 'não morreu-reu-reu'),
                    ),
                    l(
                        c('C', 'Dona Chica-ca'),
                        c('G', 'admirou-se-se'),
                        c('G', 'do berro, do berro'),
                        c('C', 'que o gato deu'),
                    ),
                ],
            },
        ],
    },
    {
        id: 'escravos-de-jo',
        titulo: 'Escravos de Jó',
        origem: 'Domínio público — folclore brasileiro',
        nivel: 2,
        bpm: 96,
        compasso: 4,
        batida: 'basica',
        acordes: ['D', 'A'],
        secoes: [
            {
                nome: 'Estrofe',
                linhas: [
                    l(c('D', 'Escravos de Jó'), c('A', 'jogavam caxangá'), c('A', 'Tira, põe,'), c('D', 'deixa ficar')),
                    l(c('D', 'Guerreiros com'), c('D', 'guerreiros fazem'), c('A', 'zigue, zigue,'), c('D', 'zá')),
                ],
            },
        ],
    },
    {
        id: 'marcha-soldado',
        titulo: 'Marcha Soldado',
        origem: 'Domínio público — folclore brasileiro',
        nivel: 1,
        bpm: 100,
        compasso: 4,
        batida: 'quatro-baixo',
        acordes: ['C', 'G'],
        secoes: [
            {
                nome: 'Estrofe',
                linhas: [
                    l(c('C', 'Marcha, soldado,'), c('G', 'cabeça de papel')),
                    l(c('G', 'Se não marchar direito,'), c('C', 'vai preso no quartel')),
                ],
            },
        ],
    },
    {
        id: 'peixe-vivo',
        titulo: 'Peixe Vivo',
        origem: 'Domínio público — folclore brasileiro',
        nivel: 1,
        bpm: 84,
        compasso: 4,
        batida: 'basica',
        acordes: ['G', 'D'],
        secoes: [
            {
                nome: 'Estrofe',
                linhas: [
                    l(c('G', 'Como pode o'), c('G', 'peixe vivo'), c('D', 'viver fora da'), c('G', 'água fria?')),
                    l(c('G', 'Como pode o'), c('G', 'peixe vivo'), c('D', 'viver fora da'), c('G', 'água fria?')),
                    l(c('G', 'Como poderei'), c('D', 'viver,'), c('D', 'sem a tua,'), c('G', 'companhia?')),
                ],
            },
        ],
    },
    {
        id: 'terezinha-de-jesus',
        titulo: 'Terezinha de Jesus',
        origem: 'Domínio público — folclore brasileiro',
        nivel: 2,
        bpm: 96,
        compasso: 3,
        batida: 'valsa',
        acordes: ['G', 'D', 'C'],
        secoes: [
            {
                nome: 'Estrofe',
                linhas: [
                    l(c('G', 'Terezinha'), c('G', 'de Jesus'), c('D', 'de uma queda'), c('G', 'foi ao chão')),
                    l(c('G', 'Acudiram três'), c('C', 'cavalheiros,'), c('D', 'todos três'), c('G', 'chapéu na mão')),
                ],
            },
        ],
    },
    {
        id: 'oh-susanna',
        titulo: 'Oh! Susanna',
        origem: 'Domínio público — Stephen Foster (1848)',
        nivel: 2,
        bpm: 100,
        compasso: 4,
        batida: 'basica',
        acordes: ['G', 'D', 'C'],
        secoes: [
            {
                nome: 'Estrofe',
                linhas: [
                    l(c('G', 'I come from'), c('G', 'Alabama with my'), c('G', 'banjo on my'), c('D', 'knee,')),
                    l(c('G', "I'm going to"), c('G', 'Louisiana, my'), c('D', 'true love for to'), c('G', 'see')),
                ],
            },
            {
                nome: 'Refrão (instrumental)',
                linhas: [inst('C', 'C', 'G', 'D'), inst('G', 'G', 'D', 'G')],
            },
        ],
    },
    {
        id: 'amazing-grace',
        titulo: 'Amazing Grace',
        origem: 'Domínio público — hino (1779)',
        nivel: 2,
        bpm: 80,
        compasso: 3,
        batida: 'valsa',
        acordes: ['G', 'C', 'D'],
        secoes: [
            {
                nome: 'Estrofe',
                linhas: [
                    l(c('G', 'Amazing'), c('G', 'grace, how'), c('C', 'sweet the'), c('G', 'sound')),
                    l(c('G', 'that saved a'), c('G', 'wretch like'), c('D', 'me.'), c('D')),
                    l(c('G', 'I once was'), c('G', 'lost, but'), c('C', 'now am'), c('G', 'found,')),
                    l(c('G', 'was blind, but'), c('D', 'now I'), c('G', 'see.'), c('G')),
                ],
            },
        ],
    },
    {
        id: 'when-the-saints',
        titulo: 'When the Saints Go Marching In',
        origem: 'Domínio público — tradicional norte-americano',
        nivel: 2,
        bpm: 104,
        compasso: 4,
        batida: 'pop',
        acordes: ['G', 'D', 'C'],
        secoes: [
            {
                nome: 'Estrofe',
                linhas: [
                    l(
                        c('G', 'Oh, when the saints'),
                        c('G', 'go marching in,'),
                        c('G', 'oh, when the saints go'),
                        c('D', 'marching in,'),
                    ),
                    l(
                        c('G', 'Oh, Lord, I'),
                        c('C', 'want to be in that'),
                        c('G', 'number, when the'),
                        c('D', 'saints go marching'),
                        c('G', 'in'),
                    ),
                ],
            },
        ],
    },
    {
        id: 'noite-de-lua',
        titulo: 'Noite de Lua',
        origem: 'Composição original do Master Strings',
        nivel: 3,
        bpm: 84,
        compasso: 3,
        batida: 'valsa',
        acordes: ['Am', 'Dm', 'E'],
        secoes: [
            {
                nome: 'Valsa (instrumental)',
                linhas: [inst('Am', 'Am', 'Dm', 'Dm'), inst('E', 'E', 'Am', 'Am'), inst('Dm', 'Am', 'E', 'Am')],
            },
        ],
    },
    {
        id: 'estrada-aberta',
        titulo: 'Estrada Aberta',
        origem: 'Composição original do Master Strings',
        nivel: 3,
        bpm: 96,
        compasso: 4,
        batida: 'pop',
        acordes: ['A', 'D', 'E'],
        secoes: [
            {
                nome: 'Verso',
                linhas: [
                    l(c('A', 'Pé na estrada,'), c('D', 'sol nascendo,'), c('A', 'violão no'), c('E', 'ombro')),
                    l(c('A', 'Cada acorde'), c('D', 'que eu aprendo'), c('E', 'vira o meu'), c('A', 'rumo')),
                ],
            },
            {
                nome: 'Ponte (instrumental)',
                linhas: [inst('D', 'D', 'A', 'A'), inst('D', 'E', 'A', 'A')],
            },
        ],
    },
]

/** Busca por id (rota /musicas/:id). */
export const musicaPorId = (id: string): Musica | undefined => MUSICAS.find((m) => m.id === id)

// #endregion

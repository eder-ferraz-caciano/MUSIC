import { lateralizar } from '../../compartilhado/texto'
import { notarAcordes, type InstrumentoAluno, type Notacao } from '../../compartilhado/preferencias'
import { TRILHA_GUITARRA } from './trilha-guitarra.dados'
import type { IdBatida } from '../../compartilhado/batidas'

// #region Tipos dos passos da trilha

/** Ilustração de técnica desenhada para o passo (mão e instrumento). */
export type IlustracaoTecnica = 'postura' | 'palheta' | 'palm-mute' | 'bend'

interface PassoBase {
    ilustracao?: IlustracaoTecnica
    titulo: string
    /** Parágrafos curtos de explicação. */
    texto: string[]
    xp: number
    /** Passo extra: o dia fecha sem ele. */
    opcional?: boolean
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

/** Texto cru: acordes entre chaves ("{Em}"); para exibir, use `trilhaDo` ou `diaDaTrilha`. */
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
                ilustracao: 'postura',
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
                ilustracao: 'palheta',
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
                    'Para decorar, use as sílabas das notas: “MIlton LÁ REzou SOLzinho SIM, MIlton”.',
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
        titulo: '{Em}, {Am} e a primeira batida',
        minutos: 9,
        passos: [
            {
                tipo: 'acorde',
                titulo: 'Mi Menor ({Em})',
                acorde: 'Em',
                xp: 20,
                texto: ['O acorde mais fácil: só dois dedos e todas as cordas tocam.'],
                dicas: ['Dedos 2 e 3 na casa 2 das cordas 5 e 4.', 'Use a ponta dos dedos, bem perto do traste.'],
            },
            {
                tipo: 'acorde',
                titulo: 'Lá Menor ({Am})',
                acorde: 'Am',
                xp: 20,
                texto: ['Mesma forma do {Em}, uma corda abaixo, mais o dedo 1.'],
                dicas: ['Não toque a 6ª corda (marcada com X).', 'Arqueie os dedos para não abafar a 1ª corda.'],
            },
            {
                tipo: 'troca',
                titulo: 'Troca {Em} → {Am}',
                de: 'Em',
                para: 'Am',
                xp: 20,
                texto: ['Os dedos 2 e 3 só descem uma corda juntos. Quantas trocas você faz em 1 minuto?'],
            },
            {
                tipo: 'batida',
                titulo: 'Batida: 4 para baixo',
                batida: 'quatro-baixo',
                bpm: 60,
                acordes: ['Em'],
                xp: 20,
                texto: ['Um golpe para baixo em cada clique do metrônomo, segurando o {Em}.'],
            },
        ],
    },
    {
        dia: 3,
        titulo: 'Sol ({G}): o acorde que falta para a música',
        minutos: 9,
        passos: [
            {
                tipo: 'acorde',
                titulo: 'Sol Maior ({G})',
                acorde: 'G',
                xp: 20,
                texto: ['O acorde mais difícil da primeira música: aberto, cheio, presente em milhares de músicas.'],
                dicas: ['Comece pelo dedo da 6ª corda e vá descendo.', 'Todas as cordas tocam.'],
            },
            {
                tipo: 'troca',
                titulo: 'Troca {Em} → {G} cronometrada',
                de: 'Em',
                para: 'G',
                xp: 30,
                texto: ['A troca da sua primeira música. Quantas você faz em 1 minuto? Devagar e limpo vale mais.'],
            },
            {
                tipo: 'batida',
                titulo: '4 para baixo trocando',
                batida: 'quatro-baixo',
                bpm: 55,
                acordes: ['Em', 'G'],
                xp: 20,
                texto: ['Um compasso de {Em}, um de {G}. Troque no último golpe.'],
            },
        ],
    },
    {
        dia: 4,
        titulo: 'Lá ({A}), Ré ({D}) e Mi ({E}): a família de Lá',
        minutos: 10,
        passos: [
            {
                tipo: 'leitura',
                titulo: 'Para que servem',
                xp: 10,
                texto: [
                    '{A}, {D} e {E} são os três acordes principais do tom de Lá: juntos tocam centenas de músicas, do forró ao rock.',
                    'Você vai usar os três em muitas músicas. Hoje é só para a mão conhecer as formas.',
                ],
            },
            {
                tipo: 'acorde',
                titulo: 'Lá Maior ({A})',
                acorde: 'A',
                xp: 20,
                texto: ['Três dedos lado a lado na casa 2: cabe apertado, e é assim mesmo.'],
                dicas: ['Não toque a 6ª corda.', 'Incline os dedos para a 1ª corda soar.'],
            },
            {
                tipo: 'acorde',
                titulo: 'Ré Maior ({D})',
                acorde: 'D',
                xp: 20,
                texto: ['Um triângulo de dedos nas três cordas mais finas.'],
                dicas: ['Toque só as 4 cordas mais finas.', 'Dedo 3 na casa 3 da 2ª corda.'],
            },
            {
                tipo: 'acorde',
                titulo: 'Mi Maior ({E}) — opcional',
                acorde: 'E',
                opcional: true,
                xp: 20,
                texto: ['É o {Em} com o dedo 1 na casa 1 da 3ª corda: a forma você já conhece.'],
                dicas: ['Todas as cordas tocam.', 'Dedos 2 e 3 como no {Em}.'],
            },
            {
                tipo: 'leitura',
                titulo: 'Sem pressa hoje',
                xp: 10,
                texto: [
                    'Três formas novas já é bastante: hoje não tem cronômetro. Monte cada uma três vezes, devagar, e toque corda por corda.',
                ],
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
                texto: ['Treine até 60% dos toques saírem no tempo. Se o fone mudou, calibre de novo.'],
            },
            {
                tipo: 'batida',
                titulo: '{Em} → {G} no metrônomo lento',
                batida: 'quatro-baixo',
                bpm: 55,
                acordes: ['Em', 'G'],
                xp: 30,
                texto: ['Um compasso de {Em}, um de {G}. Troque no último golpe, sem parar o tempo.'],
            },
            {
                tipo: 'troca',
                titulo: 'Troca {Em} → {G}',
                de: 'Em',
                para: 'G',
                xp: 20,
                texto: ['Quanto mais rápida a troca, mais fácil fica no tempo.'],
            },
            {
                tipo: 'batida',
                titulo: 'Ensaio da música: {Em} e {G}',
                batida: 'quatro-baixo',
                bpm: 60,
                acordes: ['Em', 'Em', 'G', 'G'],
                xp: 30,
                texto: ['Dois compassos de cada, como na música. A mão nunca para.'],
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
                texto: [
                    'Afine o violão e toque {Em} e {G} algumas vezes.',
                    'Respire: errar faz parte, o tempo continua.',
                    'Depois da música vem o Dó ({C}), nas Lições de acordes: ele pede mais paciência.',
                ],
            },
            {
                tipo: 'musica',
                titulo: 'Primeiros passos ({Em} e {G})',
                rota: '/musicas/primeiros-passos',
                xp: 50,
                texto: ['Toque a música inteira com a cifra sincronizada. Comece na velocidade 50%.'],
            },
        ],
    },
]

/** Dia com os acordes marcados nos textos ("{Em}") escritos na notação do aluno. */
const diaNotado = (d: DiaTrilha, notacao: Notacao): DiaTrilha => ({
    ...d,
    titulo: notarAcordes(d.titulo, notacao),
    passos: d.passos.map((p) => ({
        ...p,
        titulo: notarAcordes(p.titulo, notacao),
        texto: p.texto.map((t) => notarAcordes(t, notacao)),
        ...(p.tipo === 'acorde' ? { dicas: p.dicas.map((t) => notarAcordes(t, notacao)) } : {}),
    })),
})

/** Trilha do instrumento escolhido (guitarra tem a sua, com power chords), pronta para exibir. */
export const trilhaDo = (instrumento: InstrumentoAluno = 'violao', notacao: Notacao = 'letras'): readonly DiaTrilha[] =>
    (instrumento === 'guitarra' ? TRILHA_GUITARRA : TRILHA).map((d) => diaNotado(d, notacao))

export const diaDaTrilha = (
    dia: number,
    instrumento: InstrumentoAluno = 'violao',
    notacao: Notacao = 'letras',
): DiaTrilha | undefined => trilhaDo(instrumento, notacao).find((d) => d.dia === dia)

/** Dia com os textos de técnica no lado do aluno (canhoto troca direita ↔ esquerda). */
export const diaLateralizado = (d: DiaTrilha, canhoto: boolean): DiaTrilha =>
    canhoto
        ? {
              ...d,
              passos: d.passos.map((p) => ({
                  ...p,
                  texto: p.texto.map((t) => lateralizar(t, true)),
                  ...(p.tipo === 'acorde' ? { dicas: p.dicas.map((t) => lateralizar(t, true)) } : {}),
              })),
          }
        : d

/** Id estável de um passo ("d3-2"). */
export const idPasso = (dia: number, indice: number): string => `d${dia}-${indice}`

/** XP total de um dia. */
export const xpDoDia = (d: DiaTrilha): number => d.passos.reduce((t, p) => t + p.xp, 0)

// #endregion

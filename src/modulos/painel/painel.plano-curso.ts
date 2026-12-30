import { aulasPuladas, proximaPorFazer, rotaDaAula, type IdCurso } from '../../compartilhado/aprendizados/aprendizados'
import type { BlocoPlano } from './painel.plano'

// #region Plano do dia de Teclado e Vozes: aquecer, aprender e tocar (ou cantar)

type Sugestao = Omit<BlocoPlano, 'tipo' | 'rota'> & { aula: string }

/** Da mais avançada à mais simples: vale a primeira que a pessoa já aprendeu. */
const AQUECER: Record<IdCurso, readonly Sugestao[]> = {
    teclado: [
        { aula: 'escalas', titulo: 'Uma escala', detalhe: 'Escolha um tom e suba e desça com cada mão.', minutos: 3 },
        { aula: 'maos', titulo: 'Cinco dedos', detalhe: 'Sobe e desce, uma mão de cada vez.', minutos: 3 },
        { aula: 'teclas', titulo: 'Ache a nota', detalhe: 'Uma rodada do jogo: oito notas.', minutos: 2 },
    ],
    vozes: [
        { aula: 'aquecimento', titulo: 'Aquecer a voz', detalhe: 'Boca fechada e cinco notas.', minutos: 4 },
        { aula: 'respiracao', titulo: 'Respirar', detalhe: 'Quatro voltas no nível leve.', minutos: 2 },
    ],
}
const TOCAR: Record<IdCurso, readonly Sugestao[]> = {
    teclado: [
        {
            aula: 'duas-maos',
            titulo: 'Duas mãos',
            detalhe: 'Uma sequência em um tom diferente do de ontem.',
            minutos: 5,
        },
        { aula: 'melodias', titulo: 'Uma melodia', detalhe: 'Toque até o fim sem errar.', minutos: 5 },
    ],
    vozes: [
        {
            aula: 'coral',
            titulo: 'Sua voz em um hino',
            detalhe: 'Primeiro só a sua; depois com as outras.',
            minutos: 5,
        },
        {
            aula: 'segunda-voz',
            titulo: 'Segunda voz',
            detalhe: 'Cante a terça enquanto o app toca a melodia.',
            minutos: 5,
        },
        { aula: 'afinacao', titulo: 'Cinco notas afinadas', detalhe: 'Ouça, cante e segure cada uma.', minutos: 4 },
    ],
}

/** Treino de ouvido: serve aos dois cursos e a quem está na primeira aula. */
const ouvido = (tipo: BlocoPlano['tipo'], revisoes: number): BlocoPlano => ({
    tipo,
    titulo: revisoes ? 'Revisão do ouvido' : 'Treino de ouvido',
    detalhe: revisoes
        ? `${revisoes} ${revisoes === 1 ? 'item voltou' : 'itens voltaram'} para revisar hoje.`
        : 'Ouça duas notas e diga a distância entre elas.',
    minutos: 3,
    rota: '/praticar/treino',
})

export interface EntradaPlanoCurso {
    curso: IdCurso
    concluidas: readonly string[]
    /** Aula de partida de quem já sabia algo. */
    inicio?: string
    revisoesHoje: number
}

export function planoDoCurso({ curso, concluidas, inicio, revisoesHoje }: EntradaPlanoCurso): BlocoPlano[] {
    const proxima = proximaPorFazer(curso, concluidas, inicio)
    // O que veio antes do ponto de partida também serve para aquecer e tocar, menos a aula de hoje
    const sabe = [...concluidas, ...aulasPuladas(curso, inicio)].filter((id) => id !== proxima?.id)
    const montar = (tipo: BlocoPlano['tipo'], lista: readonly Sugestao[]): BlocoPlano | undefined => {
        const s = lista.find((x) => sabe.includes(x.aula))
        return (
            s && {
                tipo,
                titulo: s.titulo,
                detalhe: s.detalhe,
                minutos: s.minutos,
                rota: `${rotaDaAula(curso, s.aula)}#exercicio`,
            }
        )
    }
    const aprender: BlocoPlano = proxima
        ? {
              tipo: 'aprender',
              titulo: proxima.titulo,
              detalhe: `${proxima.resumo}.`,
              minutos: 7,
              rota: rotaDaAula(curso, proxima.id),
          }
        : ouvido('aprender', revisoesHoje)
    const tocar = montar('tocar', TOCAR[curso])
    const aquecer = montar('aquecer', AQUECER[curso])
    // Começo do curso: sem nada aprendido para repetir, só a aula e o ouvido
    return [aquecer, aprender, tocar ?? (proxima && ouvido('tocar', revisoesHoje))].filter((b) => !!b)
}

// #endregion

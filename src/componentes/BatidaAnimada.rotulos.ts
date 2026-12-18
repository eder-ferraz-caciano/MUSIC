import type { Golpe, PadraoBatida } from '../compartilhado/batidas'

// #region Rótulos da batida (contagem e acessibilidade)

/** Contagem falada de cada colcheia: "1 e 2 e 3 e…". */
export const contagemDaBatida = (padrao: PadraoBatida): string[] =>
    padrao.golpes.map((_, i) => (i % 2 === 0 ? String(i / 2 + 1) : 'e'))

const NOME_GOLPE: Record<Golpe, string> = { baixo: 'baixo', cima: 'cima', pausa: 'pausa' }

/** Descrição para leitores de tela: "Batida Pop: baixo, pausa, baixo, cima…". */
export const descricaoDaBatida = (padrao: PadraoBatida): string =>
    `Batida ${padrao.nome}: ${padrao.golpes.map((g) => NOME_GOLPE[g]).join(', ')}`

// #endregion

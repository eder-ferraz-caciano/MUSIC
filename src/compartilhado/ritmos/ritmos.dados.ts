import { RITMOS_BRASIL } from './ritmos.brasil'
import { RITMOS_MUNDO } from './ritmos.mundo'
import type { IdRitmo, NivelRitmo, OrigemRitmo, Ritmo, TecnicaRitmo } from './ritmos.tipos'

// #region Rótulos

export const NIVEIS_RITMO: Record<NivelRitmo, string> = {
    1: 'Iniciante',
    2: 'Básico',
    3: 'Intermediário',
    4: 'Avançado',
}
export const ORIGENS_RITMO: Record<OrigemRitmo, string> = { brasil: 'Brasileiros', mundo: 'Internacionais' }
export const TECNICAS_RITMO: Record<TecnicaRitmo, string> = {
    batida: 'Batida',
    dedilhado: 'Dedilhado',
    'baixo-e-batida': 'Baixo + batida',
}

// #endregion

// #region Ordem de aprendizado: cada ritmo usa o que o anterior ensinou

const ORDEM: readonly IdRitmo[] = [
    'primeira-batida',
    'marcha',
    'valsa',
    'balada',
    'pop',
    'pop-rock',
    'country',
    'seis-por-oito',
    'valsa-dedilhada',
    'balada-dedilhada',
    'reggae',
    'blues-shuffle',
    'sertanejo',
    'xote',
    'mpb',
    'forro',
    'baiao',
    'axe',
    'bossa-nova',
    'pagode',
    'samba',
    'funk',
]

export const RITMO_POR_ID = Object.fromEntries([...RITMOS_BRASIL, ...RITMOS_MUNDO].map((r) => [r.id, r])) as Record<
    IdRitmo,
    Ritmo
>

export const RITMOS: readonly Ritmo[] = ORDEM.map((id) => RITMO_POR_ID[id])

/** Busca por id vindo da rota (/ritmos/:id). */
export const ritmoPorId = (id: string): Ritmo | undefined => RITMOS.find((r) => r.id === id)

// #endregion

import type { IdRitmo } from '../../../compartilhado/ritmos'
import type { Progression, ProgressionCategory } from './progressoes'

// #region Levada sugerida para cada progressão (o aluno troca quando quiser)

const POR_CATEGORIA: Record<ProgressionCategory, IdRitmo> = {
    pop: 'pop',
    blues: 'blues-shuffle',
    jazz: 'bossa-nova',
    brazilian: 'bossa-nova',
    dissonant: 'balada-dedilhada',
    worship: 'balada',
    funk: 'funk',
    modal: 'mpb',
    reggae: 'reggae',
    diatonic: 'balada-dedilhada',
}

/** Progressões cujo estilo foge do da categoria. */
const POR_PROGRESSAO: Readonly<Record<string, IdRitmo>> = {
    pop_50s: 'seis-por-oito',
    pop_andaluza: 'pop-rock',
    pop_pachelbel: 'balada-dedilhada',
    pop_zombie: 'pop-rock',
    pop_creep: 'balada',
    pop_gently_weeps: 'balada',
    jazz_rhythm_changes: 'blues-shuffle',
    jazz_bird_blues: 'blues-shuffle',
    jazz_misty_intro: 'balada-dedilhada',
    mpb_cidadao: 'sertanejo',
    samba_partido: 'samba',
    choro_cadencia: 'samba',
    baiao_nordeste: 'baiao',
    dissonant_hendrix: 'pop-rock',
    dissonant_phrygian: 'pop-rock',
    modal_phrygian_metal: 'pop-rock',
    funk_rnb_ballad: 'balada',
}

export const levadaSugerida = (p: Pick<Progression, 'id' | 'category'>): IdRitmo =>
    POR_PROGRESSAO[p.id] ?? POR_CATEGORIA[p.category]

/** Levada inicial da progressão montada pelo aluno. */
export const LEVADA_MINHA: IdRitmo = 'pop'

// #endregion

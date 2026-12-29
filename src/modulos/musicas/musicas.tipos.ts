import type { IdRitmo } from '../../compartilhado/ritmos'

// #region Tipos de domínio das músicas

/** Acordes permitidos no repertório inicial (ids do dicionário). */
export type ChordId = 'Em' | 'Am' | 'G' | 'C' | 'D' | 'E' | 'A' | 'Dm'

/** Power chords usados quando o aluno toca na guitarra. */
export type PowerChordId = 'E5' | 'A5' | 'G5' | 'C5' | 'D5'

/** Acorde que soa na tela: o da cifra ou o power chord equivalente. */
export type AcordeTocavel = ChordId | PowerChordId

export type OrigemMusica =
    | 'Domínio público — folclore brasileiro'
    | 'Domínio público — tradicional norte-americano'
    | 'Domínio público — hino (1779)'
    | 'Domínio público — Stephen Foster (1848)'
    | 'Composição original do Music'

export type NivelMusica = 1 | 2 | 3

/** Um compasso da cifra: acorde que soa e trecho de letra (opcional). */
export interface CompassoMusica {
    acorde: AcordeTocavel
    letra?: string
}

export interface LinhaMusica {
    compassos: CompassoMusica[]
}

export interface SecaoMusica {
    nome: string
    linhas: LinhaMusica[]
}

export interface Musica {
    id: string
    titulo: string
    origem: OrigemMusica
    nivel: NivelMusica
    bpm: number
    compasso: 3 | 4
    /** Levada sugerida para o estilo da música (o aluno pode trocar). */
    ritmo: IdRitmo
    acordes: AcordeTocavel[]
    secoes: SecaoMusica[]
}

/** Compasso "achatado" para o player: posição global e de onde veio. */
export interface CompassoPlano extends CompassoMusica {
    indice: number
    secao: number
    linha: number
}

// #endregion

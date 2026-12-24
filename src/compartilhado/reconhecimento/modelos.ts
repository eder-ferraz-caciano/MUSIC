import { formulaDaCifra, mod12, noteName, NOTE_NAMES, type NoteName } from '../teoria'
import type { Croma } from './cromagrama'

// #region Limiares calibrados (ver tests/compartilhado/reconhecimento)

/** Similaridade mínima (cosseno) entre o cromagrama e o modelo do alvo. */
export const LIMIAR_ACERTO = 0.8
/** Energia relativa (0..1) para uma nota do acorde contar como presente. */
export const LIMIAR_NOTA = 0.2
/** Cromagrama cuja soma fica abaixo disto é silêncio. */
export const ENERGIA_MINIMA = 0.05

// #endregion

// #region Modelos de acorde (vetor de 12 posições)

/** Pesos por função: a tônica soa mais (repetida em oitavas no violão). */
const PESO = { tonica: 1, terca: 0.8, quinta: 0.8, setima: 0.6 } as const

/** Sufixos do repertório: maiores, menores e dominantes. */
export const SUFIXOS_RECONHECIDOS = ['', 'm', '7'] as const

/** Vetor-modelo de uma cifra; undefined se a cifra não for reconhecida. */
export function modeloDoAcorde(nome: string): Croma | undefined {
    const f = formulaDaCifra(nome)
    if (!f) return undefined
    const v: Croma = new Array<number>(12).fill(0)
    for (const i of [...f.obrigatorios, ...f.opcionais]) {
        const peso = i === 0 ? PESO.tonica : i === 7 ? PESO.quinta : i === 3 || i === 4 ? PESO.terca : PESO.setima
        v[mod12(f.raiz + i)] = Math.max(v[mod12(f.raiz + i)]!, peso)
    }
    return v
}

/** Todas as cifras candidatas: 12 tônicas × sufixos (grafia com sustenido). */
export const CANDIDATOS: readonly { nome: string; modelo: Croma }[] = NOTE_NAMES.flatMap((n) =>
    SUFIXOS_RECONHECIDOS.map((s) => ({ nome: `${n}${s}`, modelo: modeloDoAcorde(`${n}${s}`)! })),
)

// #endregion

// #region Comparação

export const cosseno = (a: Croma, b: Croma): number => {
    let ab = 0
    let aa = 0
    let bb = 0
    for (let i = 0; i < 12; i++) {
        ab += a[i]! * b[i]!
        aa += a[i]! * a[i]!
        bb += b[i]! * b[i]!
    }
    return aa === 0 || bb === 0 ? 0 : ab / Math.sqrt(aa * bb)
}

export interface Candidato {
    nome: string
    similaridade: number
}

/** Ranking de todas as cifras candidatas, da mais parecida para a menos. */
export function reconhecer(croma: Croma): Candidato[] {
    return CANDIDATOS.map((c) => ({ nome: c.nome, similaridade: cosseno(croma, c.modelo) })).sort(
        (a, b) => b.similaridade - a.similaridade,
    )
}

export interface Verificacao {
    acertou: boolean
    similaridade: number
    notasPresentes: NoteName[]
    notasFaltando: NoteName[]
}

/** Classes de altura de uma cifra (tônica + intervalos). */
const notasDaCifra = (nome: string): number[] => {
    const f = formulaDaCifra(nome)
    return f ? [...f.obrigatorios, ...f.opcionais].map((i) => mod12(f.raiz + i)) : []
}

const contemAlvo = (nome: string, raizAlvo: number, notasAlvo: readonly number[]): boolean => {
    const f = formulaDaCifra(nome)
    const notas = notasDaCifra(nome)
    return !!f && mod12(f.raiz) === mod12(raizAlvo) && notasAlvo.every((n) => notas.includes(n))
}

const energia = (croma: Croma) => croma.reduce((s, v) => s + v, 0)

/**
 * Julga se o cromagrama corresponde ao acorde-alvo: similaridade acima do limiar,
 * todas as notas do acorde presentes e nenhuma outra cifra mais parecida.
 */
export function verificar(croma: Croma, alvo: string): Verificacao {
    const f = formulaDaCifra(alvo)
    const modelo = modeloDoAcorde(alvo)
    if (!f || !modelo) return { acertou: false, similaridade: 0, notasPresentes: [], notasFaltando: [] }
    const notas = [...new Set([...f.obrigatorios, ...f.opcionais].map((i) => mod12(f.raiz + i)))]
    const silencio = energia(croma) < ENERGIA_MINIMA
    const presentes = notas.filter((pc) => !silencio && croma[pc]! >= LIMIAR_NOTA)
    const faltando = notas.filter((pc) => !presentes.includes(pc))
    const similaridade = cosseno(croma, modelo)
    const melhor = reconhecer(croma)[0]!
    // Mesma tônica só empata se o modelo vencedor contém todas as notas do alvo (C7 vale para C; Cm não)
    const ganhou = melhor.similaridade - similaridade < 1e-9 || contemAlvo(melhor.nome, f.raiz, notas)
    return {
        acertou: !silencio && similaridade >= LIMIAR_ACERTO && faltando.length === 0 && ganhou,
        similaridade,
        notasPresentes: presentes.map(noteName),
        notasFaltando: faltando.map(noteName),
    }
}

// #endregion

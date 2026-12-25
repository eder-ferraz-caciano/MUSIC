import type { DictChord } from '../modulos/dicionario/dados/acordes'

// #region Geometria da mão no braço, na mesma orientação do diagrama
// Braço em pé (pestana em cima), 6ª corda à esquerda e 1ª à direita, como no diagrama.
// Os dedos chegam pelo lado da 1ª corda; o polegar fica atrás do braço, aparecendo do lado da 6ª.

export const LARGURA = 230
export const ALTURA = 250
export const CASAS_VISIVEIS = 4
const X_CORDA_6 = 40
const ESPACO_CORDAS = 20
const Y_PESTANA = 34
const ALTURA_CASA = 48
/** Borda do braço do lado da 1ª corda: onde os dedos "entram". */
const X_BORDA = X_CORDA_6 + 5 * ESPACO_CORDAS + 14
const X_PALMA = X_BORDA + 34
/** Vão mínimo entre os nós de dedos vizinhos: os dedos 3 e 4 não se fundem numa faixa. */
export const VAO_NOS = 17

export interface Ponto {
    x: number
    y: number
}

export interface DedoNaMao {
    dedo: number
    /** Toca alguma corda? Os outros ficam dobrados, sem encostar. */
    toca: boolean
    /** Base (nó da mão), juntas e ponta: três falanges. */
    base: Ponto
    junta1: Ponto
    junta2: Ponto
    ponta: Ponto
}

export interface MaoDesenho {
    casaInicial: number
    cordasX: number[]
    trastesY: number[]
    bordaBraco: number
    dedos: DedoNaMao[]
    palma: { x: number; y: number; largura: number; altura: number }
    polegar: Ponto
}

const espelhar = (x: number, canhoto: boolean) => (canhoto ? LARGURA - x : x)

/** X da corda s (1–6). */
export const cordaX = (s: number): number => X_CORDA_6 + (6 - s) * ESPACO_CORDAS

/** Y da ponta do dedo na casa f: um pouco antes do traste, onde se aperta. */
export const casaY = (f: number, inicial: number): number => Y_PESTANA + (f - inicial + 0.62) * ALTURA_CASA

/** Ponto a uma fração t do caminho entre a e b, deslocado `arco` para fora (dedo arqueado). */
function aoLongo(a: Ponto, b: Ponto, t: number, arco: number): Ponto {
    const dx = b.x - a.x
    const dy = b.y - a.y
    const n = Math.hypot(dx, dy) || 1
    return { x: a.x + dx * t + (-dy / n) * arco, y: a.y + dy * t + (dx / n) * arco }
}

/** Monta a mão: dedos que tocam vão até a corda; os outros ficam dobrados junto à palma. */
export function desenharMao(chord: Pick<DictChord, 'positions' | 'baseFret'>, canhoto = false): MaoDesenho {
    const inicial = Math.max(1, chord.baseFret)
    // Na pestana o mesmo dedo cobre várias cordas: a ponta fica na mais grave (o dedo deita até ela)
    const porDedo = new Map<number, { string: number; fret: number }>()
    for (const p of chord.positions)
        if (p.finger && p.fret > 0) {
            const atual = porDedo.get(p.finger)
            if (!atual || p.string > atual.string) porDedo.set(p.finger, { string: p.string, fret: p.fret })
        }
    const ys = [...porDedo.values()].map((p) => casaY(p.fret, inicial))
    const centro = ys.length ? (Math.min(...ys) + Math.max(...ys)) / 2 : casaY(inicial + 1, inicial)
    // Nós dos dedos em leque, do indicador (em cima, perto da pestana) ao mínimo: dedos não se cruzam
    const baseY = (dedo: number) => centro + (dedo - 2.5) * 22
    // Nó de cada dedo: quem toca vem quase na altura da ponta; depois garante um vão mínimo entre nós vizinhos
    const nos: number[] = []
    for (const dedo of [1, 2, 3, 4]) {
        const alvo = porDedo.get(dedo)
        const y = alvo ? baseY(dedo) * 0.3 + casaY(alvo.fret, inicial) * 0.7 : baseY(dedo)
        nos.push(dedo === 1 ? y : Math.max(y, nos[dedo - 2]! + VAO_NOS))
    }
    const dedos: DedoNaMao[] = [1, 2, 3, 4].map((dedo) => {
        const alvo = porDedo.get(dedo)
        const base = { x: X_PALMA - 14, y: nos[dedo - 1]! }
        const ponta = alvo
            ? { x: cordaX(alvo.string), y: casaY(alvo.fret, inicial) }
            : { x: X_BORDA - 4, y: base.y + 6 }
        // Dedo arqueado: as juntas sobem para fora da reta entre o nó e a ponta
        const arco = alvo ? -18 : -6
        return {
            dedo,
            toca: !!alvo,
            base,
            junta1: aoLongo(base, ponta, 0.45, arco),
            junta2: aoLongo(base, ponta, 0.78, arco * 0.6),
            ponta,
        }
    })
    const m = (p: Ponto): Ponto => ({ x: espelhar(p.x, canhoto), y: p.y })
    const palma = { x: X_PALMA - 22, y: baseY(1) - 20, largura: 64, altura: baseY(4) - baseY(1) + 46 }
    return {
        casaInicial: inicial,
        cordasX: [6, 5, 4, 3, 2, 1].map((s) => espelhar(cordaX(s), canhoto)),
        trastesY: Array.from({ length: CASAS_VISIVEIS + 1 }, (_, i) => Y_PESTANA + i * ALTURA_CASA),
        bordaBraco: espelhar(X_BORDA, canhoto),
        dedos: dedos.map((d) => ({
            ...d,
            base: m(d.base),
            junta1: m(d.junta1),
            junta2: m(d.junta2),
            ponta: m(d.ponta),
        })),
        palma: { ...palma, x: canhoto ? LARGURA - palma.x - palma.largura : palma.x },
        polegar: m({ x: X_CORDA_6 - 22, y: centro + 4 }),
    }
}

// #endregion

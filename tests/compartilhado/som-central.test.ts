import { readdirSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

// #region Todo som passa por audio.ts (instrumentos e banda) e metronomo.ts (clique)

interface Regra {
    nome: string
    padrao: RegExp
    /** Arquivos que podem; o resto do app, não. */
    podem: readonly string[]
}

const MOTORES = ['src/compartilhado/audio.ts', 'src/compartilhado/metronomo.ts']

const REGRAS: readonly Regra[] = [
    {
        nome: 'carregar o Tone.js',
        // `import type` não gera som e é livre
        padrao: /import\(\s*['"]tone['"]|^\s*import\s+(?!type\b)[^;\n]*from\s+['"]tone['"]|\bcarregarTone\s*\(/m,
        podem: ['src/compartilhado/tone-carregador.ts', ...MOTORES],
    },
    { nome: 'sintetizador', padrao: /new\s+[\w.!]*Synth\b/, podem: MOTORES },
    {
        nome: 'som direto do navegador',
        padrao: /createOscillator|OscillatorNode|createBufferSource|AudioBufferSourceNode|new\s+Audio\s*\(|<audio\b|speechSynthesis/,
        podem: [],
    },
    // O microfone só escuta: abre o próprio contexto, sem ligar nada à saída
    {
        nome: 'contexto de áudio próprio',
        padrao: /new\s+(?:\w+\.)*(?:webkit)?AudioContext\b/,
        podem: ['src/compartilhado/microfone.ts'],
    },
    { nome: 'banco de sons externo', padrao: /soundfont|gleitz|FluidR3/i, podem: [] },
    {
        nome: 'bateria sintetizada',
        padrao: /new\s+[\w.!]*(?:Metal|Membrane)Synth\b/,
        podem: ['src/compartilhado/metronomo.ts'],
    },
    {
        nome: 'mudar o timbre do aluno',
        padrao: /audio\.definirTimbre\s*\(/,
        podem: ['src/compartilhado/preferencias.estado.ts'],
    },
    {
        nome: 'trocar o timbre da tela sem useTimbreDaTela',
        padrao: /audio\.(?:trocarNaTela|desfazerTroca)\s*\(/,
        podem: ['src/compartilhado/timbre.ts'],
    },
]

const violacoes = (arquivo: string, texto: string): string[] =>
    REGRAS.filter((r) => !r.podem.includes(arquivo) && r.padrao.test(texto)).map((r) => `${arquivo}: ${r.nome}`)

const arquivos = readdirSync('src', { recursive: true, encoding: 'utf8' })
    .filter((f) => /\.(ts|vue)$/.test(f))
    .map((f) => `src/${f.replaceAll('\\', '/')}`)

describe('som centralizado', () => {
    it('nenhuma tela toca som por fora do serviço central', () => {
        expect(arquivos.length).toBeGreaterThan(100)
        expect(arquivos.flatMap((f) => violacoes(f, readFileSync(f, 'utf8')))).toEqual([])
    })

    // Tela que toca mostra a escolha do som; metrônomo e reconhecedor não usam instrumento
    it.each([
        'dicionario/DicionarioTela',
        'licoes/introducao/IntroducaoTela',
        'licoes/acordes/AcordesTela',
        'licoes/escalas/EscalasTela',
        'licoes/guitarra/GuitarraTela',
        'licoes/teclado/TecladoTela',
        'licoes/vozes/VozesTela',
        'musicas/componentes/PlayerMusica',
        'ritmos/componentes/ControlesRitmo',
        'praticar/treino/TreinoTela',
        'praticar/afinador/AfinadorTela',
        'trilha/DiaTrilhaTela',
    ])('%s mostra o seletor de som', (tela) => {
        expect(readFileSync(`src/modulos/${tela}.vue`, 'utf8')).toMatch(/<SeletorTimbre\b/)
    })

    it.each([
        ["import * as Tone from 'tone'", 'carregar o Tone.js'],
        ["const T = await import('tone')", 'carregar o Tone.js'],
        ['new Tone.PluckSynth()', 'sintetizador'],
        ['ctx.createOscillator()', 'som direto do navegador'],
        ["new Audio('a.mp3').play()", 'som direto do navegador'],
        ['new AudioContext()', 'contexto de áudio próprio'],
        ["audio.definirTimbre('steel')", 'mudar o timbre do aluno'],
    ])('o próprio teste barra: %s', (codigo, regra) => {
        expect(violacoes('src/modulos/x/XTela.vue', codigo)).toEqual([`src/modulos/x/XTela.vue: ${regra}`])
    })
})
// #endregion

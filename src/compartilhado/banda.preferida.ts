import { computed, ref, watch } from 'vue'
import { gravarJson, lerTexto } from './armazenamento'
import { banda } from './banda'

// #region Preferência da banda: UMA chave para todas as levadas de Ritmos e das progressões do Dicionário

export const CHAVE_BANDA = 'music-site-banda'
/** Voltas da progressão só com o violão, quando o aluno pede a entrada gradual. */
export const VOLTAS_SEM_BANDA = 2

export interface PreferenciaBanda {
    /** Começa ligada; desligada pelo aluno, fica desligada até ele religar. */
    ligada: boolean
    /** Entrada gradual: a banda (ligada) só soa depois de VOLTAS_SEM_BANDA voltas. */
    introduzir: boolean
}

/** Lê a escolha salva, tolerando JSON inválido ou campos ruins. */
export function lerPreferenciaBanda(bruto: string | null): PreferenciaBanda {
    const p: PreferenciaBanda = { ligada: true, introduzir: false }
    try {
        const o: unknown = JSON.parse(bruto ?? '{}')
        if (!o || typeof o !== 'object') return p
        const r = o as Record<string, unknown>
        if (typeof r.ligada === 'boolean') p.ligada = r.ligada
        if (typeof r.introduzir === 'boolean') p.introduzir = r.introduzir
    } catch {
        /* mantém o padrão */
    }
    return p
}

const inicial = lerPreferenciaBanda(lerTexto(CHAVE_BANDA))
const ligada = ref(inicial.ligada)
const introduzir = ref(inicial.introduzir)
watch([ligada, introduzir], () => gravarJson(CHAVE_BANDA, { ligada: ligada.value, introduzir: introduzir.value }), {
    flush: 'sync',
})

// #endregion

// #region Banda num player: a escolha salva + a entrada gradual desta execução

export function useBandaPreferida() {
    const volta = ref(0)
    /** Ligada com a música andando: entra na hora, sem esperar as voltas. */
    const semEspera = ref(false)
    const esperando = computed(
        () => ligada.value && introduzir.value && !semEspera.value && volta.value < VOLTAS_SEM_BANDA,
    )
    return {
        ligada,
        introduzir,
        esperando,
        definirIntroduzir: (v: boolean) => void (introduzir.value = v),
        /** Voltas que ainda faltam para a banda entrar. */
        faltam: computed(() => (esperando.value ? VOLTAS_SEM_BANDA - volta.value : 0)),
        /** A banda soa nesta volta da progressão? (chamado a cada célula) */
        soa(naVolta: number): boolean {
            volta.value = naVolta
            return ligada.value && !esperando.value
        },
        /** Nova execução: conta as voltas do zero. */
        reiniciar() {
            volta.value = 0
            semEspera.value = false
        },
        preparar: async () => void (ligada.value && (await banda.preparar())),
        async alternar(tocando: boolean) {
            ligada.value = !ligada.value
            if (!ligada.value) return
            semEspera.value = tocando
            await banda.preparar().catch(() => {})
        },
    }
}

export type UsoBanda = ReturnType<typeof useBandaPreferida>

// #endregion

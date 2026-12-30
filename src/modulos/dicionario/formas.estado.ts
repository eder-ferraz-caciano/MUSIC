import { computed, ref, watch } from 'vue'
import { usePreferencias } from '../../compartilhado/preferencias.estado'
import { nomearNoTom, tonicaParaNotas } from '../../compartilhado/teoria'
import {
    ALCANCE,
    desenhosDaEscala,
    desenhosDoArpejo,
    ESCALA_POR_ID,
    formasDoAcorde,
    QUALIDADE_POR_ID,
    type FamiliaForma,
    type IdEscala,
    type IdQualidade,
    type PedidoForma,
    type SistemaEscala,
} from '../../compartilhado/teoria/formas'
import type { PedidoDeAbertura } from './dicionario.acordes'
import {
    caberNoBraco,
    cifraDoPedido,
    comFormaDoDicionario,
    ehMenor,
    formaMaisProxima,
    itemDaForma,
    itemDoDesenho,
    notasEmComum,
    pintarItem,
    tituloDaEscala,
    type RotuloNota,
} from './formas.apresentacao'

// #region Estado da aba Braço: o que ver, em que tom, e qual forma está em foco

export type VerNoBraco = 'acordes' | 'arpejos' | 'escalas'

const FAMILIAS: readonly FamiliaForma[] = ['caged', 'pestana', 'triade', 'drop2', 'drop3']

export function useFormas(aberto: PedidoDeAbertura | null) {
    const preferencias = usePreferencias()
    const alcance = computed(() => ALCANCE[preferencias.instrumento])
    const doDicionario = computed(() => aberto && caberNoBraco(aberto, alcance.value.casaMaxima))

    const ver = ref<VerNoBraco>('acordes')
    const raiz = ref(aberto?.raiz ?? 0)
    const qualidade = ref<IdQualidade>(aberto?.qualidade ?? 'maior')
    const escala = ref<IdEscala>('penta-menor')
    const sistema = ref<SistemaEscala>('caged')
    const familia = ref<FamiliaForma | 'todas'>(aberto ? 'todas' : 'caged')
    const rotulo = ref<RotuloNota>('notas')
    const comVizinhos = ref(true)
    const indice = ref(0)

    const pedido = computed<PedidoForma>(() => ({ raiz: raiz.value, qualidade: qualidade.value }))
    const formas = computed(() => formasDoAcorde(pedido.value, alcance.value))
    /** Famílias que este tipo de acorde tem. */
    const familias = computed(() => FAMILIAS.filter((f) => formas.value.some((x) => x.familia === f)))

    const itens = computed(() => {
        if (ver.value === 'escalas')
            return desenhosDaEscala(raiz.value, escala.value, sistema.value, alcance.value).map(itemDoDesenho)
        if (ver.value === 'arpejos') return desenhosDoArpejo(pedido.value, alcance.value).map(itemDoDesenho)
        const lista = formas.value
            .filter((f) => familia.value === 'todas' || f.familia === familia.value)
            .map((f) => itemDaForma(f, pedido.value))
        // O acorde de onde o aluno veio entra na lista enquanto for ele em foco
        const inicial = doDicionario.value
        const doAcorde =
            inicial && inicial.raiz === raiz.value && inicial.qualidade === qualidade.value && familia.value === 'todas'
        return doAcorde ? comFormaDoDicionario(lista, inicial) : lista
    })
    const atual = computed(() => itens.value[indice.value])
    const anterior = computed(() => itens.value[indice.value - 1])
    const seguinte = computed(() => itens.value[indice.value + 1])

    const intervalos = computed(() =>
        ver.value === 'escalas' ? ESCALA_POR_ID[escala.value].intervalos : QUALIDADE_POR_ID[qualidade.value].intervalos,
    )
    const menor = computed(() =>
        ver.value === 'escalas' ? ESCALA_POR_ID[escala.value].acorde === 'menor' : ehMenor(qualidade.value),
    )
    const tonica = computed(() => tonicaParaNotas(raiz.value, menor.value, intervalos.value))
    const notas = computed(() =>
        pintarItem(atual.value, comVizinhos.value ? [anterior.value, seguinte.value] : [], {
            tonica: tonica.value,
            intervalos: intervalos.value,
            rotulo: rotulo.value,
        }),
    )
    const titulo = computed(() =>
        ver.value === 'escalas'
            ? tituloDaEscala(raiz.value, escala.value)
            : `{${cifraDoPedido(pedido.value)}}${ver.value === 'arpejos' ? ' · Arpejo' : ''}`,
    )

    // Tipo sem a família escolhida (drop 2 numa tríade) volta a mostrar todas
    watch(
        familias,
        (fs) => {
            if (familia.value !== 'todas' && !fs.includes(familia.value)) familia.value = 'todas'
        },
        { immediate: true },
    )
    // Vindo de um acorde: abre na forma que ele mostrava
    if (aberto) indice.value = formaMaisProxima(itens.value, (doDicionario.value ?? aberto).tons)
    // Lista nova: fica na mesma região do braço, em vez de pular para a pestana
    watch(itens, (novos, antigos) => {
        const casa = antigos[indice.value]?.menorCasa ?? 0
        const perto = (i: number) => Math.abs(novos[i]!.menorCasa - casa)
        indice.value = novos.reduce((m, _, i) => (perto(i) < perto(m) ? i : m), 0)
    })

    return {
        ver,
        raiz,
        qualidade,
        escala,
        sistema,
        familia,
        familias,
        rotulo,
        comVizinhos,
        indice,
        itens,
        atual,
        seguinte,
        menor,
        tonica,
        intervalos,
        notas,
        titulo,
        /** Nome das casas vazias, na grafia do tom. */
        nomeDaCasa: computed(() => nomearNoTom(tonica.value, intervalos.value)),
        casas: computed(() => alcance.value.casaMaxima),
        /** No violão, acima da 12ª casa o corpo atrapalha a mão. */
        altaDemais: computed(() => (atual.value?.maiorCasa ?? 0) > alcance.value.confortavelAte),
        emComum: computed(() => notasEmComum(atual.value, seguinte.value)),
        mudar(passo: number) {
            indice.value = Math.min(Math.max(indice.value + passo, 0), Math.max(itens.value.length - 1, 0))
        },
    }
}

export type UsoFormas = ReturnType<typeof useFormas>

// #endregion

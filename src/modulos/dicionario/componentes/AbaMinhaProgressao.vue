<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue'
import { ChevronLeft, ChevronRight, ListPlus, Pause, Play, Trash2, X } from 'lucide-vue-next'
import Botao from '../../../componentes/Botao.vue'
import Cartao from '../../../componentes/Cartao.vue'
import DiagramaAcorde from '../../../componentes/DiagramaAcorde.vue'
import EstadoVazio from '../../../componentes/EstadoVazio.vue'
import { transporNomeAcorde } from '../../../compartilhado/teoria'
import { usePreferencias } from '../../../compartilhado/preferencias.estado'
import { chordById } from '../dados/acordes'
import { aplicarCapo } from '../dicionario.acordes'
import { ID_MINHA_PROGRESSAO, useEstadoDicionario } from '../dicionario.estado'

// #region Progressão montada pelo usuário (lista salva no navegador)
const { minhaProgressao, progressaoTocando, indiceTocando, tocarAcorde, alternarMinhaProgressao, parar } =
    useEstadoDicionario()
const { itens, mover, remover, limpar } = minhaProgressao

const preferencias = usePreferencias()

const tocando = computed(() => progressaoTocando.value === ID_MINHA_PROGRESSAO)

/** Itens resolvidos: acorde do dicionário + nome já transposto. */
const acordes = computed(() =>
    itens.value.flatMap((it, i) => {
        const c = chordById[it.id]
        return c
            ? [{ i, c, semitons: it.semitons, nome: preferencias.rotulo(transporNomeAcorde(c.name, it.semitons)) }]
            : []
    }),
)

/** Editar a lista interrompe a reprodução para os destaques não ficarem fora de lugar. */
const editar = (acao: () => void) => {
    parar()
    acao()
}

/** "Limpar" pede um segundo clique em até 3 s antes de apagar a lista. */
const confirmandoLimpar = ref(false)
let prazoLimpar: ReturnType<typeof setTimeout> | undefined
const pedirLimpar = () => {
    clearTimeout(prazoLimpar)
    if (confirmandoLimpar.value) {
        confirmandoLimpar.value = false
        editar(limpar)
        return
    }
    confirmandoLimpar.value = true
    prazoLimpar = setTimeout(() => (confirmandoLimpar.value = false), 3000)
}
onBeforeUnmount(() => clearTimeout(prazoLimpar))
// #endregion
</script>

<template>
    <section class="aba-conteudo" aria-label="Minha progressão">
        <EstadoVazio
            v-if="acordes.length === 0"
            :icone="ListPlus"
            titulo="Sua progressão está vazia"
            texto="Na aba Acordes, toque em um acorde e use “Adicionar à minha progressão”. Ela fica salva neste navegador."
        />

        <Cartao v-else espacamento="md" class="minha">
            <!-- #region Sequência editável -->
            <ol class="minha__lista">
                <li v-for="a in acordes" :key="a.i" class="minha__item">
                    <DiagramaAcorde
                        :chord="a.c"
                        :playing="tocando && indiceTocando === a.i"
                        @click="tocarAcorde(aplicarCapo(a.c, a.semitons), false)"
                    />
                    <span class="minha__nome">{{ a.nome }}</span>
                    <span v-if="a.semitons > 0" class="minha__capo">capo {{ a.semitons }}</span>
                    <div class="minha__controles">
                        <Botao
                            variante="fantasma"
                            tamanho="sm"
                            :aria-label="`Mover ${a.nome} para a esquerda`"
                            :disabled="a.i === 0"
                            @click="editar(() => mover(a.i, -1))"
                        >
                            <ChevronLeft aria-hidden="true" />
                        </Botao>
                        <Botao
                            variante="fantasma"
                            tamanho="sm"
                            :aria-label="`Remover ${a.nome}`"
                            @click="editar(() => remover(a.i))"
                        >
                            <X aria-hidden="true" />
                        </Botao>
                        <Botao
                            variante="fantasma"
                            tamanho="sm"
                            :aria-label="`Mover ${a.nome} para a direita`"
                            :disabled="a.i === acordes.length - 1"
                            @click="editar(() => mover(a.i, 1))"
                        >
                            <ChevronRight aria-hidden="true" />
                        </Botao>
                    </div>
                </li>
            </ol>
            <!-- #endregion -->

            <!-- #region Reprodução e limpeza -->
            <div class="minha__rodape">
                <Botao
                    variante="primario"
                    tamanho="sm"
                    :ativo="tocando"
                    :aria-pressed="tocando"
                    @click="alternarMinhaProgressao"
                >
                    <Pause v-if="tocando" fill="currentColor" aria-hidden="true" />
                    <Play v-else fill="currentColor" aria-hidden="true" />
                    {{ tocando ? 'Parar' : 'Tocar progressão' }}
                </Botao>
                <Botao
                    :variante="confirmandoLimpar ? 'secundario' : 'fantasma'"
                    tamanho="sm"
                    aria-live="polite"
                    @click="pedirLimpar"
                >
                    <Trash2 aria-hidden="true" />
                    {{ confirmandoLimpar ? 'Confirmar limpar' : 'Limpar' }}
                </Botao>
                <span class="minha__legenda">Usa o ataque e o andamento de “Como tocar”.</span>
            </div>
            <!-- #endregion -->
        </Cartao>
    </section>
</template>

<style scoped>
@reference "../../../estilos/principal.css";

/* #region Contêiner */
.aba-conteudo {
    @apply flex flex-col gap-6;
}
.minha {
    @apply gap-4;
}
/* #endregion */

/* #region Sequência de acordes com controles */
.minha__lista {
    @apply flex flex-wrap gap-3;
}
.minha__item {
    @apply flex flex-col items-center gap-1;
}
.minha__nome {
    @apply font-mono text-legenda font-semibold text-texto;
}
.minha__capo {
    @apply text-legenda text-marca-clara;
}
.minha__controles {
    @apply flex items-center;
}
/* #endregion */

/* #region Rodapé */
.minha__rodape {
    @apply flex flex-wrap items-center gap-3 border-t border-borda pt-3;
}
.minha__legenda {
    @apply text-legenda text-texto-3;
}
/* #endregion */
</style>

<script setup lang="ts">
import { computed, nextTick, ref, useTemplateRef } from 'vue'
import { Download, Upload } from 'lucide-vue-next'
import Botao from '../../../componentes/Botao.vue'
import Cartao from '../../../componentes/Cartao.vue'
import {
    gerarCopia,
    lerCopia,
    nomeDaCopia,
    restaurarCopia,
    TAMANHO_MAX_COPIA,
    type CopiaProgresso,
} from '../../../compartilhado/copia-progresso'
import { dataLocal } from '../../../compartilhado/treino/sequencia'

// #region Baixar a cópia
const aviso = ref('')

function baixar() {
    const hoje = dataLocal(new Date())
    const url = URL.createObjectURL(new Blob([gerarCopia(hoje)], { type: 'application/json' }))
    const link = document.createElement('a')
    link.href = url
    link.download = `music-progresso-${hoje}.json`
    link.click()
    // Alguns navegadores ainda leem o endereço logo depois do clique
    setTimeout(() => URL.revokeObjectURL(url), 10_000)
    aviso.value = 'Cópia criada. Guarde o arquivo num lugar seguro.'
}
// #endregion

// #region Restaurar: escolhe o arquivo, confirma e recarrega com o progresso novo
const campo = useTemplateRef<HTMLInputElement>('campo')
const pergunta = useTemplateRef<HTMLElement>('pergunta')
const escolhida = ref<CopiaProgresso | null>(null)
const dataBr = (d: string) => d.split('-').reverse().join('/')
const deQuem = computed(() => {
    if (!escolhida.value) return ''
    const nome = nomeDaCopia(escolhida.value)
    return `${nome ? `de ${nome}, ` : ''}guardada em ${dataBr(escolhida.value.data)}`
})

async function escolher(e: Event) {
    const entrada = e.target as HTMLInputElement
    const arquivo = entrada.files?.[0]
    // Limpa o campo: escolher o mesmo arquivo de novo também avisa
    entrada.value = ''
    if (!arquivo) return
    aviso.value = ''
    const texto = arquivo.size <= TAMANHO_MAX_COPIA ? await arquivo.text().catch(() => '') : ''
    escolhida.value = lerCopia(texto)
    if (!escolhida.value) return void (aviso.value = 'Este arquivo não é uma cópia do Music ou está estragado.')
    await nextTick()
    pergunta.value?.focus()
}

function trocar() {
    if (!escolhida.value) return
    // A página recomeça com os dados novos: as telas abertas ainda têm os antigos na memória
    if (restaurarCopia(escolhida.value)) return window.location.reload()
    escolhida.value = null
    aviso.value = 'Não coube no navegador. Seu progresso continua como estava.'
}
// #endregion
</script>

<template>
    <Cartao titulo="Guardar seu progresso">
        <div class="guardar">
            <p class="guardar__texto">
                Tudo fica só neste navegador. Baixe uma cópia para trocar de aparelho ou não perder nada se os dados do
                navegador forem apagados.
            </p>
            <div v-if="escolhida" ref="pergunta" class="guardar__pergunta" tabindex="-1" role="group">
                <p>
                    Trocar o progresso deste aparelho pela cópia {{ deQuem }}? O que está aqui agora será substituído.
                </p>
                <div class="guardar__acoes">
                    <Botao variante="primario" @click="trocar">Trocar pelo da cópia</Botao>
                    <Botao variante="fantasma" @click="escolhida = null">Cancelar</Botao>
                </div>
            </div>
            <div v-else class="guardar__acoes">
                <Botao @click="baixar"><Download aria-hidden="true" />Baixar cópia</Botao>
                <Botao @click="campo?.click()"><Upload aria-hidden="true" />Restaurar de um arquivo</Botao>
            </div>
            <input ref="campo" type="file" accept=".json,application/json" hidden @change="escolher" />
            <p class="guardar__aviso" role="status">{{ aviso }}</p>
        </div>
    </Cartao>
</template>

<style scoped>
@reference "../../../estilos/principal.css";

/* #region Explicação, botões e confirmação da troca */
.guardar {
    @apply flex flex-col gap-4;
}
.guardar__texto {
    @apply text-corpo text-texto-2;
}
.guardar__acoes {
    @apply flex flex-wrap gap-3;
}
/* Recebe o foco ao aparecer: a troca apaga o que está no aparelho */
.guardar__pergunta {
    @apply flex flex-col gap-3 rounded-controle border border-borda-forte p-4 text-corpo text-texto;
}
.guardar__aviso {
    @apply text-legenda text-texto-2 empty:hidden;
}
/* #endregion */
</style>

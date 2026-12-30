<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { MicVocal, Piano } from 'lucide-vue-next'
import { CURSOS, rotaDaAula, type IdCurso } from '../../../compartilhado/aprendizados/aprendizados'
import { useAprendizados } from '../../../compartilhado/aprendizados/aprendizados.estado'
import Botao from '../../../componentes/Botao.vue'
import CartaoAtalho from './CartaoAtalho.vue'

// #region Curso de Teclado ou Vozes no Início: quanto já andou e a próxima aula
const props = defineProps<{ curso: IdCurso; principal?: boolean }>()
const ICONES = { teclado: Piano, vozes: MicVocal } as const
const aprendizados = useAprendizados()
const roteador = useRouter()
const dados = computed(() => CURSOS[props.curso])
const feitas = computed(() => aprendizados.totalConcluidas(props.curso))
const proxima = computed(() => aprendizados.proximaAula(props.curso))
const acao = computed(() => (!proxima.value ? 'Revisar' : feitas.value ? 'Continuar' : 'Começar'))
const abrir = () => roteador.push(proxima.value ? rotaDaAula(props.curso, proxima.value.id) : dados.value.rota)
// #endregion
</script>

<template>
    <CartaoAtalho :icone="ICONES[curso]" :titulo="dados.titulo">
        <template #texto>
            {{ dados.descricao }}. {{ feitas }} de {{ dados.aulas.length }} aulas.
            <template v-if="proxima && (principal || feitas)">A seguir: {{ proxima.titulo }}.</template>
        </template>
        <Botao :variante="principal ? 'primario' : 'secundario'" :aria-label="`${acao} ${dados.titulo}`" @click="abrir">
            {{ acao }}
        </Botao>
    </CartaoAtalho>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { CheckCircle } from 'lucide-vue-next'
import { aulaSeguinte, rotaDaAula, type IdCurso } from '../../../compartilhado/aprendizados/aprendizados'
import { useAprendizados } from '../../../compartilhado/aprendizados/aprendizados.estado'
import Botao from '../../../componentes/Botao.vue'
import Cartao from '../../../componentes/Cartao.vue'

// #region Fim da aula: marca como feita e segue para a próxima (ou volta ao Início)
const props = defineProps<{ curso: IdCurso; aula: string }>()
const aprendizados = useAprendizados()
const roteador = useRouter()
const seguinte = computed(() => aulaSeguinte(props.curso, props.aula))
const feita = computed(() => aprendizados.concluida(props.curso, props.aula))
const concluir = () => {
    aprendizados.concluirAula(props.curso, props.aula)
    void roteador.push(seguinte.value ? rotaDaAula(props.curso, seguinte.value.id) : '/painel')
}
// #endregion
</script>

<template>
    <Cartao variante="destaque">
        <div class="fechamento-aula">
            <div class="fechamento-aula__textos">
                <p class="fechamento-aula__titulo">{{ feita ? 'Aula já concluída' : 'Fez o exercício?' }}</p>
                <p class="fechamento-aula__texto">
                    {{ seguinte ? `A seguir: ${seguinte.titulo}.` : 'Esta é a última aula do curso.' }}
                </p>
            </div>
            <Botao variante="primario" @click="concluir">
                <CheckCircle aria-hidden="true" />
                {{ seguinte ? (feita ? 'Próxima aula' : 'Concluir e seguir') : 'Concluir o curso' }}
            </Botao>
        </div>
    </Cartao>
</template>

<style scoped>
@reference "../../../estilos/principal.css";

/* #region Texto à esquerda, botão à direita (empilha no celular) */
.fechamento-aula {
    @apply flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between;
}
.fechamento-aula__textos {
    @apply flex flex-col gap-1;
}
.fechamento-aula__titulo {
    @apply text-subtitulo text-texto;
}
.fechamento-aula__texto {
    @apply text-legenda text-texto-2;
}
/* #endregion */
</style>

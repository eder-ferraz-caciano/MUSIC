<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { CheckCircle } from 'lucide-vue-next'
import { aulaSeguinte, CURSOS, rotaDaAula, type IdCurso } from '../../../compartilhado/aprendizados/aprendizados'
import { useAprendizados } from '../../../compartilhado/aprendizados/aprendizados.estado'
import Botao from '../../../componentes/Botao.vue'
import Cartao from '../../../componentes/Cartao.vue'

// #region Fim da aula: marca como feita e segue para a próxima (ou volta ao Início)
const props = defineProps<{ curso: IdCurso; aula: string }>()
const aprendizados = useAprendizados()
const roteador = useRouter()
const feita = computed(() => aprendizados.concluida(props.curso, props.aula))
/** Revendo, segue a ordem; aprendendo, pula as que já foram feitas. */
const seguinte = computed(() => {
    let a = aulaSeguinte(props.curso, props.aula)
    while (a && !feita.value && aprendizados.concluida(props.curso, a.id)) a = aulaSeguinte(props.curso, a.id)
    return a
})
/** Aulas por fazer além desta. */
const faltam = computed(
    () =>
        CURSOS[props.curso].aulas.filter((a) => a.id !== props.aula && !aprendizados.concluida(props.curso, a.id))
            .length,
)
const texto = computed(() => {
    if (seguinte.value) return `A seguir: ${seguinte.value.titulo}.`
    if (!faltam.value)
        return feita.value ? 'Você fez as seis aulas do curso.' : 'Com esta, você fecha as seis aulas do curso.'
    return faltam.value === 1
        ? 'Ainda falta 1 aula anterior, se quiser fazer.'
        : `Ainda faltam ${faltam.value} aulas anteriores, se quiser fazer.`
})
const rotulo = computed(() => {
    if (seguinte.value) return feita.value ? 'Próxima aula' : 'Concluir e seguir'
    if (feita.value) return 'Voltar ao Início'
    return faltam.value ? 'Concluir a aula' : 'Concluir o curso'
})
const concluir = () => {
    // Lido antes de concluir: depois, a aula conta como revisão e a seguinte muda
    const destino = seguinte.value ? rotaDaAula(props.curso, seguinte.value.id) : '/painel'
    aprendizados.concluirAula(props.curso, props.aula)
    void roteador.push(destino)
}
// #endregion
</script>

<template>
    <Cartao variante="destaque">
        <div class="fechamento-aula">
            <div class="fechamento-aula__textos">
                <p class="fechamento-aula__titulo">{{ feita ? 'Aula já concluída' : 'Fez o exercício?' }}</p>
                <p class="fechamento-aula__texto">
                    {{ texto }}
                </p>
            </div>
            <Botao variante="primario" @click="concluir">
                <CheckCircle aria-hidden="true" />
                {{ rotulo }}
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

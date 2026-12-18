<script setup lang="ts">
import { Award, PartyPopper } from 'lucide-vue-next'
import Cartao from '../../../componentes/Cartao.vue'
import type { Conquista } from '../../../compartilhado/jornada/jornada'

// #region Fim do dia: XP ganho e conquistas novas (sem animação exagerada)
defineProps<{ dia: number; xp: number; conquistas: Conquista[]; ultimo: boolean }>()
// #endregion
</script>

<template>
    <Cartao variante="destaque" class="celebracao" role="status" aria-live="polite">
        <PartyPopper class="celebracao__icone" aria-hidden="true" />
        <h2 class="celebracao__titulo">Dia {{ dia }} concluído!</h2>
        <p class="celebracao__xp">+{{ xp }} XP</p>
        <ul v-if="conquistas.length" class="celebracao__conquistas" aria-label="Conquistas desbloqueadas">
            <li v-for="c in conquistas" :key="c.id" class="celebracao__conquista">
                <Award class="celebracao__medalha" aria-hidden="true" />
                {{ c.titulo }} — {{ c.descricao }}
            </li>
        </ul>
        <div class="celebracao__acoes">
            <RouterLink v-if="!ultimo" :to="`/trilha/dia/${dia + 1}`" class="celebracao__proximo">
                Ir para o Dia {{ dia + 1 }}
            </RouterLink>
            <RouterLink to="/painel" class="celebracao__painel">Voltar ao Painel</RouterLink>
        </div>
    </Cartao>
</template>

<style scoped>
@reference "../../../estilos/principal.css";

/* #region Cartão de celebração (entrada suave, desligada com reduced-motion) */
.celebracao {
    @apply items-center text-center motion-safe:animate-[surgir_400ms_ease-out];
}
.celebracao__icone {
    @apply h-10 w-10 text-destaque;
}
.celebracao__titulo {
    @apply text-display text-texto;
}
.celebracao__xp {
    @apply text-titulo text-marca-clara;
}
.celebracao__conquistas {
    @apply flex flex-col gap-2;
}
.celebracao__conquista {
    @apply flex items-center justify-center gap-2 text-corpo text-texto;
}
.celebracao__medalha {
    @apply h-5 w-5 shrink-0 text-destaque;
}
.celebracao__acoes {
    @apply flex flex-wrap justify-center gap-3;
}
.celebracao__proximo {
    @apply transicao inline-flex h-10 items-center rounded-controle bg-marca-escura px-4 text-sm font-semibold text-white hover:bg-marca;
}
.celebracao__painel {
    @apply inline-flex h-10 items-center px-4 text-sm font-semibold text-texto-2 hover:text-texto;
}
@keyframes surgir {
    from {
        opacity: 0;
        transform: translateY(8px);
    }
}
/* #endregion */
</style>

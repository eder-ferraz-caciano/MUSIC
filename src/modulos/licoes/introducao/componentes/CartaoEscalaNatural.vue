<script setup lang="ts">
import type { NotaBraco } from '../../../../componentes/BracoGuitarra.tipos'
import BracoGuitarra from '../../../../componentes/BracoGuitarra.vue'
import { usePreferencias } from '../../../../compartilhado/preferencias.estado'
import Cartao from '../../../../componentes/Cartao.vue'

const { rotulo } = usePreferencias()

// #region Dados

/** Escala de Dó maior (notas naturais) na 5ª corda, até a oitava. */
const notasDoMaior: NotaBraco[] = [
    { string: 5, fret: 3, label: 'C', matiz: 'indigo', enfase: 'normal' },
    { string: 5, fret: 5, label: 'D', matiz: 'indigo', enfase: 'normal' },
    { string: 5, fret: 7, label: 'E', matiz: 'indigo', enfase: 'normal' },
    { string: 5, fret: 8, label: 'F', matiz: 'indigo', enfase: 'normal' },
    { string: 5, fret: 10, label: 'G', matiz: 'indigo', enfase: 'normal' },
    { string: 5, fret: 12, label: 'A', matiz: 'indigo', enfase: 'normal' },
    { string: 5, fret: 14, label: 'B', matiz: 'indigo', enfase: 'normal' },
    { string: 5, fret: 15, label: 'C', matiz: 'blue', enfase: 'normal' }, // oitava
]

// #endregion
</script>

<template>
    <Cartao titulo="A escala natural" subtitulo="Dó · Ré · Mi · Fá · Sol · Lá · Si">
        <p class="cartao-escala__texto">
            Vamos visualizar apenas as notas <strong>naturais</strong> (sem o sustenido) ocorrendo em sequência na
            <strong>5ª corda ({{ rotulo('A') }})</strong>. Toque para ouvir: <strong>{{ rotulo('C') }}</strong> (casa 3)
            → <strong>{{ rotulo('D') }}</strong> (casa 5) → <strong>{{ rotulo('E') }}</strong> (casa 7)... até chegar no
            <strong>{{ rotulo('C') }}</strong> novamente (uma oitava acima, casa 15).
        </p>

        <BracoGuitarra :active-notes="notasDoMaior" :frets="17" :show-all-notes="false" :interactive-notes="true" />
    </Cartao>
</template>

<style scoped>
@reference "../../../../estilos/principal.css";

/* #region Texto explicativo */
.cartao-escala__texto {
    @apply text-corpo text-texto-2;
}
/* #endregion */
</style>

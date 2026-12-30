<script setup lang="ts">
import { useRouter } from 'vue-router'
import Botao from '../../../componentes/Botao.vue'
import IconeGuitarra from '../../../componentes/IconeGuitarra.vue'
import CartaoAtalho from './CartaoAtalho.vue'
import { RIFFS_GUITARRA } from '../../licoes/guitarra/guitarra.riffs'

// #region Módulo Guitarra no Painel (só para quem escolheu guitarra)
const router = useRouter()
// #endregion
</script>

<template>
    <CartaoAtalho :icone="IconeGuitarra" titulo="Sua guitarra">
        <template #texto>
            Power chords, abafado com a palma, {{ RIFFS_GUITARRA.length }} riffs para tocar junto e bends medidos pelo
            microfone.
        </template>
        <Botao variante="secundario" @click="router.push('/licoes/guitarra')">Abrir módulo Guitarra</Botao>
        <Botao variante="secundario" @click="router.push('/licoes/guitarra#riffs')">Tocar um riff</Botao>
    </CartaoAtalho>
</template>

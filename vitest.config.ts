// #region Configuração do Vitest: testes unitários de lógica pura (sem DOM)
import { defineConfig } from 'vitest/config'

export default defineConfig({
    test: {
        include: ['tests/**/*.test.ts'],
        environment: 'node',
        // Dois testes leem todo o src: folga para máquina carregada
        testTimeout: 20_000,
    },
})
// #endregion

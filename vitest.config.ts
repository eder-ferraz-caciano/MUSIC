// #region Configuração do Vitest: testes unitários de lógica pura (sem DOM)
import { defineConfig } from 'vitest/config'

export default defineConfig({
    test: {
        include: ['tests/**/*.test.ts'],
        environment: 'node',
    },
})
// #endregion

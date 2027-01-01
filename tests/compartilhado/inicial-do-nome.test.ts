import { expect, it } from 'vitest'
import { inicialDoNome } from '../../src/compartilhado/progresso.estado'

it.each([
    ['ana', 'A'],
    ['🎸Ana', 'A'],
    ['érica', 'É'],
    ['🎸', '🎸'],
    ['', ''],
])('inicial de "%s" é "%s"', (nome, inicial) => expect(inicialDoNome(nome)).toBe(inicial))

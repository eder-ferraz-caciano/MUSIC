import { describe, expect, it } from 'vitest'
import {
    descricaoDoRitmo,
    gruposDaGrade,
    legendaDoRitmo,
    previaDoRitmo,
} from '../../src/componentes/GradeRitmo.rotulos'
import { RITMO_POR_ID, RITMOS } from '../../src/compartilhado/ritmos'

describe('grade do ritmo', () => {
    it('conta "1 e 2 e", recomeça a cada compasso e agrupa o 6/8 de três em três', () => {
        const contagens = (id: keyof typeof RITMO_POR_ID) =>
            gruposDaGrade(RITMO_POR_ID[id]).map((g) => g.celulas.map((c) => c.contagem).join(''))
        expect(contagens('pop')).toEqual(['1e', '2e', '3e', '4e'])
        expect(contagens('samba')).toEqual(['1·e·', '2·e·', '1·e·', '2·e·'])
        expect(contagens('seis-por-oito')).toEqual(['1·2·3·', '4·5·6·'])
        expect(gruposDaGrade(RITMO_POR_ID.samba).map((g) => g.abreCompasso)).toEqual([true, false, true, false])
    })

    it('legenda só com o que aparece; descrição e prévia legíveis', () => {
        expect(legendaDoRitmo(RITMO_POR_ID['primeira-batida']).map((l) => l.simbolo)).toEqual(['↓', '>', '–'])
        expect(previaDoRitmo(RITMO_POR_ID.pop)).toBe('↓· ↓↑ ·↑ ↓↑')
        expect(descricaoDoRitmo(RITMO_POR_ID.reggae)).toContain('tempo 1 e, para baixo nas agudas com acento curto')
        for (const r of RITMOS) expect(descricaoDoRitmo(r), r.id).not.toContain('undefined')
    })
})

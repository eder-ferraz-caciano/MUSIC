import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { dataLocal, marcarDia, sequenciaDiaria } from '../treino/sequencia'
import { useEstatisticasTreino } from '../treino/estatisticas.estado'
import {
    avaliarConquistas,
    chaveTroca,
    conquistasRecentes,
    diaAtual,
    fraseSabe,
    lerJornada,
    progressoNivel,
    type DadosJornada,
} from './jornada'

export const CHAVE_JORNADA = 'music-site-jornada'

/** XP padrão por ação registrada de fora da trilha. */
export const XP_ACORDE = 10
export const XP_MUSICA = 50

// #region Store da jornada (salva no navegador)

export const useJornada = defineStore('jornada', () => {
    const dados = ref<DadosJornada>(lerJornada(localStorage.getItem(CHAVE_JORNADA)))
    const treino = useEstatisticasTreino()
    /** Último motivo de XP, para feedback. */
    const ultimoMotivo = ref('')

    const salvar = () => localStorage.setItem(CHAVE_JORNADA, JSON.stringify(dados.value))

    // Sequência: dias da trilha somados aos do treino (mesma regra de sequência)
    const diasSeguidos = computed(() => {
        const hoje = dataLocal(new Date())
        return sequenciaDiaria([...new Set([...dados.value.dias, ...treino.dados.dias])], hoje)
    })

    const melhorTroca = computed(() => Math.max(0, ...Object.values(dados.value.recordesTroca)))

    // Marca o dia de prática, desbloqueia conquistas novas e salva; devolve as novas
    function atualizar(): string[] {
        const d = dados.value
        d.dias = marcarDia(d.dias, dataLocal(new Date()))
        const novas = avaliarConquistas({
            acordes: d.acordes.length,
            musicas: d.musicas.length,
            diasSeguidos: diasSeguidos.value,
            melhorTroca: melhorTroca.value,
            afinou: d.afinou,
            diasConcluidos: d.diasConcluidos.length,
        }).filter((id) => !d.conquistas[id])
        const agora = new Date().toISOString()
        for (const id of novas) d.conquistas[id] = agora
        salvar()
        return novas
    }

    function ganharXp(n: number, motivo = ''): string[] {
        dados.value.xp += Math.max(0, Math.floor(n))
        ultimoMotivo.value = motivo
        return atualizar()
    }

    function registrarAcordeAprendido(id: string): string[] {
        if (dados.value.acordes.includes(id)) return atualizar()
        dados.value.acordes.push(id)
        return ganharXp(XP_ACORDE, `Acorde ${id}`)
    }

    function registrarMusicaTocada(id: string): string[] {
        if (dados.value.musicas.includes(id)) return atualizar()
        dados.value.musicas.push(id)
        return ganharXp(XP_MUSICA, 'Música tocada')
    }

    function registrarAfinacao(): string[] {
        dados.value.afinou = true
        return atualizar()
    }

    /** Salva o resultado de uma troca; devolve true se é recorde. */
    function registrarTroca(de: string, para: string, porMinuto: number): boolean {
        const k = chaveTroca(de, para)
        const recorde = porMinuto > (dados.value.recordesTroca[k] ?? 0)
        if (recorde) dados.value.recordesTroca[k] = porMinuto
        atualizar()
        return recorde
    }

    /** Conclui um passo da trilha; o XP só conta na primeira vez. */
    function concluirPasso(id: string, xp: number): number {
        if (dados.value.passosConcluidos.includes(id)) return 0
        dados.value.passosConcluidos.push(id)
        ganharXp(xp, 'Passo da trilha')
        return xp
    }

    function concluirDia(dia: number): string[] {
        if (!dados.value.diasConcluidos.includes(dia)) dados.value.diasConcluidos.push(dia)
        return atualizar()
    }

    const nivel = computed(() => progressoNivel(dados.value.xp))
    const proximoDia = computed(() => diaAtual(dados.value.diasConcluidos))
    const frase = computed(() => fraseSabe(dados.value.acordes.length, dados.value.musicas.length))
    const recentes = computed(() => conquistasRecentes(dados.value.conquistas))

    return {
        dados,
        ultimoMotivo,
        diasSeguidos,
        melhorTroca,
        nivel,
        proximoDia,
        frase,
        recentes,
        ganharXp,
        registrarAcordeAprendido,
        registrarMusicaTocada,
        registrarAfinacao,
        registrarTroca,
        concluirPasso,
        concluirDia,
    }
})

// #endregion

// #region Atalhos para outros módulos (músicas, afinador, reconhecimento)

export const registrarAcordeAprendido = (id: string) => useJornada().registrarAcordeAprendido(id)
export const registrarMusicaTocada = (id: string) => useJornada().registrarMusicaTocada(id)
export const registrarAfinacao = () => useJornada().registrarAfinacao()
export const ganharXp = (n: number, motivo = '') => useJornada().ganharXp(n, motivo)

// #endregion

import { defineStore } from 'pinia'
import { gravarJson, lerTexto, ouvirChave } from '../armazenamento'
import { computed, ref } from 'vue'
import { dataLocal, marcarDia, sequenciaDiaria, diasNaSemana } from '../treino/sequencia'
import { useEstatisticasTreino } from '../treino/estatisticas.estado'
import {
    avaliarConquistas,
    chaveTroca,
    conquistasRecentes,
    diaAtual,
    TOTAL_DIAS_TRILHA,
    diasAntesDe,
    diasVencidos,
    fraseSabe,
    lerJornada,
    mesclarJornada,
    progressoNivel,
    type DadosJornada,
} from './jornada'

export const CHAVE_JORNADA = 'music-site-jornada'

/** XP padrão por ação registrada de fora da trilha. */
export const XP_ACORDE = 10
export const XP_MUSICA = 50

// #region Store da jornada (salva no navegador)

export const useJornada = defineStore('jornada', () => {
    const dados = ref<DadosJornada>(lerJornada(lerTexto(CHAVE_JORNADA)))
    const treino = useEstatisticasTreino()
    /** Último motivo de XP, para feedback. */
    const ultimoMotivo = ref('')
    /** XP da última sincronia com o storage: o que passar disso foi ganho nesta aba. */
    let xpBase = dados.value.xp

    // Antes de gravar, une com o que outra aba salvou; sem storage, segue em memória
    function salvar() {
        dados.value = mesclarJornada(lerJornada(lerTexto(CHAVE_JORNADA)), dados.value, xpBase)
        xpBase = dados.value.xp
        gravarJson(CHAVE_JORNADA, dados.value)
    }

    // Outra aba gravou: recarrega unindo, sem perder o que é desta aba
    ouvirChave(CHAVE_JORNADA, (novo) => {
        const salvo = lerJornada(novo)
        dados.value = mesclarJornada(salvo, dados.value, xpBase)
        xpBase = salvo.xp
    })

    /**
     * Fonte única da sequência de dias do app (trilha + treino unidos).
     * Painel e chips devem usar este, não `useEstatisticasTreino().diasSeguidos`.
     */
    const diasSeguidos = computed(() =>
        sequenciaDiaria([...new Set([...dados.value.dias, ...treino.dados.dias])], dataLocal(new Date())),
    )

    /** Semana flexível: dias praticados nos últimos 7 (meta: META_SEMANAL). */
    const diasNaSemanaAtual = computed(() =>
        diasNaSemana([...new Set([...dados.value.dias, ...treino.dados.dias])], dataLocal(new Date())),
    )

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

    /** Música já tocada inteira (registrada por `registrarMusicaTocada`). */
    const musicaConcluida = (id: string): boolean => dados.value.musicas.includes(id)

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

    /** Aplica o ponto de partida do diagnóstico: os dias antes dele ficam "pulados" (sem XP). */
    function pularAte(dia: number): void {
        const pulados = diasAntesDe(dia).filter((d) => !dados.value.diasConcluidos.includes(d))
        dados.value.diasPulados = [...new Set([...dados.value.diasPulados, ...pulados])].sort((a, b) => a - b)
        salvar()
    }

    /** Concluídos + pulados: o que já não bloqueia a trilha. */
    const vencidos = computed(() => diasVencidos(dados.value))

    const nivel = computed(() => progressoNivel(dados.value.xp))
    const proximoDia = computed(() => diaAtual(vencidos.value))
    const frase = computed(() => {
        // Quem pulou dias e ainda não marcou acordes não lê "sabe 0 acordes"
        if (dados.value.acordes.length || !dados.value.diasPulados.length)
            return fraseSabe(dados.value.acordes.length, dados.value.musicas.length)
        // O dia de partida não muda conforme os seguintes são concluídos
        const partida = Math.max(...dados.value.diasPulados) + 1
        return vencidos.value.length < TOTAL_DIAS_TRILHA && partida <= TOTAL_DIAS_TRILHA
            ? `Você começou pelo Dia ${partida}: os acordes que tocar aqui entram na conta.`
            : 'Os dias que você pulou continuam abertos, se quiser revisar.'
    })
    const recentes = computed(() => conquistasRecentes(dados.value.conquistas))

    return {
        diasNaSemanaAtual,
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
        musicaConcluida,
        registrarAfinacao,
        registrarTroca,
        concluirPasso,
        concluirDia,
        pularAte,
        vencidos,
    }
})

// #endregion

// #region Atalhos para outros módulos (músicas, afinador, reconhecimento)

export const registrarAcordeAprendido = (id: string) => useJornada().registrarAcordeAprendido(id)
export const registrarMusicaTocada = (id: string) => useJornada().registrarMusicaTocada(id)
export const registrarAfinacao = () => useJornada().registrarAfinacao()
export const ganharXp = (n: number, motivo = '') => useJornada().ganharXp(n, motivo)

// #endregion

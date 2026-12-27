// #region Créditos: obras de terceiros usadas pelo app, com licença e link

export interface Credito {
    obra: string
    autor: string
    uso: string
    licenca: string
    linkLicenca: string
    linkObra: string
}

export const CREDITOS: readonly Credito[] = [
    {
        obra: 'Salamander Grand Piano V3',
        autor: 'Alexander Holm',
        uso: 'Som de piano (amostras reduzidas e convertidas)',
        licenca: 'CC BY 3.0',
        linkLicenca: 'https://creativecommons.org/licenses/by/3.0/',
        linkObra: 'https://github.com/sfzinstruments/SalamanderGrandPiano',
    },
    {
        obra: 'Martin HD28 (Discord SFZ GM Bank)',
        autor: 'Jeff Learman',
        uso: 'Som de violão de aço',
        licenca: 'CC0 1.0',
        linkLicenca: 'https://creativecommons.org/publicdomain/zero/1.0/',
        linkObra: 'https://github.com/sfzinstruments/Discord-SFZ-GM-Bank',
    },
    {
        obra: 'Black and Green Guitars',
        autor: 'Karoryfer Samples',
        uso: 'Som de guitarra limpa e distorcida',
        licenca: 'CC0 1.0',
        linkLicenca: 'https://creativecommons.org/publicdomain/zero/1.0/',
        linkObra: 'https://github.com/sfzinstruments/karoryfer.black-and-green-guitars',
    },
    {
        obra: 'Meta Nylon Guitar (Meta Open Sound)',
        autor: 'Meta Platforms, Inc.',
        uso: 'Som de violão nylon',
        licenca: 'CC0 1.0',
        linkLicenca: 'https://creativecommons.org/publicdomain/zero/1.0/',
        linkObra: 'https://github.com/facebookincubator/Meta-open-sound',
    },
    {
        obra: 'FluidR3_GM (som de reserva)',
        autor: 'Frank Wen; conversão por Benjamin Gleitzman (midi-js-soundfonts)',
        uso: 'Som básico quando as gravações não carregam',
        licenca: 'CC BY 3.0',
        linkLicenca: 'https://creativecommons.org/licenses/by/3.0/',
        linkObra: 'https://github.com/gleitz/midi-js-soundfonts',
    },
    {
        obra: 'Red Hat Display e Red Hat Text (subconjuntos "Roda Display" e "Roda Texto")',
        autor: 'Red Hat, Inc.',
        uso: 'Títulos e texto',
        licenca: 'SIL Open Font License 1.1',
        linkLicenca: 'https://openfontlicense.org',
        linkObra: 'https://github.com/RedHatOfficial/RedHatFont',
    },
    {
        obra: 'Noto Serif Itálico (subconjunto)',
        autor: 'Google',
        uso: 'Voz do professor (destaques em itálico)',
        licenca: 'Apache 2.0 / SIL OFL 1.1',
        linkLicenca: 'https://openfontlicense.org',
        linkObra: 'https://notofonts.github.io',
    },
    {
        obra: 'Source Code Pro (subconjunto "Roda Mono")',
        autor: 'Adobe',
        uso: 'Números e cifras',
        licenca: 'SIL Open Font License 1.1',
        linkLicenca: 'https://openfontlicense.org',
        linkObra: 'https://github.com/adobe-fonts/source-code-pro',
    },
    {
        obra: 'Tone.js',
        autor: 'Yotam Mann e colaboradores',
        uso: 'Motor de áudio',
        licenca: 'MIT',
        linkLicenca: 'https://github.com/Tonejs/Tone.js/blob/main/LICENSE.md',
        linkObra: 'https://tonejs.github.io',
    },
    {
        obra: 'Lucide',
        autor: 'Lucide Contributors',
        uso: 'Ícones',
        licenca: 'ISC',
        linkLicenca: 'https://lucide.dev/license',
        linkObra: 'https://lucide.dev',
    },
    {
        obra: 'Vue, Vue Router e Pinia',
        autor: 'Evan You e colaboradores',
        uso: 'Base da interface',
        licenca: 'MIT',
        linkLicenca: 'https://github.com/vuejs/core/blob/main/LICENSE',
        linkObra: 'https://vuejs.org',
    },
]

/** Repertório: só melodias tradicionais/domínio público e composições próprias; nenhuma letra ou arranjo protegido. */
export const NOTA_REPERTORIO =
    'As músicas são de domínio público (folclore e tradicionais) ou composições originais da Roda, com cifras escritas por nós. Progressões de acordes não têm dono; letras e arranjos protegidos não são reproduzidos.'

// #endregion

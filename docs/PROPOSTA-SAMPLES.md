# Proposta: sons realistas de piano, violão e guitarra

Nada foi baixado. Os bancos abaixo só serão baixados quando o Eder der o OK diretamente na sessão de trabalho do Roda; o OK de outra sessão não vale.

## Situação atual

O app toca os timbres nylon, aço, elétrica limpa e distorcida usando o **FluidR3_GM**. Os arquivos vêm em MP3, prontos, do CDN `gleitz.github.io` (é hotlink: nada fica no repositório). O service worker guarda esses arquivos em cache. Hoje **não existe timbre de piano**.

O FluidR3 é um General MIDI de 2008. Cada nota tem uma camada só de velocidade, sem variação de dinâmica, e o som é "de teclado de escola". Essa é a principal causa de o som parecer pouco profissional.

## Candidatos levantados

| Banco | Instrumentos | Licença | Tamanho original | Formato | Qualidade | Situação |
|---|---|---|---|---|---|---|
| [Salamander Grand Piano V3](https://sfzinstruments.github.io/pianos/salamander) ([repositório](https://github.com/sfzinstruments/SalamanderGrandPiano)) | Piano de cauda Yamaha C5 | **CC-BY 3.0** (autor: Alexander Holm) | cerca de 394 MB | SFZ + FLAC/WAV, 48 kHz, 24 bits, 16 camadas | Muito boa; é o piano gratuito de referência | **Recomendado para o piano** |
| [VCSL Keys](https://versilian-studios.com/vcsl-keys/) ([VCSL no GitHub](https://github.com/sgossner/VCSL)) | 5 pianos e 5 cravos | **CC0** | cerca de 680 MB | SFZ + FLAC | Boa, menos polida que a do Salamander | Alternativa sem exigência de atribuição |
| [VSCO 2 Community Edition](https://versilian-studios.com/vsco-community/) | Orquestra de câmara | **CC0** | cerca de 1,9 GB | SFZ + WAV, 24 bits | Boa | **Não serve**: as fontes consultadas não mostram violão nem guitarra |
| [Karoryfer: Black and Green Guitars](https://www.kvraudio.com/product/black-and-green-guitars-by-karoryfer) e [Shinyguitar](https://www.kvraudio.com/product/shinyguitar-by-karoryfer) | Guitarras elétricas semiacústicas; Shinyguitar é archtop elétrica e acústica | **CC-BY 3.0**, segundo [a cobertura do lançamento](https://rekkerd.org/karoryfer-releases-emilyguitar-growlybass-free-sample-packs/); confirmar no arquivo de cada pacote | algumas centenas de MB cada (confirmar) | SFZ + WAV | Boa, tocada por músico, com várias camadas | **Recomendado para a guitarra limpa** |
| [Discord SFZ GM Bank](https://github.com/sfzinstruments/Discord-SFZ-GM-Bank) | GM completo, inclusive violão | Planejado como **CC0**, com a licença em cada arquivo .sfz ([relato do autor](https://www.kvraudio.com/forum/viewtopic.php?p=9179000)) | a medir | SFZ + WAV | Variável por instrumento | **Candidato para o violão**; confirmar a licença e se há aço e nylon |
| MDM Classical Guitar e MDM Acoustic Guitar ([PianoBook](https://www.pianobook.co.uk/?p=22771)) | Violão nylon e aço | **Não encontrada** | a medir | SFZ | Parece boa | **Fica de fora** até a licença ser confirmada por escrito |
| FluidR3_GM, que o app já usa ([conversão do gleitz](https://gleitz.github.io/midi-js-soundfonts)) | Todos os GM | O FluidR3 original é **MIT** ([Debian](https://people.debian.org/~tg/sf/FluidR3Mono_GM/copyright)); o README da conversão do gleitz diz **CC-BY 3.0** | cerca de 300 KB a 1 MB por instrumento em MP3 | MP3 pronto para a web | Básica | **Continua como fallback**, com atribuição dupla |

Não achei banco de guitarra **distorcida** com boa qualidade e licença livre. A proposta é usar a guitarra limpa da Karoryfer passando por um simulador de amplificador montado no Tone.js. O app já tem um efeito de distorção; ele ganharia um filtro de caixa (cabinet). Assim o som distorcido fica coerente com o limpo e não custa download extra.

## Como fica na web (GitHub Pages)

A ideia é tirar de cada banco só o que o app precisa e converter para formatos leves:

- **Notas:** uma a cada 3 semitons. O Tone.Sampler preenche as notas do meio. No piano isso dá cerca de 30 notas; nas guitarras, de 15 a 18, de E2 a E5.
- **Camadas de velocidade:**
  - **piano:** 2 camadas, uma suave (mf) e uma forte (f). Escolhe-se a camada pela força do golpe;
  - **violão e guitarra:** 1 camada (mf), mais 1 camada abafada opcional para o palm mute.
- **Duração:** cada nota é cortada em uns 3 a 4 s, com fade, para as notas graves não ficarem enormes.
- **Formato:** **Opus em .webm/.ogg a cerca de 96 kbps** como formato principal e **M4A/AAC** para o Safari antigo. O Tone.Sampler escolhe pela extensão, conforme o navegador suporta.
- **Peso estimado depois do corte**, a confirmar na conversão:
  - **piano**, 2 camadas: cerca de 4 a 8 MB;
  - **violão nylon ou aço**: cerca de 1,5 a 3 MB cada;
  - **guitarra limpa**: cerca de 1,5 a 3 MB;
  - **total**: cerca de 10 a 17 MB no repositório. Cada aluno baixa só o timbre que usa.
- **Carregamento progressivo:**
  1. ao primeiro toque, o app baixa primeiro as notas centrais (C3 a C5) do timbre atual;
  2. o resto baixa em segundo plano;
  3. enquanto um sample não chega, a nota sai pelo som atual (FluidR3 ou o sintetizador do Tone.js); se a rede falhar, o som atual continua.
- **Offline:** o service worker guarda em cache só os timbres já usados. Não entra no precache, para não pesar na instalação.
- **Atribuição:** uma tela de Créditos (já existe) com autor, licença e link de cada banco, mais um `LICENSE-SAMPLES.md` na pasta dos samples, como exige o CC-BY.

## Como garantir integridade e licença

1. Baixar somente da página oficial ou do repositório do autor, cada banco em uma pasta nova e vazia, fora de `src/`.
2. Registrar o SHA-256 de cada arquivo baixado e conferir com o checksum publicado, quando houver.
3. Ler e copiar o arquivo de licença que vem dentro de cada pacote. Se não houver licença escrita para algum instrumento, ele fica de fora.
4. Não executar nada que venha nos pacotes; usar só os arquivos de áudio e o .sfz, lidos como texto.
5. Converter com um script nosso: ffmpeg, se estiver instalado (ainda não verifiquei); se não estiver, instalá-lo é outro download, que entra no mesmo pedido de OK.
6. Escrever um teste que confere se todo sample servido tem entrada nos créditos e se o total de MB fica dentro do limite.

## Downloads que precisam do OK do Eder

| Banco | De onde | Tamanho aproximado do download |
|---|---|---|
| Salamander Grand Piano V3 | github.com/sfzinstruments/SalamanderGrandPiano | cerca de 400 MB |
| Karoryfer Black and Green Guitars ou Shinyguitar | karoryfer.com | algumas centenas de MB cada; confirmo o valor exato antes de baixar |
| Discord SFZ GM Bank (só os violões) | github.com/sfzinstruments/Discord-SFZ-GM-Bank | a medir: dá para baixar só as pastas dos violões |
| ffmpeg, se não estiver instalado | repositório do Fedora (dnf) | cerca de 10 MB |

**Alternativa sem obrigação de atribuição:** trocar o piano pelo VCSL Keys (CC0, cerca de 680 MB) e usar o violão do Discord GM Bank, também CC0. O único CC-BY que sobraria seria a guitarra da Karoryfer.

Depois do OK, a sequência é:
1. integrar os samples com carregamento progressivo;
2. manter o som atual como fallback;
3. escrever os testes de créditos e de tamanho;
4. rodar o QA às cegas;
5. commitar localmente, sem push.

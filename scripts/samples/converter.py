# Converte os originais baixados (pasta/baixados/{piano,steel,green,nylon}) para public/samples:
# corte, fades, mono pelo canal mais forte, -24 LUFS no ataque, limitador, Opus e AAC. Uso: python3 -I converter.py <pasta> <saida>
import os, re, subprocess, sys, statistics
S, OUT = sys.argv[1], sys.argv[2]
NOMES = ['C','Cs','D','Ds','E','F','Fs','G','Gs','A','As','B']
def nota(m): return f"{NOMES[m%12]}{m//12-1}"
def midi_de(n, o): return 12*(o+1)+{'c':0,'d':2,'e':4,'f':5,'g':7,'a':9,'b':11}[n[0].lower()]+(1 if n[1:] in ('#','s') else 0)
conj = {'piano':[], 'steel':[], 'electric':[], 'nylon':[]}
for f in os.listdir(f'{S}/baixados/piano'):
    m = re.match(r'([A-G]#?)(\d)v8\.flac', f)
    if m: conj['piano'].append((f'{S}/baixados/piano/{f}', midi_de(m.group(1), int(m.group(2))), 4.0))
for f in os.listdir(f'{S}/baixados/steel'):
    conj['steel'].append((f'{S}/baixados/steel/{f}', int(re.match(r'MartinGM2_(\d+)_', f).group(1)), 3.5))
for f in os.listdir(f'{S}/baixados/green'):
    m = re.match(r'twang_([a-g])(\d)_', f)
    conj['electric'].append((f'{S}/baixados/green/{f}', midi_de(m.group(1), int(m.group(2))) - 12, 3.5))
for f in os.listdir(f'{S}/baixados/nylon'):
    m = re.match(r'([A-G]s?)(\d)\.ogg', f)
    conj['nylon'].append((f'{S}/baixados/nylon/{f}', midi_de(m.group(1), int(m.group(2))), 4.0))
# Corte: tira o silêncio inicial, fade-in de 5 ms (sem estalo no ataque) e fade-out de 0,6 s no fim
# Mono sem cancelamento de fase: somar os dois microfones apagava notas (C5 do piano caía 10 LU);
# usa o canal mais forte de cada arquivo
CANAL = {}
def mono(src):
    if src not in CANAL:
        ch = int(subprocess.run(['ffprobe','-v','error','-show_entries','stream=channels','-of','csv=p=0',src],capture_output=True,text=True).stdout.split()[0])
        if ch == 1: CANAL[src] = 'anull'
        else:
            nivel = lambda c: float(re.findall(r'I:\s+(-?[\d.]+) LUFS', subprocess.run(['ffmpeg','-i',src,'-af',f'pan=mono|c0={c},atrim=0:1,ebur128','-f','null','-'],capture_output=True,text=True).stderr)[-1])
            CANAL[src] = 'pan=mono|c0=' + max(('c0','c1'), key=nivel)
    return CANAL[src]
def filtro(dur, ganho=0, src=None):
    return (f'{mono(src)},silenceremove=start_periods=1:start_threshold=-60dB,atrim=0:{dur},asetpts=N/SR/TB,'
            f'afade=t=in:d=0.008,afade=t=out:st={dur-0.6}:d=0.6,volume={ganho}dB,alimiter=limit=0.84:attack=1:release=50:level=disabled,areverse,afade=t=in:d=0.05,areverse')
def lufs(src, dur):
    # Mede só o 1º segundo (o ataque): o integrado em 4 s punia notas que decaem rápido, como o C5 do piano
    o = subprocess.run(['ffmpeg','-i',src,'-af',filtro(dur, src=src)+',atrim=0:1,ebur128','-f','null','-'],capture_output=True,text=True).stderr
    return float(re.findall(r'I:\s+(-?[\d.]+) LUFS', o)[-1])
for nome, itens in conj.items():
    med = statistics.median(lufs(s, d) for s, _, d in itens)
    ganho = round(-24 - med, 1)
    # Nivelamento parcial por nota: aproxima 90% da distância à mediana (mantém um pouco do caráter do registro)
    ajuste = {src: 0.9 * (med - lufs(src, dur)) for src, _, dur in itens}
    d = f'{OUT}/{nome}'; os.makedirs(d, exist_ok=True)
    for passada in range(3):
        for src, midi, dur in itens:
            for ext, a in (('webm',['-c:a','libopus','-b:a','96k']),('m4a',['-c:a','aac','-b:a','96k'])):
                # AAC: 10 ms de silêncio antes da nota, para o priming do codec não começar fora de zero
                pre = ',adelay=10' if ext == 'm4a' else ''
                subprocess.run(['ffmpeg','-v','error','-y','-i',src,'-ar','48000','-af',filtro(dur, ganho + ajuste[src], src) + pre,*a,f'{d}/{nota(midi)}.{ext}'],check=True)
        # Confere a saída de verdade e corrige o ganho até a mediana cair em -24 LUFS
        saida = statistics.median(float(re.findall(r'I:\s+(-?[\d.]+) LUFS', subprocess.run(['ffmpeg','-i',f'{d}/{nota(m)}.webm','-af','atrim=0:1,ebur128','-f','null','-'],capture_output=True,text=True).stderr)[-1]) for _, m, _ in itens)
        if abs(saida + 24) < 0.5: break
        ganho = round(ganho - 24 - saida, 1)
    # Aproxima o integrado da nota inteira entre pastas (alvo -27 LUFS), cedendo até 1 LU no ataque
    integ = statistics.median(float(re.findall(r'I:\s+(-?[\d.]+) LUFS', subprocess.run(['ffmpeg','-i',f'{d}/{nota(m)}.m4a','-af','ebur128','-f','null','-'],capture_output=True,text=True).stderr)[-1]) for _, m, _ in itens)
    extra = max(-1.0, min(1.0, round(0.6 * (-27 - integ), 1)))
    if extra:
        ganho += extra
        for src, midi, dur in itens:
            for ext, a in (('webm',['-c:a','libopus','-b:a','96k']),('m4a',['-c:a','aac','-b:a','96k'])):
                pre = ',adelay=10' if ext == 'm4a' else ''
                subprocess.run(['ffmpeg','-v','error','-y','-i',src,'-ar','48000','-af',filtro(dur, ganho + ajuste[src], src) + pre,*a,f'{d}/{nota(midi)}.{ext}'],check=True)
    print(nome, 'mediana', med, 'ganho', ganho, len(itens))

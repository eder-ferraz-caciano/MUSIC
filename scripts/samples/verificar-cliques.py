# Confere estalos: começo/fim fora de zero e saltos nas bordas. Uso: python3 -I verificar-cliques.py <public/samples>
import sys, glob, subprocess, numpy as np
# Estalo = começo ou fim fora de zero, ou salto brusco entre amostras nas bordas
pior = []
for f in sorted(glob.glob(f'{sys.argv[1]}/*/*.webm') + glob.glob(f'{sys.argv[1]}/*/*.m4a')):
    x = np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-f','f32le','-ac','1','-ar','48000','-'],capture_output=True).stdout, np.float32)
    pico = np.abs(x).max() or 1
    ini, fim = abs(x[0]) / pico, np.abs(x[-48:]).max() / pico       # 1ª amostra e último 1 ms
    salto_ini = np.abs(np.diff(x[:240])).max() / pico                  # 5 ms iniciais
    pior.append((max(ini, fim, salto_ini), f.split('/')[-2] + '/' + f.split('/')[-1], round(ini,4), round(fim,4), round(salto_ini,4), round(len(x)/48000,2)))
pior.sort(reverse=True)
falhas = [p for p in pior if p[2] >= 0.01 or p[3] >= 0.01]
print(f'{len(pior)} arquivos; critério: 1ª amostra e último 1 ms abaixo de 1% do pico')
print('arquivo | 1ª amostra | último 1 ms | maior salto nos 5 ms iniciais (ataque) | duração s')
for _, nome, ini, fim, salto, dur in pior[:6]:
    print(f'{nome} | {ini:.2%} | {fim:.2%} | {salto:.2%} | {dur}')
print('RESULTADO:', 'OK' if not falhas else f'{len(falhas)} com estalo: ' + ', '.join(p[1] for p in falhas))
sys.exit(1 if falhas else 0)

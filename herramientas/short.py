#!/usr/bin/env python3
"""Short vertical de YouTube a partir de placas.
Uso: python3 herramientas/short.py resumen.json salida.mp4
resumen.json: {"semana":"DEL 23 AL 29 DE NOVIEMBRE","notas":[{"titulo","bajada","rubro","fecha","fuente"}, ...]}
Arma tapa + una placa por nota + cierre (formato historia 1080x1920), 3,5 s cada una, con un zoom suave."""
import json, subprocess, sys, tempfile, os
src, out = sys.argv[1], sys.argv[2]
R = json.load(open(src))
tmp = tempfile.mkdtemp()
cards = [{"titulo": "La semana en %d noticias" % len(R["notas"]), "bajada": "Lo más importante que pasó en el país, en 30 segundos.",
          "rubro": "RESUMEN SEMANAL", "fecha": R["semana"], "fuente": "", "pie": "La Hoja de Ayer"}]
cards += R["notas"]
cards.append({"titulo": "Todas las noticias de ayer, todos los días.", "bajada": "Política, economía, espectáculos, deporte y las noticias más falopas del país.",
              "rubro": "LA HOJA DE AYER", "fecha": R["semana"], "fuente": "", "pie": "Seguinos en Instagram @lahojadeayer"})
pngs = []
for i, c in enumerate(cards):
    j = os.path.join(tmp, f"{i}.json"); p = os.path.join(tmp, f"{i}.png")
    json.dump(c, open(j, "w"), ensure_ascii=False)
    subprocess.run(["node", "herramientas/placa.js", j, p, "historia"], check=True, capture_output=True)
    pngs.append(p)
D, FPS = 3.5, 30
clips = []
for i, p in enumerate(pngs):
    v = os.path.join(tmp, f"{i}.mp4")
    n = int(D * FPS)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-loop", "1", "-i", p, "-t", str(D),
        "-vf", f"scale=1188:2112,zoompan=z='1+0.04*on/{n}':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=1:s=1080x1920:fps={FPS},format=yuv420p",
        "-c:v", "libx264", "-preset", "veryfast", "-crf", "20", v], check=True)
    clips.append(v)
lst = os.path.join(tmp, "l.txt")
open(lst, "w").write("".join(f"file '{c}'\n" for c in clips))
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", lst,
    "-f", "lavfi", "-t", str(D * len(clips)), "-i", "anullsrc=r=44100:cl=stereo",
    "-c:v", "copy", "-c:a", "aac", "-shortest", out], check=True)
print("ok", out, round(D * len(clips), 1), "s")

#!/usr/bin/env python3
"""Orquestrador do lab de cenas (embrião da skill). Lê o EDL, renderiza cada cena
(inserção h264 / overlay ProRes 4444 com alpha) e monta no footage via ffmpeg:
overlays primeiro (preservam a timeline), depois inserções (split+concat, alongam).

Uso:  build_video.py <edl.json> render | assemble | all  [4k]

Ambiente:
  YTG_REMOTION_PROJECT    projeto Remotion (padrão: ../project ao lado deste script)
  RENDERS_DIR             onde ficam cenas e master (padrão: ./renders/<slug-do-edl>)
  YTG_RENDER_CONCURRENCY  abas do Chrome por render (padrão 2) — teto para VPS compartilhada
  YTG_RENDER_LOCK         trava de arquivo que serializa renders (padrão /tmp/ytg-render.lock)
"""
import json, subprocess, os, sys, re, hashlib, shutil, fcntl

BASE = os.path.dirname(os.path.abspath(__file__))
PROJ = os.path.abspath(os.environ.get("YTG_REMOTION_PROJECT") or os.path.join(BASE, "..", "project"))
CONCURRENCY = int(os.environ.get("YTG_RENDER_CONCURRENCY") or 2)
LOCK = os.environ.get("YTG_RENDER_LOCK") or "/tmp/ytg-render.lock"
# Diretório de renders ISOLÁVEL por vídeo. O default compartilhado já custou caro: duas edições
# rodando ao mesmo tempo, cada uma limpando o que considera "scene_* stale", apagam os renders da
# outra em silêncio (43 cenas perdidas num dia). Um vídeo, um diretório (o padrão já é por EDL).
FFMPEG = os.environ.get("FFMPEG") or shutil.which("ffmpeg") or "ffmpeg"
FFPROBE = os.environ.get("FFPROBE") or shutil.which("ffprobe") or "ffprobe"
EDL_PATH = next((a for a in sys.argv if a.endswith(".json")), None)
if not EDL_PATH:
    sys.exit("uso: build_video.py <edl.json> render|assemble|all [4k]")
EDL = json.load(open(EDL_PATH))
# Saída nomeada pelo EDL: o nome fixo antigo fazia cada vídeo SOBRESCREVER a montagem do
# anterior. Um EDL -> um master.
SLUG = re.sub(r"^edl-", "", os.path.splitext(os.path.basename(EDL_PATH))[0]) or "montado"
RENDERS = os.path.abspath(os.environ.get("RENDERS_DIR") or os.path.join(os.getcwd(), "renders", SLUG))
FOOTAGE = EDL["footage"]
FOURK = "4k" in sys.argv
W, H, FPS = (3840, 2160, 30) if FOURK else (1920, 1080, 30)  # 4k: cenas em --scale=2, nativo
PRESET = "veryfast"  # re-encoda o footage 1x por chunk; veryfast evita estourar tempo (YT re-encoda)
CRF = "20" if FOURK else "18"
# CHUNK grande em 1080p = 1 passada (não re-encoda o footage N vezes). Override via env CHUNK.
CHUNK_OVERRIDE = int(os.environ.get("CHUNK", "0"))
os.makedirs(RENDERS, exist_ok=True)

def scene_path(i, sc):
    # Nome derivado do CONTEÚDO (comp+mode+props), não da posição. Antes era
    # scene_<indice>_<comp>: ao INSERIR cenas no meio do EDL os índices deslocam e uma cena
    # nova herdava silenciosamente o arquivo de outra (mesma comp+extensão no mesmo índice) —
    # o cache "pular se existe" entregava a IMAGEM ERRADA sem nenhum aviso. Bug real, pego
    # ao montar o enxame de abertura. Com hash do conteúdo: props mudou -> arquivo novo;
    # props igual -> reaproveita mesmo que a cena tenha mudado de lugar.
    # LIMITE CONHECIDO: o hash cobre o EDL, NÃO o código do componente. Se você editar um
    # Motion*.tsx, apague à mão os renders daquela comp (rm $RENDERS_DIR/scene_<Comp>_*,
    # ou rode checar_cache_stale.py <edl> --apagar)
    # antes de rodar — senão o cache devolve a versão antiga do componente.
    #
    # A RESOLUÇÃO ENTRA NO NOME (sufixo @2x no 4K). Terceira encarnação do mesmo bug: o cache
    # ignorava `FOURK`, então rodar `all 4k` depois de um build 1080p encontrava os 88 arquivos
    # existentes, imprimia "já existe, pulando" para TODOS e montava o master 2160p com as cenas
    # em 1080p esticadas — perdendo o único ganho real do 4K (cena nativa em 2160), e sem erro
    # nenhum: o log dizia "render OK". O sufixo só aparece no 4K, então todo render 1080p já
    # existente continua válido e nada precisa ser refeito.
    key = json.dumps([sc["comp"], sc["mode"], sc["props"]], sort_keys=True, ensure_ascii=False)
    h = hashlib.sha1(key.encode()).hexdigest()[:10]
    sufixo = "@2x" if FOURK else ""
    return f"{RENDERS}/scene_{sc['comp']}_{h}{sufixo}.{'mov' if sc['mode']=='partial' else 'mp4'}"

def comprimir_alpha(path):
    """ProRes 4444 -> QuickTime Animation (qtrle): lossless, MESMO container e nome.

    Overlay de motion gráfico é quase todo transparente e o ProRes 4444 não aproveita
    isso: 149 MB por cena de 4 s. O qtrle é RLE lossless e devolve ~60% do disco —
    medido 248 MB -> 96 MB, com o alpha IDÊNTICO (composto sobre chapado: R=207 G=6 B=4
    nos dois). Num vídeo de 42 overlays isso é 6,3 GB -> 2,4 GB, e foi o que impediu o
    disco de estourar no meio da montagem.

    Converte logo depois do render de cada cena, então o pico nunca acontece. Só troca
    se de fato encolheu E o arquivo resultante abre — senão mantém o ProRes.
    """
    tmp = path + ".qtrle.mov"
    antes = os.path.getsize(path)
    r = subprocess.run([FFMPEG, "-y", "-v", "error", "-i", path, "-c:v", "qtrle", "-an", tmp],
                       capture_output=True)
    if r.returncode != 0 or not os.path.exists(tmp):
        if os.path.exists(tmp): os.remove(tmp)
        return
    depois = os.path.getsize(tmp)
    ok = subprocess.run([FFPROBE, "-v", "error", "-select_streams", "v:0",
                         "-show_entries", "stream=nb_frames", "-of", "csv=p=0", tmp],
                        capture_output=True, text=True).stdout.strip()
    if depois < antes and ok.isdigit() and int(ok) > 0:
        os.replace(tmp, path)
        print(f"     alpha comprimido {antes//1048576}MB -> {depois//1048576}MB")
    else:
        os.remove(tmp)


def render():
    # UM render por vez na máquina. Numa VPS compartilhada dois renders juntos (dois vídeos, ou
    # dois agentes) somam abas do Chrome e derrubam o servidor; a trava de arquivo serializa sem
    # depender de ninguém lembrar. Equivale a `flock /tmp/ytg-render.lock <comando>`.
    with open(LOCK, "w") as trava:
        try:
            fcntl.flock(trava, fcntl.LOCK_EX | fcntl.LOCK_NB)
        except BlockingIOError:
            print(f"  ⏳ outro render segura {LOCK}; esperando a vez...")
            fcntl.flock(trava, fcntl.LOCK_EX)
        _render()


def _render():
    # Retomável: pula cena cujo arquivo já existe. Render de 20+ cenas leva dezenas de minutos e
    # uma falha transitória no meio (ou o executor matando o processo) obrigava refazer TUDO.
    # Como o nome vem do HASH das props (ver scene_path), mexer numa cena já gera arquivo novo
    # e ela re-renderiza sozinha — não é preciso apagar nada à mão.
    falhas = []
    # EMPACOTA UMA VEZ. `remotion render src/index.ts` reempacota o projeto (870 arquivos) a cada
    # cena: medido 18-20 s por render contra 8 s partindo do pacote pronto — ~10 s jogados fora
    # por cena, 7 min num vídeo de 40. Só empacota se houver cena a renderizar; se o pacote
    # falhar, cai no caminho antigo em vez de derrubar o lote.
    entrada = "src/index.ts"
    pendentes = [1 for i, sc in enumerate(EDL["scenes"])
                 if not (os.path.exists(scene_path(i, sc)) and os.path.getsize(scene_path(i, sc)) > 0)]
    if pendentes:
        pacote = f"{RENDERS}/_bundle"
        if subprocess.run(["npx","remotion","bundle","src/index.ts","--out-dir",pacote,"--log=error"],
                          cwd=PROJ).returncode == 0:
            entrada = pacote
        else:
            print("  ⚠️ bundle falhou — renderizando direto do fonte (mais lento)")
    for i, sc in enumerate(EDL["scenes"]):
        out = scene_path(i, sc)
        if os.path.exists(out) and os.path.getsize(out) > 0:
            print(f"[{i:02d}] {sc['comp']} — já existe, pulando")
            continue
        props = json.dumps(sc["props"], ensure_ascii=False)
        cmd = ["npx","remotion","render",entrada, sc["comp"], out, f"--concurrency={CONCURRENCY}"]
        cmd += (["--codec=prores","--prores-profile=4444"] if sc["mode"]=="partial"
                else ["--codec=h264","--pixel-format=yuv420p"])
        if FOURK: cmd += ["--scale=2"]   # 1080p comp renderiza nativo em 2160p
        cmd += [f"--props={props}"]
        print(f"[{i:02d}] {sc['comp']} ({sc['mode']}) at {sc['at']}s")
        if subprocess.run(cmd, cwd=PROJ).returncode != 0:
            # Não derruba o worker: uma cena com prop inválida matava o lote inteiro (21 cenas ficaram sem render por causa de UMA). Registra, segue, e sai com erro no fim.
            print(f"  !! FALHOU cena {i}"); falhas.append(i); continue
        if sc["mode"] == "partial":
            comprimir_alpha(out)
    if falhas:
        print(f"== render com {len(falhas)} FALHA(S): cenas {falhas} =="); sys.exit(1)
    print("== render OK ==")

def dur(path):
    # DURAÇÃO DO STREAM DE VÍDEO, não do container.
    #
    # `format=duration` inclui a cauda do container e vem **1,3 a 1,9 frames MAIS LONGO** que o
    # vídeo — medido nas 17 cenas `full` de um vídeo real
    # (ex.: format 3,562667 × stream 3,500000). Como o `assemble_segments` encerra a janela de
    # `enable` 0,10 s (3 frames) antes do fim para matar o pisca-preto das cenas `full`, esse
    # erro comia a guarda inteira: **o corte de 3 frames virava ~1,1 frame real** e os frames
    # pretos passavam. Foi assim que 3 frames de preto absoluto chegaram ao master (RODADA 17).
    #
    # Ler o stream devolve ~2 frames de guarda a TODAS as cenas cheias, em todo vídeo futuro.
    r = subprocess.run([FFPROBE,"-v","error","-select_streams","v:0",
        "-show_entries","stream=duration",
        "-of","default=noprint_wrappers=1:nokey=1", path], capture_output=True, text=True)
    try:
        return float(r.stdout.strip())
    except ValueError:
        # Container sem `duration` no stream (raro, mas existe): cai no do container e avisa —
        # silêncio aqui é o que fez o defeito acima demorar três vídeos para aparecer.
        r = subprocess.run([FFPROBE,"-v","error","-show_entries","format=duration",
            "-of","default=noprint_wrappers=1:nokey=1", path], capture_output=True, text=True)
        print(f"  ⚠️ {os.path.basename(path)}: sem stream=duration, usando format (guarda menor)")
        return float(r.stdout.strip())

def assemble():
    # TUDO OVERLAY (nada corta o áudio). Montado em CHUNKS de overlays com intermediários:
    # muitos overlays num filter só estouram memória em 4K. Cada chunk sobrepõe poucos overlays
    # e passa o resultado adiante. Robusto em qualquer resolução.
    #
    # ÁUDIO: os chunks montam SÓ VÍDEO (-an). O áudio é pego do FOOTAGE ORIGINAL e encodado
    # UMA ÚNICA vez no fim, com limiter de segurança. Motivo (causa raiz de clipping no 4K):
    # re-encodar AAC a cada chunk empilha overshoots de amplitude; com o áudio original já
    # a ~-0.5dB, N re-encodes estouram 0dBFS. Encodar 1x do original elimina o compounding.
    scenes = list(enumerate(EDL["scenes"]))
    CHUNK = CHUNK_OVERRIDE or (9 if not FOURK else 4)
    chunks = [scenes[i:i+CHUNK] for i in range(0, len(scenes), CHUNK)]
    final = f"{RENDERS}/montado-{SLUG}.mp4"
    noaudio = f"{RENDERS}/_video_noaudio.mp4"
    src, prev_tmp = FOOTAGE, None
    for ci, chunk in enumerate(chunks):
        last = ci == len(chunks) - 1
        out = noaudio if last else f"{RENDERS}/_tmp_{ci}.mp4"
        inputs = ["-i", src]
        for i,sc in chunk: inputs += ["-i", scene_path(i,sc)]
        # 1ª passada escala o footage p/ WxH; depois o intermediário já está em WxH.
        fc = [f"[0:v]scale={W}:{H}:force_original_aspect_ratio=decrease,pad={W}:{H}:(ow-iw)/2:(oh-ih)/2,fps={FPS},setsar=1[base]" if ci==0 else "[0:v]setsar=1[base]"]
        cur = "base"
        for k,(i,sc) in enumerate(chunk):
            at = sc["at"]; d = dur(scene_path(i,sc))
            fc.append(f"[{k+1}:v]setpts=PTS-STARTPTS+{at}/TB[o{k}]")
            fc.append(f"[{cur}][o{k}]overlay=0:0:enable='between(t,{at},{at+d:.2f})':eof_action=pass[t{k}]")
            cur = f"t{k}"
        # SÓ VÍDEO (-an) — sem tocar no áudio nos intermediários.
        cmd = [FFMPEG,"-y",*inputs,"-filter_complex",";".join(fc),"-map",f"[{cur}]","-an",
               "-c:v","libx264","-preset",PRESET,"-crf",CRF,"-pix_fmt","yuv420p", out]
        print(f"== chunk {ci+1}/{len(chunks)} ({len(chunk)} overlays, VIDEO-ONLY) -> {out} ==")
        if subprocess.run(cmd).returncode != 0: print(f"!! falhou chunk {ci}"); sys.exit(1)
        if prev_tmp and os.path.exists(prev_tmp): os.remove(prev_tmp)
        src, prev_tmp = out, (None if last else out)
    # MUX FINAL: vídeo montado (copy, sem re-encode) + áudio do FOOTAGE ORIGINAL, encodado 1x.
    # alimiter (teto 0.94 ≈ -0.5dB de headroom) blinda contra qualquer overshoot do encoder.
    print("== mux áudio (1 encode do original + limiter anti-clip) ==")
    cmd = [FFMPEG,"-y","-i",noaudio,"-i",FOOTAGE,"-map","0:v","-map","1:a",
           "-c:v","copy","-af","alimiter=level=false:limit=0.94","-c:a","aac","-b:a","192k", final]
    if subprocess.run(cmd).returncode != 0: print("!! falhou mux áudio"); sys.exit(1)
    if os.path.exists(noaudio): os.remove(noaudio)
    print(f"== PRONTO: {final} ==")

def assemble_segments():
    # Montagem por SEGMENTOS: o footage é re-encodado UMA passada só (não N vezes como o chunks),
    # e cada trecho carrega no máx. as poucas cenas que caem nele (nunca dezenas de overlays 4K
    # num filtro → não estoura memória). Robusto e ~Nx mais rápido em 4K.
    # Áudio: idem Fase 5 — encodado 1x do footage original + limiter (anti-clip).
    items = []
    for i, sc in enumerate(EDL["scenes"]):
        p = scene_path(i, sc)
        items.append({"at": float(sc["at"]), "dur": dur(p), "path": p, "mode": sc["mode"],
                      "glass": bool(sc.get("glass"))})
    items.sort(key=lambda x: x["at"])
    D = dur(FOOTAGE)

    # merge cenas que se tocam/sobrepõem em REGIÕES
    regions = []
    for it in items:
        s, e = it["at"], it["at"] + it["dur"]
        if regions and s <= regions[-1]["end"] + 0.05:
            regions[-1]["end"] = max(regions[-1]["end"], e)
            regions[-1]["scenes"].append(it)
        else:
            regions.append({"start": s, "end": min(e, D), "scenes": [it]})

    # timeline: GAPS (sem overlay) + REGIÕES, cobrindo [0, D]
    segs, cur = [], 0.0
    for r in regions:
        if r["start"] > cur + 0.01: segs.append((cur, r["start"], None))
        segs.append((max(r["start"], cur), min(r["end"], D), r["scenes"]))
        cur = min(r["end"], D)
    if cur < D - 0.01: segs.append((cur, D, None))

    # Boundaries em FRAMES inteiros (contíguos) — cada segmento tem N frames EXATOS, sem drift
    # ao concatenar. Cortar por tempo + filtro fps derivava ~1 frame/corte (bug do 1º 4K).
    parts = []
    for si, (a, b, scs) in enumerate(segs):
        out = f"{RENDERS}/_part_{si:03d}.mp4"
        fa, fb = round(a * FPS), round(b * FPS)
        nf = max(1, fb - fa)
        ss = fa / FPS
        if scs is None:
            cmd = [FFMPEG,"-y","-ss",f"{ss:.4f}","-i",FOOTAGE,
                   "-vf",f"scale={W}:{H}:force_original_aspect_ratio=decrease,pad={W}:{H}:(ow-iw)/2:(oh-ih)/2,fps={FPS},setsar=1","-frames:v",str(nf),"-fps_mode","cfr","-an",
                   "-c:v","libx264","-preset",PRESET,"-crf",CRF,"-pix_fmt","yuv420p", out]
        else:
            inputs = ["-ss",f"{ss:.4f}","-i",FOOTAGE]
            for it in scs: inputs += ["-i", it["path"]]
            fc = [f"[0:v]scale={W}:{H}:force_original_aspect_ratio=decrease,pad={W}:{H}:(ow-iw)/2:(oh-ih)/2,fps={FPS},setsar=1[base]"]
            cur2 = "base"
            for k,it in enumerate(scs):
                rel = it["at"] - ss
                fc.append(f"[{k+1}:v]setpts=PTS-STARTPTS+{rel}/TB[o{k}]")
                # RABO CORTADO (-0.10s = 3 frames) — SÓ EM `full`. Cena cheia é h264 SEM alpha:
                # o fade de saída para opacidade 0 é gravado como PRETO no clipe, e sem o corte a
                # montagem exibia 2-3 frames de preto absoluto no fim de TODA cena cheia (lum
                # 0 -> 115, num caso 0 -> 222).
                #
                # ⚠️ CORRIGIDO 2026-08-30: o corte era aplicado a TODAS as cenas, com a justificativa
                # de que em `partial` seria inócuo ("os últimos frames já estão em alpha ~0"). Isso
                # depende de cada componente fechar o fade ANTES do fim — e nesta rodada a maioria
                # fechava em `durF`. Resultado medido: o último frame EXIBIDO ainda estava a 40-60%
                # de opacidade e o desenho sumia de ESTALO, em 42 cenas. `partial` é ProRes COM
                # alpha: não pisca, não precisa de guarda, e cortá-la só amputa o fim do fade.
                fim = rel + it['dur'] - (0.10 if it.get("mode") == "full" else 0.0)
                # JANELA NA GRADE DE FRAMES, não no tempo contínuo.
                #
                # `between(t, rel, fim)` compara o PTS do frame com dois floats. O frame k tem
                # pts = k/FPS, e `rel`/`fim` caem em qualquer lugar entre dois frames — então a
                # borda da janela é resolvida por arredondamento do ffmpeg. Em emenda de duas
                # cenas do MESMO comp (camada persistente: o desenho continua de uma para a
                # outra) isso produziu 9 buracos de EXATAMENTE 1 frame no enxame (0:07 a 0:55) e
                # um de 7 frames no bloco final — medidos no master: a tinta da zona cai a 0,0%
                # e volta no frame seguinte. Os clipes-fonte estavam íntegros; o buraco nascia aqui.
                #
                # Ancorando as duas bordas no MEIO do intervalo entre frames (−1/(2·FPS)), o
                # `between` passa a incluir exatamente os frames [round(at·FPS), +durF), sem
                # depender de arredondamento — a emenda fecha por construção.
                meio = 1.0 / (2 * FPS)
                janela = f"enable='between(t,{rel - meio:.4f},{fim - meio:.4f})'"
                if it.get("glass") and it.get("mode") != "full":
                    # VIDRO: o Remotion não enxerga o footage, então o backdrop-filter do cartão
                    # não tem o que desfocar. Quem desfoca é a montagem, usando o ALPHA DA PRÓPRIA
                    # CENA como máscara: onde o cartão existe, o vídeo de baixo entra borrado.
                    # O corte em alpha 100/255 deixa a SOMBRA de fora (sem ele o borrão vazava
                    # ~40px além da borda e comia o texto vizinho — medido no primeiro teste).
                    fc.append(f"[{cur2}]split[g{k}a][g{k}b]")
                    fc.append(f"[g{k}b]gblur=sigma={H/45:.1f}[g{k}c]")
                    fc.append(f"[o{k}]format=yuva444p,split[o{k}a][o{k}b]")
                    fc.append(f"[o{k}b]alphaextract,format=gray,lut=y='clip((val-100)*6,0,255)'[g{k}m]")
                    fc.append(f"[g{k}c][g{k}m]alphamerge[g{k}d]")
                    fc.append(f"[g{k}a][g{k}d]overlay=0:0:{janela}:eof_action=pass[g{k}e]")
                    fc.append(f"[g{k}e][o{k}a]overlay=0:0:{janela}:eof_action=pass[t{k}]")
                else:
                    fc.append(f"[{cur2}][o{k}]overlay=0:0:{janela}:eof_action=pass[t{k}]")
                cur2 = f"t{k}"
            cmd = [FFMPEG,"-y",*inputs,"-filter_complex",";".join(fc),"-map",f"[{cur2}]","-frames:v",str(nf),"-fps_mode","cfr","-an",
                   "-c:v","libx264","-preset",PRESET,"-crf",CRF,"-pix_fmt","yuv420p", out]
        print(f"== seg {si+1}/{len(segs)} [{a:.1f}-{b:.1f}]s {'gap' if scs is None else str(len(scs))+' overlay'} ==")
        if subprocess.run(cmd).returncode != 0: print(f"!! falhou seg {si}"); sys.exit(1)
        parts.append(out)

    # concat (vídeo) + áudio do footage original 1x com limiter
    listfile = f"{RENDERS}/_parts.txt"
    with open(listfile,"w") as f:
        for p in parts: f.write(f"file '{p}'\n")
    noaudio = f"{RENDERS}/_video_noaudio.mp4"
    subprocess.run([FFMPEG,"-y","-f","concat","-safe","0","-i",listfile,"-c","copy",noaudio],check=True)
    # OS `_part_NNN.mp4` FICAM. Apagá-los custava uma remontagem INTEIRA a cada correção.
    #
    # Medido na RODADA 17: o `assemble_segments` reconstrói os 149 segmentos do zero e leva
    # **~49 minutos**. Depois da conferência do master, 11 de 74 cenas mudaram — e as 138 partes
    # que ninguém tocou foram re-encodadas do mesmo jeito, porque tinham sido apagadas.
    # Guardando-as, a próxima rodada re-encoda só as partes cuja região contém cena alterada e
    # re-concata o resto com `-c copy`: minutos em vez de uma hora.
    # Limpe à mão (`rm .../_part_*.mp4`) quando o vídeo estiver entregue.
    print(f"== {len(parts)} partes mantidas em {RENDERS}/_part_*.mp4 "
          f"(remontagem incremental; apague à mão ao fechar o vídeo) ==")
    final = f"{RENDERS}/montado-{SLUG}.mp4"
    print("== mux áudio (1 encode do original + limiter anti-clip) ==")
    subprocess.run([FFMPEG,"-y","-i",noaudio,"-i",FOOTAGE,"-map","0:v","-map","1:a",
        "-c:v","copy","-af","alimiter=level=false:limit=0.94","-c:a","aac","-b:a","192k",final],check=True)
    os.remove(noaudio); os.remove(listfile)
    print(f"== PRONTO: {final} ==")

if __name__ == "__main__":
    # aceita flags soltas ("4k", <edl>.json) em qualquer ordem; a ação é render/assemble/all.
    what = next((a for a in sys.argv[1:] if a in ("render","assemble","all")), "all")
    if what in ("render","all"): render()
    if what in ("assemble","all"): assemble_segments()  # por segmentos (rápido/leve); assemble() = chunks legado

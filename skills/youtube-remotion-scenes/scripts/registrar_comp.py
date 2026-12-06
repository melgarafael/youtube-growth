#!/usr/bin/env python3
"""Registra uma composição no Root.tsx de forma ATÔMICA.

Por que existe: vários construtores rodam em paralelo e editam o mesmo Root.tsx.
Duas escritas concorrentes fazem a última vencer e a outra some SEM ERRO — o
componente simplesmente não existe na hora do render, dezenas de minutos depois.
O flock serializa; a releitura dentro do lock garante que ninguém escreve por cima
de uma versão velha.

Uso:
  registrar_comp.py <Comp> <arquivo> <exportSchema> <exportDefaults> [--dur-prop durF]

Ex.: registrar_comp.py MotionPlantaDaClinica MotionPlantaDaClinica \
        plantaDaClinicaSchema plantaDaClinicaDefaults --dur-prop durF
"""
import argparse
import fcntl
import os
import re
import sys

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)),
                    "..", "project", "src", "Root.tsx")
ROOT = os.path.abspath(ROOT)
FIM = "    </>\n  );\n};"


def montar(comp, arquivo, schema, defaults, dur_prop):
    imp = (f'import {{ {comp}, {defaults}, {schema} }} from "./{arquivo}";\n')
    if dur_prop:
        dur = f"{defaults}.{dur_prop}"
        extra = (f"\n        calculateMetadata={{({{ props }}) => "
                 f"({{ durationInFrames: props.{dur_prop} }})}} />")
    else:
        dur, extra = "150", " />"
    comp_jsx = (f'      <Composition id="{comp}" component={{{comp}}}\n'
                f"        durationInFrames={{{dur}}} fps={{FPS}} width={{1920}} height={{1080}}\n"
                f"        schema={{{schema}}} defaultProps={{{defaults}}}{extra}\n")
    return imp, comp_jsx


def _valida(a):
    """Rejeita o erro que já corrompeu o Root.tsx: chamar o script com os três nomes
    colados num único argumento entre aspas. O resultado era um import sintaticamente
    inválido que quebrava o bundle INTEIRO — nenhum render de nenhum agente passava, e
    a causa ficava escondida num arquivo que ninguém estava editando."""
    campos = {"comp": a.comp, "arquivo": a.arquivo, "schema": a.schema, "defaults": a.defaults}
    for nome, v in campos.items():
        if not v or not re.fullmatch(r"[A-Za-z_$][A-Za-z0-9_$]*", v):
            sys.exit(
                f"!! argumento `{nome}` inválido: {v!r}\n"
                f"   Cada nome é um identificador JS e vai em SEU PRÓPRIO argumento:\n"
                f"   registrar_comp.py MotionX MotionX xSchema xDefaults")
    if a.comp != a.arquivo:
        print(f"[aviso] comp '{a.comp}' != arquivo '{a.arquivo}' — confira o import")
    # 2026-09-07: um registro com o NOME DE EXPORT ERRADO (`motionXDefaults` em vez de `xDefaults`)
    # passou por aqui, entrou no Root e quebrou o bundle de TODOS os renders em curso
    # (`Cannot read properties of undefined (reading 'durF')`). O Root é compartilhado: o
    # erro de um construtor derruba os outros 60. Conferir que os três símbolos existem no
    # módulo custa um grep e fecha a porta.
    mod = os.path.join(os.path.dirname(ROOT), a.arquivo + ".tsx")
    if os.path.exists(mod):
        src_mod = open(mod).read()
        for nome in (a.comp, a.schema, a.defaults):
            if not re.search(r"export\s+(const|function|let|class)\s+" + re.escape(nome) + r"\b", src_mod) \
               and not re.search(r"export\s*\{[^}]*\b" + re.escape(nome) + r"\b", src_mod):
                sys.exit(f"!! `{nome}` NÃO é exportado por {a.arquivo}.tsx — confira o nome "
                         f"(grep 'export const' no arquivo). Nada foi gravado no Root.")
    else:
        print(f"[aviso] {mod} não existe ainda — registrando sem validar os exports")


def main():
    p = argparse.ArgumentParser()
    p.add_argument("comp")
    p.add_argument("arquivo")
    p.add_argument("schema")
    p.add_argument("defaults")
    p.add_argument("--dur-prop", default="durF",
                   help="prop de duração p/ calculateMetadata; vazio = duração fixa")
    p.add_argument("--check", action="store_true", help="roda o self-check e sai")
    a = p.parse_args()

    if a.check:
        return _check()

    _valida(a)

    imp, comp_jsx = montar(a.comp, a.arquivo, a.schema, a.defaults, a.dur_prop)

    # O lock vive num arquivo separado: travar o próprio Root.tsx enquanto o
    # reescrevemos abriria a janela entre truncar e gravar.
    with open(ROOT + ".lock", "w") as lock:
        fcntl.flock(lock, fcntl.LOCK_EX)
        src = open(ROOT).read()  # releitura DENTRO do lock — nunca antes
        if f'id="{a.comp}"' in src:
            print(f"[já registrado] {a.comp}")
            return
        if imp not in src:
            src = imp + src
        if FIM not in src:
            sys.exit(f"!! não achei o fechamento esperado em {ROOT}")
        src = src.replace(FIM, comp_jsx + FIM, 1)
        tmp = ROOT + ".tmp"
        with open(tmp, "w") as f:
            f.write(src)
        os.replace(tmp, ROOT)  # troca atômica: ninguém lê um arquivo pela metade
    print(f"[ok] {a.comp} registrado")


def _check():
    """Prova que gravações CONCORRENTES não se perdem — com processos de verdade,
    que é exatamente o caso real: N construtores chamando este script ao mesmo tempo."""
    import shutil, subprocess, tempfile
    d = tempfile.mkdtemp()
    proj = os.path.join(d, "project", "src")
    os.makedirs(proj)
    root = os.path.join(proj, "Root.tsx")
    open(root, "w").write("import { Composition } from 'remotion';\n"
                          "export const RemotionRoot = () => {\n  return (\n    <>\n" + FIM + "\n")
    # o script resolve o Root.tsx a partir do PRÓPRIO caminho: copie-o para o sandbox
    scripts = os.path.join(d, "scripts")
    os.makedirs(scripts)
    eu = os.path.abspath(__file__)
    shutil.copy(eu, os.path.join(scripts, "registrar_comp.py"))
    alvo = os.path.join(scripts, "registrar_comp.py")

    N = 8
    ps = [subprocess.Popen([sys.executable, alvo, f"MotionX{i}", f"MotionX{i}",
                            f"s{i}", f"d{i}"],
                           stdout=subprocess.DEVNULL, stderr=subprocess.PIPE)
          for i in range(N)]
    erros = [p.communicate()[1].decode() for p in ps]
    assert not any(erros), f"processo falhou: {[e for e in erros if e][:1]}"

    src = open(root).read()
    faltando = [i for i in range(N) if f'id="MotionX{i}"' not in src]
    assert not faltando, f"registros PERDIDOS em concorrência: {faltando}"
    assert src.count("<Composition") == N, f"esperava {N}, achei {src.count('<Composition')}"
    assert src.count("import { MotionX0") == 1, "import duplicado"

    # idempotência: rodar de novo não duplica
    subprocess.run([sys.executable, alvo, "MotionX0", "MotionX0", "s0", "d0"],
                   stdout=subprocess.DEVNULL, check=True)
    assert open(root).read().count("<Composition") == N, "re-registro duplicou"

    shutil.rmtree(d)
    print(f"check ok — {N} gravações concorrentes, 0 perdas, idempotente")


if __name__ == "__main__":
    main()

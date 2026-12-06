---
name: setup
description: Instala e liga a máquina de edição do youtube-growth: o Remotion (com a identidade visual do canal), o ambiente de transcrição, o Paperclip e o time de 11 agentes que edita vídeo de ponta a ponta, de preferência numa VPS, para nada pesado rodar na máquina do criador. Use quando a pessoa disser "configura a edição", "instala o time", "quero editar na VPS", "setup do youtube-growth", depois do onboarding, ou quando o arquivo INSTALAR-COM-CLAUDE.md mandar. Retoma de onde parou.
---

# setup: a máquina de edição

Você conduz a instalação. A pessoa provavelmente **não programa**: fale em português simples, uma pergunta por vez,
narre o resultado (não o comando), e traduza erro em "travou em X, faço Y". Quando uma ação gasta dinheiro (contratar
VPS) ou é irreversível, pergunte antes.

Estado: `$YTG_CONFIG_DIR/setup.json` (crie se não existir) com uma flag por etapa. Leia antes de começar e **retome da
primeira etapa não concluída**. Marque cada etapa ao terminar, só depois de conferir que funcionou.

## Etapa 0: onde a edição vai rodar

Pergunte: *"Você tem (ou quer ter) um servidor (VPS) para a edição rodar sozinha, sem ocupar o seu computador?"*

- **Sim, VPS (recomendado).** Requisito: Ubuntu 22.04 ou 24.04, **mínimo 4 vCPU e 8 GB de RAM**, 40 GB livres. Peça o
  acesso SSH (host, usuário, porta, chave) e teste com `ssh <host> 'uname -a; nproc; free -g; df -h /'`. A partir daqui,
  todo comando da instalação roda **na VPS**, pelo SSH; a entrevista e as perguntas continuam aqui com a pessoa.
  Sem VPS? A recomendada é a HostGator **VPS NVMe 8** (4 vCPU, 8 GB), pelo link do criador do kit:
  https://www.hostgator.com.br/52708-141-3-52.html (Ubuntu 22.04 ou 24.04; a pessoa contrata, nunca você).
- **Não, no meu computador.** Funciona (Mac ou Linux), mas o render ocupa a máquina por horas. Siga as mesmas etapas
  localmente; o Paperclip é opcional (dá para usar só as skills).

Grave `{"alvo": "vps"|"local", "host": ...}`.

## Etapa 1: o básico da máquina

Confira e instale o que faltar (na VPS, com `sudo`; pergunte antes de usar `sudo`):
`git`, `ffmpeg`, `python3` + `python3-venv`, Node.js 20 ou mais novo, `tesseract-ocr` + `tesseract-ocr-por`
(o OCR do portão de dado pessoal), as bibliotecas do Chrome headless (lista na seção "Rodar numa VPS Linux" de
`skills/youtube-remotion-scenes/SKILL.md`) e o Claude Code (`claude --version`; sem login, peça para a pessoa entrar).

Numa VPS que já roda outros sistemas, **nada de reinstalar o que existe**: só acrescente.

## Etapa 2: o kit no disco

```bash
git clone https://github.com/melgarafael/youtube-growth.git ~/youtube-growth
```
(Se já existe, `git -C ~/youtube-growth pull --ff-only`.) Este é o `$YTG_PLUGIN` de todos os agentes.

## Etapa 3: o vault do canal

Se o onboarding ainda não rodou, rode agora a skill `onboarding` com o vault em `~/canal`: ela entrevista a pessoa,
conecta o YouTube e gera os arquivos do canal (perfil, identidade visual, arquétipo, metas, vetos, LEDGER).

**Conexão do YouTube numa VPS sem navegador:** a autorização abre o navegador. Faça a autorização na máquina da
pessoa (skill `connect`) e copie a pasta de config (`$YTG_CONFIG_DIR`, com `client_secret.json` e `token.json`) para a
VPS com `scp`. São segredos: nunca pelo git, nunca no chat.

## Etapa 4: o Remotion com a cara do canal

```bash
cd ~/youtube-growth/skills/youtube-remotion-scenes/project
npm ci
npx remotion browser ensure
```
Depois preencha `src/marca.ts` com as cores e fontes de `~/canal/identidade-visual.md` (é o único lugar de onde as
cenas tiram cor e fonte). Se a pessoa não definiu identidade, mantenha o padrão e diga isso a ela.

**Prova:** renderize um quadro de uma composição da biblioteca com a marca aplicada:
```bash
~/youtube-growth/scripts/vps/com-teto.sh npx remotion still <composição> /tmp/ytg-prova.png
```
Abra o PNG e confira que não está preto nem vazio. Só então marque a etapa.

## Etapa 5: a transcrição

```bash
python3 -m venv "$YTG_CONFIG_DIR/.venv"
"$YTG_CONFIG_DIR/.venv/bin/pip" install -r ~/youtube-growth/skills/youtube-remotion-scenes/scripts/requirements-linux.txt
```
(No Mac Apple Silicon, o script usa o backend nativo se estiver instalado; senão, o mesmo de Linux.)
**Prova:** gere 5 segundos de fala de teste e transcreva pelo script da skill; o JSON de palavras tem que sair com tempo
por palavra.

## Etapa 6: o Paperclip e o time

1. Paperclip instalado e de pé (`paperclipai health`). Se não existe: `npm install -g paperclipai` e
   `paperclipai onboard` (modo local, escutando só no endereço local).
2. Importe o time (ensaio primeiro):
   ```bash
   paperclipai company import ~/youtube-growth/paperclip/time-youtube-growth --target new --include company,agents --dry-run
   paperclipai company import ~/youtube-growth/paperclip/time-youtube-growth --target new --include company,agents --yes
   ```
3. Aplique os caminhos desta máquina em cada agente (o import não aplica sozinho):
   ```bash
   python3 ~/youtube-growth/paperclip/aplicar_ambiente.py --empresa <id-da-empresa-nova>
   ```
4. **A conta de IA é da pessoa e entra pelo navegador:** abra o Paperclip (numa VPS, por túnel:
   `ssh -L 3100:localhost:3100 <host>` e depois `http://localhost:3100`), entre na empresa "YouTube Growth" e conecte a
   assinatura dela. Sem conta, o agente fica parado em verificação e a tela não diz por quê.
5. Os agentes ficam **pausados**. Explique: eles só gastam quando a pessoa liga e manda trabalho.

## Etapa 7: o primeiro vídeo (a prova de ponta a ponta)

1. Mande o bruto para a VPS sem corromper: `~/youtube-growth/scripts/vps/enviar-bruto.sh <video> <host>` (da máquina
   da pessoa). Ele confere o md5 dos dois lados.
2. No Paperclip: ligue o **Diretor do Canal**, o **Chefe de Edição** e os 6 papéis da edição; crie a tarefa para o
   Diretor: *"Editar <slug>: bruto em ~/edicoes/entrada/<arquivo>, publicação em <data/hora>"*.
3. O time para nos três portões (mapa de cenas, cenas novas, master) e pede a decisão da pessoa no Paperclip.
4. Master aprovado: baixe com `rsync -av --partial <host>:~/edicoes/<slug>/render/master.mp4 .`.

Para um teste rápido antes do vídeo de verdade, use um bruto de 60 a 90 segundos.

## O que dizer no fim

Em 5 linhas: onde ficou cada coisa, o que foi provado (o still, a transcrição de teste, o import), o que falta a pessoa
fazer à mão (conectar a conta no Paperclip; ligar os agentes quando for editar) e **o que não foi medido**.

## Linhas vermelhas

- Nunca contratar VPS, assinar plano ou gastar sem a pessoa confirmar.
- Nunca colar token, chave ou senha no chat, num arquivo versionado ou numa tarefa do Paperclip.
- Nunca rodar render fora de `scripts/vps/com-teto.sh` numa VPS que roda outros sistemas.
- Licença do Remotion: é gratuita para pessoa física e empresas de até 3 pessoas; acima disso, é paga
  (remotion.dev/license). Diga isso a quem se apresentar como empresa.

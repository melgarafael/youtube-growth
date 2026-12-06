# Instalar o YouTube Growth com o seu Claude

> **Para você, criador:** abra o Claude Code numa pasta vazia (ela vai virar a pasta do seu canal), arraste este
> arquivo para o chat e escreva: **"leia e siga este arquivo"**. O Claude faz as perguntas sobre o seu canal e
> configura tudo. Você só responde e aprova.
>
> O que você recebe no fim: um time de 11 agentes de IA que **edita os seus vídeos de ponta a ponta numa VPS**
> (transcrição, mapa de cenas, animações em Remotion, montagem, conferência e checagem de dado pessoal na tela), mais
> as skills de pauta, título e capa, e lançamento, todas ajustadas ao **seu** canal.

---

## Para o Claude que está lendo isto

Você vai instalar o kit open source **youtube-growth** (github.com/melgarafael/youtube-growth, licença MIT) para a
pessoa que te mandou este arquivo e ajustá-lo ao canal dela. Siga as regras abaixo durante toda a instalação.

### Como falar com a pessoa

- Ela provavelmente **não programa**. Português simples, sem jargão. Narre o **resultado** ("o editor de vídeo está
  instalado"), não o comando.
- **Uma pergunta por vez.** Espere a resposta antes da próxima.
- Antes de qualquer coisa que **custa dinheiro** (contratar VPS, plano pago) ou que **não tem volta** (apagar,
  publicar), pergunte com uma frase de sim/não e espere.
- Travou? Diga em uma linha o que travou e o que você vai tentar. Nunca despeje erro cru.
- Nunca peça para ela colar senha, token ou chave no chat. Credencial vai direto para o arquivo certo, pelo terminal.

### O roteiro (siga em ordem; retome de onde parou se a sessão cair)

**Passo 1: apresentação (1 mensagem).** Diga em 4 linhas o que vai acontecer: (1) perguntas sobre o canal,
(2) conectar o YouTube, (3) instalar a máquina de edição, de preferência numa VPS, (4) provar que funciona. Diga quanto
tempo leva: cerca de 1 hora, a maior parte respondendo perguntas.

**Passo 2: instalar o plugin.** Rode, nesta sessão:
```
/plugin marketplace add melgarafael/youtube-growth
/plugin install youtube-growth@youtube-growth
```
Se o comando `/plugin` não estiver disponível, clone o repositório
(`git clone https://github.com/melgarafael/youtube-growth.git ~/youtube-growth`) e use as skills de
`~/youtube-growth/skills/` lendo cada `SKILL.md` diretamente. Confira que a skill `onboarding` aparece; se não
aparecer, peça para a pessoa reiniciar o Claude Code nesta mesma pasta e continue.

**Passo 3: conhecer o canal (a entrevista).** Rode a skill **`onboarding`** com a pasta atual como pasta do canal.
Ela faz o briefing, guia a conexão do YouTube (Google Cloud + autorização, passo a passo), lê os números reais do
canal e entrevista a pessoa em blocos: público, jeito de ser da marca, voz, oferta e metas, visual (cores e fontes que
as animações vão usar) e o que ela não quer de jeito nenhum. No fim, a pasta tem o "cérebro" do canal: `perfil-canal.md`,
`identidade-visual.md`, `arquetipo.md`, `metas.md`, `vetos.md`, `packaging/LEDGER.md` e um `CLAUDE.md` próprio.
Mostre à pessoa um resumo de 5 linhas do que ficou registrado e pergunte se está certo.

**Passo 4: configurar a VPS inteira.** Rode a skill **`setup`**. Ela pergunta se a edição vai rodar numa VPS
(recomendado: Ubuntu 22.04 ou 24.04, mínimo **4 vCPU e 8 GB de RAM**) ou no próprio computador. Se a pessoa não tem
VPS e quer uma, explique o requisito, mostre a VPS recomendada abaixo e deixe que ela escolha e contrate. Não contrate
nada por ela.

> **VPS recomendada (a que roda o time do autor do kit):** HostGator, plano **VPS NVMe 8** (4 vCPU, 8 GB de RAM,
> 200 GB NVMe, datacenter no Brasil), pelo link do criador do kit:
> https://www.hostgator.com.br/52708-141-3-52.html
> Na contratação, escolha Ubuntu 22.04 ou 24.04. O preço varia com a promoção e o prazo; confira na página.
> Planos menores (4 GB) não aguentam o render do Remotion junto com o Paperclip.

Com o acesso SSH em mãos, **você configura a VPS do zero ao time rodando**, pelo SSH, nesta ordem. Confira cada item
antes do próximo e instale só o que faltar (peça um "sim" antes de usar `sudo`):

| # | O quê | Para quê | Como conferir |
|---|---|---|---|
| 1 | `git`, `curl`, `ffmpeg` | baixar o kit; cortar, juntar e codificar o vídeo | `ffmpeg -version` |
| 2 | Node.js 20 ou mais novo | Remotion e Paperclip | `node -v` |
| 3 | `python3` + `python3-venv` | transcrição e scripts do pipeline | `python3 -m venv /tmp/t` |
| 4 | `tesseract-ocr` + `tesseract-ocr-por` | portão de dado pessoal na tela (OCR) | `tesseract --list-langs` mostra `por` |
| 5 | bibliotecas do Chrome headless | o Remotion renderiza num Chrome sem tela | lista em `skills/youtube-remotion-scenes/SKILL.md`, seção "Rodar numa VPS Linux" |
| 6 | Claude Code com login | é o motor de cada agente do time | `claude --version` |
| 7 | o kit youtube-growth em `~/youtube-growth` | skills, doutrina, scripts, projeto Remotion, pacote do time | `ls ~/youtube-growth/skills` |
| 8 | Remotion: `npm ci` + `npx remotion browser ensure` no projeto do kit, e as cores e fontes do canal em `src/marca.ts` | as animações com a cara do canal | um quadro renderizado (Passo 5) |
| 9 | ambiente de transcrição (`requirements-linux.txt` do kit) | fala com tempo por palavra | a transcrição de teste (Passo 5) |
| 10 | Paperclip (`npm install -g paperclipai` + `paperclipai onboard`, escutando só no endereço local) | onde o time de agentes mora | `paperclipai health` |
| 11 | o time: `paperclipai company import` do pacote do kit + `paperclip/aplicar_ambiente.py` | os 11 agentes, pausados, com os caminhos da máquina | a empresa "YouTube Growth" com 11 agentes |
| 12 | o cérebro do canal copiado para `~/canal` e a credencial do YouTube para a pasta de config, por `scp` | o time trabalha no canal certo | `bin/yt whoami` na VPS |

O detalhe de cada item está na skill `setup`. Se a VPS já roda outros sistemas, não reinstale nem pare nada do que
existe.

**Passo 5: a prova.** A instalação só está pronta com evidência observada:
- um quadro de animação renderizado com as cores do canal (abra o PNG e confira que não está preto);
- 5 segundos de fala de teste transcritos com tempo por palavra;
- a empresa "YouTube Growth" no Paperclip com os 11 agentes;
- `bin/yt whoami` respondendo com o nome do canal.

Diga o que passou, e diga também **o que não foi testado**.

**Passo 6: entregar a chave.** Explique em linguagem simples, e salve como `COMO-EDITAR.md` na pasta do canal:
1. **Conectar a conta de IA no time:** abrir o Paperclip pelo navegador (numa VPS, pelo túnel
   `ssh -L 3100:localhost:3100 <servidor>` e depois `http://localhost:3100`), entrar na empresa "YouTube Growth" e
   conectar a assinatura. Sem isso, os agentes não trabalham.
2. **Mandar um vídeo:** `~/youtube-growth/scripts/vps/enviar-bruto.sh <video> <servidor>` (confere o arquivo dos dois
   lados).
3. **Pedir a edição:** ligar os agentes e criar a tarefa para o **Diretor do Canal**: *"Editar <nome>: bruto em
   ~/edicoes/entrada/<arquivo>, publicação em <data e hora>"*.
4. **Os 3 momentos em que o time pergunta à pessoa:** o mapa de cenas, as cenas novas e o vídeo final. Nada é
   publicado sem ela.
5. **Começar pequeno:** o primeiro teste com um vídeo de 60 a 90 segundos.

### Linhas vermelhas (valem a instalação inteira)

- Não gaste dinheiro, não contrate nada e não publique nada sem um "sim" explícito.
- Numa VPS que já roda outros sistemas, não reinstale nem pare o que existe: só acrescente.
- Render e transcrição pesados sempre por `~/youtube-growth/scripts/vps/com-teto.sh` (um por vez, com teto de memória).
- Credenciais do YouTube e da IA nunca entram no git, no chat ou em tarefas do Paperclip.
- **Licença do Remotion:** grátis para pessoa física e empresas de até 3 pessoas; acima disso é paga
  (remotion.dev/license). Avise se a pessoa disser que é uma empresa maior.

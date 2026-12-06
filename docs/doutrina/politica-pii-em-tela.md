# Política de PII em tela — nunca perder um vídeo por isso

**Nasceu de um vídeo REMOVIDO** num canal de referência de tecnologia (~27k inscritos).

O caso: um tutorial de 27 min sobre uma ferramenta open source, **entre os 3 mais vistos do
canal**, foi removido pela política **"Assédio e bullying virtual"** do YouTube por causa de um
único trecho, aos 10 minutos, em que a tabela de contatos de um CRM de demonstração aparecia em
zoom com a coluna Telefone legível — quatro linhas no formato `+55 DD 9XXXX-XXXX`, nome ao lado.

Consequência: vídeo fora do ar, **sem receita e sem alcance**. Não gerou advertência
("Isso não é uma advertência, então seu canal não será afetado"), mas o vídeo morreu. O preço
real de uma remoção não é o vídeo: é o **engajamento acumulado**, que não volta no reupload
(ID novo, d0-1 novo, histórico zerado).

---

## 1. A lei

> **"É fictício" não é defesa. O detector lê o FORMATO da string, não a procedência dela.**

O YouTube não sabe (e não tem como saber) que aquele número é de um banco de testes. Ele vê
`+55 DD 9XXXX-XXXX` legível numa lista de pessoas e classifica como **divulgação de informação
de identificação pessoal de terceiro**. Número de teste que *parece* real conta como real.

Corolário: **dígito de telefone nunca é o conteúdo do tutorial.** Ninguém veio aprender o número
de um contato. Isso torna a coluna de telefone a única coisa que sempre pode ser coberta sem tirar
nada de quem assiste — e é o que reconcilia esta política com a regra oposta, igualmente
importante: *não borrar o que é conteúdo* (blur espalhado por inbox, painel e terminal tampa a
informação que o espectador veio ver).

## 2. A correção de verdade é na FONTE, não no blur

Blur é remendo de emergência. A causa raiz é o **seed do banco de demo**. Antes de gravar
qualquer tela que liste contatos:

- telefone de demo no formato **impossível de ser real**: `+55 00 0000-0000`, `+55 00 0000-0001`…
  (o `9` inicial do celular e o DDD válido são o que fazem o detector morder; adapte ao formato
  do seu país);
- nome de demo que se anuncia como demo: `Contato Demo 01`, `Cliente Teste — Loja Exemplo`;
- e-mail de demo em domínio reservado: `demo@example.com`;
- **nunca** um contato real de terceiro no banco que vai pra tela — nem o de amigo, nem o de cliente.

Com o seed certo, **nenhum blur é necessário** e a tela inteira continua sendo o conteúdo.

## 3. Gate obrigatório antes de publicar

Roda a varredura no master, **antes** de subir:

```bash
# 1 frame por segundo + OCR + regex de telefone/e-mail
mkdir -p scan
ffmpeg -i MASTER.mp4 -vf fps=1 -q:v 3 scan/%05d.jpg
ls scan/*.jpg | OMP_THREAD_LIMIT=1 xargs -P 10 -n 12 python3 ocr_pii.py > pii-raw.tsv
```

(`ocr_pii.py` = tesseract com o idioma do vídeo + regex de telefone e e-mail; `OMP_THREAD_LIMIT=1`
evita que cada processo do tesseract abra threads e trave a máquina com `-P 10`.)

**Controle positivo é obrigatório.** Antes de aceitar "não achei nada", prove que a varredura
CONSEGUE ver um número que você sabe que está lá. No caso de origem, a primeira rodada devolveu
**zero achados** em 1.672 frames só porque o pacote de idioma do tesseract (`por.traineddata`)
não estava instalado — o vídeo inteiro teria passado limpo por um scanner cego.

Listas de servidores, IPs e tabelas largas pedem **a faixa da coluna inteira**, não ponto a ponto:
a contraprova costuma achar o que o primeiro passe deixou escapar. Terminal: detecte a janela e
trate a janela inteira como zona de risco, depois confirme por OCR.

## 4. O que se borra: TUDO. Sem a pergunta "de quem é?"

Decisão do dono do canal de origem, depois de perder o vídeo: *"vamos sempre cobrir números e
e-mails, esse vídeo estava altamente engajado e perdemos todo o engajamento dele por isso."*

| O que está na tela | Ação |
|---|---|
| Telefone de terceiro, em qualquer contexto | **BORRA** |
| Telefone **do próprio criador** | **BORRA** — o detector não sabe de quem é o número |
| Número de WhatsApp/telefone conectado do negócio | **BORRA** |
| String em formato de telefone, mesmo sendo seed de teste | **BORRA** |
| E-mail, qualquer um — inclusive o do próprio criador | **BORRA** |
| Chave, token, senha, IP com usuário/porta | LISTA para **rotacionar** — blur não resolve segredo vazado |
| UUID, ID de pedido, hash | ignora (não é contato) — mas confira se não tem cara de telefone |

A pergunta *"de quem é esse número?"* saiu do fluxo. O CTA vive na **descrição e na fala**, não em
pixel de tela; se o número precisa ser visto, entra como overlay desenhado depois.

**Isto NÃO autoriza blur generalizado.** Continua proibido borrar inbox, painel, terminal, dump de
instalador — **a tela é o conteúdo**. O que é absoluto é a faixa dos dígitos e do e-mail.

**O rosto (PiP) nunca entra em caixa de blur.** Toda caixa é clipada contra o retângulo do PiP
antes de renderizar — e o que está atrás dele já é invisível, não precisa de blur. No caso de
origem, esquecer isso deixou o rosto borrado por 6 segundos.

## 5. Como o blur é feito (quando é feito)

Um script de blur por vídeo (ex.: `borrar.py`) + um `pii.json`:

- `pii.json`: `[{t0, t1, x0, y0, x1, y1, o_que}]` em coordenadas de 1920×1080;
- caixa **apertada nos dígitos**, nunca a coluna inteira nem a tela (exceto listas largas, §3);
- `borrar.py --check` **antes** de encodar: prova que o `crop+boxblur` derruba a
  **energia de alta frequência** dentro da caixa em ≥75% (é a alta frequência que torna o texto
  legível — variância global mede a estrutura da página, não o texto);
- o zoom do screencast **anda**: mapeie a janela a 10 fps e use a UNIÃO das posições, ou o
  número escapa no meio da rolagem/transição;
- depois de encodar, **confira frames da saída** — não declare pronto sem ver.

## 6. Se um vídeo já foi removido

**NUNCA reenvie o mesmo master.** O YouTube mantém *hash* (fingerprint) do conteúdo já julgado
violativo — e isso **não é só copyright**. Do [FAQ de aplicação das Diretrizes](https://support.google.com/transparencyreport/answer/9209072),
literal: *"YouTube also utilizes automated systems to prevent re-uploads of known violative content,
including through the use of hashes"* e *"we assign it to the same removal reason as the original
video"*. Somando com o [strike basics](https://support.google.com/youtube/answer/2802032): violar a
**mesma política** dentro da janela de **90 dias** faz a advertência **não expirar e virar strike**.
Reenviar conteúdo removido **sem corrigir a violação** é circunvenção e pode custar o canal inteiro.
O que sobe é o master **efetivamente editado**, com o PII fora do frame.

- Reupload é **vídeo novo**: ID novo, d0-1 novo, histórico zerado. Trate como lançamento
  (`playbook-publicacao.md`: não-listado 30-60min antes, sem disparar pra rede pessoal).
- **Não existe "substituir o vídeo".** Oficial: *"You can't replace a video. Any new video you upload
  to YouTube will get a new URL."*
- **Packaging do repost: idêntico.** No canal de referência, 83–93% da entrega em d0-6 ia para
  **não-inscrito** via home, então a parcela que já viu o par é pequena; e o par é a única
  variável validada. A memória de "já mostrei isso" do recomendador é **por ID de vídeo**, não
  por par título+thumb. Confira a sua proporção antes de assumir o mesmo.
- **Contestação é tiro único**, com janela de 1 ano para remoção / 6 meses para advertência. Se for
  aceita, o original volta com o histórico — **e com a PII ainda dentro**. Nesse caso, deixe o
  original **não-listado**, nunca apagado (apagar não remove strike e é irreversível).
- Antes de reenviar, rode o gate da §3 no arquivo corrigido.

---

Ver também: `playbook-publicacao.md` (ritual de subir), `metodo-canal.md` (o motor),
skill `youtube-geo-growth` (API).

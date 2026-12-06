# YouTube Growth

> Time de agentes que edita vídeo de ponta a ponta numa VPS (transcrição, mapa de cenas, Remotion, EDL, montagem com teto, conferência e PII) e cuida de pauta, packaging e lançamento do canal. Kit open source: github.com/melgarafael/youtube-growth

Pacote [Agent Company](https://agentcompanies.io) do [Paperclip](https://paperclip.ing). Gerado por `paperclip/montar.py` a partir de `paperclip/fontes/` — edite as fontes, não este pacote.

| Agente | Papel | Responde a | Faz |
|---|---|---|---|
| Diretor do Canal | ceo | — | Dono da meta do canal; distribui, cobra e leva ao dono só o que é dele |
| Chefe de Edição | pm | diretor-do-canal | Conduz o vídeo bruto até o master conferido, dentro do prazo e sem baixar o padrão |
| Analista de Footage | engineer | chefe-de-edicao | Fase 1: entende o vídeo antes de qualquer cena (transcrição, câmera × tela, mapa emocional) |
| Roteirista de Cenas | designer | chefe-de-edicao | Fase 2: o mapa de cenas ancorado na fala (GATE 1) |
| Construtor de Cenas | engineer | chefe-de-edicao | Fase 3: constrói em Remotion as cenas que faltam, com prova renderizada (GATE 2) |
| Sincronizador | engineer | chefe-de-edicao | Fase 4: o EDL ancorado na palavra exata, validado, e a câmera |
| Montador | devops | chefe-de-edicao | Fase 5: monta como overlay e renderiza o master com teto, sem estourar o áudio |
| Conferente | qa | chefe-de-edicao | Tenta derrubar o master e passa o portão de PII; aprova ou reprova, nunca conserta |
| Estrategista de Pauta | researcher | diretor-do-canal | Qual vídeo fazer, com dado; o plano até o portão de packaging |
| Chefe de Packaging | designer | diretor-do-canal | O par título + capa antes do roteiro, com veto; o teste A/B pré-registrado |
| Publicador | general | diretor-do-canal | Metadados GEO, capítulos reais, legenda e o ritual de lançamento; grava só com aprovação |

## Importar

```bash
paperclipai company import ./paperclip/time-youtube-growth --target new --yes
```

Os agentes entram **pausados** e sem conta de IA: conecte a sua assinatura na empresa nova pelo navegador e ligue cada agente quando for usar. O passo a passo completo é a skill `setup` do kit.

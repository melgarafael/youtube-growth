// Root do kit — gerado a partir da biblioteca filtrada (só componentes sem dado de canal).
// Cada composição tem schema + defaultProps editáveis no Studio; os textos padrão são exemplos neutros.
import { Composition } from "remotion";
import { MotionClaudeInstalaNaVps, claudeInstalaNaVpsDefaults, claudeInstalaNaVpsSchema } from "./MotionClaudeInstalaNaVps";
import { MotionInstaladorEmFases, instaladorEmFasesDefaults, instaladorEmFasesSchema } from "./MotionInstaladorEmFases";
import { MotionQuatroOuOitoGB, quatroOuOitoGBDefaults, quatroOuOitoGBSchema } from "./MotionQuatroOuOitoGB";
import { MotionHumanoNoLoop, humanoNoLoopDefaults, humanoNoLoopSchema } from "./MotionHumanoNoLoop";
import { MotionModulosOpcionais, modulosOpcionaisDefaults, modulosOpcionaisSchema } from "./MotionModulosOpcionais";
import { MotionViraSaas, viraSaasDefaults, viraSaasSchema } from "./MotionViraSaas";
import { MotionFollowUpPassivo, followUpPassivoDefaults, followUpPassivoSchema } from "./MotionFollowUpPassivo";
import { MotionAluguelXEstrutura, aluguelXEstruturaDefaults, aluguelXEstruturaSchema } from "./MotionAluguelXEstrutura";
import { MotionCelularViraSistema, celularViraSistemaDefaults, celularViraSistemaSchema } from "./MotionCelularViraSistema";
import { MotionIaRespondeComentarios, iaRespondeComentariosDefaults, iaRespondeComentariosSchema } from "./MotionIaRespondeComentarios";
import { MotionDuzentosContribuidores, duzentosContribuidoresDefaults, duzentosContribuidoresSchema } from "./MotionDuzentosContribuidores";
import { MotionDominioApontaVps, dominioApontaVpsDefaults, dominioApontaVpsSchema } from "./MotionDominioApontaVps";
import { MotionCelularChatbot, celularChatbotDefaults, celularChatbotSchema } from "./MotionCelularChatbot";
import { MotionSkillMontaCliente, skillMontaClienteDefaults, skillMontaClienteSchema } from "./MotionSkillMontaCliente";
import { MotionRespostaEmTrintaMin, respostaEmTrintaMinDefaults, respostaEmTrintaMinSchema } from "./MotionRespostaEmTrintaMin";
import { MotionInstalaTreinaTesta, instalaTreinaTestaDefaults, instalaTreinaTestaSchema } from "./MotionInstalaTreinaTesta";
import { MotionEntrevistaAoRelatorio, entrevistaAoRelatorioDefaults, entrevistaAoRelatorioSchema } from "./MotionEntrevistaAoRelatorio";
import { MotionOitoGigas, oitoGigasDefaults, oitoGigasSchema } from "./MotionOitoGigas";
import { MotionAvisoNoWhatsapp, avisoNoWhatsappDefaults, avisoNoWhatsappSchema } from "./MotionAvisoNoWhatsapp";
import { MotionModeloCaroTarefaSimples, modeloCaroTarefaSimplesDefaults, modeloCaroTarefaSimplesSchema } from "./MotionModeloCaroTarefaSimples";
import { MotionCustoZero, custoZeroDefaults, custoZeroSchema } from "./MotionCustoZero";
import { MotionMaquinaDeReciprocidade, maquinaDeReciprocidadeDefaults, maquinaDeReciprocidadeSchema } from "./MotionMaquinaDeReciprocidade";
import { MotionNaoDelegavel, naoDelegavelDefaults, naoDelegavelSchema } from "./MotionNaoDelegavel";
import { MotionLoopDeConteudo, loopDeConteudoDefaults, loopDeConteudoSchema } from "./MotionLoopDeConteudo";
import { MotionBolhaDaIA, bolhaDaIADefaults, bolhaDaIASchema } from "./MotionBolhaDaIA";
import { MotionEstruturaFechada, estruturaFechadaDefaults, estruturaFechadaSchema } from "./MotionEstruturaFechada";
import { MotionTiposDeOperacao, tiposDeOperacaoDefaults, tiposDeOperacaoSchema } from "./MotionTiposDeOperacao";
import { MotionInvestidorEAgentes, investidorEAgentesDefaults, investidorEAgentesSchema } from "./MotionInvestidorEAgentes";
import { MotionSeteNaVps, seteNaVpsDefaults, seteNaVpsSchema } from "./MotionSeteNaVps";
import { MotionDezMilEstrelas, dezMilEstrelasDefaults, dezMilEstrelasSchema } from "./MotionDezMilEstrelas";
import { MotionLoopDeOtimizacao, loopDeOtimizacaoDefaults, loopDeOtimizacaoSchema } from "./MotionLoopDeOtimizacao";
import { MotionPipelineDaVoz, pipelineDaVozDefaults, pipelineDaVozSchema } from "./MotionPipelineDaVoz";
import { MotionMotorDeVoz, motorDeVozDefaults, motorDeVozSchema } from "./MotionMotorDeVoz";
import { MotionVpsMaoUnica, vpsMaoUnicaDefaults, vpsMaoUnicaSchema } from "./MotionVpsMaoUnica";
import { MotionFerramentasNaLigacao, ferramentasNaLigacaoDefaults, ferramentasNaLigacaoSchema } from "./MotionFerramentasNaLigacao";
import { MotionAnatomiaDoAgente, anatomiaDoAgenteDefaults, anatomiaDoAgenteSchema } from "./MotionAnatomiaDoAgente";
import { MotionMilEstrelas, milEstrelasDefaults, milEstrelasSchema } from "./MotionMilEstrelas";
import { MotionVozComFerramentas, vozComFerramentasDefaults, vozComFerramentasSchema } from "./MotionVozComFerramentas";
import { MotionReuniaoComIA, reuniaoComIADefaults, reuniaoComIASchema } from "./MotionReuniaoComIA";
import { MotionEmpresaDePecas, empresaDePecasDefaults, empresaDePecasSchema } from "./MotionEmpresaDePecas";
import { MotionBombrilNaAntena, bombrilNaAntenaDefaults, bombrilNaAntenaSchema } from "./MotionBombrilNaAntena";
import { MotionChatOuOrganograma, chatOuOrganogramaDefaults, chatOuOrganogramaSchema } from "./MotionChatOuOrganograma";
import { MotionCofreDeSenhas, cofreDeSenhasDefaults, cofreDeSenhasSchema } from "./MotionCofreDeSenhas";
import { MotionTunelAteAVps, tunelAteAVpsDefaults, tunelAteAVpsSchema } from "./MotionTunelAteAVps";
import { MotionMemoriaDoComputador, memoriaDoComputadorDefaults, memoriaDoComputadorSchema } from "./MotionMemoriaDoComputador";
import { MotionDoGratisAoCloud, doGratisAoCloudDefaults, doGratisAoCloudSchema } from "./MotionDoGratisAoCloud";
import { MotionLicencaApache, licencaApacheDefaults, licencaApacheSchema } from "./MotionLicencaApache";
import { MotionEsteiraDoCanalAutonomo, esteiraDoCanalAutonomoDefaults, esteiraDoCanalAutonomoSchema } from "./MotionEsteiraDoCanalAutonomo";
import { MotionDigitalOuFisico, digitalOuFisicoDefaults, digitalOuFisicoSchema } from "./MotionDigitalOuFisico";
import { MotionCercaDoDono, cercaDoDonoDefaults, cercaDoDonoSchema } from "./MotionCercaDoDono";
import { MotionAgentePedeAoHumano, agentePedeAoHumanoDefaults, agentePedeAoHumanoSchema } from "./MotionAgentePedeAoHumano";
import { MotionTrilhoFixo, trilhoFixoDefaults, trilhoFixoSchema } from "./MotionTrilhoFixo";
import { MotionTodoFluxoTemGatilho, todoFluxoTemGatilhoDefaults, todoFluxoTemGatilhoSchema } from "./MotionTodoFluxoTemGatilho";
import { MotionEstruturaTrabalhaSozinha, estruturaTrabalhaSozinhaDefaults, estruturaTrabalhaSozinhaSchema } from "./MotionEstruturaTrabalhaSozinha";
import { MotionLinhagemAteONod, linhagemAteONodDefaults, linhagemAteONodSchema } from "./MotionLinhagemAteONod";
import { MotionAtalhosDoTerminal, atalhosDoTerminalDefaults, atalhosDoTerminalSchema } from "./MotionAtalhosDoTerminal";
import { MotionEntrevistaDoClaude, entrevistaDoClaudeDefaults, entrevistaDoClaudeSchema } from "./MotionEntrevistaDoClaude";
import { MotionPortaDeEntradaDoLogin, portaDeEntradaDoLoginDefaults, portaDeEntradaDoLoginSchema } from "./MotionPortaDeEntradaDoLogin";
import { MotionVideosTrabalhamSozinhos, videosTrabalhamSozinhosDefaults, videosTrabalhamSozinhosSchema } from "./MotionVideosTrabalhamSozinhos";
import { MotionSoftwareHouseAutonoma, softwareHouseAutonomaDefaults, softwareHouseAutonomaSchema } from "./MotionSoftwareHouseAutonoma";
import { MotionEscopoViraProduto, escopoViraProdutoDefaults, escopoViraProdutoSchema } from "./MotionEscopoViraProduto";
import { MotionOQueDiferencia, oQueDiferenciaDefaults, oQueDiferenciaSchema } from "./MotionOQueDiferencia";
import { MotionAcessoRestrito, acessoRestritoDefaults, acessoRestritoSchema } from "./MotionAcessoRestrito";
import { MotionLicencaComercial, licencaComercialDefaults, licencaComercialSchema } from "./MotionLicencaComercial";
import { MotionSuporteNosComentarios, suporteNosComentariosDefaults, suporteNosComentariosSchema } from "./MotionSuporteNosComentarios";
import { MotionColetaFeedback, coletaFeedbackDefaults, coletaFeedbackSchema } from "./MotionColetaFeedback";
import { MotionFundacaoDoPredio, fundacaoDoPredioDefaults, fundacaoDoPredioSchema } from "./MotionFundacaoDoPredio";
import { MotionCanalVendeSistema, canalVendeSistemaDefaults, canalVendeSistemaSchema } from "./MotionCanalVendeSistema";
import { MotionRecapSuaVez, recapSuaVezDefaults, recapSuaVezSchema } from "./MotionRecapSuaVez";
import { MotionClaudeNaSuaMaquina, claudeNaSuaMaquinaDefaults, claudeNaSuaMaquinaSchema } from "./MotionClaudeNaSuaMaquina";
import { MotionEsteiraDeAgentes, esteiraDeAgentesDefaults, esteiraDeAgentesSchema } from "./MotionEsteiraDeAgentes";
import { MotionDarkOuMeio, darkOuMeioDefaults, darkOuMeioSchema } from "./MotionDarkOuMeio";
import { MotionCartaoVidro, cartaoVidroDefaults, cartaoVidroSchema } from "./MotionCartaoVidro";
import { MotionNegocioHibrido, negocioHibridoDefaults, negocioHibridoSchema } from "./MotionNegocioHibrido";
import { MotionVpsAndarDoPredio, vpsAndarDoPredioDefaults, vpsAndarDoPredioSchema } from "./MotionVpsAndarDoPredio";
import { MotionTresVendasCincoDias, tresVendasCincoDiasDefaults, tresVendasCincoDiasSchema } from "./MotionTresVendasCincoDias";
import { MotionTresFerramentasUmaLicenca, tresFerramentasUmaLicencaDefaults, tresFerramentasUmaLicencaSchema } from "./MotionTresFerramentasUmaLicenca";
import { MotionClaudeCriaOTime, claudeCriaOTimeDefaults, claudeCriaOTimeSchema } from "./MotionClaudeCriaOTime";
import { MotionPostoDeGasolina, postoDeGasolinaDefaults, postoDeGasolinaSchema } from "./MotionPostoDeGasolina";
import { MotionAssinaturaSemToken, assinaturaSemTokenDefaults, assinaturaSemTokenSchema } from "./MotionAssinaturaSemToken";
import { MotionCnpjSeuIaDentro, cnpjSeuIaDentroDefaults, cnpjSeuIaDentroSchema } from "./MotionCnpjSeuIaDentro";
import { MotionTerrenoEMaoDeObra, terrenoEMaoDeObraDefaults, terrenoEMaoDeObraSchema } from "./MotionTerrenoEMaoDeObra";
import { MotionMetaMilInscritos, metaMilInscritosDefaults, metaMilInscritosSchema } from "./MotionMetaMilInscritos";
import { MotionAfiliadoDeCorretora, afiliadoDeCorretoraDefaults, afiliadoDeCorretoraSchema } from "./MotionAfiliadoDeCorretora";
import { MotionPrecisaSerVista, precisaSerVistaDefaults, precisaSerVistaSchema } from "./MotionPrecisaSerVista";
import { MotionForkComLinkAfiliado, forkComLinkAfiliadoDefaults, forkComLinkAfiliadoSchema } from "./MotionForkComLinkAfiliado";
import { MotionOperaTudoDigital, operaTudoDigitalDefaults, operaTudoDigitalSchema } from "./MotionOperaTudoDigital";
import { MotionVinteOuCemDolares, vinteOuCemDolaresDefaults, vinteOuCemDolaresSchema } from "./MotionVinteOuCemDolares";
import { MotionJanelaDoLancamento, janelaDoLancamentoDefaults, janelaDoLancamentoSchema } from "./MotionJanelaDoLancamento";
import { MotionPrateleiraDeProdutos, prateleiraDeProdutosDefaults, prateleiraDeProdutosSchema } from "./MotionPrateleiraDeProdutos";
import { MotionMitPermiteMonetizar, mitPermiteMonetizarDefaults, mitPermiteMonetizarSchema } from "./MotionMitPermiteMonetizar";
import { MotionMaestroEInvestidor, maestroEInvestidorDefaults, maestroEInvestidorSchema } from "./MotionMaestroEInvestidor";
import { MotionContaDosDuzentos, contaDosDuzentosDefaults, contaDosDuzentosSchema } from "./MotionContaDosDuzentos";
import { MotionNaoESaas, naoESaasDefaults, naoESaasSchema } from "./MotionNaoESaas";
import { MotionReviewOuEmpresa, reviewOuEmpresaDefaults, reviewOuEmpresaSchema } from "./MotionReviewOuEmpresa";
import { MotionBolaDeNeveInscritos, bolaDeNeveInscritosDefaults, bolaDeNeveInscritosSchema } from "./MotionBolaDeNeveInscritos";
import { MotionAguaLimpa, aguaLimpaDefaults, aguaLimpaSchema } from "./MotionAguaLimpa";
import { MotionQuatroTimes, quatroTimesDefaults, quatroTimesSchema } from "./MotionQuatroTimes";
import { MotionCanaisETimesAutonomos, canaisETimesAutonomosDefaults, canaisETimesAutonomosSchema } from "./MotionCanaisETimesAutonomos";
import { MotionUmDeCadaVezOuLideranca, umDeCadaVezOuLiderancaDefaults, umDeCadaVezOuLiderancaSchema } from "./MotionUmDeCadaVezOuLideranca";
import { MotionVereditoDoisPontos, vereditoDoisPontosDefaults, vereditoDoisPontosSchema } from "./MotionVereditoDoisPontos";
import { MotionVendoComoAfiliado, vendoComoAfiliadoDefaults, vendoComoAfiliadoSchema } from "./MotionVendoComoAfiliado";
import { MotionTerrenoAlugado, terrenoAlugadoDefaults, terrenoAlugadoSchema } from "./MotionTerrenoAlugado";
import { MotionLiderDelegaATarefa, liderDelegaATarefaDefaults, liderDelegaATarefaSchema } from "./MotionLiderDelegaATarefa";
import { MotionNaEmpresaPodeVenderNao, naEmpresaPodeVenderNaoDefaults, naEmpresaPodeVenderNaoSchema } from "./MotionNaEmpresaPodeVenderNao";
import { MotionRotinaTodoDia, rotinaTodoDiaDefaults, rotinaTodoDiaSchema } from "./MotionRotinaTodoDia";
import { MotionTudoRodandoNaVps, tudoRodandoNaVpsDefaults, tudoRodandoNaVpsSchema } from "./MotionTudoRodandoNaVps";
import { MotionRendaPagaFerramentas, rendaPagaFerramentasDefaults, rendaPagaFerramentasSchema } from "./MotionRendaPagaFerramentas";
import { MotionViewsPorInscrito, viewsPorInscritoDefaults, viewsPorInscritoSchema } from "./MotionViewsPorInscrito";
import { MotionMesmoPromptNasDuas, mesmoPromptNasDuasDefaults, mesmoPromptNasDuasSchema } from "./MotionMesmoPromptNasDuas";
import { MotionFiqueAVontade, fiqueAVontadeDefaults, fiqueAVontadeSchema } from "./MotionFiqueAVontade";
import { MotionCadaAgenteSozinho, cadaAgenteSozinhoDefaults, cadaAgenteSozinhoSchema } from "./MotionCadaAgenteSozinho";
import { MotionRamPorAgente, ramPorAgenteDefaults, ramPorAgenteSchema } from "./MotionRamPorAgente";
import { MotionAfiliadoProdutoFisico, afiliadoProdutoFisicoDefaults, afiliadoProdutoFisicoSchema } from "./MotionAfiliadoProdutoFisico";
import { MotionYoutubeNasDuas, youtubeNasDuasDefaults, youtubeNasDuasSchema } from "./MotionYoutubeNasDuas";
import { MotionVoceEInvestidor, voceEInvestidorDefaults, voceEInvestidorSchema } from "./MotionVoceEInvestidor";
import { MotionTodoMundoFalaOpenBot, todoMundoFalaOpenBotDefaults, todoMundoFalaOpenBotSchema } from "./MotionTodoMundoFalaOpenBot";
import { MotionMitTudoLivre, mitTudoLivreDefaults, mitTudoLivreSchema } from "./MotionMitTudoLivre";
import { MotionHierarquiaViraEmpresa, hierarquiaViraEmpresaDefaults, hierarquiaViraEmpresaSchema } from "./MotionHierarquiaViraEmpresa";
import { MotionDuasFerramentas, duasFerramentasDefaults, duasFerramentasSchema } from "./MotionDuasFerramentas";
import { MotionTresEspecialistasUmRelatorio, tresEspecialistasUmRelatorioDefaults, tresEspecialistasUmRelatorioSchema } from "./MotionTresEspecialistasUmRelatorio";
import { MotionChegouHoje, chegouHojeDefaults, chegouHojeSchema } from "./MotionChegouHoje";
import { MotionDezAnosEsperando, dezAnosEsperandoDefaults, dezAnosEsperandoSchema } from "./MotionDezAnosEsperando";
import { MotionVpsNuvem24h, vpsNuvem24hDefaults, vpsNuvem24hSchema } from "./MotionVpsNuvem24h";
import { MotionMesesSemHumano, mesesSemHumanoDefaults, mesesSemHumanoSchema } from "./MotionMesesSemHumano";
import { MotionNodeVelhoNode24, nodeVelhoNode24Defaults, nodeVelhoNode24Schema } from "./MotionNodeVelhoNode24";
import { MotionAssinaturaOuChave, assinaturaOuChaveDefaults, assinaturaOuChaveSchema } from "./MotionAssinaturaOuChave";
import { MotionClaudeConectaPraMim, claudeConectaPraMimDefaults, claudeConectaPraMimSchema } from "./MotionClaudeConectaPraMim";
import { MotionPedeProClaudeMontar, pedeProClaudeMontarDefaults, pedeProClaudeMontarSchema } from "./MotionPedeProClaudeMontar";
import { MotionTresPassosEmpresa, tresPassosEmpresaDefaults, tresPassosEmpresaSchema } from "./MotionTresPassosEmpresa";
import { MotionAgentesMoramNaVps, agentesMoramNaVpsDefaults, agentesMoramNaVpsSchema } from "./MotionAgentesMoramNaVps";
import { MotionIaCuidaDosPullRequests, iaCuidaDosPullRequestsDefaults, iaCuidaDosPullRequestsSchema } from "./MotionIaCuidaDosPullRequests";
import { MotionAgenteViraBonequinho, agenteViraBonequinhoDefaults, agenteViraBonequinhoSchema } from "./MotionAgenteViraBonequinho";
import { MotionTimeMoraNaVps12Dias, timeMoraNaVps12DiasDefaults, timeMoraNaVps12DiasSchema } from "./MotionTimeMoraNaVps12Dias";
import { MotionTunelAtePainel, tunelAtePainelDefaults, tunelAtePainelSchema } from "./MotionTunelAtePainel";
import { MotionAssinaturaNaoCredito, assinaturaNaoCreditoDefaults, assinaturaNaoCreditoSchema } from "./MotionAssinaturaNaoCredito";
import { MotionUsuarioSoDoTime, usuarioSoDoTimeDefaults, usuarioSoDoTimeSchema } from "./MotionUsuarioSoDoTime";
import { MotionEscritorioNaoFecha, escritorioNaoFechaDefaults, escritorioNaoFechaSchema } from "./MotionEscritorioNaoFecha";
import { MotionPromptViraTime, promptViraTimeDefaults, promptViraTimeSchema } from "./MotionPromptViraTime";
import { MotionUmTimeCincoFrentes, umTimeCincoFrentesDefaults, umTimeCincoFrentesSchema } from "./MotionUmTimeCincoFrentes";
import { MotionPresidenteNaoCeo, presidenteNaoCeoDefaults, presidenteNaoCeoSchema } from "./MotionPresidenteNaoCeo";
import { MotionSshNaVps16, sshNaVps16Defaults, sshNaVps16Schema } from "./MotionSshNaVps16";
import { MotionQuatroGbVinteFuncionarios, quatroGbVinteFuncionariosDefaults, quatroGbVinteFuncionariosSchema } from "./MotionQuatroGbVinteFuncionarios";
import { MotionIaConstroiVersoes, iaConstroiVersoesDefaults, iaConstroiVersoesSchema } from "./MotionIaConstroiVersoes";
import { MotionEmpresaDentroDeCasa, empresaDentroDeCasaDefaults, empresaDentroDeCasaSchema } from "./MotionEmpresaDentroDeCasa";
import { MotionContribuidorNaNegociacao, contribuidorNaNegociacaoDefaults, contribuidorNaNegociacaoSchema } from "./MotionContribuidorNaNegociacao";
import { MotionAvaliadorDesliga, avaliadorDesligaDefaults, avaliadorDesligaSchema } from "./MotionAvaliadorDesliga";
import { MotionGbETamanhoDoEscritorio, gbETamanhoDoEscritorioDefaults, gbETamanhoDoEscritorioSchema } from "./MotionGbETamanhoDoEscritorio";
import { MotionTampaFechaAEmpresa, tampaFechaAEmpresaDefaults, tampaFechaAEmpresaSchema } from "./MotionTampaFechaAEmpresa";
import { MotionEcossistemaSeConecta, ecossistemaSeConectaDefaults, ecossistemaSeConectaSchema } from "./MotionEcossistemaSeConecta";
import { MotionForkVersaoSua, forkVersaoSuaDefaults, forkVersaoSuaSchema } from "./MotionForkVersaoSua";
import { MotionTresDefeitosDaLigacao, tresDefeitosDaLigacaoDefaults, tresDefeitosDaLigacaoSchema } from "./MotionTresDefeitosDaLigacao";
import { MotionChegouAHoraDaLigacao, chegouAHoraDaLigacaoDefaults, chegouAHoraDaLigacaoSchema } from "./MotionChegouAHoraDaLigacao";
import { MotionComandoSshMontado, comandoSshMontadoDefaults, comandoSshMontadoSchema } from "./MotionComandoSshMontado";
import { MotionQuemPensaNaLigacao, quemPensaNaLigacaoDefaults, quemPensaNaLigacaoSchema } from "./MotionQuemPensaNaLigacao";
import { MotionMilEstrelasLiberaSaas, milEstrelasLiberaSaasDefaults, milEstrelasLiberaSaasSchema } from "./MotionMilEstrelasLiberaSaas";
import { MotionLigacaoNaoPausa, ligacaoNaoPausaDefaults, ligacaoNaoPausaSchema } from "./MotionLigacaoNaoPausa";
import { MotionQuatroBalcoesUmAgente, quatroBalcoesUmAgenteDefaults, quatroBalcoesUmAgenteSchema } from "./MotionQuatroBalcoesUmAgente";
import { MotionCentralOperadaPorAgentes, centralOperadaPorAgentesDefaults, centralOperadaPorAgentesSchema } from "./MotionCentralOperadaPorAgentes";
import { MotionVpsViraOuro, vpsViraOuroDefaults, vpsViraOuroSchema } from "./MotionVpsViraOuro";
import { MotionLigacaoAtendidaPorIA, ligacaoAtendidaPorIADefaults, ligacaoAtendidaPorIASchema } from "./MotionLigacaoAtendidaPorIA";
import { MotionAvisoNoMeioDaLigacao, avisoNoMeioDaLigacaoDefaults, avisoNoMeioDaLigacaoSchema } from "./MotionAvisoNoMeioDaLigacao";
import { MotionBenchmarkPraCaPraLa, benchmarkPraCaPraLaDefaults, benchmarkPraCaPraLaSchema } from "./MotionBenchmarkPraCaPraLa";
import { MotionModeloNovoPousa, modeloNovoPousaDefaults, modeloNovoPousaSchema } from "./MotionModeloNovoPousa";
import { MotionOPullRequestVolta, oPullRequestVoltaDefaults, oPullRequestVoltaSchema } from "./MotionOPullRequestVolta";
import { MotionSemColeira, semColeiraDefaults, semColeiraSchema } from "./MotionSemColeira";
import { MotionACombinacaoViral, aCombinacaoViralDefaults, aCombinacaoViralSchema } from "./MotionACombinacaoViral";
import { MotionOVideoNovoUltrapassa, oVideoNovoUltrapassaDefaults, oVideoNovoUltrapassaSchema } from "./MotionOVideoNovoUltrapassa";
import { MotionAsCamadasDeReceita, asCamadasDeReceitaDefaults, asCamadasDeReceitaSchema } from "./MotionAsCamadasDeReceita";
import { MotionAVarreduraDoMetodo, aVarreduraDoMetodoDefaults, aVarreduraDoMetodoSchema } from "./MotionAVarreduraDoMetodo";
import { MotionComissaoXFixo, comissaoXFixoDefaults, comissaoXFixoSchema } from "./MotionComissaoXFixo";
import { MotionAFonteEAFila, aFonteEAFilaDefaults, aFonteEAFilaSchema } from "./MotionAFonteEAFila";
import { MotionAsTresPortas, asTresPortasDefaults, asTresPortasSchema } from "./MotionAsTresPortas";
import { MotionAPopulacaoDeEmpresas, aPopulacaoDeEmpresasDefaults, aPopulacaoDeEmpresasSchema } from "./MotionAPopulacaoDeEmpresas";
import { MotionTodoSantoDia, todoSantoDiaDefaults, todoSantoDiaSchema } from "./MotionTodoSantoDia";
import { MotionUmComandoSo, umComandoSoDefaults, umComandoSoSchema } from "./MotionUmComandoSo";
import { MotionEleInstalaSozinho, eleInstalaSozinhoDefaults, eleInstalaSozinhoSchema } from "./MotionEleInstalaSozinho";
import { MotionOPassoTresEOQuatro, oPassoTresEOQuatroDefaults, oPassoTresEOQuatroSchema } from "./MotionOPassoTresEOQuatro";
import { MotionOCircuitoQueBanca, oCircuitoQueBancaDefaults, oCircuitoQueBancaSchema } from "./MotionOCircuitoQueBanca";
import { MotionOsDoisPrimeirosPassos, osDoisPrimeirosPassosDefaults, osDoisPrimeirosPassosSchema } from "./MotionOsDoisPrimeirosPassos";
import { MotionAManivelaDaManutencao, manivelaManutencaoDefaults, manivelaManutencaoSchema } from "./MotionAManivelaDaManutencao";
import { MotionOsNomesQueConstroem, osNomesQueConstroemDefaults, osNomesQueConstroemSchema } from "./MotionOsNomesQueConstroem";
import { MotionOSeuTempero, oSeuTemperoDefaults, oSeuTemperoSchema } from "./MotionOSeuTempero";
import { MotionOPontoDePartida, oPontoDePartidaDefaults, oPontoDePartidaSchema } from "./MotionOPontoDePartida";
import { MotionOsGanchosVazios, osGanchosVaziosDefaults, osGanchosVaziosSchema } from "./MotionOsGanchosVazios";
import { MotionASomaDasCincoHoras, aSomaDasCincoHorasDefaults, aSomaDasCincoHorasSchema } from "./MotionASomaDasCincoHoras";
import { MotionOKanbanEUmaPeca, motionOKanbanEUmaPecaDefaults, motionOKanbanEUmaPecaSchema } from "./MotionOKanbanEUmaPeca";
import { MotionElaVaiBuscarEVolta, elaVaiBuscarEVoltaDefaults, elaVaiBuscarEVoltaSchema } from "./MotionElaVaiBuscarEVolta";
import { MotionOClienteGanhaCorpo, oClienteGanhaCorpoDefaults, oClienteGanhaCorpoSchema } from "./MotionOClienteGanhaCorpo";
import { MotionAMesmaPlaquinha, aMesmaPlaquinhaDefaults, aMesmaPlaquinhaSchema } from "./MotionAMesmaPlaquinha";
import { MotionOGatilhoFechaOCircuito, oGatilhoFechaOCircuitoDefaults, oGatilhoFechaOCircuitoSchema } from "./MotionOGatilhoFechaOCircuito";
import { MotionOFormularioFisga, oFormularioFisgaDefaults, oFormularioFisgaSchema } from "./MotionOFormularioFisga";
import { MotionOsFiosEmbolam, osFiosEmbolamDefaults, osFiosEmbolamSchema } from "./MotionOsFiosEmbolam";
import { MotionOsDoisPesos, osDoisPesosDefaults, osDoisPesosSchema } from "./MotionOsDoisPesos";
import { MotionQuatroViramUma, quatroViramUmaDefaults, quatroViramUmaSchema } from "./MotionQuatroViramUma";
import { MotionOsBlocosDaCadencia, osBlocosDaCadenciaDefaults, osBlocosDaCadenciaSchema } from "./MotionOsBlocosDaCadencia";
import { MotionAReguaQueODockerEnche, aReguaQueODockerEncheDefaults, aReguaQueODockerEncheSchema } from "./MotionAReguaQueODockerEnche";
import { MotionTresInformacoesDaMeta, tresInformacoesDaMetaDefaults, tresInformacoesDaMetaSchema } from "./MotionTresInformacoesDaMeta";
import { MotionOBracoTrocaOEstagio, oBracoTrocaOEstagioDefaults, oBracoTrocaOEstagioSchema } from "./MotionOBracoTrocaOEstagio";
import { MotionOAparelhoDeQuatro, oAparelhoDeQuatroDefaults, oAparelhoDeQuatroSchema } from "./MotionOAparelhoDeQuatro";
import { MotionABifurcacaoDosCaminhos, aBifurcacaoDosCaminhosDefaults, aBifurcacaoDosCaminhosSchema } from "./MotionABifurcacaoDosCaminhos";
import { MotionUmaBaiaPorNegocio, motionUmaBaiaPorNegocioDefaults, motionUmaBaiaPorNegocioSchema } from "./MotionUmaBaiaPorNegocio";
import { MotionOSistemaTeLembra, oSistemaTeLembraDefaults, oSistemaTeLembraSchema } from "./MotionOSistemaTeLembra";
import { MotionAPilhaAtravessada, aPilhaAtravessadaDefaults, aPilhaAtravessadaSchema } from "./MotionAPilhaAtravessada";
import { MotionOSistemaOperacionalDeVendas, oSistemaOperacionalDeVendasDefaults, oSistemaOperacionalDeVendasSchema } from "./MotionOSistemaOperacionalDeVendas";
import { MotionUmFunilPorObjetivo, umFunilPorObjetivoDefaults, umFunilPorObjetivoSchema } from "./MotionUmFunilPorObjetivo";
import { MotionAFichaChegaVazia, aFichaChegaVaziaDefaults, aFichaChegaVaziaSchema } from "./MotionAFichaChegaVazia";
import { MotionADemandaEntraNaFila, aDemandaEntraNaFilaDefaults, aDemandaEntraNaFilaSchema } from "./MotionADemandaEntraNaFila";
import { MotionOVivoIncluiOHumano, oVivoIncluiOHumanoDefaults, oVivoIncluiOHumanoSchema } from "./MotionOVivoIncluiOHumano";
import { MotionOLacoFecha, oLacoFechaDefaults, oLacoFechaSchema } from "./MotionOLacoFecha";
import { MotionOCasoNascePelaFenda, oCasoNascePelaFendaDefaults, oCasoNascePelaFendaSchema } from "./MotionOCasoNascePelaFenda";
import { MotionAConversaTemDuasMaos, aConversaTemDuasMaosDefaults, aConversaTemDuasMaosSchema } from "./MotionAConversaTemDuasMaos";
import { MotionOClassificadorErraEAcerta, oClassificadorErraEAcertaDefaults, oClassificadorErraEAcertaSchema } from "./MotionOClassificadorErraEAcerta";
import { MotionOReguladorDeVazao, oReguladorDeVazaoDefaults, oReguladorDeVazaoSchema } from "./MotionOReguladorDeVazao";
import { MotionONucleoGanhaMaos, oNucleoGanhaMaosDefaults, oNucleoGanhaMaosSchema } from "./MotionONucleoGanhaMaos";
import { MotionOCorpoAcendeAntesDoTour, oCorpoAcendeAntesDoTourDefaults, oCorpoAcendeAntesDoTourSchema } from "./MotionOCorpoAcendeAntesDoTour";
import { MotionOQueFoiFundido, oQueFoiFundidoDefaults, oQueFoiFundidoSchema } from "./MotionOQueFoiFundido";
import { MotionSoQuemEstaNaLista, soQuemEstaNaListaDefaults, soQuemEstaNaListaSchema } from "./MotionSoQuemEstaNaLista";
import { MotionADividaGuardada, aDividaGuardadaDefaults, aDividaGuardadaSchema } from "./MotionADividaGuardada";
import { MotionOSistemaSeMolda, oSistemaSeMoldaDefaults, oSistemaSeMoldaSchema } from "./MotionOSistemaSeMolda";
import { MotionTrintaECincoQueConstroem, trintaECincoQueConstroemDefaults, trintaECincoQueConstroemSchema } from "./MotionTrintaECincoQueConstroem";
import { MotionALigaDoProjetoNovo, aLigaDoProjetoNovoDefaults, aLigaDoProjetoNovoSchema } from "./MotionALigaDoProjetoNovo";
import { MotionOCanalGuardaAEvolucao, oCanalGuardaAEvolucaoDefaults, oCanalGuardaAEvolucaoSchema } from "./MotionOCanalGuardaAEvolucao";
import { MotionODesvioDaParadinha, desvioDaParadinhaDefaults, desvioDaParadinhaSchema } from "./MotionODesvioDaParadinha";
import { MotionOEixoDaOrigem, oEixoDaOrigemDefaults, oEixoDaOrigemSchema } from "./MotionOEixoDaOrigem";
import { ProvaCaixaCRM, provaCaixaCRMDefaults, provaCaixaCRMSchema } from "./MotionCrmNaBancada";
import { MotionCrmNaBancada, crmNaBancadaDefaults, crmNaBancadaSchema } from "./MotionCrmNaBancada";
import { ProvaRadarDeRisco, provaRadarDefaults, provaRadarSchema } from "./MotionRadarDeRisco";
import { MotionRadarDeRisco, radarDeRiscoDefaults, radarDeRiscoSchema } from "./MotionRadarDeRisco";
import { MotionAManivelaDoRamoSeparado, aManivelaDoRamoSeparadoDefaults, aManivelaDoRamoSeparadoSchema } from "./MotionAManivelaDoRamoSeparado";
import { MotionCtaFinalLikeInscreve, ctaFinalLikeInscreveDefaults, ctaFinalLikeInscreveSchema } from "./MotionCtaFinalLikeInscreve";
import { MotionNomeQueViraEndereco, nomeQueViraEnderecoDefaults, nomeQueViraEnderecoSchema } from "./MotionNomeQueViraEndereco";
import { MotionEtiquetaNovaEmMadeiraParada, etiquetaNovaEmMadeiraParadaDefaults, etiquetaNovaEmMadeiraParadaSchema } from "./MotionEtiquetaNovaEmMadeiraParada";
import { MotionOPrVoltaInteiro, oPrVoltaInteiroDefaults, oPrVoltaInteiroSchema } from "./MotionOPrVoltaInteiro";
import { MotionMaquinaFicaCheia, maquinaFicaCheiaDefaults, maquinaFicaCheiaSchema } from "./MotionMaquinaFicaCheia";
import { MotionCamadaDeBotoes, camadaDeBotoesDefaults, camadaDeBotoesSchema } from "./MotionCamadaDeBotoes";
import { MotionBlocoFechaCheio, blocoFechaCheioDefaults, blocoFechaCheioSchema } from "./MotionBlocoFechaCheio";
import { MotionOrdemPorTexto, ordemPorTextoDefaults, ordemPorTextoSchema } from "./MotionOrdemPorTexto";
import { MotionSenhaAsCegas, senhaAsCegasDefaults, senhaAsCegasSchema } from "./MotionSenhaAsCegas";
import { MotionBlocoVaiSerGasto, blocoVaiSerGastoDefaults, blocoVaiSerGastoSchema } from "./MotionBlocoVaiSerGasto";
import { MotionFechaduraDoComando, fechaduraDoComandoDefaults, fechaduraDoComandoSchema } from "./MotionFechaduraDoComando";
import { MotionCopaDelaVaiMaisLonge, copaDelaVaiMaisLongeDefaults, copaDelaVaiMaisLongeSchema } from "./MotionCopaDelaVaiMaisLonge";
import { MotionCopiaComFioVivo, copiaComFioVivoDefaults, copiaComFioVivoSchema } from "./MotionCopiaComFioVivo";
import { MotionCarimboDeQuemComecou, carimboDeQuemComecouDefaults, carimboDeQuemComecouSchema } from "./MotionCarimboDeQuemComecou";
import { MotionRamoQueVolta, ramoQueVoltaDefaults, ramoQueVoltaSchema } from "./MotionRamoQueVolta";
import { MotionRamoEstranhoTravaORumo, ramoEstranhoTravaORumoDefaults, ramoEstranhoTravaORumoSchema } from "./MotionRamoEstranhoTravaORumo";
import { MotionCorrecoesTodoDia, correcoesTodoDiaDefaults, correcoesTodoDiaSchema } from "./MotionCorrecoesTodoDia";
import { MotionCreditoQueNaoDesceu, creditoQueNaoDesceuDefaults, creditoQueNaoDesceuSchema } from "./MotionCreditoQueNaoDesceu";
import { MotionTroncoEstrelasEEnxertos, troncoEstrelasEEnxertosDefaults, troncoEstrelasEEnxertosSchema } from "./MotionTroncoEstrelasEEnxertos";
import { MotionSeloMitLibera, seloMitLiberaDefaults, seloMitLiberaSchema } from "./MotionSeloMitLibera";
import { MotionTresBancadasNoTurnoDe24h, tresBancadasNoTurnoDe24hDefaults, tresBancadasNoTurnoDe24hSchema } from "./MotionTresBancadasNoTurnoDe24h";
import { MotionAAtualizacaoQueDesceSozinha, aAtualizacaoQueDesceSozinhaDefaults, aAtualizacaoQueDesceSozinhaSchema } from "./MotionAAtualizacaoQueDesceSozinha";
import { MotionOEnderecoDasContribuicoes, oEnderecoDasContribuicoesDefaults, oEnderecoDasContribuicoesSchema } from "./MotionOEnderecoDasContribuicoes";
import { MotionAMarcaQueSobrou, aMarcaQueSobrouDefaults, aMarcaQueSobrouSchema } from "./MotionAMarcaQueSobrou";
import { MotionCamadasAteOHardware, camadasAteOHardwareDefaults, camadasAteOHardwareSchema } from "./MotionCamadasAteOHardware";
import { MotionOPoderTrocaDeMao, oPoderTrocaDeMaoDefaults, oPoderTrocaDeMaoSchema } from "./MotionOPoderTrocaDeMao";
import { MotionCliqueEComandoSaoOMesmo, cliqueEComandoSaoOMesmoDefaults, cliqueEComandoSaoOMesmoSchema } from "./MotionCliqueEComandoSaoOMesmo";
import { MotionTresSistemasUmaTelinha, tresSistemasUmaTelinhaDefaults, tresSistemasUmaTelinhaSchema } from "./MotionTresSistemasUmaTelinha";
import { MotionAnoContraMes, anoContraMesDefaults, anoContraMesSchema } from "./MotionAnoContraMes";
import { MotionGanhaGanhaNoTronco, ganhaGanhaNoTroncoDefaults, ganhaGanhaNoTroncoSchema } from "./MotionGanhaGanhaNoTronco";
import { MotionMesmoRepositorio, mesmoRepositorioDefaults, mesmoRepositorioSchema } from "./MotionMesmoRepositorio";
import { MotionSemRiscoJuridico, semRiscoJuridicoDefaults, semRiscoJuridicoSchema } from "./MotionSemRiscoJuridico";
import { MotionCincoMinutosQuatroMeses, cincoMinutosQuatroMesesDefaults, cincoMinutosQuatroMesesSchema } from "./MotionCincoMinutosQuatroMeses";
import { MotionACopiaProvaOFluxo, aCopiaProvaOFluxoDefaults, aCopiaProvaOFluxoSchema } from "./MotionACopiaProvaOFluxo";
import { MotionParaquedasNoCanal, paraquedasNoCanalDefaults, paraquedasNoCanalSchema } from "./MotionParaquedasNoCanal";
import { MotionFofocaEValorNoMesmoVidro, fofocaEValorNoMesmoVidroDefaults, fofocaEValorNoMesmoVidroSchema } from "./MotionFofocaEValorNoMesmoVidro";
import { MotionOVaoDaSenhaFecha, oVaoDaSenhaFechaDefaults, oVaoDaSenhaFechaSchema } from "./MotionOVaoDaSenhaFecha";
import { MotionDuasChavesDoisPesos, duasChavesDoisPesosDefaults, duasChavesDoisPesosSchema } from "./MotionDuasChavesDoisPesos";
import { MotionOsVizinhosDaLaje, osVizinhosDaLajeDefaults, osVizinhosDaLajeSchema } from "./MotionOsVizinhosDaLaje";
import { MotionOQueTemAtrasDaTelinha, oQueTemAtrasDaTelinhaDefaults, oQueTemAtrasDaTelinhaSchema } from "./MotionOQueTemAtrasDaTelinha";
import { MotionPlacaDoDominio, placaDoDominioDefaults, placaDoDominioSchema } from "./MotionPlacaDoDominio";
import { MotionAreasQueNasceramDepois, areasQueNasceramDepoisDefaults, areasQueNasceramDepoisSchema } from "./MotionAreasQueNasceramDepois";
import { MotionAMoedaSoPousaNoAceso, aMoedaSoPousaNoAcesoDefaults, aMoedaSoPousaNoAcesoSchema } from "./MotionAMoedaSoPousaNoAceso";
import { MotionDuasHipotesesUmCredito, duasHipotesesUmCreditoDefaults, duasHipotesesUmCreditoSchema } from "./MotionDuasHipotesesUmCredito";
import { MotionChatSemMiolo, chatSemMioloDefaults, chatSemMioloSchema } from "./MotionChatSemMiolo";
import { MotionChaveMestra, chaveMestraDefaults, chaveMestraSchema } from "./MotionChaveMestra";
import { MotionPedagioDoCaminhoFacil, pedagioDoCaminhoFacilDefaults, pedagioDoCaminhoFacilSchema } from "./MotionPedagioDoCaminhoFacil";
import { MotionMaquinaQueVoceAluga, maquinaQueVoceAlugaDefaults, maquinaQueVoceAlugaSchema } from "./MotionMaquinaQueVoceAluga";
import { MotionORegistroDoSistema, oRegistroDoSistemaDefaults, oRegistroDoSistemaSchema } from "./MotionORegistroDoSistema";
import { MotionOBlocoDeNotasNasce, oBlocoDeNotasNasceDefaults, oBlocoDeNotasNasceSchema } from "./MotionOBlocoDeNotasNasce";
import { MotionZipViraComando, zipViraComandoDefaults, zipViraComandoSchema } from "./MotionZipViraComando";
import { MotionADuasReguasDaRam, aDuasReguasDaRamDefaults, aDuasReguasDaRamSchema } from "./MotionADuasReguasDaRam";
import { MotionAMaquinaSeMontaSozinha, aMaquinaSeMontaSozinhaDefaults, aMaquinaSeMontaSozinhaSchema } from "./MotionAMaquinaSeMontaSozinha";
import { MotionZipNaoSobeComando, zipNaoSobeComandoDefaults, zipNaoSobeComandoSchema } from "./MotionZipNaoSobeComando";
import { MotionQuemCarregaOSistema, quemCarregaOSistemaDefaults, quemCarregaOSistemaSchema } from "./MotionQuemCarregaOSistema";
import { MotionLinkSemMateria, motionLinkSemMateriaDefaults, motionLinkSemMateriaSchema } from "./MotionLinkSemMateria";
import { MotionTresCamadasViramPrompt, tresCamadasViramPromptDefaults, tresCamadasViramPromptSchema } from "./MotionTresCamadasViramPrompt";
import { MotionContinuaDaqui, continuaDaquiDefaults, continuaDaquiSchema } from "./MotionContinuaDaqui";
import { MotionVidro, vidroDefaults, vidroSchema } from "./MotionVidro";
import { MotionNumerosDosCorretores, numerosDosCorretoresDefaults, numerosDosCorretoresSchema } from "./MotionNumerosDosCorretores";
import { MotionSistemaRespiraComHumano, sistemaRespiraComHumanoDefaults, sistemaRespiraComHumanoSchema } from "./MotionSistemaRespiraComHumano";
import { MotionMarcaQueChegou, motionMarcaQueChegouDefaults, motionMarcaQueChegouSchema } from "./MotionMarcaQueChegou";
import { MotionSemRespostaViraCliente, semRespostaViraClienteDefaults, semRespostaViraClienteSchema } from "./MotionSemRespostaViraCliente";
import { MotionVigiliaSemMarca, motionVigiliaSemMarcaDefaults, motionVigiliaSemMarcaSchema } from "./MotionVigiliaSemMarca";
import { MotionSimulaOSumico, simulaOSumicoDefaults, simulaOSumicoSchema } from "./MotionSimulaOSumico";
import { MotionAssuntoQueNaoFecha, assuntoQueNaoFechaDefaults, assuntoQueNaoFechaSchema } from "./MotionAssuntoQueNaoFecha";
import { MotionAssuntoNovoNaoPuxaOVelho, assuntoNovoNaoPuxaOVelhoDefaults, assuntoNovoNaoPuxaOVelhoSchema } from "./MotionAssuntoNovoNaoPuxaOVelho";
import { MotionDuasTrilhasEAMaquina, duasTrilhasEAMaquinaDefaults, duasTrilhasEAMaquinaSchema } from "./MotionDuasTrilhasEAMaquina";
import { MotionVarreduraNasTresBaias, motionVarreduraNasTresBaiasDefaults, motionVarreduraNasTresBaiasSchema } from "./MotionVarreduraNasTresBaias";
import { MotionAIaVoltaSozinha, aIaVoltaSozinhaDefaults, aIaVoltaSozinhaSchema } from "./MotionAIaVoltaSozinha";
import { MotionNucleoGanhaBracos, nucleoGanhaBracosDefaults, nucleoGanhaBracosSchema } from "./MotionNucleoGanhaBracos";
import { MotionUmCliqueApagaOComando, umCliqueApagaOComandoDefaults, umCliqueApagaOComandoSchema } from "./MotionUmCliqueApagaOComando";
import { MotionDesvioParaOAtendente, desvioParaOAtendenteDefaults, desvioParaOAtendenteSchema } from "./MotionDesvioParaOAtendente";
import { MotionPlanoDesmorona, planoDesmoronaDefaults, planoDesmoronaSchema } from "./MotionPlanoDesmorona";
import { MotionBlocoDespejaNaIA, blocoDespejaNaIaDefaults, blocoDespejaNaIaSchema } from "./MotionBlocoDespejaNaIA";
import { MotionSlotDaFrente, slotDaFrenteDefaults, slotDaFrenteSchema } from "./MotionSlotDaFrente";
import { MotionOBancoEhSeu, oBancoEhSeuDefaults, oBancoEhSeuSchema } from "./MotionOBancoEhSeu";
import { MotionIaDesceNaVps, iaDesceNaVpsDefaults, iaDesceNaVpsSchema } from "./MotionIaDesceNaVps";
import { MotionAcendeDoOutroLado, acendeDoOutroLadoDefaults, acendeDoOutroLadoSchema } from "./MotionAcendeDoOutroLado";
import { MotionNomeNaMaquina, nomeNaMaquinaDefaults, nomeNaMaquinaSchema } from "./MotionNomeNaMaquina";
import { MotionTelinhaComOGpt6Dentro, telinhaComOGpt6DentroDefaults, telinhaComOGpt6DentroSchema } from "./MotionTelinhaComOGpt6Dentro";
import { MotionUsarVenderContribuir, motionUsarVenderContribuirDefaults, motionUsarVenderContribuirSchema } from "./MotionUsarVenderContribuir";
import { MotionALajeTravaAQueda, aLajeTravaAQuedaDefaults, aLajeTravaAQuedaSchema } from "./MotionALajeTravaAQueda";
import { MotionEnquantoOCodexTrabalha, enquantoOCodexTrabalhaDefaults, enquantoOCodexTrabalhaSchema } from "./MotionEnquantoOCodexTrabalha";
import { MotionCircuitoCortadoNoVao, circuitoCortadoNoVaoDefaults, circuitoCortadoNoVaoSchema } from "./MotionCircuitoCortadoNoVao";
import { MotionSubAgentesNoHarness, motionSubAgentesNoHarnessDefaults, motionSubAgentesNoHarnessSchema } from "./MotionSubAgentesNoHarness";
import { MotionCadeiraVaziaSemRegistro, motionCadeiraVaziaSemRegistroDefaults, motionCadeiraVaziaSemRegistroSchema } from "./MotionCadeiraVaziaSemRegistro";
import { MotionTestaSemOCabo, testaSemOCaboDefaults, testaSemOCaboSchema } from "./MotionTestaSemOCabo";
import { MotionMedeEConserta, medeEConsertaDefaults, medeEConsertaSchema } from "./MotionMedeEConserta";
import { MotionMemoriaPuxaDoBanco, memoriaPuxaDoBancoDefaults, memoriaPuxaDoBancoSchema } from "./MotionMemoriaPuxaDoBanco";
import { MotionBaiasQueFecham, motionBaiasQueFechamDefaults, motionBaiasQueFechamSchema } from "./MotionBaiasQueFecham";
import { MotionRespondedorViraCorpo, respondedorViraCorpoDefaults, respondedorViraCorpoSchema } from "./MotionRespondedorViraCorpo";
import { MotionRespondeMasNaoExecuta, respondeMasNaoExecutaDefaults, respondeMasNaoExecutaSchema } from "./MotionRespondeMasNaoExecuta";
import { MotionConscienciaDasFerramentas, motionConscienciaDasFerramentasDefaults, motionConscienciaDasFerramentasSchema } from "./MotionConscienciaDasFerramentas";
import { MotionTresCoisasQueVoceLeva, tresCoisasQueVoceLevaDefaults, tresCoisasQueVoceLevaSchema } from "./MotionTresCoisasQueVoceLeva";
import { MotionOChassiIntercepta, oChassiInterceptaDefaults, oChassiInterceptaSchema } from "./MotionOChassiIntercepta";
import { MotionSeteCentosECeo, seteCentosECeoDefaults, seteCentosECeoSchema } from "./MotionSeteCentosECeo";
import { MotionUmaContaTresOrganizacoes, motionUmaContaTresOrganizacoesDefaults, motionUmaContaTresOrganizacoesSchema } from "./MotionUmaContaTresOrganizacoes";
import { MotionBecoDoSuporte, becoDoSuporteDefaults, becoDoSuporteSchema } from "./MotionBecoDoSuporte";
import { MotionBoomDe2024, motionBoomDe2024Defaults, motionBoomDe2024Schema } from "./MotionBoomDe2024";
import { MotionTarja, tarjaDefaults, tarjaSchema } from "./MotionTarja";
import { MotionEntregaAoExecutor, motionEntregaAoExecutorDefaults, motionEntregaAoExecutorSchema } from "./MotionEntregaAoExecutor";
import { MotionPeneiraDosPedidos, motionPeneiraDosPedidosDefaults, motionPeneiraDosPedidosSchema } from "./MotionPeneiraDosPedidos";
import { MotionOPlanoNoTravao, oPlanoNoTravaoDefaults, oPlanoNoTravaoSchema } from "./MotionOPlanoNoTravao";
import { MotionCorpoQueJaVinha, motionCorpoQueJaVinhaDefaults, motionCorpoQueJaVinhaSchema } from "./MotionCorpoQueJaVinha";
import { MotionFeixeVira, feixeViraDefaults, feixeViraSchema } from "./MotionFeixeVira";
import { MotionChassiSeNomeia, motionChassiSeNomeiaDefaults, motionChassiSeNomeiaSchema } from "./MotionChassiSeNomeia";
import { MotionPedidoViraPeca, motionPedidoViraPecaDefaults, motionPedidoViraPecaSchema } from "./MotionPedidoViraPeca";
import { MotionNovoNoCanal, novoNoCanalDefaults, novoNoCanalSchema } from "./MotionNovoNoCanal";
import { MotionTresSaidasDuasIguais, tresSaidasDuasIguaisDefaults, tresSaidasDuasIguaisSchema } from "./MotionTresSaidasDuasIguais";
import { MotionCaixaDoAtendente, caixaDoAtendenteDefaults, caixaDoAtendenteSchema } from "./MotionCaixaDoAtendente";
import { MotionSistemaVivoBatimento, motionSistemaVivoBatimentoDefaults, motionSistemaVivoBatimentoSchema } from "./MotionSistemaVivoBatimento";
import { MotionJanelaDoAgendamento, janelaDoAgendamentoDefaults, janelaDoAgendamentoSchema } from "./MotionJanelaDoAgendamento";
import { MotionOComandoFicaNoAudio, oComandoFicaNoAudioDefaults, oComandoFicaNoAudioSchema } from "./MotionOComandoFicaNoAudio";
import { MotionReclamacaoGanhaMassa, motionReclamacaoGanhaMassaDefaults, motionReclamacaoGanhaMassaSchema } from "./MotionReclamacaoGanhaMassa";
import { MotionBancoSendoErguido, bancoSendoErguidoDefaults, bancoSendoErguidoSchema } from "./MotionBancoSendoErguido";
import { MotionDoisPrecosDoLink, doisPrecosDoLinkDefaults, doisPrecosDoLinkSchema } from "./MotionDoisPrecosDoLink";
import { MotionUmaPassagemDeCadaVez, umaPassagemDeCadaVezDefaults, umaPassagemDeCadaVezSchema } from "./MotionUmaPassagemDeCadaVez";
import { MotionVibeCodingRedefinido, vibeCodingRedefinidoDefaults, vibeCodingRedefinidoSchema } from "./MotionVibeCodingRedefinido";
import { MotionDockerEmpacota, dockerEmpacotaDefaults, dockerEmpacotaSchema } from "./MotionDockerEmpacota";
import { MotionVpsPoeNoAr, vpsPoeNoArDefaults, vpsPoeNoArSchema } from "./MotionVpsPoeNoAr";
import { MotionInscreverSino, inscreverSinoDefaults, inscreverSinoSchema } from "./MotionInscreverSino";
import { MotionAtendeEGere, atendeEGereDefaults, atendeEGereSchema } from "./MotionAtendeEGere";
import { MotionAgenteTrabalhaEnquanto, agenteTrabalhaDefaults, agenteTrabalhaSchema } from "./MotionAgenteTrabalhaEnquanto";
import { MotionPauseEVoltaAoInicio, pauseEVoltaAoInicioDefaults, pauseEVoltaAoInicioSchema } from "./MotionPauseEVoltaAoInicio";
import { MotionBaseDaConsciencia, baseDaConscienciaDefaults, baseDaConscienciaSchema } from "./MotionBaseDaConsciencia";
import { MotionTerminaisConversam, terminaisConversamDefaults, terminaisConversamSchema } from "./MotionTerminaisConversam";
import { MotionAIaEditaEsteVideo, aiaEditaEsteVideoDefaults, aiaEditaEsteVideoSchema } from "./MotionAIaEditaEsteVideo";
import { MotionGabaritoNasce, gabaritoNasceDefaults, gabaritoNasceSchema } from "./MotionGabaritoNasce";
import { MotionOQueOAbertoPermite, oQueOAbertoPermiteDefaults, oQueOAbertoPermiteSchema } from "./MotionOQueOAbertoPermite";
import { MotionCaiNaAgenda, caiNaAgendaDefaults, caiNaAgendaSchema } from "./MotionCaiNaAgenda";
import { MotionGabaritoEsperado, gabaritoEsperadoDefaults, gabaritoEsperadoSchema } from "./MotionGabaritoEsperado";
import { MotionPromptViraRoteiro, promptViraRoteiroDefaults, promptViraRoteiroSchema } from "./MotionPromptViraRoteiro";
import { MotionAgendaSemJornada, agendaSemJornadaDefaults, agendaSemJornadaSchema } from "./MotionAgendaSemJornada";
import { MotionEventoVaiAoCalendario, eventoVaiAoCalendarioDefaults, eventoVaiAoCalendarioSchema } from "./MotionEventoVaiAoCalendario";
import { MotionFechouSozinho, fechouSozinhoDefaults, fechouSozinhoSchema } from "./MotionFechouSozinho";
import { MotionAgoraVoceEUmHacker, agoraVoceEUmHackerDefaults, agoraVoceEUmHackerSchema } from "./MotionAgoraVoceEUmHacker";
import { MotionBotoesViramMente, botoesViramMenteDefaults, botoesViramMenteSchema } from "./MotionBotoesViramMente";
import { MotionCaminhoDaAna, caminhoDaAnaDefaults, caminhoDaAnaSchema } from "./MotionCaminhoDaAna";
import { MotionDuasPortasDoNumero, duasPortasDoNumeroDefaults, duasPortasDoNumeroSchema } from "./MotionDuasPortasDoNumero";
import { MotionBotaoNoMaximo, botaoNoMaximoDefaults, botaoNoMaximoSchema } from "./MotionBotaoNoMaximo";
import { MotionNocaoDeTempo, nocaoDeTempoDefaults, nocaoDeTempoSchema } from "./MotionNocaoDeTempo";
import { MotionCarteiroDoSistema, carteiroDoSistemaDefaults, carteiroDoSistemaSchema } from "./MotionCarteiroDoSistema";
import { MotionConversaQueApaga, conversaQueApagaDefaults, conversaQueApagaSchema } from "./MotionConversaQueApaga";
import { MotionMaquinaNoAr, maquinaNoArDefaults, maquinaNoArSchema } from "./MotionMaquinaNoAr";
import { MotionMensagemQueChega, mensagemQueChegaDefaults, mensagemQueChegaSchema } from "./MotionMensagemQueChega";
import { MotionCamaraDeRam, camaraDeRamDefaults, camaraDeRamSchema } from "./MotionCamaraDeRam";
import { MotionHackearAMaquina, hackearAMaquinaDefaults, hackearAMaquinaSchema } from "./MotionHackearAMaquina";
import { MotionQuatroFichas, quatroFichasDefaults, quatroFichasSchema } from "./MotionQuatroFichas";
import { MotionGateAntesDeExecutar, gateAntesDeExecutarDefaults, gateAntesDeExecutarSchema } from "./MotionGateAntesDeExecutar";
import { MotionGanchoDoSite, ganchoDoSiteDefaults, ganchoDoSiteSchema } from "./MotionGanchoDoSite";
import { MotionFunilDeEstagios, funilDeEstagiosDefaults, funilDeEstagiosSchema } from "./MotionFunilDeEstagios";
import { MotionCampoDeComentario, campoDeComentarioDefaults, campoDeComentarioSchema } from "./MotionCampoDeComentario";
import { MotionLimitesDoAgente, limitesDoAgenteDefaults, limitesDoAgenteSchema } from "./MotionLimitesDoAgente";
import { MotionPrsTodoDia, prsTodoDiaDefaults, prsTodoDiaSchema } from "./MotionPrsTodoDia";
import { MotionSoEscreviOPrompt, soEscreviOPromptDefaults, soEscreviOPromptSchema } from "./MotionSoEscreviOPrompt";
import { MotionNenhumReal, nenhumRealDefaults, nenhumRealSchema } from "./MotionNenhumReal";
import { MotionArrobaVira40, arrobaVira40Defaults, arrobaVira40Schema } from "./MotionArrobaVira40";
import { MotionEsteiraDoInstalador, esteiraInstaladorDefaults, esteiraInstaladorSchema } from "./MotionEsteiraDoInstalador";
import { MotionReguaDoEsperado, reguaDoEsperadoDefaults, reguaDoEsperadoSchema } from "./MotionReguaDoEsperado";
import { MotionMesmoCodigoCopiasIsoladas, mesmoCodigoDefaults, mesmoCodigoSchema } from "./MotionMesmoCodigoCopiasIsoladas";
import { MotionDoisCaminhos, doisCaminhosDefaults, doisCaminhosSchema } from "./MotionDoisCaminhos";
import { MotionTopologiaDaVps, topologiaDaVpsDefaults, topologiaDaVpsSchema } from "./MotionTopologiaDaVps";
import { MotionPortaDaVps, portaDaVpsDefaults, portaDaVpsSchema } from "./MotionPortaDaVps";
import { MotionTimeConstroiTime, timeConstroiTimeDefaults, timeConstroiTimeSchema } from "./MotionTimeConstroiTime";
import { MotionRegistroA, registroADefaults, registroASchema } from "./MotionRegistroA";
import { MotionP2Melhorias, p2MelhoriasDefaults, p2MelhoriasSchema } from "./MotionP2Melhorias";
import { MotionP2TimeFechado, p2TimeFechadoDefaults, p2TimeFechadoSchema } from "./MotionP2TimeFechado";
import { MotionP2OuvidoFechado, p2OuvidoFechadoDefaults, p2OuvidoFechadoSchema } from "./MotionP2OuvidoFechado";
import { MotionP2ComentaELike, comentaELikeDefaults, comentaELikeSchema } from "./MotionP2ComentaELike";
import { MotionP2VaoNaVitrine, p2VaoNaVitrineDefaults, p2VaoNaVitrineSchema } from "./MotionP2VaoNaVitrine";
import { MotionP2DuasSaidas, p2DuasSaidasDefaults, p2DuasSaidasSchema } from "./MotionP2DuasSaidas";
import { MotionP2AgentesLaDentro, p2AgentesLaDentroDefaults, p2AgentesLaDentroSchema } from "./MotionP2AgentesLaDentro";
import { MotionP2EstoqueDesce, p2EstoqueDesceDefaults, p2EstoqueDesceSchema } from "./MotionP2EstoqueDesce";
import { MotionP2AcervoDoSeuNegocio, acervoDoSeuNegocioDefaults, acervoDoSeuNegocioSchema } from "./MotionP2AcervoDoSeuNegocio";
import { MotionP2PecaEncaixa, p2PecaEncaixaDefaults, p2PecaEncaixaSchema } from "./MotionP2PecaEncaixa";
import { MotionP2RoteadorAcerta, p2RoteadorAcertaDefaults, p2RoteadorAcertaSchema } from "./MotionP2RoteadorAcerta";
import { MotionPrimeiraChave, primeiraChaveDefaults, primeiraChaveSchema } from "./MotionPrimeiraChave";
import { MotionRemetenteComSeuDominio, remetenteComSeuDominioDefaults, remetenteComSeuDominioSchema } from "./MotionRemetenteComSeuDominio";
import { MotionTrioDaLoja, trioDaLojaDefaults, trioDaLojaSchema } from "./MotionTrioDaLoja";
import { MotionServidorDeEmailSeu, servidorDeEmailSeuDefaults, servidorDeEmailSeuSchema } from "./MotionServidorDeEmailSeu";
import { MotionDesenhoDoTime, desenhoDoTimeDefaults, desenhoDoTimeSchema } from "./MotionDesenhoDoTime";
import { MotionVitrineImportados, vitrineImportadosDefaults, vitrineImportadosSchema } from "./MotionVitrineImportados";
import { MotionBuracoNoChassi, buracoNoChassiDefaults, buracoNoChassiSchema } from "./MotionBuracoNoChassi";
import { MotionVarreOSistema, varreOSistemaDefaults, varreOSistemaSchema } from "./MotionVarreOSistema";
import { MotionLojaSoterradaDeAtendimento, lojaSoterradaDeAtendimentoDefaults, lojaSoterradaDeAtendimentoSchema } from "./MotionLojaSoterradaDeAtendimento";
import { MotionChassiSeConfigura, chassiSeConfiguraDefaults, chassiSeConfiguraSchema } from "./MotionChassiSeConfigura";
import { MotionDuasCalhasDoComercial, duasCalhasDoComercialDefaults, duasCalhasDoComercialSchema } from "./MotionDuasCalhasDoComercial";
import { MotionSetorEmMovimento, setorEmMovimentoDefaults, setorEmMovimentoSchema } from "./MotionSetorEmMovimento";
import { MotionCorrenteEntraNaLoja, correnteEntraNaLojaDefaults, correnteEntraNaLojaSchema } from "./MotionCorrenteEntraNaLoja";
import { MotionComercialViraDoAvesso, comercialViraDoAvessoDefaults, comercialViraDoAvessoSchema } from "./MotionComercialViraDoAvesso";
import { MotionQuemSeLigaNaLoja, quemSeLigaNaLojaDefaults, quemSeLigaNaLojaSchema } from "./MotionQuemSeLigaNaLoja";
import { MotionEscaladaDoEscopo, escaladaDoEscopoDefaults, escaladaDoEscopoSchema } from "./MotionEscaladaDoEscopo";
import { MotionSistemaPousaNaLoja, sistemaPousaNaLojaDefaults, sistemaPousaNaLojaSchema } from "./MotionSistemaPousaNaLoja";
import { MotionOQueVemPresoNoAluguel, oQueVemPresoNoAluguelDefaults, oQueVemPresoNoAluguelSchema } from "./MotionOQueVemPresoNoAluguel";
import { MotionSenhaVoltaPeloEmail, senhaVoltaPeloEmailDefaults, senhaVoltaPeloEmailSchema } from "./MotionSenhaVoltaPeloEmail";
import { MotionPastaNasceDoOutroLado, pastaNasceDoOutroLadoDefaults, pastaNasceDoOutroLadoSchema } from "./MotionPastaNasceDoOutroLado";
import { MotionMoramNaMesmaVps, moramNaMesmaVpsDefaults, moramNaMesmaVpsSchema } from "./MotionMoramNaMesmaVps";
import { MotionVpsDePe, vpsDePeDefaults, vpsDePeSchema } from "./MotionVpsDePe";
import { MotionEstruturaDeOutraPessoa, estruturaDeOutraPessoaDefaults, estruturaDeOutraPessoaSchema } from "./MotionEstruturaDeOutraPessoa";
import { MotionDadoFantasma, dadoFantasmaDefaults, dadoFantasmaSchema } from "./MotionDadoFantasma";
import { MotionCarrinhoParado, carrinhoParadoDefaults, carrinhoParadoSchema } from "./MotionCarrinhoParado";
import { MotionNegocioEsfria, negocioEsfriaDefaults, negocioEsfriaSchema } from "./MotionNegocioEsfria";
import { MotionPedidoDuzentasCanecas, pedidoDuzentasCanecasDefaults, pedidoDuzentasCanecasSchema } from "./MotionPedidoDuzentasCanecas";
import { MotionAntesDeAvancar, antesDeAvancarDefaults, antesDeAvancarSchema } from "./MotionAntesDeAvancar";
import { MotionIaMoraNaMaquina, iaMoraNaMaquinaDefaults, iaMoraNaMaquinaSchema } from "./MotionIaMoraNaMaquina";
import { MotionBancoAssentaNaMaquina, bancoAssentaNaMaquinaDefaults, bancoAssentaNaMaquinaSchema } from "./MotionBancoAssentaNaMaquina";
import { MotionMalhaSemCentro, malhaSemCentroDefaults, malhaSemCentroSchema } from "./MotionMalhaSemCentro";
import { MotionRelogioQueAtende, relogioQueAtendeDefaults, relogioQueAtendeSchema } from "./MotionRelogioQueAtende";
import { MotionCentralDeControle, centralDeControleDefaults, centralDeControleSchema } from "./MotionCentralDeControle";
import { MotionQuatroVerbosBatem, quatroVerbosBatemDefaults, quatroVerbosBatemSchema } from "./MotionQuatroVerbosBatem";
import { MotionQuatroVerbos, quatroVerbosDefaults, quatroVerbosSchema } from "./MotionQuatroVerbos";
import { MotionGavetaDaDescricao, gavetaDaDescricaoDefaults, gavetaDaDescricaoSchema } from "./MotionGavetaDaDescricao";
import { MotionAntesDeResponder, antesDeResponderDefaults, antesDeResponderSchema } from "./MotionAntesDeResponder";
import { MotionPromessaLacrada, promessaLacradaDefaults, promessaLacradaSchema } from "./MotionPromessaLacrada";
import { MotionTriagemNaFaixa, triagemNaFaixaDefaults, triagemNaFaixaSchema } from "./MotionTriagemNaFaixa";
import { MotionGaveteiroCRM, gaveteiroCrmDefaults, gaveteiroCrmSchema } from "./MotionGaveteiroCRM";
import { MotionMaoQueSolta, maoQueSoltaDefaults, maoQueSoltaSchema } from "./MotionMaoQueSolta";
import { MotionNamoroAntesDaCompra, namoroAntesDaCompraDefaults, namoroAntesDaCompraSchema } from "./MotionNamoroAntesDaCompra";
import { MotionAntenaEBocaABoca, antenaEBocaABocaDefaults, antenaEBocaABocaSchema } from "./MotionAntenaEBocaABoca";
import { MotionMesmoSulco, mesmoSulcoDefaults, mesmoSulcoSchema } from "./MotionMesmoSulco";
import { MotionPrateleiraDeNichos, prateleiraDeNichosDefaults, prateleiraDeNichosSchema } from "./MotionPrateleiraDeNichos";
import { MotionPecasFechamCorpo, pecasFechamCorpoDefaults, pecasFechamCorpoSchema } from "./MotionPecasFechamCorpo";
import { MotionRepartePorAtendentes, repartePorAtendentesDefaults, repartePorAtendentesSchema } from "./MotionRepartePorAtendentes";
import { MotionCasoNasce, casoNasceDefaults, casoNasceSchema } from "./MotionCasoNasce";
import { MotionMaquinaOperada, maquinaOperadaDefaults, maquinaOperadaSchema } from "./MotionMaquinaOperada";
import { MotionObraDoZero, obraDoZeroDefaults, obraDoZeroSchema } from "./MotionObraDoZero";
import { MotionPecasNaMesa, pecasNaMesaDefaults, pecasNaMesaSchema } from "./MotionPecasNaMesa";
import { MotionBotaoQueFalta, botaoQueFaltaDefaults, botaoQueFaltaSchema } from "./MotionBotaoQueFalta";
import { MotionAtrasDeUmNumero, atrasDeUmNumeroDefaults, atrasDeUmNumeroSchema } from "./MotionAtrasDeUmNumero";
import { MotionTetoGravadoUltrapassado, tetoGravadoUltrapassadoDefaults, tetoGravadoUltrapassadoSchema } from "./MotionTetoGravadoUltrapassado";
import { MotionInstalaNaSuaMaquina, instalaNaSuaMaquinaDefaults, instalaNaSuaMaquinaSchema } from "./MotionInstalaNaSuaMaquina";
import { MotionNomeQueVoceEscolheu, nomeQueVoceEscolheuDefaults, nomeQueVoceEscolheuSchema } from "./MotionNomeQueVoceEscolheu";
import { MotionEnderecoDaMaquina, enderecoDaMaquinaDefaults, enderecoDaMaquinaSchema } from "./MotionEnderecoDaMaquina";
import { MotionSoASuaChaveEntra, soASuaChaveEntraDefaults, soASuaChaveEntraSchema } from "./MotionSoASuaChaveEntra";
import { MotionOndeODadoMora, ondeODadoMoraDefaults, ondeODadoMoraSchema } from "./MotionOndeODadoMora";
import { MotionQuemEscreveOAgente, quemEscreveOAgenteDefaults, quemEscreveOAgenteSchema } from "./MotionQuemEscreveOAgente";
import { MotionPostoAssumido, postoAssumidoDefaults, postoAssumidoSchema } from "./MotionPostoAssumido";
import { MotionHorarioCapturado, horarioCapturadoDefaults, horarioCapturadoSchema } from "./MotionHorarioCapturado";
import { MotionConsoleOperado, consoleOperadoDefaults, consoleOperadoSchema } from "./MotionConsoleOperado";
import { MotionCircuitoEmperra, circuitoEmperraDefaults, circuitoEmperraSchema } from "./MotionCircuitoEmperra";
import { MotionSistemaAcelera, sistemaAceleraDefaults, sistemaAceleraSchema } from "./MotionSistemaAcelera";
import { MotionPlantaDaClinica, plantaDaClinicaDefaults, plantaDaClinicaSchema } from "./MotionPlantaDaClinica";
import { MotionMaqueteDoCaso, maqueteDoCasoDefaults, maqueteDoCasoSchema } from "./MotionMaqueteDoCaso";
import { MotionAtravessaEPaga, atravessaEPagaDefaults, atravessaEPagaSchema } from "./MotionAtravessaEPaga";
import { MotionBancadaFinaliza, bancadaFinalizaDefaults, bancadaFinalizaSchema } from "./MotionBancadaFinaliza";
import { MotionAgentePronto, agentePronoDefaults, agentePronoSchema } from "./MotionAgentePronto";
import { MotionChamaAtendente, chamaAtendenteDefaults, chamaAtendenteSchema } from "./MotionChamaAtendente";
import { MotionCadenciaSegura, cadenciaSeguraDefaults, cadenciaSeguraSchema } from "./MotionCadenciaSegura";
import { MotionEnqueteDeNicho, enqueteDeNichoDefaults, enqueteDeNichoSchema } from "./MotionEnqueteDeNicho";
import { MotionMemoriaGanhaAgenda, memoriaGanhaAgendaDefaults, memoriaGanhaAgendaSchema } from "./MotionMemoriaGanhaAgenda";
import { MotionAgenteAciona, agenteAcionaDefaults, agenteAcionaSchema } from "./MotionAgenteAciona";
import { MotionCtrlCCtrlV, ctrlCCtrlVDefaults, ctrlCCtrlVSchema } from "./MotionCtrlCCtrlV";
import { MotionTelinhaDosHackers, telinhaDosHackersDefaults, telinhaDosHackersSchema } from "./MotionTelinhaDosHackers";
import { MotionUmaVpsPorCliente, umaVpsPorClienteDefaults, umaVpsPorClienteSchema } from "./MotionUmaVpsPorCliente";
import { MotionMesmoProcessoOutroNicho, mesmoProcessoDefaults, mesmoProcessoSchema } from "./MotionMesmoProcessoOutroNicho";
import { MotionRamEngolida, ramEngolidaDefaults, ramEngolidaSchema } from "./MotionRamEngolida";
import { MotionUmEventoQuatroLivros, umEventoQuatroLivrosDefaults, umEventoQuatroLivrosSchema } from "./MotionUmEventoQuatroLivros";
import { MotionAgenteEngessado, agenteEngessadoDefaults, agenteEngessadoSchema } from "./MotionAgenteEngessado";
import { MotionPrazoQueimaSemNinguemVer, prazoQueimaDefaults, prazoQueimaSchema } from "./MotionPrazoQueimaSemNinguemVer";
import { MotionCanaisAlcancam, canaisAlcancamDefaults, canaisAlcancamSchema } from "./MotionCanaisAlcancam";
import { MotionTrocaAntesDaCompra, trocaAntesDaCompraDefaults, trocaAntesDaCompraSchema } from "./MotionTrocaAntesDaCompra";
import { MotionSistemaTresPecas, sistemaTresPecasDefaults, sistemaTresPecasSchema } from "./MotionSistemaTresPecas";
import { MotionAgendaOperada, agendaOperadaDefaults, agendaOperadaSchema } from "./MotionAgendaOperada";
import { MotionIaAssumeOPainel, iaAssumeOPainelDefaults, iaAssumeOPainelSchema } from "./MotionIaAssumeOPainel";
import { MotionEncheENaoSai, encheENaoSaiDefaults, encheENaoSaiSchema } from "./MotionEncheENaoSai";
import { MotionPainelQueNinguemAbre, painelQueNinguemAbreDefaults, painelQueNinguemAbreSchema } from "./MotionPainelQueNinguemAbre";
import { MotionFerramentaCaiSolucaoTrava, ferramentaCaiSolucaoTravaDefaults, ferramentaCaiSolucaoTravaSchema } from "./MotionFerramentaCaiSolucaoTrava";
import { MotionTimeAssumeOsPostos, timeAssumeOsPostosDefaults, timeAssumeOsPostosSchema } from "./MotionTimeAssumeOsPostos";
import { MotionCrmCedeAoOrganismo, crmCedeAoOrganismoDefaults, crmCedeAoOrganismoSchema } from "./MotionCrmCedeAoOrganismo";
import { MotionSemanaErrada, semanaErradaDefaults, semanaErradaSchema } from "./MotionSemanaErrada";
import { MotionMoedorHoras, moedorHorasDefaults, moedorHorasSchema } from "./MotionMoedorHoras";
import { MotionUltimoPorCento, ultimoPorCentoDefaults, ultimoPorCentoSchema } from "./MotionUltimoPorCento";
import { MotionReservatorioDeDados, reservatorioDeDadosDefaults, reservatorioDeDadosSchema } from "./MotionReservatorioDeDados";
import { MotionGanhaGanha, ganhaGanhaDefaults, ganhaGanhaSchema } from "./MotionGanhaGanha";
import { MotionTresAtalhosUmaTelinha, tresAtalhosUmaTelinhaDefaults, tresAtalhosUmaTelinhaSchema } from "./MotionTresAtalhosUmaTelinha";
import { MotionHarnessFecha, harnessFechaDefaults, harnessFechaSchema } from "./MotionHarnessFecha";
import { MotionPlantaBaixaDaVps, plantaBaixaDaVpsDefaults, plantaBaixaDaVpsSchema } from "./MotionPlantaBaixaDaVps";
import { MotionMassaDeRegras, massaDeRegrasDefaults, massaDeRegrasSchema } from "./MotionMassaDeRegras";
import { MotionVarreOCodigo, varreCodigoDefaults, varreCodigoSchema } from "./MotionVarreOCodigo";
import { MotionMatrizAberta, matrizAbertaDefaults, matrizAbertaSchema } from "./MotionMatrizAberta";
import { MotionRotuloEstoura, rotuloEstouraDefaults, rotuloEstouraSchema } from "./MotionRotuloEstoura";
import { MotionCadeadosArrebentam, cadeadosDefaults, cadeadosSchema } from "./MotionCadeadosArrebentam";
import { MotionPrensaDeImplementacao, prensaImplementacaoDefaults, prensaImplementacaoSchema } from "./MotionPrensaDeImplementacao";
import { MotionReguaDuracao, reguaDuracaoDefaults, reguaDuracaoSchema } from "./MotionReguaDuracao";
import { MotionDescargaDeIdeias, descargaIdeiasDefaults, descargaIdeiasSchema } from "./MotionDescargaDeIdeias";
import { MotionQuatroNumaSo, quatroNumaSoDefaults, quatroNumaSoSchema } from "./MotionQuatroNumaSo";
import { MotionTransbordaEAdensa, transbordaEAdensaDefaults, transbordaEAdensaSchema } from "./MotionTransbordaEAdensa";
import { MotionTunelAteAMaquina, tunelAteAMaquinaDefaults, tunelAteAMaquinaSchema } from "./MotionTunelAteAMaquina";
import { MotionTuboDeContexto, tuboContextoDefaults, tuboContextoSchema } from "./MotionTuboDeContexto";
import { MotionPlugaNoWhats, plugaNoWhatsDefaults, plugaNoWhatsSchema } from "./MotionPlugaNoWhats";
import { MotionAcumuladorEstrelas, acumuladorEstrelasDefaults, acumuladorEstrelasSchema } from "./MotionAcumuladorEstrelas";
import { MotionAgendaDoNegocio, agendaNegocioDefaults, agendaNegocioSchema } from "./MotionAgendaDoNegocio";
import { MotionSobeParaNuvem, sobeParaNuvemDefaults, sobeParaNuvemSchema } from "./MotionSobeParaNuvem";
import { MotionAgendaNasce, agendaNasceDefaults, agendaNasceSchema } from "./MotionAgendaNasce";
import { MotionDesproporcaoDaArena, desproporcaoArenaDefaults, desproporcaoArenaSchema } from "./MotionDesproporcaoDaArena";
import { MotionBaciaEnche, baciaEncheDefaults, baciaEncheSchema } from "./MotionBaciaEnche";
import { MotionMaquinaDeCasaCede, maquinaDeCasaCedeDefaults, maquinaDeCasaCedeSchema } from "./MotionMaquinaDeCasaCede";
import { MotionCircuitoIdaEVolta, circuitoIdaVoltaDefaults, circuitoIdaVoltaSchema } from "./MotionCircuitoIdaEVolta";
import { MotionTrilhoDeEntrega, trilhoEntregaDefaults, trilhoEntregaSchema } from "./MotionTrilhoDeEntrega";
import { MotionAcionaCanal, acionaCanalDefaults, acionaCanalSchema } from "./MotionAcionaCanal";
import { MotionMostrador24h, mostrador24hDefaults, mostrador24hSchema } from "./MotionMostrador24h";
import { MotionZiguezagueColapsa, ziguezagueColapsaDefaults, ziguezagueColapsaSchema } from "./MotionZiguezagueColapsa";
import { MotionEscadaFollowup, escadaFollowupDefaults, escadaFollowupSchema } from "./MotionEscadaFollowup";
import { MotionOrdemPreferencia, ordemPreferenciaDefaults, ordemPreferenciaSchema } from "./MotionOrdemPreferencia";
import { MotionLenteCarimbo, lenteCarimboDefaults, lenteCarimboSchema } from "./MotionLenteCarimbo";
import { MotionMedidorAteOTeto, medidorTetoDefaults, medidorTetoSchema } from "./MotionMedidorAteOTeto";
import { MotionReguaDoTempo, reguaTempoDefaults, reguaTempoSchema } from "./MotionReguaDoTempo";
import { MotionAtravessaParaVoce, atravessaDefaults, atravessaSchema } from "./MotionAtravessaParaVoce";
import { MotionBarreiraRecusa, barreiraRecusaDefaults, barreiraRecusaSchema } from "./MotionBarreiraRecusa";
import { MotionAlegacaoSemProva, alegacaoSemProvaDefaults, alegacaoSemProvaSchema } from "./MotionAlegacaoSemProva";
import { MotionEncaixaNoCorpo, encaixaNoCorpoDefaults, encaixaNoCorpoSchema } from "./MotionEncaixaNoCorpo";
import { MotionLinhaDaConversa, linhaConversaDefaults, linhaConversaSchema } from "./MotionLinhaDaConversa";
import { MotionContaDaProposta, contaDaPropostaDefaults, contaDaPropostaSchema } from "./MotionContaDaProposta";
import { MotionBotViraSistema, botViraSistemaDefaults, botViraSistemaSchema } from "./MotionBotViraSistema";
import { MotionCaixaViraMecanismo, caixaViraMecanismoDefaults, caixaViraMecanismoSchema } from "./MotionCaixaViraMecanismo";
import { MotionObjetoRacha, objetoRachaDefaults, objetoRachaSchema } from "./MotionObjetoRacha";
import { MotionCorrenteDeAtores, correnteDeAtoresDefaults, correnteDeAtoresSchema } from "./MotionCorrenteDeAtores";
import { MotionDuasVias, duasViasDefaults, duasViasSchema } from "./MotionDuasVias";
import { MotionOsSeMonta, osSeMontaDefaults, osSeMontaSchema } from "./MotionOsSeMonta";
import { MotionTroncoEmiteRamos, troncoRamosDefaults, troncoRamosSchema } from "./MotionTroncoEmiteRamos";
import { GlifoSheet, glifoSheetDefaults, glifoSheetSchema } from "./GlifoSheet";
import { MotionGrafoAgentes, grafoAgentesDefaults, grafoAgentesSchema } from "./MotionGrafoAgentes";
import { MotionOQueFaltaNaoECodigo, oQueFaltaDefaults, oQueFaltaSchema } from "./MotionOQueFaltaNaoECodigo";
import { MotionReceitaQueVolta, receitaQueVoltaDefaults, receitaQueVoltaSchema } from "./MotionReceitaQueVolta";
import { MotionCaixaLacrada, caixaLacradaDefaults, caixaLacradaSchema } from "./MotionCaixaLacrada";
import { MotionCamadaDebaixo, camadaDebaixoDefaults, camadaDebaixoSchema } from "./MotionCamadaDebaixo";
import { MotionMaquinaQueNaoDorme, maquinaQueNaoDormeDefaults, maquinaQueNaoDormeSchema } from "./MotionMaquinaQueNaoDorme";
import { MotionTurnoQueNaoFecha, turnoNaoFechaDefaults, turnoNaoFechaSchema } from "./MotionTurnoQueNaoFecha";
import { MotionCamadasEmProfundidade, camadasProfDefaults, camadasProfSchema } from "./MotionCamadasEmProfundidade";
import { MotionDuasPortas, duasPortasDefaults, duasPortasSchema } from "./MotionDuasPortas";
import { MotionManualDoFuncionario, manualFuncDefaults, manualFuncSchema } from "./MotionManualDoFuncionario";
import { MotionTrilhaDispara, trilhaDisparaDefaults, trilhaDisparaSchema } from "./MotionTrilhaDispara";
import { MotionLeadEsfria, leadEsfriaDefaults, leadEsfriaSchema } from "./MotionLeadEsfria";
import { MotionAvulsoVersusMrr, avulsoMrrDefaults, avulsoMrrSchema } from "./MotionAvulsoVersusMrr";
import { MotionAContaVemNoSeuNome, contaNomeDefaults, contaNomeSchema } from "./MotionAContaVemNoSeuNome";
import { MotionUmNumeroSo, umNumeroSoDefaults, umNumeroSoSchema } from "./MotionUmNumeroSo";
import { MotionForaDoEscopo, foraDoEscopoDefaults, foraDoEscopoSchema } from "./MotionForaDoEscopo";
import { MotionOndeVoceTrava, ondeTravaDefaults, ondeTravaSchema } from "./MotionOndeVoceTrava";
import { MotionDigiteUm, digiteUmDefaults, digiteUmSchema } from "./MotionDigiteUm";
import { MotionCalibreDoFeed, calibreFeedDefaults, calibreFeedSchema } from "./MotionCalibreDoFeed";
import { MotionPedidoVsSolda, pedidoSoldaDefaults, pedidoSoldaSchema } from "./MotionPedidoVsSolda";
import { MotionDividaDe48h, dividaDefaults, dividaSchema } from "./MotionDividaDe48h";
import { MotionCasoVolta, casoVoltaDefaults, casoVoltaSchema } from "./MotionCasoVolta";
import { MotionSeletorErra, seletorErraDefaults, seletorErraSchema } from "./MotionSeletorErra";
import { MotionSemDesfazer, semDesfazerDefaults, semDesfazerSchema } from "./MotionSemDesfazer";
import { MotionLinhaNaoPara, linhaNaoParaDefaults, linhaNaoParaSchema } from "./MotionLinhaNaoPara";
import { MotionTresTestesLacrados, tresTestesDefaults, tresTestesSchema } from "./MotionTresTestesLacrados";
import { MotionCronometro48h, cronometro48hDefaults, cronometro48hSchema } from "./MotionCronometro48h";
import { MotionAluguelArrebenta, aluguelArrebentaDefaults, aluguelArrebentaSchema } from "./MotionAluguelArrebenta";
import { MotionQuatroAmarradas, quatroAmarradasDefaults, quatroAmarradasSchema } from "./MotionQuatroAmarradas";
import { MotionMargemSalva, margemSalvaDefaults, margemSalvaSchema } from "./MotionMargemSalva";
import { MotionPlacaDaPorta, placaPortaDefaults, placaPortaSchema } from "./MotionPlacaDaPorta";
import { MotionContaDoErro, contaErroDefaults, contaErroSchema } from "./MotionContaDoErro";
import { MotionPrecoSustentado, precoSustentadoDefaults, precoSustentadoSchema } from "./MotionPrecoSustentado";
import { MotionDivisaoDeTrabalho, divisaoTrabalhoDefaults, divisaoTrabalhoSchema } from "./MotionDivisaoDeTrabalho";
import { MotionFolhaZero, folhaZeroDefaults, folhaZeroSchema } from "./MotionFolhaZero";
import { MotionLinhaDaDemo, linhaDemoDefaults, linhaDemoSchema } from "./MotionLinhaDaDemo";
import { MotionCommitCaiNaSuaCopia, commitCopiaDefaults, commitCopiaSchema } from "./MotionCommitCaiNaSuaCopia";
import { DossieCena, dossieDefaults, dossieSchema } from "./DossieCena";
import { DossieCenaFast, cenaFastDefaults, cenaFastSchema } from "./DossieCenaFast";
import { DossieSecao, secaoDefaults, secaoSchema } from "./DossieSecao";
import { DossiePilha, pilhaDefaults, pilhaSchema } from "./DossiePilha";
import { DossiePerspectiva, perspectivaDefaults, perspectivaSchema } from "./DossiePerspectiva";
import { DossieNumero, numeroDefaults, numeroSchema } from "./DossieNumero";
import { DossiePasta, pastaDefaults, pastaSchema } from "./DossiePasta";
import { DossieMemoria, memoriaDefaults, memoriaSchema } from "./DossieMemoria";
import { MotionPastaArquivos, pastaDefaults as mPastaDefaults, pastaSchema as mPastaSchema } from "./MotionPastaArquivos";
import { MotionCerebroAbsorve, cerebroDefaults, cerebroSchema } from "./MotionCerebroAbsorve";
import { MotionOPrecoDoClique, precoCliqueDefaults, precoCliqueSchema } from "./MotionOPrecoDoClique";
import { MotionNavegadorCortado, navDefaults, navSchema } from "./MotionNavegadorCortado";
import { MotionRegencia, regenciaDefaults, regenciaSchema } from "./MotionRegencia";
import { MotionCanalCresce, canalDefaults, canalSchema } from "./MotionCanalCresce";
import { MotionPainelVivo, painelDefaults, painelSchema } from "./MotionPainelVivo";
import { MotionNegocioConstroi, negocioDefaults, negocioSchema } from "./MotionNegocioConstroi";
import { MotionGrafoConhecimento, grafoDefaults, grafoSchema } from "./MotionGrafoConhecimento";
import { MotionCerebroIgnora, ignoraDefaults, ignoraSchema } from "./MotionCerebroIgnora";
import { MotionContextoTransborda, transbDefaults, transbSchema } from "./MotionContextoTransborda";
import { MotionPonteiro, ponteiroDefaults, ponteiroSchema } from "./MotionPonteiro";
import { MotionClaudeMdIrradia, irradiaDefaults, irradiaSchema } from "./MotionClaudeMdIrradia";
import { MotionSubcerebros, subcDefaults, subcSchema } from "./MotionSubcerebros";
import { MotionGrepVsRag, grepDefaults, grepSchema } from "./MotionGrepVsRag";
import { MotionChatReseta, resetDefaults, resetSchema } from "./MotionChatReseta";
import { MotionLettering, letterDefaults, letterSchema } from "./MotionLettering";
import { MotionPromessaQuebrada, promessaDefaults, promessaSchema } from "./MotionPromessaQuebrada";
import { MotionIaMaos, iaMaosDefaults, iaMaosSchema } from "./MotionIaMaos";
import { MotionAutomatizarVsResolver, autoResolveDefaults, autoResolveSchema } from "./MotionAutomatizarVsResolver";
import { MotionHandoff, handoffDefaults, handoffSchema } from "./MotionHandoff";
import { MotionJornadaCliente, jornadaDefaults, jornadaSchema } from "./MotionJornadaCliente";
import { MotionSistemaOperacional, soDefaults, soSchema } from "./MotionSistemaOperacional";
import { MotionPodioCasos, podioDefaults, podioSchema } from "./MotionPodioCasos";
import { MotionOuroEscondido, ouroDefaults, ouroSchema } from "./MotionOuroEscondido";
import { MotionIndiceStack, indiceStackDefaults, indiceStackSchema } from "./MotionIndiceStack";
import { MotionContagemTripla, contagemTriplaDefaults, contagemTriplaSchema } from "./MotionContagemTripla";
import { MotionVeredito, vereditoDefaults, vereditoSchema } from "./MotionVeredito";
import { MotionPlacarConta, placarContaDefaults, placarContaSchema } from "./MotionPlacarConta";
import { MotionAssinaturaUnica, assinaturaUnicaDefaults, assinaturaUnicaSchema } from "./MotionAssinaturaUnica";
import { MotionMetaRender, metaRenderDefaults, metaRenderSchema } from "./MotionMetaRender";
import { MotionValidade, validadeDefaults, validadeSchema } from "./MotionValidade";
import { MotionMarcaTroca, marcaTrocaDefaults, marcaTrocaSchema } from "./MotionMarcaTroca";
import { MotionTresPs, tresPsDefaults, tresPsSchema } from "./MotionTresPs";
import { MotionMotorDoisCarros, motorDoisCarrosDefaults, motorDoisCarrosSchema } from "./MotionMotorDoisCarros";
import { MotionCorridaVolante, corridaVolanteDefaults, corridaVolanteSchema } from "./MotionCorridaVolante";
import { MotionHypeVsUso, hypeVsUsoDefaults, hypeVsUsoSchema } from "./MotionHypeVsUso";
import { MotionPromessaPaga, promessaPagaDefaults, promessaPagaSchema } from "./MotionPromessaPaga";
import { MotionSoberania, soberaniaDefaults, soberaniaSchema } from "./MotionSoberania";
import { MotionCemiterio, cemiterioDefaults, cemiterioSchema } from "./MotionCemiterio";
import { MotionSistemaVivo, sistemaVivoDefaults, sistemaVivoSchema } from "./MotionSistemaVivo";
import { MotionNumero, numKinDefaults, numKinSchema } from "./MotionNumero";
import { MotionEstagiario, estagiarioDefaults, estagiarioSchema } from "./MotionEstagiario";
import { MotionRoadmap3, roadmapDefaults, roadmapSchema } from "./MotionRoadmap3";
import { MotionEsteiraMorta, esteiraDefaults, esteiraSchema } from "./MotionEsteiraMorta";
import { MotionCicloVivo, cicloVivoDefaults, cicloVivoSchema } from "./MotionCicloVivo";

import { MotionNoventaENove, noventaDefaults, noventaSchema } from "./MotionNoventaENove";
import { MotionCadenciaVolta, cadenciaDefaults, cadenciaSchema } from "./MotionCadenciaVolta";
import { MotionDesvioAngular, desvioDefaults, desvioSchema } from "./MotionDesvioAngular";
import { MotionTurnoDaNoite, turnoDefaults, turnoSchema } from "./MotionTurnoDaNoite";
import { MotionInterpreta, interpretaDefaults, interpretaSchema } from "./MotionInterpreta";
import { MotionDuelo, dueloDefaults, dueloSchema } from "./MotionDuelo";
import { MotionRelogioAcorda, relogioDefaults, relogioSchema } from "./MotionRelogioAcorda";
import { MotionPrecoDespenca, despencaDefaults, despencaSchema } from "./MotionPrecoDespenca";
import { MotionFaturaEmpilha, faturaDefaults, faturaSchema } from "./MotionFaturaEmpilha";
import { MotionOQueSobra, oQueSobraDefaults, oQueSobraSchema } from "./MotionOQueSobra";
import { MotionMotores, motoresDefaults, motoresSchema } from "./MotionMotores";
import { MotionMaestro3D, maestro3dDefaults, maestro3dSchema, calcMaestro3d } from "./MotionMaestro3D";
import { MotionRodaCarro, rodaCarroDefaults, rodaCarroSchema, calcRodaCarro } from "./MotionRodaCarro";
import { MotionAppGenerico, appGenericoDefaults, appGenericoSchema, calcAppGenerico } from "./MotionAppGenerico";
import { MotionIlhaRejeitada, ilhaDefaults, ilhaSchema, calcIlha } from "./MotionIlhaRejeitada";
import { MotionAgenteTesta, agenteTestaDefaults, agenteTestaSchema, calcAgenteTesta } from "./MotionAgenteTesta";
import { MotionReclamacoes3D, reclama3dDefaults, reclama3dSchema, calcReclama3d } from "./MotionReclamacoes3D";
import { MotionCicloDor3D, cicloDorDefaults, cicloDorSchema, calcCicloDor } from "./MotionCicloDor3D";
import { MotionSemanasQueimam, semanasDefaults, semanasSchema, calcSemanas } from "./MotionSemanasQueimam";
import { MotionAutoMelhora3D, autoMelhoraDefaults, autoMelhoraSchema, calcAutoMelhora } from "./MotionAutoMelhora3D";
import { MotionEntrega3D, entregaDefaults, entregaSchema, calcEntrega } from "./MotionEntrega3D";
import { HudCusto, hudCustoDefaults, hudCustoSchema, calcHudCusto } from "./HudCusto";
import { MotionLojaEstoque3D, lojaDefaults, lojaSchema, calcLoja } from "./MotionLojaEstoque3D";
import { MotionDiagramaFlow, diagramaDefaults, diagramaSchema } from "./MotionDiagramaFlow";
import { MotionRoteador, roteadorDefaults, roteadorSchema, calcRoteador } from "./MotionRoteador";
import { HudLista, hudListaDefaults, hudListaSchema, calcHudLista } from "./HudLista";

import { MotionDesbanca, desbancaDefaults, desbancaSchema, calcDesbanca } from "./MotionDesbanca";
import { MotionIndiceCurso, indiceDefaults, indiceSchema, calcIndice } from "./MotionIndiceCurso";
import { MotionGuardrail, guardrailDefaults, guardrailSchema, calcGuardrail } from "./MotionGuardrail";
import { MotionTrincaPapeis, trincaDefaults, trincaSchema, calcTrinca } from "./MotionTrincaPapeis";
import { MotionMargem, margemDefaults, margemSchema, calcMargem } from "./MotionMargem";

import { MotionSumiram, sumiramDefaults, sumiramSchema } from "./MotionSumiram";
import { MotionAplausoVsPosse, aplausoVsPosseDefaults, aplausoVsPosseSchema } from "./MotionAplausoVsPosse";
import { MotionPrecoDoErro, precoDoErroDefaults, precoDoErroSchema } from "./MotionPrecoDoErro";
import { MotionFaturaMorre, faturaMorreDefaults, faturaMorreSchema } from "./MotionFaturaMorre";
import { MotionMedidor, medidorDefaults, medidorSchema } from "./MotionMedidor";
import { MotionPilhaDeAulas, pilhaAulasDefaults, pilhaSchema as pilhaAulasSchema } from "./MotionPilhaDeAulas";
import { MotionPalavraChique, palavraChiqueDefaults, palavraChiqueSchema } from "./MotionPalavraChique";
import { MotionRotaSemPermissao, rotaSemPermissaoDefaults, rotaSemPermissaoSchema } from "./MotionRotaSemPermissao";
import { MotionLadoDaMesa, ladoDaMesaDefaults, ladoDaMesaSchema } from "./MotionLadoDaMesa";
import { MotionLeque, lequeDefaults, lequeSchema } from "./MotionLeque";
import { MotionCorteDoEscopo, corteDefaults, corteSchema } from "./MotionCorteDoEscopo";
import { MotionDefinicaoRiscada, definicaoDefaults, definicaoSchema } from "./MotionDefinicaoRiscada";
import { MotionCopiaHerdaOTeto, copiaTetoDefaults, copiaTetoSchema } from "./MotionCopiaHerdaOTeto";
import { MotionLeiVsConsenso, leiConsensoDefaults, leiConsensoSchema } from "./MotionLeiVsConsenso";
import { MotionCronometroDoHype, cronometroDefaults, cronometroSchema } from "./MotionCronometroDoHype";
import { MotionFerramentaSemTomada, ferramentaSemTomadaDefaults, ferramentaSemTomadaSchema } from "./MotionFerramentaSemTomada";
import { MotionFiltroDaUtilidade, filtroDaUtilidadeDefaults, filtroDaUtilidadeSchema } from "./MotionFiltroDaUtilidade";
import { MotionEnquantoIssoAlguemEntregou, enquantoIssoDefaults, enquantoIssoSchema } from "./MotionEnquantoIssoAlguemEntregou";
import { MotionFatiaDoLucro, fatiaDefaults, fatiaSchema } from "./MotionFatiaDoLucro";
import { MotionPrimeiroPrincipio, principioDefaults, principioSchema } from "./MotionPrimeiroPrincipio";
import { MotionEspiralPilares, espiralPilaresDefaults, espiralPilaresSchema } from "./MotionEspiralPilares";
import { MotionChaoDaTecnica, chaoDaTecnicaDefaults, chaoDaTecnicaSchema } from "./MotionChaoDaTecnica";
import { MotionPecasEmOrdem, pecasEmOrdemDefaults, pecasEmOrdemSchema } from "./MotionPecasEmOrdem";
import { MotionTresPerguntas, tresPerguntasDefaults, tresPerguntasSchema } from "./MotionTresPerguntas";
import { MotionSemBlocos, semBlocosDefaults, semBlocosSchema } from "./MotionSemBlocos";
import { MotionCargaNaoEntorta, cargaDefaults, cargaSchema } from "./MotionCargaNaoEntorta";
import { MotionDesceParaOAutomatico, desceDefaults, desceSchema } from "./MotionDesceParaOAutomatico";
import { MotionTerceiraColuna, terceiraDefaults, terceiraSchema } from "./MotionTerceiraColuna";
import { MotionEstoqueDeAnos, estoqueDeAnosDefaults, estoqueDeAnosSchema } from "./MotionEstoqueDeAnos";
import { MotionPainelFalsoVerde, painelFalsoVerdeDefaults, painelFalsoVerdeSchema } from "./MotionPainelFalsoVerde";
import { HudMetodoRodando, hudMetodoRodandoDefaults, hudMetodoRodandoSchema } from "./HudMetodoRodando";
import { MotionErro3Pago, erro3Defaults, erro3Schema } from "./MotionErro3Pago";
import { MotionQuartaPeca, quartaPecaDefaults, quartaPecaSchema } from "./MotionQuartaPeca";
import { MotionHoraPeloDinheiro, horaPeloDinheiroDefaults, horaPeloDinheiroSchema } from "./MotionHoraPeloDinheiro";
import { HudSeteFormas, seteFormasDefaults, seteFormasSchema } from "./HudSeteFormas";

import { MotionFreio, freioDefaults, freioSchema } from "./MotionFreio";
import { MotionPilhaQuebra, pilhaQuebraDefaults, pilhaQuebraSchema } from "./MotionPilhaQuebra";
import { MotionCamadasProtegem, camadasProtegemDefaults, camadasProtegemSchema } from "./MotionCamadasProtegem";
import { MotionDoisRelogios, doisRelogiosDefaults, doisRelogiosSchema } from "./MotionDoisRelogios";
import { MotionTerritorio, territorioDefaults, territorioSchema } from "./MotionTerritorio";
import { MotionTreze, trezeDefaults, trezeSchema } from "./MotionTreze";
import { MotionEstrelaMeta, estrelaMetaDefaults, estrelaMetaSchema } from "./MotionEstrelaMeta";

import { MotionProva, provaDefaults, provaSchema } from "./MotionProva";
import { MotionVpsInstala, vpsDefaults, vpsSchema } from "./MotionVpsInstala";
import { MotionAbrirTerminal, termDefaults, termSchema } from "./MotionAbrirTerminal";

const FPS = 30;

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition id="DossieCenaFast" component={DossieCenaFast}
        durationInFrames={105} fps={FPS} width={1920} height={1080}
        schema={cenaFastSchema} defaultProps={cenaFastDefaults} />
      <Composition id="DossieSecao" component={DossieSecao}
        durationInFrames={115} fps={FPS} width={1920} height={1080}
        schema={secaoSchema} defaultProps={secaoDefaults} />
      <Composition id="DossiePilha" component={DossiePilha}
        durationInFrames={115} fps={FPS} width={1920} height={1080}
        schema={pilhaSchema} defaultProps={pilhaDefaults} />
      <Composition id="DossiePerspectiva" component={DossiePerspectiva}
        durationInFrames={115} fps={FPS} width={1920} height={1080}
        schema={perspectivaSchema} defaultProps={perspectivaDefaults} />
      <Composition id="DossieNumero" component={DossieNumero}
        durationInFrames={105} fps={FPS} width={1920} height={1080}
        schema={numeroSchema} defaultProps={numeroDefaults} />
      <Composition id="DossiePasta" component={DossiePasta}
        durationInFrames={105} fps={FPS} width={1920} height={1080}
        schema={pastaSchema} defaultProps={pastaDefaults} />
      <Composition id="DossieMemoria" component={DossieMemoria}
        durationInFrames={memoriaDefaults.duracaoFrames} fps={FPS} width={1920} height={1080}
        schema={memoriaSchema} defaultProps={memoriaDefaults} />
      <Composition id="MotionPastaArquivos" component={MotionPastaArquivos}
        durationInFrames={130} fps={FPS} width={1920} height={1080}
        schema={mPastaSchema} defaultProps={mPastaDefaults} />
      <Composition id="MotionCerebroAbsorve" component={MotionCerebroAbsorve}
        durationInFrames={130} fps={FPS} width={1920} height={1080}
        schema={cerebroSchema} defaultProps={cerebroDefaults} />
      <Composition id="MotionNavegadorCortado" component={MotionNavegadorCortado}
        durationInFrames={110} fps={FPS} width={1920} height={1080}
        schema={navSchema} defaultProps={navDefaults} />
      <Composition id="MotionRegencia" component={MotionRegencia}
        durationInFrames={140} fps={FPS} width={1920} height={1080}
        schema={regenciaSchema} defaultProps={regenciaDefaults} />
      <Composition id="MotionCanalCresce" component={MotionCanalCresce}
        durationInFrames={125} fps={FPS} width={1920} height={1080}
        schema={canalSchema} defaultProps={canalDefaults} />
      <Composition id="MotionPainelVivo" component={MotionPainelVivo}
        durationInFrames={135} fps={FPS} width={1920} height={1080}
        schema={painelSchema} defaultProps={painelDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 135 })} />
      <Composition id="MotionNegocioConstroi" component={MotionNegocioConstroi}
        durationInFrames={140} fps={FPS} width={1920} height={1080}
        schema={negocioSchema} defaultProps={negocioDefaults} />
      <Composition id="MotionGrafoConhecimento" component={MotionGrafoConhecimento}
        durationInFrames={130} fps={FPS} width={1920} height={1080}
        schema={grafoSchema} defaultProps={grafoDefaults} />
      <Composition id="MotionCerebroIgnora" component={MotionCerebroIgnora}
        durationInFrames={120} fps={FPS} width={1920} height={1080}
        schema={ignoraSchema} defaultProps={ignoraDefaults} />
      <Composition id="MotionContextoTransborda" component={MotionContextoTransborda}
        durationInFrames={120} fps={FPS} width={1920} height={1080}
        schema={transbSchema} defaultProps={transbDefaults} />
      <Composition id="MotionPonteiro" component={MotionPonteiro}
        durationInFrames={120} fps={FPS} width={1920} height={1080}
        schema={ponteiroSchema} defaultProps={ponteiroDefaults} />
      <Composition id="MotionClaudeMdIrradia" component={MotionClaudeMdIrradia}
        durationInFrames={125} fps={FPS} width={1920} height={1080}
        schema={irradiaSchema} defaultProps={irradiaDefaults}
        calculateMetadata={({ props }: any) => ({ durationInFrames: props.durF ?? 125 })} />
      <Composition id="MotionSubcerebros" component={MotionSubcerebros}
        durationInFrames={120} fps={FPS} width={1920} height={1080}
        schema={subcSchema} defaultProps={subcDefaults} />
      <Composition id="MotionGrepVsRag" component={MotionGrepVsRag}
        durationInFrames={120} fps={FPS} width={1920} height={1080}
        schema={grepSchema} defaultProps={grepDefaults} />
      <Composition id="MotionChatReseta" component={MotionChatReseta}
        durationInFrames={110} fps={FPS} width={1920} height={1080}
        schema={resetSchema} defaultProps={resetDefaults} />
      <Composition id="MotionOPrecoDoClique" component={MotionOPrecoDoClique}
        durationInFrames={105} fps={FPS} width={1920} height={1080}
        schema={precoCliqueSchema} defaultProps={precoCliqueDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 105 })} />
      <Composition id="MotionCommitCaiNaSuaCopia" component={MotionCommitCaiNaSuaCopia}
        durationInFrames={120} fps={FPS} width={1920} height={1080}
        schema={commitCopiaSchema} defaultProps={commitCopiaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 120 })} />
      <Composition id="MotionLinhaDaDemo" component={MotionLinhaDaDemo}
        durationInFrames={66} fps={FPS} width={1920} height={1080}
        schema={linhaDemoSchema} defaultProps={linhaDemoDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 66 })} />
      <Composition id="MotionFolhaZero" component={MotionFolhaZero}
        durationInFrames={60} fps={FPS} width={1920} height={1080}
        schema={folhaZeroSchema} defaultProps={folhaZeroDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 60 })} />
      <Composition id="MotionDivisaoDeTrabalho" component={MotionDivisaoDeTrabalho}
        durationInFrames={96} fps={FPS} width={1920} height={1080}
        schema={divisaoTrabalhoSchema} defaultProps={divisaoTrabalhoDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 96 })} />
      <Composition id="MotionPrecoSustentado" component={MotionPrecoSustentado}
        durationInFrames={168} fps={FPS} width={1920} height={1080}
        schema={precoSustentadoSchema} defaultProps={precoSustentadoDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 168 })} />
      <Composition id="MotionContaDoErro" component={MotionContaDoErro}
        durationInFrames={126} fps={FPS} width={1920} height={1080}
        schema={contaErroSchema} defaultProps={contaErroDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 126 })} />
      <Composition id="MotionPlacaDaPorta" component={MotionPlacaDaPorta}
        durationInFrames={102} fps={FPS} width={1920} height={1080}
        schema={placaPortaSchema} defaultProps={placaPortaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 102 })} />
      <Composition id="MotionMargemSalva" component={MotionMargemSalva}
        durationInFrames={96} fps={FPS} width={1920} height={1080}
        schema={margemSalvaSchema} defaultProps={margemSalvaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 96 })} />
      <Composition id="MotionQuatroAmarradas" component={MotionQuatroAmarradas}
        durationInFrames={72} fps={FPS} width={1920} height={1080}
        schema={quatroAmarradasSchema} defaultProps={quatroAmarradasDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 72 })} />
      <Composition id="MotionAluguelArrebenta" component={MotionAluguelArrebenta}
        durationInFrames={66} fps={FPS} width={1920} height={1080}
        schema={aluguelArrebentaSchema} defaultProps={aluguelArrebentaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 66 })} />
      <Composition id="MotionCronometro48h" component={MotionCronometro48h}
        durationInFrames={51} fps={FPS} width={1920} height={1080}
        schema={cronometro48hSchema} defaultProps={cronometro48hDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 51 })} />
      <Composition id="MotionTresTestesLacrados" component={MotionTresTestesLacrados}
        durationInFrames={69} fps={FPS} width={1920} height={1080}
        schema={tresTestesSchema} defaultProps={tresTestesDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 69 })} />
      <Composition id="MotionLinhaNaoPara" component={MotionLinhaNaoPara}
        durationInFrames={60} fps={FPS} width={1920} height={1080}
        schema={linhaNaoParaSchema} defaultProps={linhaNaoParaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 60 })} />
      <Composition id="MotionSemDesfazer" component={MotionSemDesfazer}
        durationInFrames={90} fps={FPS} width={1920} height={1080}
        schema={semDesfazerSchema} defaultProps={semDesfazerDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 90 })} />
      <Composition id="MotionSeletorErra" component={MotionSeletorErra}
        durationInFrames={108} fps={FPS} width={1920} height={1080}
        schema={seletorErraSchema} defaultProps={seletorErraDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 108 })} />
      <Composition id="MotionCasoVolta" component={MotionCasoVolta}
        durationInFrames={96} fps={FPS} width={1920} height={1080}
        schema={casoVoltaSchema} defaultProps={casoVoltaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 96 })} />
      <Composition id="MotionDividaDe48h" component={MotionDividaDe48h}
        durationInFrames={138} fps={FPS} width={1920} height={1080}
        schema={dividaSchema} defaultProps={dividaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 138 })} />
      <Composition id="MotionPedidoVsSolda" component={MotionPedidoVsSolda}
        durationInFrames={132} fps={FPS} width={1920} height={1080}
        schema={pedidoSoldaSchema} defaultProps={pedidoSoldaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 132 })} />
      <Composition id="MotionCalibreDoFeed" component={MotionCalibreDoFeed}
        durationInFrames={132} fps={FPS} width={1920} height={1080}
        schema={calibreFeedSchema} defaultProps={calibreFeedDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 132 })} />
      <Composition id="MotionDigiteUm" component={MotionDigiteUm}
        durationInFrames={78} fps={FPS} width={1920} height={1080}
        schema={digiteUmSchema} defaultProps={digiteUmDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 78 })} />
      <Composition id="MotionOndeVoceTrava" component={MotionOndeVoceTrava}
        durationInFrames={126} fps={FPS} width={1920} height={1080}
        schema={ondeTravaSchema} defaultProps={ondeTravaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 126 })} />
      <Composition id="MotionForaDoEscopo" component={MotionForaDoEscopo}
        durationInFrames={90} fps={FPS} width={1920} height={1080}
        schema={foraDoEscopoSchema} defaultProps={foraDoEscopoDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 90 })} />
      <Composition id="MotionUmNumeroSo" component={MotionUmNumeroSo}
        durationInFrames={102} fps={FPS} width={1920} height={1080}
        schema={umNumeroSoSchema} defaultProps={umNumeroSoDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 102 })} />
      <Composition id="MotionAContaVemNoSeuNome" component={MotionAContaVemNoSeuNome}
        durationInFrames={102} fps={FPS} width={1920} height={1080}
        schema={contaNomeSchema} defaultProps={contaNomeDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 102 })} />
      <Composition id="MotionAvulsoVersusMrr" component={MotionAvulsoVersusMrr}
        durationInFrames={66} fps={FPS} width={1920} height={1080}
        schema={avulsoMrrSchema} defaultProps={avulsoMrrDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 66 })} />
      <Composition id="MotionLeadEsfria" component={MotionLeadEsfria}
        durationInFrames={78} fps={FPS} width={1920} height={1080}
        schema={leadEsfriaSchema} defaultProps={leadEsfriaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 78 })} />
      <Composition id="MotionTrilhaDispara" component={MotionTrilhaDispara}
        durationInFrames={189} fps={FPS} width={1920} height={1080}
        schema={trilhaDisparaSchema} defaultProps={trilhaDisparaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 189 })} />
      <Composition id="MotionManualDoFuncionario" component={MotionManualDoFuncionario}
        durationInFrames={102} fps={FPS} width={1920} height={1080}
        schema={manualFuncSchema} defaultProps={manualFuncDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 102 })} />
      <Composition id="MotionDuasPortas" component={MotionDuasPortas}
        durationInFrames={120} fps={FPS} width={1920} height={1080}
        schema={duasPortasSchema} defaultProps={duasPortasDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 120 })} />
      <Composition id="MotionCamadasEmProfundidade" component={MotionCamadasEmProfundidade}
        durationInFrames={93} fps={FPS} width={1920} height={1080}
        schema={camadasProfSchema} defaultProps={camadasProfDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 93 })} />
      <Composition id="MotionTurnoQueNaoFecha" component={MotionTurnoQueNaoFecha}
        durationInFrames={84} fps={FPS} width={1920} height={1080}
        schema={turnoNaoFechaSchema} defaultProps={turnoNaoFechaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 84 })} />
      <Composition id="MotionMaquinaQueNaoDorme" component={MotionMaquinaQueNaoDorme}
        durationInFrames={75} fps={FPS} width={1920} height={1080}
        schema={maquinaQueNaoDormeSchema} defaultProps={maquinaQueNaoDormeDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 75 })} />
      <Composition id="MotionCamadaDebaixo" component={MotionCamadaDebaixo}
        durationInFrames={84} fps={FPS} width={1920} height={1080}
        schema={camadaDebaixoSchema} defaultProps={camadaDebaixoDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 84 })} />
      <Composition id="MotionCaixaLacrada" component={MotionCaixaLacrada}
        durationInFrames={96} fps={FPS} width={1920} height={1080}
        schema={caixaLacradaSchema} defaultProps={caixaLacradaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 96 })} />
      <Composition id="MotionReceitaQueVolta" component={MotionReceitaQueVolta}
        durationInFrames={120} fps={FPS} width={1920} height={1080}
        schema={receitaQueVoltaSchema} defaultProps={receitaQueVoltaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 120 })} />
      <Composition id="MotionOQueFaltaNaoECodigo" component={MotionOQueFaltaNaoECodigo}
        durationInFrames={108} fps={FPS} width={1920} height={1080}
        schema={oQueFaltaSchema} defaultProps={oQueFaltaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 108 })} />
      <Composition id="MotionGrafoAgentes" component={MotionGrafoAgentes}
        durationInFrames={130} fps={FPS} width={1920} height={1080}
        schema={grafoAgentesSchema} defaultProps={grafoAgentesDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 130 })} />
      <Composition id="GlifoSheet" component={GlifoSheet}
        durationInFrames={30} fps={FPS} width={1920} height={1080}
        schema={glifoSheetSchema} defaultProps={glifoSheetDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 30 })} />
      <Composition id="MotionTroncoEmiteRamos" component={MotionTroncoEmiteRamos}
        durationInFrames={138} fps={FPS} width={1920} height={1080}
        schema={troncoRamosSchema} defaultProps={troncoRamosDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 138 })} />
      <Composition id="MotionOsSeMonta" component={MotionOsSeMonta}
        durationInFrames={207} fps={FPS} width={1920} height={1080}
        schema={osSeMontaSchema} defaultProps={osSeMontaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 207 })} />
      <Composition id="MotionDuasVias" component={MotionDuasVias}
        durationInFrames={306} fps={FPS} width={1920} height={1080}
        schema={duasViasSchema} defaultProps={duasViasDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 306 })} />
      <Composition id="MotionCorrenteDeAtores" component={MotionCorrenteDeAtores}
        durationInFrames={270} fps={FPS} width={1920} height={1080}
        schema={correnteDeAtoresSchema} defaultProps={correnteDeAtoresDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 270 })} />
      <Composition id="MotionObjetoRacha" component={MotionObjetoRacha}
        durationInFrames={125} fps={FPS} width={1920} height={1080}
        schema={objetoRachaSchema} defaultProps={objetoRachaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 125 })} />
      <Composition id="MotionCaixaViraMecanismo" component={MotionCaixaViraMecanismo}
        durationInFrames={108} fps={FPS} width={1920} height={1080}
        schema={caixaViraMecanismoSchema} defaultProps={caixaViraMecanismoDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 108 })} />
      <Composition id="MotionBotViraSistema" component={MotionBotViraSistema}
        durationInFrames={237} fps={FPS} width={1920} height={1080}
        schema={botViraSistemaSchema} defaultProps={botViraSistemaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 237 })} />
      <Composition id="MotionContaDaProposta" component={MotionContaDaProposta}
        durationInFrames={234} fps={FPS} width={1920} height={1080}
        schema={contaDaPropostaSchema} defaultProps={contaDaPropostaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 234 })} />
      <Composition id="MotionLinhaDaConversa" component={MotionLinhaDaConversa}
        durationInFrames={189} fps={FPS} width={1920} height={1080}
        schema={linhaConversaSchema} defaultProps={linhaConversaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 189 })} />
      <Composition id="MotionEncaixaNoCorpo" component={MotionEncaixaNoCorpo}
        durationInFrames={147} fps={FPS} width={1920} height={1080}
        schema={encaixaNoCorpoSchema} defaultProps={encaixaNoCorpoDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 147 })} />
      <Composition id="MotionAlegacaoSemProva" component={MotionAlegacaoSemProva}
        durationInFrames={117} fps={FPS} width={1920} height={1080}
        schema={alegacaoSemProvaSchema} defaultProps={alegacaoSemProvaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 117 })} />
      <Composition id="MotionBarreiraRecusa" component={MotionBarreiraRecusa}
        durationInFrames={135} fps={FPS} width={1920} height={1080}
        schema={barreiraRecusaSchema} defaultProps={barreiraRecusaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 135 })} />
      <Composition id="MotionAtravessaParaVoce" component={MotionAtravessaParaVoce}
        durationInFrames={78} fps={FPS} width={1920} height={1080}
        schema={atravessaSchema} defaultProps={atravessaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 78 })} />
      <Composition id="MotionReguaDoTempo" component={MotionReguaDoTempo}
        durationInFrames={120} fps={FPS} width={1920} height={1080}
        schema={reguaTempoSchema} defaultProps={reguaTempoDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 120 })} />
      <Composition id="MotionMedidorAteOTeto" component={MotionMedidorAteOTeto}
        durationInFrames={162} fps={FPS} width={1920} height={1080}
        schema={medidorTetoSchema} defaultProps={medidorTetoDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 162 })} />
      <Composition id="MotionLenteCarimbo" component={MotionLenteCarimbo}
        durationInFrames={240} fps={FPS} width={1920} height={1080}
        schema={lenteCarimboSchema} defaultProps={lenteCarimboDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 240 })} />
      <Composition id="MotionOrdemPreferencia" component={MotionOrdemPreferencia}
        durationInFrames={261} fps={FPS} width={1920} height={1080}
        schema={ordemPreferenciaSchema} defaultProps={ordemPreferenciaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 261 })} />
      <Composition id="MotionEscadaFollowup" component={MotionEscadaFollowup}
        durationInFrames={120} fps={FPS} width={1920} height={1080}
        schema={escadaFollowupSchema} defaultProps={escadaFollowupDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 120 })} />
      <Composition id="MotionZiguezagueColapsa" component={MotionZiguezagueColapsa}
        durationInFrames={132} fps={FPS} width={1920} height={1080}
        schema={ziguezagueColapsaSchema} defaultProps={ziguezagueColapsaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 132 })} />
      <Composition id="MotionMostrador24h" component={MotionMostrador24h}
        durationInFrames={138} fps={FPS} width={1920} height={1080}
        schema={mostrador24hSchema} defaultProps={mostrador24hDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 138 })} />
      <Composition id="MotionAcionaCanal" component={MotionAcionaCanal}
        durationInFrames={126} fps={FPS} width={1920} height={1080}
        schema={acionaCanalSchema} defaultProps={acionaCanalDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 126 })} />
      <Composition id="MotionTrilhoDeEntrega" component={MotionTrilhoDeEntrega}
        durationInFrames={226} fps={FPS} width={1920} height={1080}
        schema={trilhoEntregaSchema} defaultProps={trilhoEntregaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 226 })} />
      <Composition id="MotionCircuitoIdaEVolta" component={MotionCircuitoIdaEVolta}
        durationInFrames={111} fps={FPS} width={1920} height={1080}
        schema={circuitoIdaVoltaSchema} defaultProps={circuitoIdaVoltaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 111 })} />
      <Composition id="MotionMaquinaDeCasaCede" component={MotionMaquinaDeCasaCede}
        durationInFrames={186} fps={FPS} width={1920} height={1080}
        schema={maquinaDeCasaCedeSchema} defaultProps={maquinaDeCasaCedeDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 186 })} />
      <Composition id="MotionBaciaEnche" component={MotionBaciaEnche}
        durationInFrames={262} fps={FPS} width={1920} height={1080}
        schema={baciaEncheSchema} defaultProps={baciaEncheDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 262 })} />
      <Composition id="MotionDesproporcaoDaArena" component={MotionDesproporcaoDaArena}
        durationInFrames={105} fps={FPS} width={1920} height={1080}
        schema={desproporcaoArenaSchema} defaultProps={desproporcaoArenaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 105 })} />
      <Composition id="MotionAgendaNasce" component={MotionAgendaNasce}
        durationInFrames={57} fps={FPS} width={1920} height={1080}
        schema={agendaNasceSchema} defaultProps={agendaNasceDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 57 })} />
      <Composition id="MotionSobeParaNuvem" component={MotionSobeParaNuvem}
        durationInFrames={138} fps={FPS} width={1920} height={1080}
        schema={sobeParaNuvemSchema} defaultProps={sobeParaNuvemDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 138 })} />
      <Composition id="MotionAgendaDoNegocio" component={MotionAgendaDoNegocio}
        durationInFrames={110} fps={FPS} width={1920} height={1080}
        schema={agendaNegocioSchema} defaultProps={agendaNegocioDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 110 })} />
      <Composition id="MotionAcumuladorEstrelas" component={MotionAcumuladorEstrelas}
        durationInFrames={174} fps={FPS} width={1920} height={1080}
        schema={acumuladorEstrelasSchema} defaultProps={acumuladorEstrelasDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 174 })} />
      <Composition id="MotionPlugaNoWhats" component={MotionPlugaNoWhats}
        durationInFrames={51} fps={FPS} width={1920} height={1080}
        schema={plugaNoWhatsSchema} defaultProps={plugaNoWhatsDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 51 })} />
      <Composition id="MotionTuboDeContexto" component={MotionTuboDeContexto}
        durationInFrames={180} fps={FPS} width={1920} height={1080}
        schema={tuboContextoSchema} defaultProps={tuboContextoDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 180 })} />
      <Composition id="MotionTunelAteAMaquina" component={MotionTunelAteAMaquina}
        durationInFrames={153} fps={FPS} width={1920} height={1080}
        schema={tunelAteAMaquinaSchema} defaultProps={tunelAteAMaquinaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 153 })} />
      <Composition id="MotionTransbordaEAdensa" component={MotionTransbordaEAdensa}
        durationInFrames={92} fps={FPS} width={1920} height={1080}
        schema={transbordaEAdensaSchema} defaultProps={transbordaEAdensaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 92 })} />
      <Composition id="MotionQuatroNumaSo" component={MotionQuatroNumaSo}
        durationInFrames={49} fps={FPS} width={1920} height={1080}
        schema={quatroNumaSoSchema} defaultProps={quatroNumaSoDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 49 })} />
      <Composition id="MotionDescargaDeIdeias" component={MotionDescargaDeIdeias}
        durationInFrames={130} fps={FPS} width={1920} height={1080}
        schema={descargaIdeiasSchema} defaultProps={descargaIdeiasDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 130 })} />
      <Composition id="MotionReguaDuracao" component={MotionReguaDuracao}
        durationInFrames={180} fps={FPS} width={1920} height={1080}
        schema={reguaDuracaoSchema} defaultProps={reguaDuracaoDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 180 })} />
      <Composition id="MotionPrensaDeImplementacao" component={MotionPrensaDeImplementacao}
        durationInFrames={198} fps={FPS} width={1920} height={1080}
        schema={prensaImplementacaoSchema} defaultProps={prensaImplementacaoDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 198 })} />
      <Composition id="MotionCadeadosArrebentam" component={MotionCadeadosArrebentam}
        durationInFrames={84} fps={FPS} width={1920} height={1080}
        schema={cadeadosSchema} defaultProps={cadeadosDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 84 })} />
      <Composition id="MotionRotuloEstoura" component={MotionRotuloEstoura}
        durationInFrames={74} fps={FPS} width={1920} height={1080}
        schema={rotuloEstouraSchema} defaultProps={rotuloEstouraDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 74 })} />
      <Composition id="MotionMatrizAberta" component={MotionMatrizAberta}
        durationInFrames={88} fps={FPS} width={1920} height={1080}
        schema={matrizAbertaSchema} defaultProps={matrizAbertaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 88 })} />
      <Composition id="MotionVarreOCodigo" component={MotionVarreOCodigo}
        durationInFrames={87} fps={FPS} width={1920} height={1080}
        schema={varreCodigoSchema} defaultProps={varreCodigoDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 87 })} />
      <Composition id="MotionMassaDeRegras" component={MotionMassaDeRegras}
        durationInFrames={180} fps={FPS} width={1920} height={1080}
        schema={massaDeRegrasSchema} defaultProps={massaDeRegrasDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 180 })} />
      <Composition id="MotionPlantaBaixaDaVps" component={MotionPlantaBaixaDaVps}
        durationInFrames={144} fps={FPS} width={1920} height={1080}
        schema={plantaBaixaDaVpsSchema} defaultProps={plantaBaixaDaVpsDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 144 })} />
      <Composition id="MotionHarnessFecha" component={MotionHarnessFecha}
        durationInFrames={90} fps={FPS} width={1920} height={1080}
        schema={harnessFechaSchema} defaultProps={harnessFechaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 90 })} />
      <Composition id="MotionTresAtalhosUmaTelinha" component={MotionTresAtalhosUmaTelinha}
        durationInFrames={372} fps={FPS} width={1920} height={1080}
        schema={tresAtalhosUmaTelinhaSchema} defaultProps={tresAtalhosUmaTelinhaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 372 })} />
      <Composition id="MotionGanhaGanha" component={MotionGanhaGanha}
        durationInFrames={112} fps={FPS} width={1920} height={1080}
        schema={ganhaGanhaSchema} defaultProps={ganhaGanhaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 112 })} />
      <Composition id="MotionReservatorioDeDados" component={MotionReservatorioDeDados}
        durationInFrames={174} fps={FPS} width={1920} height={1080}
        schema={reservatorioDeDadosSchema} defaultProps={reservatorioDeDadosDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 174 })} />
      <Composition id="MotionUltimoPorCento" component={MotionUltimoPorCento}
        durationInFrames={144} fps={FPS} width={1920} height={1080}
        schema={ultimoPorCentoSchema} defaultProps={ultimoPorCentoDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 144 })} />
      <Composition id="MotionMoedorHoras" component={MotionMoedorHoras}
        durationInFrames={138} fps={FPS} width={1920} height={1080}
        schema={moedorHorasSchema} defaultProps={moedorHorasDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 138 })} />
      <Composition id="MotionSemanaErrada" component={MotionSemanaErrada}
        durationInFrames={108} fps={FPS} width={1920} height={1080}
        schema={semanaErradaSchema} defaultProps={semanaErradaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 108 })} />
      <Composition id="MotionLettering" component={MotionLettering}
        durationInFrames={90} fps={FPS} width={1920} height={1080}
        schema={letterSchema} defaultProps={letterDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 90 })} />
      <Composition id="MotionPromessaQuebrada" component={MotionPromessaQuebrada}
        durationInFrames={126} fps={FPS} width={1920} height={1080}
        schema={promessaSchema} defaultProps={promessaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 126 })} />
      <Composition id="MotionIaMaos" component={MotionIaMaos}
        durationInFrames={240} fps={FPS} width={1920} height={1080}
        schema={iaMaosSchema} defaultProps={iaMaosDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 240 })} />
      <Composition id="MotionAutomatizarVsResolver" component={MotionAutomatizarVsResolver}
        durationInFrames={150} fps={FPS} width={1920} height={1080}
        schema={autoResolveSchema} defaultProps={autoResolveDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 150 })} />
      <Composition id="MotionHandoff" component={MotionHandoff}
        durationInFrames={180} fps={FPS} width={1920} height={1080}
        schema={handoffSchema} defaultProps={handoffDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 180 })} />
      <Composition id="MotionJornadaCliente" component={MotionJornadaCliente}
        durationInFrames={1260} fps={FPS} width={1920} height={1080}
        schema={jornadaSchema} defaultProps={jornadaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 1260 })} />
      <Composition id="MotionSistemaOperacional" component={MotionSistemaOperacional}
        durationInFrames={240} fps={FPS} width={1920} height={1080}
        schema={soSchema} defaultProps={soDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 240 })} />
      <Composition id="MotionPodioCasos" component={MotionPodioCasos}
        durationInFrames={60} fps={FPS} width={1920} height={1080}
        schema={podioSchema} defaultProps={podioDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 60 })} />
      <Composition id="MotionOuroEscondido" component={MotionOuroEscondido}
        durationInFrames={57} fps={FPS} width={1920} height={1080}
        schema={ouroSchema} defaultProps={ouroDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 57 })} />
      <Composition id="MotionFaturaEmpilha" component={MotionFaturaEmpilha}
        durationInFrames={2100} fps={FPS} width={1920} height={1080}
        schema={faturaSchema} defaultProps={faturaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 2100 })} />
      <Composition id="MotionOQueSobra" component={MotionOQueSobra}
        durationInFrames={78} fps={FPS} width={1920} height={1080}
        schema={oQueSobraSchema} defaultProps={oQueSobraDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 78 })} />
      <Composition id="MotionIndiceStack" component={MotionIndiceStack}
        durationInFrames={40} fps={FPS} width={1920} height={1080}
        schema={indiceStackSchema} defaultProps={indiceStackDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 40 })} />
      <Composition id="MotionContagemTripla" component={MotionContagemTripla}
        durationInFrames={56} fps={FPS} width={1920} height={1080}
        schema={contagemTriplaSchema} defaultProps={contagemTriplaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 56 })} />
      <Composition id="MotionVeredito" component={MotionVeredito}
        durationInFrames={44} fps={FPS} width={1920} height={1080}
        schema={vereditoSchema} defaultProps={vereditoDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 44 })} />
      <Composition id="MotionPlacarConta" component={MotionPlacarConta}
        durationInFrames={40} fps={FPS} width={1920} height={1080}
        schema={placarContaSchema} defaultProps={placarContaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 40 })} />
      <Composition id="MotionAssinaturaUnica" component={MotionAssinaturaUnica}
        durationInFrames={68} fps={FPS} width={1920} height={1080}
        schema={assinaturaUnicaSchema} defaultProps={assinaturaUnicaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 68 })} />
      <Composition id="MotionMetaRender" component={MotionMetaRender}
        durationInFrames={108} fps={FPS} width={1920} height={1080}
        schema={metaRenderSchema} defaultProps={metaRenderDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 108 })} />
      <Composition id="MotionValidade" component={MotionValidade}
        durationInFrames={126} fps={FPS} width={1920} height={1080}
        schema={validadeSchema} defaultProps={validadeDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 126 })} />
      <Composition id="MotionMarcaTroca" component={MotionMarcaTroca}
        durationInFrames={150} fps={FPS} width={1920} height={1080}
        schema={marcaTrocaSchema} defaultProps={marcaTrocaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 150 })} />
      <Composition id="MotionTresPs" component={MotionTresPs}
        durationInFrames={120} fps={FPS} width={1920} height={1080}
        schema={tresPsSchema} defaultProps={tresPsDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 120 })} />
      <Composition id="MotionMotorDoisCarros" component={MotionMotorDoisCarros}
        durationInFrames={150} fps={FPS} width={1920} height={1080}
        schema={motorDoisCarrosSchema} defaultProps={motorDoisCarrosDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 150 })} />
      <Composition id="MotionCorridaVolante" component={MotionCorridaVolante}
        durationInFrames={200} fps={FPS} width={1920} height={1080}
        schema={corridaVolanteSchema} defaultProps={corridaVolanteDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 200 })} />
      <Composition id="MotionHypeVsUso" component={MotionHypeVsUso}
        durationInFrames={140} fps={FPS} width={1920} height={1080}
        schema={hypeVsUsoSchema} defaultProps={hypeVsUsoDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 140 })} />
      <Composition id="MotionPromessaPaga" component={MotionPromessaPaga}
        durationInFrames={120} fps={FPS} width={1920} height={1080}
        schema={promessaPagaSchema} defaultProps={promessaPagaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 120 })} />
      <Composition id="MotionSoberania" component={MotionSoberania}
        durationInFrames={140} fps={FPS} width={1920} height={1080}
        schema={soberaniaSchema} defaultProps={soberaniaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 140 })} />
      <Composition id="MotionCemiterio" component={MotionCemiterio}
        durationInFrames={84} fps={FPS} width={1920} height={1080}
        schema={cemiterioSchema} defaultProps={cemiterioDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 84 })} />
      <Composition id="MotionSistemaVivo" component={MotionSistemaVivo}
        durationInFrames={96} fps={FPS} width={1920} height={1080}
        schema={sistemaVivoSchema} defaultProps={sistemaVivoDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 96 })} />
      <Composition id="MotionVidro" component={MotionVidro}
        durationInFrames={120} fps={FPS} width={1920} height={1080}
        schema={vidroSchema} defaultProps={vidroDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 120 })} />
      <Composition id="MotionNumero" component={MotionNumero}
        durationInFrames={95} fps={FPS} width={1920} height={1080}
        schema={numKinSchema} defaultProps={numKinDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 95 })} />
      <Composition id="MotionEstagiario" component={MotionEstagiario}
        durationInFrames={110} fps={FPS} width={1920} height={1080}
        schema={estagiarioSchema} defaultProps={estagiarioDefaults} />
      <Composition id="MotionRoadmap3" component={MotionRoadmap3}
        durationInFrames={110} fps={FPS} width={1920} height={1080}
        schema={roadmapSchema} defaultProps={roadmapDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 150 })} />
      <Composition id="MotionEsteiraMorta" component={MotionEsteiraMorta}
        durationInFrames={96} fps={FPS} width={1920} height={1080}
        schema={esteiraSchema} defaultProps={esteiraDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 96 })} />
      <Composition id="MotionCicloVivo" component={MotionCicloVivo}
        durationInFrames={132} fps={FPS} width={1920} height={1080}
        schema={cicloVivoSchema} defaultProps={cicloVivoDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 132 })} />
      <Composition id="MotionNoventaENove" component={MotionNoventaENove}
        durationInFrames={102} fps={FPS} width={1920} height={1080}
        schema={noventaSchema} defaultProps={noventaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 102 })} />
      <Composition id="MotionCadenciaVolta" component={MotionCadenciaVolta}
        durationInFrames={222} fps={FPS} width={1920} height={1080}
        schema={cadenciaSchema} defaultProps={cadenciaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 222 })} />
      <Composition id="MotionDesvioAngular" component={MotionDesvioAngular}
        durationInFrames={90} fps={FPS} width={1920} height={1080}
        schema={desvioSchema} defaultProps={desvioDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 90 })} />
      <Composition id="MotionTurnoDaNoite" component={MotionTurnoDaNoite}
        durationInFrames={96} fps={FPS} width={1920} height={1080}
        schema={turnoSchema} defaultProps={turnoDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 96 })} />
      <Composition id="MotionInterpreta" component={MotionInterpreta}
        durationInFrames={78} fps={FPS} width={1920} height={1080}
        schema={interpretaSchema} defaultProps={interpretaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 78 })} />
      <Composition id="MotionDuelo" component={MotionDuelo}
        durationInFrames={72} fps={FPS} width={1920} height={1080}
        schema={dueloSchema} defaultProps={dueloDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 72 })} />
      <Composition id="MotionRelogioAcorda" component={MotionRelogioAcorda}
        durationInFrames={120} fps={FPS} width={1920} height={1080}
        schema={relogioSchema} defaultProps={relogioDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 120 })} />
      <Composition id="MotionPrecoDespenca" component={MotionPrecoDespenca}
        durationInFrames={140} fps={FPS} width={1920} height={1080}
        schema={despencaSchema} defaultProps={despencaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 140 })} />
      <Composition id="MotionMotores" component={MotionMotores}
        durationInFrames={120} fps={FPS} width={1920} height={1080}
        schema={motoresSchema} defaultProps={motoresDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 120 })} />
      <Composition id="MotionMaestro3D" component={MotionMaestro3D}
        durationInFrames={60} fps={FPS} width={1920} height={1080}
        schema={maestro3dSchema} defaultProps={maestro3dDefaults}
        calculateMetadata={calcMaestro3d} />
      <Composition id="MotionRodaCarro" component={MotionRodaCarro}
        durationInFrames={96} fps={FPS} width={1920} height={1080}
        schema={rodaCarroSchema} defaultProps={rodaCarroDefaults}
        calculateMetadata={calcRodaCarro} />
      <Composition id="MotionAppGenerico" component={MotionAppGenerico}
        durationInFrames={54} fps={FPS} width={1920} height={1080}
        schema={appGenericoSchema} defaultProps={appGenericoDefaults}
        calculateMetadata={calcAppGenerico} />
      <Composition id="MotionIlhaRejeitada" component={MotionIlhaRejeitada}
        durationInFrames={110} fps={FPS} width={1920} height={1080}
        schema={ilhaSchema} defaultProps={ilhaDefaults}
        calculateMetadata={calcIlha} />
      <Composition id="MotionAgenteTesta" component={MotionAgenteTesta}
        durationInFrames={110} fps={FPS} width={1920} height={1080}
        schema={agenteTestaSchema} defaultProps={agenteTestaDefaults}
        calculateMetadata={calcAgenteTesta} />
      <Composition id="MotionReclamacoes3D" component={MotionReclamacoes3D}
        durationInFrames={70} fps={FPS} width={1920} height={1080}
        schema={reclama3dSchema} defaultProps={reclama3dDefaults}
        calculateMetadata={calcReclama3d} />
      <Composition id="MotionCicloDor3D" component={MotionCicloDor3D}
        durationInFrames={80} fps={FPS} width={1920} height={1080}
        schema={cicloDorSchema} defaultProps={cicloDorDefaults}
        calculateMetadata={calcCicloDor} />
      <Composition id="MotionSemanasQueimam" component={MotionSemanasQueimam}
        durationInFrames={56} fps={FPS} width={1920} height={1080}
        schema={semanasSchema} defaultProps={semanasDefaults}
        calculateMetadata={calcSemanas} />
      <Composition id="MotionAutoMelhora3D" component={MotionAutoMelhora3D}
        durationInFrames={64} fps={FPS} width={1920} height={1080}
        schema={autoMelhoraSchema} defaultProps={autoMelhoraDefaults}
        calculateMetadata={calcAutoMelhora} />
      <Composition id="MotionEntrega3D" component={MotionEntrega3D}
        durationInFrames={56} fps={FPS} width={1920} height={1080}
        schema={entregaSchema} defaultProps={entregaDefaults}
        calculateMetadata={calcEntrega} />
      <Composition id="HudCusto" component={HudCusto}
        durationInFrames={1230} fps={FPS} width={1920} height={1080}
        schema={hudCustoSchema} defaultProps={hudCustoDefaults}
        calculateMetadata={calcHudCusto} />
      <Composition id="MotionLojaEstoque3D" component={MotionLojaEstoque3D}
        durationInFrames={70} fps={FPS} width={1920} height={1080}
        schema={lojaSchema} defaultProps={lojaDefaults}
        calculateMetadata={calcLoja} />
      <Composition id="MotionDiagramaFlow" component={MotionDiagramaFlow}
        durationInFrames={1300} fps={FPS} width={1920} height={1080}
        schema={diagramaSchema} defaultProps={diagramaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 1300 })} />
      <Composition id="MotionRoteador" component={MotionRoteador}
        durationInFrames={135} fps={FPS} width={1920} height={1080}
        schema={roteadorSchema} defaultProps={roteadorDefaults}
        calculateMetadata={calcRoteador} />
      <Composition id="HudLista" component={HudLista}
        durationInFrames={600} fps={FPS} width={1920} height={1080}
        schema={hudListaSchema} defaultProps={hudListaDefaults}
        calculateMetadata={calcHudLista} />
      <Composition id="MotionDesbanca" component={MotionDesbanca}
        durationInFrames={120} fps={FPS} width={1920} height={1080}
        schema={desbancaSchema} defaultProps={desbancaDefaults}
        calculateMetadata={calcDesbanca} />
      <Composition id="MotionIndiceCurso" component={MotionIndiceCurso}
        durationInFrames={130} fps={FPS} width={1920} height={1080}
        schema={indiceSchema} defaultProps={indiceDefaults}
        calculateMetadata={calcIndice} />
      <Composition id="MotionGuardrail" component={MotionGuardrail}
        durationInFrames={135} fps={FPS} width={1920} height={1080}
        schema={guardrailSchema} defaultProps={guardrailDefaults}
        calculateMetadata={calcGuardrail} />
      <Composition id="MotionTrincaPapeis" component={MotionTrincaPapeis}
        durationInFrames={120} fps={FPS} width={1920} height={1080}
        schema={trincaSchema} defaultProps={trincaDefaults}
        calculateMetadata={calcTrinca} />
      <Composition id="MotionMargem" component={MotionMargem}
        durationInFrames={140} fps={FPS} width={1920} height={1080}
        schema={margemSchema} defaultProps={margemDefaults}
        calculateMetadata={calcMargem} />
      <Composition id="MotionSumiram" component={MotionSumiram}
        durationInFrames={44} fps={FPS} width={1920} height={1080}
        schema={sumiramSchema} defaultProps={sumiramDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 44 })} />
      <Composition id="MotionAplausoVsPosse" component={MotionAplausoVsPosse}
        durationInFrames={186} fps={FPS} width={1920} height={1080}
        schema={aplausoVsPosseSchema} defaultProps={aplausoVsPosseDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 186 })} />
      <Composition id="MotionPrecoDoErro" component={MotionPrecoDoErro}
        durationInFrames={105} fps={FPS} width={1920} height={1080}
        schema={precoDoErroSchema} defaultProps={precoDoErroDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 105 })} />
      <Composition id="MotionFaturaMorre" component={MotionFaturaMorre}
        durationInFrames={90} fps={FPS} width={1920} height={1080}
        schema={faturaMorreSchema} defaultProps={faturaMorreDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 90 })} />
      <Composition id="DossieCena" component={DossieCena}
        durationInFrames={150} fps={FPS} width={1920} height={1080}
        schema={dossieSchema} defaultProps={dossieDefaults} />
      <Composition id="MotionMedidor" component={MotionMedidor}
        durationInFrames={51} fps={FPS} width={1920} height={1080}
        schema={medidorSchema} defaultProps={medidorDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 51 })} />
      <Composition id="MotionPilhaDeAulas" component={MotionPilhaDeAulas}
        durationInFrames={60} fps={FPS} width={1920} height={1080}
        schema={pilhaAulasSchema} defaultProps={pilhaAulasDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 60 })} />
      <Composition id="MotionPalavraChique" component={MotionPalavraChique}
        durationInFrames={48} fps={FPS} width={1920} height={1080}
        schema={palavraChiqueSchema} defaultProps={palavraChiqueDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 48 })} />
      <Composition id="MotionRotaSemPermissao" component={MotionRotaSemPermissao}
        durationInFrames={60} fps={FPS} width={1920} height={1080}
        schema={rotaSemPermissaoSchema} defaultProps={rotaSemPermissaoDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 60 })} />
      <Composition id="MotionLadoDaMesa" component={MotionLadoDaMesa}
        durationInFrames={60} fps={FPS} width={1920} height={1080}
        schema={ladoDaMesaSchema} defaultProps={ladoDaMesaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 60 })} />
      <Composition id="MotionLeque" component={MotionLeque}
        durationInFrames={54} fps={FPS} width={1920} height={1080}
        schema={lequeSchema} defaultProps={lequeDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 54 })} />
      <Composition id="MotionCorteDoEscopo" component={MotionCorteDoEscopo}
        durationInFrames={60} fps={FPS} width={1920} height={1080}
        schema={corteSchema} defaultProps={corteDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 60 })} />
      <Composition id="MotionDefinicaoRiscada" component={MotionDefinicaoRiscada}
        durationInFrames={69} fps={FPS} width={1920} height={1080}
        schema={definicaoSchema} defaultProps={definicaoDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 69 })} />
      <Composition id="MotionCopiaHerdaOTeto" component={MotionCopiaHerdaOTeto}
        durationInFrames={135} fps={FPS} width={1920} height={1080}
        schema={copiaTetoSchema} defaultProps={copiaTetoDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 135 })} />
      <Composition id="MotionLeiVsConsenso" component={MotionLeiVsConsenso}
        durationInFrames={255} fps={FPS} width={1920} height={1080}
        schema={leiConsensoSchema} defaultProps={leiConsensoDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 255 })} />
      <Composition id="MotionCronometroDoHype" component={MotionCronometroDoHype}
        durationInFrames={195} fps={FPS} width={1920} height={1080}
        schema={cronometroSchema} defaultProps={cronometroDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 195 })} />
      <Composition id="MotionFerramentaSemTomada" component={MotionFerramentaSemTomada}
        durationInFrames={195} fps={FPS} width={1920} height={1080}
        schema={ferramentaSemTomadaSchema} defaultProps={ferramentaSemTomadaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 195 })} />
      <Composition id="MotionFiltroDaUtilidade" component={MotionFiltroDaUtilidade}
        durationInFrames={225} fps={FPS} width={1920} height={1080}
        schema={filtroDaUtilidadeSchema} defaultProps={filtroDaUtilidadeDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 225 })} />
      <Composition id="MotionEnquantoIssoAlguemEntregou" component={MotionEnquantoIssoAlguemEntregou}
        durationInFrames={225} fps={FPS} width={1920} height={1080}
        schema={enquantoIssoSchema} defaultProps={enquantoIssoDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 225 })} />
      <Composition id="MotionFatiaDoLucro" component={MotionFatiaDoLucro}
        durationInFrames={600} fps={FPS} width={1920} height={1080}
        schema={fatiaSchema} defaultProps={fatiaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 600 })} />
      <Composition id="MotionPrimeiroPrincipio" component={MotionPrimeiroPrincipio}
        durationInFrames={1200} fps={FPS} width={1920} height={1080}
        schema={principioSchema} defaultProps={principioDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 1200 })} />
      <Composition id="MotionEspiralPilares" component={MotionEspiralPilares}
        durationInFrames={282} fps={FPS} width={1920} height={1080}
        schema={espiralPilaresSchema} defaultProps={espiralPilaresDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 282 })} />
      <Composition id="MotionChaoDaTecnica" component={MotionChaoDaTecnica}
        durationInFrames={354} fps={FPS} width={1920} height={1080}
        schema={chaoDaTecnicaSchema} defaultProps={chaoDaTecnicaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 354 })} />
      <Composition id="MotionPecasEmOrdem" component={MotionPecasEmOrdem}
        durationInFrames={390} fps={FPS} width={1920} height={1080}
        schema={pecasEmOrdemSchema} defaultProps={pecasEmOrdemDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 390 })} />
      <Composition id="MotionTresPerguntas" component={MotionTresPerguntas}
        durationInFrames={159} fps={FPS} width={1920} height={1080}
        schema={tresPerguntasSchema} defaultProps={tresPerguntasDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 159 })} />
      <Composition id="MotionSemBlocos" component={MotionSemBlocos}
        durationInFrames={261} fps={FPS} width={1920} height={1080}
        schema={semBlocosSchema} defaultProps={semBlocosDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 261 })} />
      <Composition id="MotionCargaNaoEntorta" component={MotionCargaNaoEntorta}
        durationInFrames={285} fps={FPS} width={1920} height={1080}
        schema={cargaSchema} defaultProps={cargaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 285 })} />
      <Composition id="MotionDesceParaOAutomatico" component={MotionDesceParaOAutomatico}
        durationInFrames={243} fps={FPS} width={1920} height={1080}
        schema={desceSchema} defaultProps={desceDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 243 })} />
      <Composition id="MotionTerceiraColuna" component={MotionTerceiraColuna}
        durationInFrames={330} fps={FPS} width={1920} height={1080}
        schema={terceiraSchema} defaultProps={terceiraDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 330 })} />
      <Composition id="MotionEstoqueDeAnos" component={MotionEstoqueDeAnos}
        durationInFrames={165} fps={FPS} width={1920} height={1080}
        schema={estoqueDeAnosSchema} defaultProps={estoqueDeAnosDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 165 })} />
      <Composition id="MotionPainelFalsoVerde" component={MotionPainelFalsoVerde}
        durationInFrames={645} fps={FPS} width={1920} height={1080}
        schema={painelFalsoVerdeSchema} defaultProps={painelFalsoVerdeDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 645 })} />
      <Composition id="HudMetodoRodando" component={HudMetodoRodando}
        durationInFrames={2742} fps={FPS} width={1920} height={1080}
        schema={hudMetodoRodandoSchema} defaultProps={hudMetodoRodandoDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 2742 })} />
      <Composition id="MotionErro3Pago" component={MotionErro3Pago}
        durationInFrames={195} fps={FPS} width={1920} height={1080}
        schema={erro3Schema} defaultProps={erro3Defaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 195 })} />
      <Composition id="MotionQuartaPeca" component={MotionQuartaPeca}
        durationInFrames={300} fps={FPS} width={1920} height={1080}
        schema={quartaPecaSchema} defaultProps={quartaPecaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 300 })} />
      <Composition id="MotionHoraPeloDinheiro" component={MotionHoraPeloDinheiro}
        durationInFrames={240} fps={FPS} width={1920} height={1080}
        schema={horaPeloDinheiroSchema} defaultProps={horaPeloDinheiroDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 240 })} />
      <Composition id="HudSeteFormas" component={HudSeteFormas}
        durationInFrames={1548} fps={FPS} width={1920} height={1080}
        schema={seteFormasSchema} defaultProps={seteFormasDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 1548 })} />
      <Composition id="MotionFreio" component={MotionFreio}
        durationInFrames={freioDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={freioSchema} defaultProps={freioDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionPilhaQuebra" component={MotionPilhaQuebra}
        durationInFrames={pilhaQuebraDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={pilhaQuebraSchema} defaultProps={pilhaQuebraDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionCamadasProtegem" component={MotionCamadasProtegem}
        durationInFrames={camadasProtegemDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={camadasProtegemSchema} defaultProps={camadasProtegemDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionDoisRelogios" component={MotionDoisRelogios}
        durationInFrames={doisRelogiosDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={doisRelogiosSchema} defaultProps={doisRelogiosDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionTerritorio" component={MotionTerritorio}
        durationInFrames={territorioDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={territorioSchema} defaultProps={territorioDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionTreze" component={MotionTreze}
        durationInFrames={trezeDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={trezeSchema} defaultProps={trezeDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionEstrelaMeta" component={MotionEstrelaMeta}
        durationInFrames={estrelaMetaDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={estrelaMetaSchema} defaultProps={estrelaMetaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionCrmCedeAoOrganismo" component={MotionCrmCedeAoOrganismo}
        durationInFrames={crmCedeAoOrganismoDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={crmCedeAoOrganismoSchema} defaultProps={crmCedeAoOrganismoDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionTimeAssumeOsPostos" component={MotionTimeAssumeOsPostos}
        durationInFrames={timeAssumeOsPostosDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={timeAssumeOsPostosSchema} defaultProps={timeAssumeOsPostosDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionFerramentaCaiSolucaoTrava" component={MotionFerramentaCaiSolucaoTrava}
        durationInFrames={ferramentaCaiSolucaoTravaDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={ferramentaCaiSolucaoTravaSchema} defaultProps={ferramentaCaiSolucaoTravaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionPainelQueNinguemAbre" component={MotionPainelQueNinguemAbre}
        durationInFrames={painelQueNinguemAbreDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={painelQueNinguemAbreSchema} defaultProps={painelQueNinguemAbreDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionEncheENaoSai" component={MotionEncheENaoSai}
        durationInFrames={encheENaoSaiDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={encheENaoSaiSchema} defaultProps={encheENaoSaiDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionIaAssumeOPainel" component={MotionIaAssumeOPainel}
        durationInFrames={iaAssumeOPainelDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={iaAssumeOPainelSchema} defaultProps={iaAssumeOPainelDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionAgendaOperada" component={MotionAgendaOperada}
        durationInFrames={agendaOperadaDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={agendaOperadaSchema} defaultProps={agendaOperadaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionSistemaTresPecas" component={MotionSistemaTresPecas}
        durationInFrames={sistemaTresPecasDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={sistemaTresPecasSchema} defaultProps={sistemaTresPecasDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionTrocaAntesDaCompra" component={MotionTrocaAntesDaCompra}
        durationInFrames={trocaAntesDaCompraDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={trocaAntesDaCompraSchema} defaultProps={trocaAntesDaCompraDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionCanaisAlcancam" component={MotionCanaisAlcancam}
        durationInFrames={canaisAlcancamDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={canaisAlcancamSchema} defaultProps={canaisAlcancamDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionPrazoQueimaSemNinguemVer" component={MotionPrazoQueimaSemNinguemVer}
        durationInFrames={prazoQueimaDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={prazoQueimaSchema} defaultProps={prazoQueimaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionAgenteEngessado" component={MotionAgenteEngessado}
        durationInFrames={agenteEngessadoDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={agenteEngessadoSchema} defaultProps={agenteEngessadoDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionUmEventoQuatroLivros" component={MotionUmEventoQuatroLivros}
        durationInFrames={umEventoQuatroLivrosDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={umEventoQuatroLivrosSchema} defaultProps={umEventoQuatroLivrosDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionRamEngolida" component={MotionRamEngolida}
        durationInFrames={ramEngolidaDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={ramEngolidaSchema} defaultProps={ramEngolidaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionMesmoProcessoOutroNicho" component={MotionMesmoProcessoOutroNicho}
        durationInFrames={mesmoProcessoDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={mesmoProcessoSchema} defaultProps={mesmoProcessoDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionUmaVpsPorCliente" component={MotionUmaVpsPorCliente}
        durationInFrames={umaVpsPorClienteDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={umaVpsPorClienteSchema} defaultProps={umaVpsPorClienteDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionTelinhaDosHackers" component={MotionTelinhaDosHackers}
        durationInFrames={telinhaDosHackersDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={telinhaDosHackersSchema} defaultProps={telinhaDosHackersDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionCtrlCCtrlV" component={MotionCtrlCCtrlV}
        durationInFrames={ctrlCCtrlVDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={ctrlCCtrlVSchema} defaultProps={ctrlCCtrlVDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionAgenteAciona" component={MotionAgenteAciona}
        durationInFrames={agenteAcionaDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={agenteAcionaSchema} defaultProps={agenteAcionaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionMemoriaGanhaAgenda" component={MotionMemoriaGanhaAgenda}
        durationInFrames={memoriaGanhaAgendaDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={memoriaGanhaAgendaSchema} defaultProps={memoriaGanhaAgendaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionEnqueteDeNicho" component={MotionEnqueteDeNicho}
        durationInFrames={enqueteDeNichoDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={enqueteDeNichoSchema} defaultProps={enqueteDeNichoDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionCadenciaSegura" component={MotionCadenciaSegura}
        durationInFrames={cadenciaSeguraDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={cadenciaSeguraSchema} defaultProps={cadenciaSeguraDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionChamaAtendente" component={MotionChamaAtendente}
        durationInFrames={chamaAtendenteDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={chamaAtendenteSchema} defaultProps={chamaAtendenteDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionAgentePronto" component={MotionAgentePronto}
        durationInFrames={agentePronoDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={agentePronoSchema} defaultProps={agentePronoDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionBancadaFinaliza" component={MotionBancadaFinaliza}
        durationInFrames={bancadaFinalizaDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={bancadaFinalizaSchema} defaultProps={bancadaFinalizaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionAtravessaEPaga" component={MotionAtravessaEPaga}
        durationInFrames={atravessaEPagaDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={atravessaEPagaSchema} defaultProps={atravessaEPagaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionMaqueteDoCaso" component={MotionMaqueteDoCaso}
        durationInFrames={maqueteDoCasoDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={maqueteDoCasoSchema} defaultProps={maqueteDoCasoDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionPlantaDaClinica" component={MotionPlantaDaClinica}
        durationInFrames={plantaDaClinicaDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={plantaDaClinicaSchema} defaultProps={plantaDaClinicaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionSistemaAcelera" component={MotionSistemaAcelera}
        durationInFrames={sistemaAceleraDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={sistemaAceleraSchema} defaultProps={sistemaAceleraDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionCircuitoEmperra" component={MotionCircuitoEmperra}
        durationInFrames={circuitoEmperraDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={circuitoEmperraSchema} defaultProps={circuitoEmperraDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionConsoleOperado" component={MotionConsoleOperado}
        durationInFrames={consoleOperadoDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={consoleOperadoSchema} defaultProps={consoleOperadoDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionHorarioCapturado" component={MotionHorarioCapturado}
        durationInFrames={horarioCapturadoDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={horarioCapturadoSchema} defaultProps={horarioCapturadoDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionPostoAssumido" component={MotionPostoAssumido}
        durationInFrames={postoAssumidoDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={postoAssumidoSchema} defaultProps={postoAssumidoDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionQuemEscreveOAgente" component={MotionQuemEscreveOAgente}
        durationInFrames={quemEscreveOAgenteDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={quemEscreveOAgenteSchema} defaultProps={quemEscreveOAgenteDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionOndeODadoMora" component={MotionOndeODadoMora}
        durationInFrames={ondeODadoMoraDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={ondeODadoMoraSchema} defaultProps={ondeODadoMoraDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionSoASuaChaveEntra" component={MotionSoASuaChaveEntra}
        durationInFrames={soASuaChaveEntraDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={soASuaChaveEntraSchema} defaultProps={soASuaChaveEntraDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionEnderecoDaMaquina" component={MotionEnderecoDaMaquina}
        durationInFrames={enderecoDaMaquinaDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={enderecoDaMaquinaSchema} defaultProps={enderecoDaMaquinaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionNomeQueVoceEscolheu" component={MotionNomeQueVoceEscolheu}
        durationInFrames={nomeQueVoceEscolheuDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={nomeQueVoceEscolheuSchema} defaultProps={nomeQueVoceEscolheuDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionInstalaNaSuaMaquina" component={MotionInstalaNaSuaMaquina}
        durationInFrames={instalaNaSuaMaquinaDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={instalaNaSuaMaquinaSchema} defaultProps={instalaNaSuaMaquinaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionTetoGravadoUltrapassado" component={MotionTetoGravadoUltrapassado}
        durationInFrames={tetoGravadoUltrapassadoDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={tetoGravadoUltrapassadoSchema} defaultProps={tetoGravadoUltrapassadoDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionAtrasDeUmNumero" component={MotionAtrasDeUmNumero}
        durationInFrames={atrasDeUmNumeroDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={atrasDeUmNumeroSchema} defaultProps={atrasDeUmNumeroDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionBotaoQueFalta" component={MotionBotaoQueFalta}
        durationInFrames={botaoQueFaltaDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={botaoQueFaltaSchema} defaultProps={botaoQueFaltaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionPecasNaMesa" component={MotionPecasNaMesa}
        durationInFrames={pecasNaMesaDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={pecasNaMesaSchema} defaultProps={pecasNaMesaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionObraDoZero" component={MotionObraDoZero}
        durationInFrames={obraDoZeroDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={obraDoZeroSchema} defaultProps={obraDoZeroDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionMaquinaOperada" component={MotionMaquinaOperada}
        durationInFrames={maquinaOperadaDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={maquinaOperadaSchema} defaultProps={maquinaOperadaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionCasoNasce" component={MotionCasoNasce}
        durationInFrames={casoNasceDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={casoNasceSchema} defaultProps={casoNasceDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionRepartePorAtendentes" component={MotionRepartePorAtendentes}
        durationInFrames={repartePorAtendentesDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={repartePorAtendentesSchema} defaultProps={repartePorAtendentesDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionPecasFechamCorpo" component={MotionPecasFechamCorpo}
        durationInFrames={pecasFechamCorpoDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={pecasFechamCorpoSchema} defaultProps={pecasFechamCorpoDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionPrateleiraDeNichos" component={MotionPrateleiraDeNichos}
        durationInFrames={prateleiraDeNichosDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={prateleiraDeNichosSchema} defaultProps={prateleiraDeNichosDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionMesmoSulco" component={MotionMesmoSulco}
        durationInFrames={mesmoSulcoDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={mesmoSulcoSchema} defaultProps={mesmoSulcoDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionAntenaEBocaABoca" component={MotionAntenaEBocaABoca}
        durationInFrames={antenaEBocaABocaDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={antenaEBocaABocaSchema} defaultProps={antenaEBocaABocaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionNamoroAntesDaCompra" component={MotionNamoroAntesDaCompra}
        durationInFrames={namoroAntesDaCompraDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={namoroAntesDaCompraSchema} defaultProps={namoroAntesDaCompraDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionMaoQueSolta" component={MotionMaoQueSolta}
        durationInFrames={maoQueSoltaDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={maoQueSoltaSchema} defaultProps={maoQueSoltaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionGaveteiroCRM" component={MotionGaveteiroCRM}
        durationInFrames={gaveteiroCrmDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={gaveteiroCrmSchema} defaultProps={gaveteiroCrmDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionTriagemNaFaixa" component={MotionTriagemNaFaixa}
        durationInFrames={triagemNaFaixaDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={triagemNaFaixaSchema} defaultProps={triagemNaFaixaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionPromessaLacrada" component={MotionPromessaLacrada}
        durationInFrames={promessaLacradaDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={promessaLacradaSchema} defaultProps={promessaLacradaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionAntesDeResponder" component={MotionAntesDeResponder}
        durationInFrames={antesDeResponderDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={antesDeResponderSchema} defaultProps={antesDeResponderDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionGavetaDaDescricao" component={MotionGavetaDaDescricao}
        durationInFrames={gavetaDaDescricaoDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={gavetaDaDescricaoSchema} defaultProps={gavetaDaDescricaoDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionQuatroVerbos" component={MotionQuatroVerbos}
        durationInFrames={quatroVerbosDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={quatroVerbosSchema} defaultProps={quatroVerbosDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionQuatroVerbosBatem" component={MotionQuatroVerbosBatem}
        durationInFrames={quatroVerbosBatemDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={quatroVerbosBatemSchema} defaultProps={quatroVerbosBatemDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionCentralDeControle" component={MotionCentralDeControle}
        durationInFrames={centralDeControleDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={centralDeControleSchema} defaultProps={centralDeControleDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionRelogioQueAtende" component={MotionRelogioQueAtende}
        durationInFrames={relogioQueAtendeDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={relogioQueAtendeSchema} defaultProps={relogioQueAtendeDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionMalhaSemCentro" component={MotionMalhaSemCentro}
        durationInFrames={malhaSemCentroDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={malhaSemCentroSchema} defaultProps={malhaSemCentroDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionBancoAssentaNaMaquina" component={MotionBancoAssentaNaMaquina}
        durationInFrames={bancoAssentaNaMaquinaDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={bancoAssentaNaMaquinaSchema} defaultProps={bancoAssentaNaMaquinaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionIaMoraNaMaquina" component={MotionIaMoraNaMaquina}
        durationInFrames={iaMoraNaMaquinaDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={iaMoraNaMaquinaSchema} defaultProps={iaMoraNaMaquinaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionAntesDeAvancar" component={MotionAntesDeAvancar}
        durationInFrames={antesDeAvancarDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={antesDeAvancarSchema} defaultProps={antesDeAvancarDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionPedidoDuzentasCanecas" component={MotionPedidoDuzentasCanecas}
        durationInFrames={pedidoDuzentasCanecasDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={pedidoDuzentasCanecasSchema} defaultProps={pedidoDuzentasCanecasDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionNegocioEsfria" component={MotionNegocioEsfria}
        durationInFrames={negocioEsfriaDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={negocioEsfriaSchema} defaultProps={negocioEsfriaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionCarrinhoParado" component={MotionCarrinhoParado}
        durationInFrames={carrinhoParadoDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={carrinhoParadoSchema} defaultProps={carrinhoParadoDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionDadoFantasma" component={MotionDadoFantasma}
        durationInFrames={dadoFantasmaDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={dadoFantasmaSchema} defaultProps={dadoFantasmaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionEstruturaDeOutraPessoa" component={MotionEstruturaDeOutraPessoa}
        durationInFrames={estruturaDeOutraPessoaDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={estruturaDeOutraPessoaSchema} defaultProps={estruturaDeOutraPessoaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionVpsDePe" component={MotionVpsDePe}
        durationInFrames={vpsDePeDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={vpsDePeSchema} defaultProps={vpsDePeDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionMoramNaMesmaVps" component={MotionMoramNaMesmaVps}
        durationInFrames={moramNaMesmaVpsDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={moramNaMesmaVpsSchema} defaultProps={moramNaMesmaVpsDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionPastaNasceDoOutroLado" component={MotionPastaNasceDoOutroLado}
        durationInFrames={pastaNasceDoOutroLadoDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={pastaNasceDoOutroLadoSchema} defaultProps={pastaNasceDoOutroLadoDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionSenhaVoltaPeloEmail" component={MotionSenhaVoltaPeloEmail}
        durationInFrames={senhaVoltaPeloEmailDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={senhaVoltaPeloEmailSchema} defaultProps={senhaVoltaPeloEmailDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionOQueVemPresoNoAluguel" component={MotionOQueVemPresoNoAluguel}
        durationInFrames={oQueVemPresoNoAluguelDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={oQueVemPresoNoAluguelSchema} defaultProps={oQueVemPresoNoAluguelDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionSistemaPousaNaLoja" component={MotionSistemaPousaNaLoja}
        durationInFrames={sistemaPousaNaLojaDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={sistemaPousaNaLojaSchema} defaultProps={sistemaPousaNaLojaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionEscaladaDoEscopo" component={MotionEscaladaDoEscopo}
        durationInFrames={escaladaDoEscopoDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={escaladaDoEscopoSchema} defaultProps={escaladaDoEscopoDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionQuemSeLigaNaLoja" component={MotionQuemSeLigaNaLoja}
        durationInFrames={quemSeLigaNaLojaDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={quemSeLigaNaLojaSchema} defaultProps={quemSeLigaNaLojaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionComercialViraDoAvesso" component={MotionComercialViraDoAvesso}
        durationInFrames={comercialViraDoAvessoDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={comercialViraDoAvessoSchema} defaultProps={comercialViraDoAvessoDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionCorrenteEntraNaLoja" component={MotionCorrenteEntraNaLoja}
        durationInFrames={correnteEntraNaLojaDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={correnteEntraNaLojaSchema} defaultProps={correnteEntraNaLojaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionSetorEmMovimento" component={MotionSetorEmMovimento}
        durationInFrames={setorEmMovimentoDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={setorEmMovimentoSchema} defaultProps={setorEmMovimentoDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionDuasCalhasDoComercial" component={MotionDuasCalhasDoComercial}
        durationInFrames={duasCalhasDoComercialDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={duasCalhasDoComercialSchema} defaultProps={duasCalhasDoComercialDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionChassiSeConfigura" component={MotionChassiSeConfigura}
        durationInFrames={chassiSeConfiguraDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={chassiSeConfiguraSchema} defaultProps={chassiSeConfiguraDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionLojaSoterradaDeAtendimento" component={MotionLojaSoterradaDeAtendimento}
        durationInFrames={lojaSoterradaDeAtendimentoDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={lojaSoterradaDeAtendimentoSchema} defaultProps={lojaSoterradaDeAtendimentoDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionVarreOSistema" component={MotionVarreOSistema}
        durationInFrames={varreOSistemaDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={varreOSistemaSchema} defaultProps={varreOSistemaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionBuracoNoChassi" component={MotionBuracoNoChassi}
        durationInFrames={buracoNoChassiDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={buracoNoChassiSchema} defaultProps={buracoNoChassiDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionVitrineImportados" component={MotionVitrineImportados}
        durationInFrames={vitrineImportadosDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={vitrineImportadosSchema} defaultProps={vitrineImportadosDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionDesenhoDoTime" component={MotionDesenhoDoTime}
        durationInFrames={desenhoDoTimeDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={desenhoDoTimeSchema} defaultProps={desenhoDoTimeDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionServidorDeEmailSeu" component={MotionServidorDeEmailSeu}
        durationInFrames={servidorDeEmailSeuDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={servidorDeEmailSeuSchema} defaultProps={servidorDeEmailSeuDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionTrioDaLoja" component={MotionTrioDaLoja}
        durationInFrames={trioDaLojaDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={trioDaLojaSchema} defaultProps={trioDaLojaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionRemetenteComSeuDominio" component={MotionRemetenteComSeuDominio}
        durationInFrames={remetenteComSeuDominioDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={remetenteComSeuDominioSchema} defaultProps={remetenteComSeuDominioDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionPrimeiraChave" component={MotionPrimeiraChave}
        durationInFrames={primeiraChaveDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={primeiraChaveSchema} defaultProps={primeiraChaveDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionP2RoteadorAcerta" component={MotionP2RoteadorAcerta}
        durationInFrames={p2RoteadorAcertaDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={p2RoteadorAcertaSchema} defaultProps={p2RoteadorAcertaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionP2PecaEncaixa" component={MotionP2PecaEncaixa}
        durationInFrames={p2PecaEncaixaDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={p2PecaEncaixaSchema} defaultProps={p2PecaEncaixaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionP2AcervoDoSeuNegocio" component={MotionP2AcervoDoSeuNegocio}
        durationInFrames={acervoDoSeuNegocioDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={acervoDoSeuNegocioSchema} defaultProps={acervoDoSeuNegocioDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionP2EstoqueDesce" component={MotionP2EstoqueDesce}
        durationInFrames={p2EstoqueDesceDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={p2EstoqueDesceSchema} defaultProps={p2EstoqueDesceDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionP2AgentesLaDentro" component={MotionP2AgentesLaDentro}
        durationInFrames={p2AgentesLaDentroDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={p2AgentesLaDentroSchema} defaultProps={p2AgentesLaDentroDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionP2DuasSaidas" component={MotionP2DuasSaidas}
        durationInFrames={p2DuasSaidasDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={p2DuasSaidasSchema} defaultProps={p2DuasSaidasDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionP2VaoNaVitrine" component={MotionP2VaoNaVitrine}
        durationInFrames={p2VaoNaVitrineDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={p2VaoNaVitrineSchema} defaultProps={p2VaoNaVitrineDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionP2ComentaELike" component={MotionP2ComentaELike}
        durationInFrames={comentaELikeDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={comentaELikeSchema} defaultProps={comentaELikeDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionP2OuvidoFechado" component={MotionP2OuvidoFechado}
        durationInFrames={p2OuvidoFechadoDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={p2OuvidoFechadoSchema} defaultProps={p2OuvidoFechadoDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionP2TimeFechado" component={MotionP2TimeFechado}
        durationInFrames={p2TimeFechadoDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={p2TimeFechadoSchema} defaultProps={p2TimeFechadoDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionP2Melhorias" component={MotionP2Melhorias}
        durationInFrames={p2MelhoriasDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={p2MelhoriasSchema} defaultProps={p2MelhoriasDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionRegistroA" component={MotionRegistroA}
        durationInFrames={registroADefaults.durF} fps={FPS} width={1920} height={1080}
        schema={registroASchema} defaultProps={registroADefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionTimeConstroiTime" component={MotionTimeConstroiTime}
        durationInFrames={timeConstroiTimeDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={timeConstroiTimeSchema} defaultProps={timeConstroiTimeDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionPortaDaVps" component={MotionPortaDaVps}
        durationInFrames={portaDaVpsDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={portaDaVpsSchema} defaultProps={portaDaVpsDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionTopologiaDaVps" component={MotionTopologiaDaVps}
        durationInFrames={topologiaDaVpsDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={topologiaDaVpsSchema} defaultProps={topologiaDaVpsDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionDoisCaminhos" component={MotionDoisCaminhos}
        durationInFrames={doisCaminhosDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={doisCaminhosSchema} defaultProps={doisCaminhosDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionMesmoCodigoCopiasIsoladas" component={MotionMesmoCodigoCopiasIsoladas}
        durationInFrames={mesmoCodigoDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={mesmoCodigoSchema} defaultProps={mesmoCodigoDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionReguaDoEsperado" component={MotionReguaDoEsperado}
        durationInFrames={reguaDoEsperadoDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={reguaDoEsperadoSchema} defaultProps={reguaDoEsperadoDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionEsteiraDoInstalador" component={MotionEsteiraDoInstalador}
        durationInFrames={esteiraInstaladorDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={esteiraInstaladorSchema} defaultProps={esteiraInstaladorDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionArrobaVira40" component={MotionArrobaVira40}
        durationInFrames={arrobaVira40Defaults.durF} fps={FPS} width={1920} height={1080}
        schema={arrobaVira40Schema} defaultProps={arrobaVira40Defaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionNenhumReal" component={MotionNenhumReal}
        durationInFrames={nenhumRealDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={nenhumRealSchema} defaultProps={nenhumRealDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionSoEscreviOPrompt" component={MotionSoEscreviOPrompt}
        durationInFrames={soEscreviOPromptDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={soEscreviOPromptSchema} defaultProps={soEscreviOPromptDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionPrsTodoDia" component={MotionPrsTodoDia}
        durationInFrames={prsTodoDiaDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={prsTodoDiaSchema} defaultProps={prsTodoDiaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionLimitesDoAgente" component={MotionLimitesDoAgente}
        durationInFrames={limitesDoAgenteDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={limitesDoAgenteSchema} defaultProps={limitesDoAgenteDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionCampoDeComentario" component={MotionCampoDeComentario}
        durationInFrames={campoDeComentarioDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={campoDeComentarioSchema} defaultProps={campoDeComentarioDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionFunilDeEstagios" component={MotionFunilDeEstagios}
        durationInFrames={funilDeEstagiosDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={funilDeEstagiosSchema} defaultProps={funilDeEstagiosDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionGanchoDoSite" component={MotionGanchoDoSite}
        durationInFrames={ganchoDoSiteDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={ganchoDoSiteSchema} defaultProps={ganchoDoSiteDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionGateAntesDeExecutar" component={MotionGateAntesDeExecutar}
        durationInFrames={gateAntesDeExecutarDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={gateAntesDeExecutarSchema} defaultProps={gateAntesDeExecutarDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionQuatroFichas" component={MotionQuatroFichas}
        durationInFrames={quatroFichasDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={quatroFichasSchema} defaultProps={quatroFichasDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionHackearAMaquina" component={MotionHackearAMaquina}
        durationInFrames={hackearAMaquinaDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={hackearAMaquinaSchema} defaultProps={hackearAMaquinaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionCamaraDeRam" component={MotionCamaraDeRam}
        durationInFrames={camaraDeRamDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={camaraDeRamSchema} defaultProps={camaraDeRamDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionMensagemQueChega" component={MotionMensagemQueChega}
        durationInFrames={mensagemQueChegaDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={mensagemQueChegaSchema} defaultProps={mensagemQueChegaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionMaquinaNoAr" component={MotionMaquinaNoAr}
        durationInFrames={maquinaNoArDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={maquinaNoArSchema} defaultProps={maquinaNoArDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionConversaQueApaga" component={MotionConversaQueApaga}
        durationInFrames={conversaQueApagaDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={conversaQueApagaSchema} defaultProps={conversaQueApagaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionCarteiroDoSistema" component={MotionCarteiroDoSistema}
        durationInFrames={carteiroDoSistemaDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={carteiroDoSistemaSchema} defaultProps={carteiroDoSistemaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionNocaoDeTempo" component={MotionNocaoDeTempo}
        durationInFrames={nocaoDeTempoDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={nocaoDeTempoSchema} defaultProps={nocaoDeTempoDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionBotaoNoMaximo" component={MotionBotaoNoMaximo}
        durationInFrames={botaoNoMaximoDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={botaoNoMaximoSchema} defaultProps={botaoNoMaximoDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionDuasPortasDoNumero" component={MotionDuasPortasDoNumero}
        durationInFrames={duasPortasDoNumeroDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={duasPortasDoNumeroSchema} defaultProps={duasPortasDoNumeroDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionCaminhoDaAna" component={MotionCaminhoDaAna}
        durationInFrames={caminhoDaAnaDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={caminhoDaAnaSchema} defaultProps={caminhoDaAnaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionBotoesViramMente" component={MotionBotoesViramMente}
        durationInFrames={botoesViramMenteDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={botoesViramMenteSchema} defaultProps={botoesViramMenteDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionAgoraVoceEUmHacker" component={MotionAgoraVoceEUmHacker}
        durationInFrames={agoraVoceEUmHackerDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={agoraVoceEUmHackerSchema} defaultProps={agoraVoceEUmHackerDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionFechouSozinho" component={MotionFechouSozinho}
        durationInFrames={fechouSozinhoDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={fechouSozinhoSchema} defaultProps={fechouSozinhoDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionEventoVaiAoCalendario" component={MotionEventoVaiAoCalendario}
        durationInFrames={eventoVaiAoCalendarioDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={eventoVaiAoCalendarioSchema} defaultProps={eventoVaiAoCalendarioDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionAgendaSemJornada" component={MotionAgendaSemJornada}
        durationInFrames={agendaSemJornadaDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={agendaSemJornadaSchema} defaultProps={agendaSemJornadaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionPromptViraRoteiro" component={MotionPromptViraRoteiro}
        durationInFrames={promptViraRoteiroDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={promptViraRoteiroSchema} defaultProps={promptViraRoteiroDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionGabaritoEsperado" component={MotionGabaritoEsperado}
        durationInFrames={gabaritoEsperadoDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={gabaritoEsperadoSchema} defaultProps={gabaritoEsperadoDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionCaiNaAgenda" component={MotionCaiNaAgenda}
        durationInFrames={caiNaAgendaDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={caiNaAgendaSchema} defaultProps={caiNaAgendaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionOQueOAbertoPermite" component={MotionOQueOAbertoPermite}
        durationInFrames={oQueOAbertoPermiteDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={oQueOAbertoPermiteSchema} defaultProps={oQueOAbertoPermiteDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionGabaritoNasce" component={MotionGabaritoNasce}
        durationInFrames={gabaritoNasceDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={gabaritoNasceSchema} defaultProps={gabaritoNasceDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionAIaEditaEsteVideo" component={MotionAIaEditaEsteVideo}
        durationInFrames={aiaEditaEsteVideoDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={aiaEditaEsteVideoSchema} defaultProps={aiaEditaEsteVideoDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionTerminaisConversam" component={MotionTerminaisConversam}
        durationInFrames={terminaisConversamDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={terminaisConversamSchema} defaultProps={terminaisConversamDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionBaseDaConsciencia" component={MotionBaseDaConsciencia}
        durationInFrames={baseDaConscienciaDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={baseDaConscienciaSchema} defaultProps={baseDaConscienciaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionPauseEVoltaAoInicio" component={MotionPauseEVoltaAoInicio}
        durationInFrames={pauseEVoltaAoInicioDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={pauseEVoltaAoInicioSchema} defaultProps={pauseEVoltaAoInicioDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionAgenteTrabalhaEnquanto" component={MotionAgenteTrabalhaEnquanto}
        durationInFrames={agenteTrabalhaDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={agenteTrabalhaSchema} defaultProps={agenteTrabalhaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionAtendeEGere" component={MotionAtendeEGere}
        durationInFrames={atendeEGereDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={atendeEGereSchema} defaultProps={atendeEGereDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionInscreverSino" component={MotionInscreverSino}
        durationInFrames={inscreverSinoDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={inscreverSinoSchema} defaultProps={inscreverSinoDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionVpsPoeNoAr" component={MotionVpsPoeNoAr}
        durationInFrames={vpsPoeNoArDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={vpsPoeNoArSchema} defaultProps={vpsPoeNoArDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionDockerEmpacota" component={MotionDockerEmpacota}
        durationInFrames={dockerEmpacotaDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={dockerEmpacotaSchema} defaultProps={dockerEmpacotaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionVibeCodingRedefinido" component={MotionVibeCodingRedefinido}
        durationInFrames={vibeCodingRedefinidoDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={vibeCodingRedefinidoSchema} defaultProps={vibeCodingRedefinidoDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionUmaPassagemDeCadaVez" component={MotionUmaPassagemDeCadaVez}
        durationInFrames={umaPassagemDeCadaVezDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={umaPassagemDeCadaVezSchema} defaultProps={umaPassagemDeCadaVezDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionDoisPrecosDoLink" component={MotionDoisPrecosDoLink}
        durationInFrames={doisPrecosDoLinkDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={doisPrecosDoLinkSchema} defaultProps={doisPrecosDoLinkDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionBancoSendoErguido" component={MotionBancoSendoErguido}
        durationInFrames={bancoSendoErguidoDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={bancoSendoErguidoSchema} defaultProps={bancoSendoErguidoDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionReclamacaoGanhaMassa" component={MotionReclamacaoGanhaMassa}
        durationInFrames={motionReclamacaoGanhaMassaDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={motionReclamacaoGanhaMassaSchema} defaultProps={motionReclamacaoGanhaMassaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionOComandoFicaNoAudio" component={MotionOComandoFicaNoAudio}
        durationInFrames={oComandoFicaNoAudioDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={oComandoFicaNoAudioSchema} defaultProps={oComandoFicaNoAudioDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionJanelaDoAgendamento" component={MotionJanelaDoAgendamento}
        durationInFrames={janelaDoAgendamentoDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={janelaDoAgendamentoSchema} defaultProps={janelaDoAgendamentoDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionSistemaVivoBatimento" component={MotionSistemaVivoBatimento}
        durationInFrames={motionSistemaVivoBatimentoDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={motionSistemaVivoBatimentoSchema} defaultProps={motionSistemaVivoBatimentoDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionCaixaDoAtendente" component={MotionCaixaDoAtendente}
        durationInFrames={caixaDoAtendenteDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={caixaDoAtendenteSchema} defaultProps={caixaDoAtendenteDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionTresSaidasDuasIguais" component={MotionTresSaidasDuasIguais}
        durationInFrames={tresSaidasDuasIguaisDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={tresSaidasDuasIguaisSchema} defaultProps={tresSaidasDuasIguaisDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionNovoNoCanal" component={MotionNovoNoCanal}
        durationInFrames={novoNoCanalDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={novoNoCanalSchema} defaultProps={novoNoCanalDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionPedidoViraPeca" component={MotionPedidoViraPeca}
        durationInFrames={motionPedidoViraPecaDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={motionPedidoViraPecaSchema} defaultProps={motionPedidoViraPecaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionChassiSeNomeia" component={MotionChassiSeNomeia}
        durationInFrames={motionChassiSeNomeiaDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={motionChassiSeNomeiaSchema} defaultProps={motionChassiSeNomeiaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionFeixeVira" component={MotionFeixeVira}
        durationInFrames={feixeViraDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={feixeViraSchema} defaultProps={feixeViraDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionCorpoQueJaVinha" component={MotionCorpoQueJaVinha}
        durationInFrames={motionCorpoQueJaVinhaDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={motionCorpoQueJaVinhaSchema} defaultProps={motionCorpoQueJaVinhaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionOPlanoNoTravao" component={MotionOPlanoNoTravao}
        durationInFrames={oPlanoNoTravaoDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={oPlanoNoTravaoSchema} defaultProps={oPlanoNoTravaoDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionPeneiraDosPedidos" component={MotionPeneiraDosPedidos}
        durationInFrames={motionPeneiraDosPedidosDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={motionPeneiraDosPedidosSchema} defaultProps={motionPeneiraDosPedidosDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionEntregaAoExecutor" component={MotionEntregaAoExecutor}
        durationInFrames={motionEntregaAoExecutorDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={motionEntregaAoExecutorSchema} defaultProps={motionEntregaAoExecutorDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionTarja" component={MotionTarja}
        durationInFrames={tarjaDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={tarjaSchema} defaultProps={tarjaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionBoomDe2024" component={MotionBoomDe2024}
        durationInFrames={motionBoomDe2024Defaults.durF} fps={FPS} width={1920} height={1080}
        schema={motionBoomDe2024Schema} defaultProps={motionBoomDe2024Defaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionBecoDoSuporte" component={MotionBecoDoSuporte}
        durationInFrames={becoDoSuporteDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={becoDoSuporteSchema} defaultProps={becoDoSuporteDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionUmaContaTresOrganizacoes" component={MotionUmaContaTresOrganizacoes}
        durationInFrames={motionUmaContaTresOrganizacoesDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={motionUmaContaTresOrganizacoesSchema} defaultProps={motionUmaContaTresOrganizacoesDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionSeteCentosECeo" component={MotionSeteCentosECeo}
        durationInFrames={seteCentosECeoDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={seteCentosECeoSchema} defaultProps={seteCentosECeoDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionOChassiIntercepta" component={MotionOChassiIntercepta}
        durationInFrames={oChassiInterceptaDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={oChassiInterceptaSchema} defaultProps={oChassiInterceptaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionTresCoisasQueVoceLeva" component={MotionTresCoisasQueVoceLeva}
        durationInFrames={tresCoisasQueVoceLevaDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={tresCoisasQueVoceLevaSchema} defaultProps={tresCoisasQueVoceLevaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionConscienciaDasFerramentas" component={MotionConscienciaDasFerramentas}
        durationInFrames={motionConscienciaDasFerramentasDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={motionConscienciaDasFerramentasSchema} defaultProps={motionConscienciaDasFerramentasDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionRespondeMasNaoExecuta" component={MotionRespondeMasNaoExecuta}
        durationInFrames={respondeMasNaoExecutaDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={respondeMasNaoExecutaSchema} defaultProps={respondeMasNaoExecutaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionRespondedorViraCorpo" component={MotionRespondedorViraCorpo}
        durationInFrames={respondedorViraCorpoDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={respondedorViraCorpoSchema} defaultProps={respondedorViraCorpoDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionBaiasQueFecham" component={MotionBaiasQueFecham}
        durationInFrames={motionBaiasQueFechamDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={motionBaiasQueFechamSchema} defaultProps={motionBaiasQueFechamDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionMemoriaPuxaDoBanco" component={MotionMemoriaPuxaDoBanco}
        durationInFrames={memoriaPuxaDoBancoDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={memoriaPuxaDoBancoSchema} defaultProps={memoriaPuxaDoBancoDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionMedeEConserta" component={MotionMedeEConserta}
        durationInFrames={medeEConsertaDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={medeEConsertaSchema} defaultProps={medeEConsertaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionTestaSemOCabo" component={MotionTestaSemOCabo}
        durationInFrames={testaSemOCaboDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={testaSemOCaboSchema} defaultProps={testaSemOCaboDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionCadeiraVaziaSemRegistro" component={MotionCadeiraVaziaSemRegistro}
        durationInFrames={motionCadeiraVaziaSemRegistroDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={motionCadeiraVaziaSemRegistroSchema} defaultProps={motionCadeiraVaziaSemRegistroDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionSubAgentesNoHarness" component={MotionSubAgentesNoHarness}
        durationInFrames={motionSubAgentesNoHarnessDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={motionSubAgentesNoHarnessSchema} defaultProps={motionSubAgentesNoHarnessDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionCircuitoCortadoNoVao" component={MotionCircuitoCortadoNoVao}
        durationInFrames={circuitoCortadoNoVaoDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={circuitoCortadoNoVaoSchema} defaultProps={circuitoCortadoNoVaoDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionEnquantoOCodexTrabalha" component={MotionEnquantoOCodexTrabalha}
        durationInFrames={enquantoOCodexTrabalhaDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={enquantoOCodexTrabalhaSchema} defaultProps={enquantoOCodexTrabalhaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionALajeTravaAQueda" component={MotionALajeTravaAQueda}
        durationInFrames={aLajeTravaAQuedaDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={aLajeTravaAQuedaSchema} defaultProps={aLajeTravaAQuedaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionUsarVenderContribuir" component={MotionUsarVenderContribuir}
        durationInFrames={motionUsarVenderContribuirDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={motionUsarVenderContribuirSchema} defaultProps={motionUsarVenderContribuirDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionTelinhaComOGpt6Dentro" component={MotionTelinhaComOGpt6Dentro}
        durationInFrames={telinhaComOGpt6DentroDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={telinhaComOGpt6DentroSchema} defaultProps={telinhaComOGpt6DentroDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionNomeNaMaquina" component={MotionNomeNaMaquina}
        durationInFrames={nomeNaMaquinaDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={nomeNaMaquinaSchema} defaultProps={nomeNaMaquinaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionAcendeDoOutroLado" component={MotionAcendeDoOutroLado}
        durationInFrames={acendeDoOutroLadoDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={acendeDoOutroLadoSchema} defaultProps={acendeDoOutroLadoDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionIaDesceNaVps" component={MotionIaDesceNaVps}
        durationInFrames={iaDesceNaVpsDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={iaDesceNaVpsSchema} defaultProps={iaDesceNaVpsDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionOBancoEhSeu" component={MotionOBancoEhSeu}
        durationInFrames={oBancoEhSeuDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={oBancoEhSeuSchema} defaultProps={oBancoEhSeuDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionSlotDaFrente" component={MotionSlotDaFrente}
        durationInFrames={slotDaFrenteDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={slotDaFrenteSchema} defaultProps={slotDaFrenteDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionBlocoDespejaNaIA" component={MotionBlocoDespejaNaIA}
        durationInFrames={blocoDespejaNaIaDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={blocoDespejaNaIaSchema} defaultProps={blocoDespejaNaIaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionPlanoDesmorona" component={MotionPlanoDesmorona}
        durationInFrames={planoDesmoronaDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={planoDesmoronaSchema} defaultProps={planoDesmoronaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionDesvioParaOAtendente" component={MotionDesvioParaOAtendente}
        durationInFrames={desvioParaOAtendenteDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={desvioParaOAtendenteSchema} defaultProps={desvioParaOAtendenteDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionUmCliqueApagaOComando" component={MotionUmCliqueApagaOComando}
        durationInFrames={umCliqueApagaOComandoDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={umCliqueApagaOComandoSchema} defaultProps={umCliqueApagaOComandoDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionNucleoGanhaBracos" component={MotionNucleoGanhaBracos}
        durationInFrames={nucleoGanhaBracosDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={nucleoGanhaBracosSchema} defaultProps={nucleoGanhaBracosDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionAIaVoltaSozinha" component={MotionAIaVoltaSozinha}
        durationInFrames={aIaVoltaSozinhaDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={aIaVoltaSozinhaSchema} defaultProps={aIaVoltaSozinhaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionVarreduraNasTresBaias" component={MotionVarreduraNasTresBaias}
        durationInFrames={motionVarreduraNasTresBaiasDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={motionVarreduraNasTresBaiasSchema} defaultProps={motionVarreduraNasTresBaiasDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionDuasTrilhasEAMaquina" component={MotionDuasTrilhasEAMaquina}
        durationInFrames={duasTrilhasEAMaquinaDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={duasTrilhasEAMaquinaSchema} defaultProps={duasTrilhasEAMaquinaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionAssuntoNovoNaoPuxaOVelho" component={MotionAssuntoNovoNaoPuxaOVelho}
        durationInFrames={assuntoNovoNaoPuxaOVelhoDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={assuntoNovoNaoPuxaOVelhoSchema} defaultProps={assuntoNovoNaoPuxaOVelhoDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionAssuntoQueNaoFecha" component={MotionAssuntoQueNaoFecha}
        durationInFrames={assuntoQueNaoFechaDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={assuntoQueNaoFechaSchema} defaultProps={assuntoQueNaoFechaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionSimulaOSumico" component={MotionSimulaOSumico}
        durationInFrames={simulaOSumicoDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={simulaOSumicoSchema} defaultProps={simulaOSumicoDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionVigiliaSemMarca" component={MotionVigiliaSemMarca}
        durationInFrames={motionVigiliaSemMarcaDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={motionVigiliaSemMarcaSchema} defaultProps={motionVigiliaSemMarcaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionSemRespostaViraCliente" component={MotionSemRespostaViraCliente}
        durationInFrames={semRespostaViraClienteDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={semRespostaViraClienteSchema} defaultProps={semRespostaViraClienteDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionMarcaQueChegou" component={MotionMarcaQueChegou}
        durationInFrames={motionMarcaQueChegouDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={motionMarcaQueChegouSchema} defaultProps={motionMarcaQueChegouDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionSistemaRespiraComHumano" component={MotionSistemaRespiraComHumano}
        durationInFrames={sistemaRespiraComHumanoDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={sistemaRespiraComHumanoSchema} defaultProps={sistemaRespiraComHumanoDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionNumerosDosCorretores" component={MotionNumerosDosCorretores}
        durationInFrames={numerosDosCorretoresDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={numerosDosCorretoresSchema} defaultProps={numerosDosCorretoresDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionContinuaDaqui" component={MotionContinuaDaqui}
        durationInFrames={continuaDaquiDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={continuaDaquiSchema} defaultProps={continuaDaquiDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionTresCamadasViramPrompt" component={MotionTresCamadasViramPrompt}
        durationInFrames={tresCamadasViramPromptDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={tresCamadasViramPromptSchema} defaultProps={tresCamadasViramPromptDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionLinkSemMateria" component={MotionLinkSemMateria}
        durationInFrames={motionLinkSemMateriaDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={motionLinkSemMateriaSchema} defaultProps={motionLinkSemMateriaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionQuemCarregaOSistema" component={MotionQuemCarregaOSistema}
        durationInFrames={quemCarregaOSistemaDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={quemCarregaOSistemaSchema} defaultProps={quemCarregaOSistemaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionZipNaoSobeComando" component={MotionZipNaoSobeComando}
        durationInFrames={zipNaoSobeComandoDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={zipNaoSobeComandoSchema} defaultProps={zipNaoSobeComandoDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionAMaquinaSeMontaSozinha" component={MotionAMaquinaSeMontaSozinha}
        durationInFrames={aMaquinaSeMontaSozinhaDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={aMaquinaSeMontaSozinhaSchema} defaultProps={aMaquinaSeMontaSozinhaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionADuasReguasDaRam" component={MotionADuasReguasDaRam}
        durationInFrames={aDuasReguasDaRamDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={aDuasReguasDaRamSchema} defaultProps={aDuasReguasDaRamDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionZipViraComando" component={MotionZipViraComando}
        durationInFrames={zipViraComandoDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={zipViraComandoSchema} defaultProps={zipViraComandoDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionOBlocoDeNotasNasce" component={MotionOBlocoDeNotasNasce}
        durationInFrames={oBlocoDeNotasNasceDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={oBlocoDeNotasNasceSchema} defaultProps={oBlocoDeNotasNasceDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionORegistroDoSistema" component={MotionORegistroDoSistema}
        durationInFrames={oRegistroDoSistemaDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={oRegistroDoSistemaSchema} defaultProps={oRegistroDoSistemaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionMaquinaQueVoceAluga" component={MotionMaquinaQueVoceAluga}
        durationInFrames={maquinaQueVoceAlugaDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={maquinaQueVoceAlugaSchema} defaultProps={maquinaQueVoceAlugaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionPedagioDoCaminhoFacil" component={MotionPedagioDoCaminhoFacil}
        durationInFrames={pedagioDoCaminhoFacilDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={pedagioDoCaminhoFacilSchema} defaultProps={pedagioDoCaminhoFacilDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionChaveMestra" component={MotionChaveMestra}
        durationInFrames={chaveMestraDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={chaveMestraSchema} defaultProps={chaveMestraDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionChatSemMiolo" component={MotionChatSemMiolo}
        durationInFrames={chatSemMioloDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={chatSemMioloSchema} defaultProps={chatSemMioloDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionDuasHipotesesUmCredito" component={MotionDuasHipotesesUmCredito}
        durationInFrames={duasHipotesesUmCreditoDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={duasHipotesesUmCreditoSchema} defaultProps={duasHipotesesUmCreditoDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionAMoedaSoPousaNoAceso" component={MotionAMoedaSoPousaNoAceso}
        durationInFrames={aMoedaSoPousaNoAcesoDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={aMoedaSoPousaNoAcesoSchema} defaultProps={aMoedaSoPousaNoAcesoDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionAreasQueNasceramDepois" component={MotionAreasQueNasceramDepois}
        durationInFrames={areasQueNasceramDepoisDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={areasQueNasceramDepoisSchema} defaultProps={areasQueNasceramDepoisDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionPlacaDoDominio" component={MotionPlacaDoDominio}
        durationInFrames={placaDoDominioDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={placaDoDominioSchema} defaultProps={placaDoDominioDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionOQueTemAtrasDaTelinha" component={MotionOQueTemAtrasDaTelinha}
        durationInFrames={oQueTemAtrasDaTelinhaDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={oQueTemAtrasDaTelinhaSchema} defaultProps={oQueTemAtrasDaTelinhaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionOsVizinhosDaLaje" component={MotionOsVizinhosDaLaje}
        durationInFrames={osVizinhosDaLajeDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={osVizinhosDaLajeSchema} defaultProps={osVizinhosDaLajeDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionDuasChavesDoisPesos" component={MotionDuasChavesDoisPesos}
        durationInFrames={duasChavesDoisPesosDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={duasChavesDoisPesosSchema} defaultProps={duasChavesDoisPesosDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionOVaoDaSenhaFecha" component={MotionOVaoDaSenhaFecha}
        durationInFrames={oVaoDaSenhaFechaDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={oVaoDaSenhaFechaSchema} defaultProps={oVaoDaSenhaFechaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionFofocaEValorNoMesmoVidro" component={MotionFofocaEValorNoMesmoVidro}
        durationInFrames={fofocaEValorNoMesmoVidroDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={fofocaEValorNoMesmoVidroSchema} defaultProps={fofocaEValorNoMesmoVidroDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionParaquedasNoCanal" component={MotionParaquedasNoCanal}
        durationInFrames={paraquedasNoCanalDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={paraquedasNoCanalSchema} defaultProps={paraquedasNoCanalDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionACopiaProvaOFluxo" component={MotionACopiaProvaOFluxo}
        durationInFrames={aCopiaProvaOFluxoDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={aCopiaProvaOFluxoSchema} defaultProps={aCopiaProvaOFluxoDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionCincoMinutosQuatroMeses" component={MotionCincoMinutosQuatroMeses}
        durationInFrames={cincoMinutosQuatroMesesDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={cincoMinutosQuatroMesesSchema} defaultProps={cincoMinutosQuatroMesesDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionSemRiscoJuridico" component={MotionSemRiscoJuridico}
        durationInFrames={semRiscoJuridicoDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={semRiscoJuridicoSchema} defaultProps={semRiscoJuridicoDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionMesmoRepositorio" component={MotionMesmoRepositorio}
        durationInFrames={mesmoRepositorioDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={mesmoRepositorioSchema} defaultProps={mesmoRepositorioDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionGanhaGanhaNoTronco" component={MotionGanhaGanhaNoTronco}
        durationInFrames={ganhaGanhaNoTroncoDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={ganhaGanhaNoTroncoSchema} defaultProps={ganhaGanhaNoTroncoDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionAnoContraMes" component={MotionAnoContraMes}
        durationInFrames={anoContraMesDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={anoContraMesSchema} defaultProps={anoContraMesDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionTresSistemasUmaTelinha" component={MotionTresSistemasUmaTelinha}
        durationInFrames={tresSistemasUmaTelinhaDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={tresSistemasUmaTelinhaSchema} defaultProps={tresSistemasUmaTelinhaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionCliqueEComandoSaoOMesmo" component={MotionCliqueEComandoSaoOMesmo}
        durationInFrames={cliqueEComandoSaoOMesmoDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={cliqueEComandoSaoOMesmoSchema} defaultProps={cliqueEComandoSaoOMesmoDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionOPoderTrocaDeMao" component={MotionOPoderTrocaDeMao}
        durationInFrames={oPoderTrocaDeMaoDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={oPoderTrocaDeMaoSchema} defaultProps={oPoderTrocaDeMaoDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionCamadasAteOHardware" component={MotionCamadasAteOHardware}
        durationInFrames={camadasAteOHardwareDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={camadasAteOHardwareSchema} defaultProps={camadasAteOHardwareDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionAMarcaQueSobrou" component={MotionAMarcaQueSobrou}
        durationInFrames={aMarcaQueSobrouDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={aMarcaQueSobrouSchema} defaultProps={aMarcaQueSobrouDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionOEnderecoDasContribuicoes" component={MotionOEnderecoDasContribuicoes}
        durationInFrames={oEnderecoDasContribuicoesDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={oEnderecoDasContribuicoesSchema} defaultProps={oEnderecoDasContribuicoesDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionAAtualizacaoQueDesceSozinha" component={MotionAAtualizacaoQueDesceSozinha}
        durationInFrames={aAtualizacaoQueDesceSozinhaDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={aAtualizacaoQueDesceSozinhaSchema} defaultProps={aAtualizacaoQueDesceSozinhaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionTresBancadasNoTurnoDe24h" component={MotionTresBancadasNoTurnoDe24h}
        durationInFrames={tresBancadasNoTurnoDe24hDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={tresBancadasNoTurnoDe24hSchema} defaultProps={tresBancadasNoTurnoDe24hDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionSeloMitLibera" component={MotionSeloMitLibera}
        durationInFrames={seloMitLiberaDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={seloMitLiberaSchema} defaultProps={seloMitLiberaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionTroncoEstrelasEEnxertos" component={MotionTroncoEstrelasEEnxertos}
        durationInFrames={troncoEstrelasEEnxertosDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={troncoEstrelasEEnxertosSchema} defaultProps={troncoEstrelasEEnxertosDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionCreditoQueNaoDesceu" component={MotionCreditoQueNaoDesceu}
        durationInFrames={creditoQueNaoDesceuDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={creditoQueNaoDesceuSchema} defaultProps={creditoQueNaoDesceuDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionCorrecoesTodoDia" component={MotionCorrecoesTodoDia}
        durationInFrames={correcoesTodoDiaDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={correcoesTodoDiaSchema} defaultProps={correcoesTodoDiaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionRamoEstranhoTravaORumo" component={MotionRamoEstranhoTravaORumo}
        durationInFrames={ramoEstranhoTravaORumoDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={ramoEstranhoTravaORumoSchema} defaultProps={ramoEstranhoTravaORumoDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionRamoQueVolta" component={MotionRamoQueVolta}
        durationInFrames={ramoQueVoltaDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={ramoQueVoltaSchema} defaultProps={ramoQueVoltaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionCarimboDeQuemComecou" component={MotionCarimboDeQuemComecou}
        durationInFrames={carimboDeQuemComecouDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={carimboDeQuemComecouSchema} defaultProps={carimboDeQuemComecouDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionCopiaComFioVivo" component={MotionCopiaComFioVivo}
        durationInFrames={copiaComFioVivoDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={copiaComFioVivoSchema} defaultProps={copiaComFioVivoDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionCopaDelaVaiMaisLonge" component={MotionCopaDelaVaiMaisLonge}
        durationInFrames={copaDelaVaiMaisLongeDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={copaDelaVaiMaisLongeSchema} defaultProps={copaDelaVaiMaisLongeDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionFechaduraDoComando" component={MotionFechaduraDoComando}
        durationInFrames={fechaduraDoComandoDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={fechaduraDoComandoSchema} defaultProps={fechaduraDoComandoDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionBlocoVaiSerGasto" component={MotionBlocoVaiSerGasto}
        durationInFrames={blocoVaiSerGastoDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={blocoVaiSerGastoSchema} defaultProps={blocoVaiSerGastoDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionSenhaAsCegas" component={MotionSenhaAsCegas}
        durationInFrames={senhaAsCegasDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={senhaAsCegasSchema} defaultProps={senhaAsCegasDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionOrdemPorTexto" component={MotionOrdemPorTexto}
        durationInFrames={ordemPorTextoDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={ordemPorTextoSchema} defaultProps={ordemPorTextoDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionBlocoFechaCheio" component={MotionBlocoFechaCheio}
        durationInFrames={blocoFechaCheioDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={blocoFechaCheioSchema} defaultProps={blocoFechaCheioDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionCamadaDeBotoes" component={MotionCamadaDeBotoes}
        durationInFrames={camadaDeBotoesDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={camadaDeBotoesSchema} defaultProps={camadaDeBotoesDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionMaquinaFicaCheia" component={MotionMaquinaFicaCheia}
        durationInFrames={maquinaFicaCheiaDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={maquinaFicaCheiaSchema} defaultProps={maquinaFicaCheiaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionOPrVoltaInteiro" component={MotionOPrVoltaInteiro}
        durationInFrames={oPrVoltaInteiroDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={oPrVoltaInteiroSchema} defaultProps={oPrVoltaInteiroDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionEtiquetaNovaEmMadeiraParada" component={MotionEtiquetaNovaEmMadeiraParada}
        durationInFrames={etiquetaNovaEmMadeiraParadaDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={etiquetaNovaEmMadeiraParadaSchema} defaultProps={etiquetaNovaEmMadeiraParadaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionNomeQueViraEndereco" component={MotionNomeQueViraEndereco}
        durationInFrames={nomeQueViraEnderecoDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={nomeQueViraEnderecoSchema} defaultProps={nomeQueViraEnderecoDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionCtaFinalLikeInscreve" component={MotionCtaFinalLikeInscreve}
        durationInFrames={ctaFinalLikeInscreveDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={ctaFinalLikeInscreveSchema} defaultProps={ctaFinalLikeInscreveDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionAManivelaDoRamoSeparado" component={MotionAManivelaDoRamoSeparado}
        durationInFrames={aManivelaDoRamoSeparadoDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={aManivelaDoRamoSeparadoSchema} defaultProps={aManivelaDoRamoSeparadoDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionRadarDeRisco" component={MotionRadarDeRisco}
        durationInFrames={radarDeRiscoDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={radarDeRiscoSchema} defaultProps={radarDeRiscoDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionCrmNaBancada" component={MotionCrmNaBancada}
        durationInFrames={crmNaBancadaDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={crmNaBancadaSchema} defaultProps={crmNaBancadaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionOEixoDaOrigem" component={MotionOEixoDaOrigem}
        durationInFrames={oEixoDaOrigemDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={oEixoDaOrigemSchema} defaultProps={oEixoDaOrigemDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionODesvioDaParadinha" component={MotionODesvioDaParadinha}
        durationInFrames={desvioDaParadinhaDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={desvioDaParadinhaSchema} defaultProps={desvioDaParadinhaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionOCanalGuardaAEvolucao" component={MotionOCanalGuardaAEvolucao}
        durationInFrames={oCanalGuardaAEvolucaoDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={oCanalGuardaAEvolucaoSchema} defaultProps={oCanalGuardaAEvolucaoDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionALigaDoProjetoNovo" component={MotionALigaDoProjetoNovo}
        durationInFrames={aLigaDoProjetoNovoDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={aLigaDoProjetoNovoSchema} defaultProps={aLigaDoProjetoNovoDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionTrintaECincoQueConstroem" component={MotionTrintaECincoQueConstroem}
        durationInFrames={trintaECincoQueConstroemDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={trintaECincoQueConstroemSchema} defaultProps={trintaECincoQueConstroemDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionOSistemaSeMolda" component={MotionOSistemaSeMolda}
        durationInFrames={oSistemaSeMoldaDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={oSistemaSeMoldaSchema} defaultProps={oSistemaSeMoldaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionADividaGuardada" component={MotionADividaGuardada}
        durationInFrames={aDividaGuardadaDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={aDividaGuardadaSchema} defaultProps={aDividaGuardadaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionSoQuemEstaNaLista" component={MotionSoQuemEstaNaLista}
        durationInFrames={soQuemEstaNaListaDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={soQuemEstaNaListaSchema} defaultProps={soQuemEstaNaListaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionOQueFoiFundido" component={MotionOQueFoiFundido}
        durationInFrames={oQueFoiFundidoDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={oQueFoiFundidoSchema} defaultProps={oQueFoiFundidoDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionOCorpoAcendeAntesDoTour" component={MotionOCorpoAcendeAntesDoTour}
        durationInFrames={oCorpoAcendeAntesDoTourDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={oCorpoAcendeAntesDoTourSchema} defaultProps={oCorpoAcendeAntesDoTourDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionONucleoGanhaMaos" component={MotionONucleoGanhaMaos}
        durationInFrames={oNucleoGanhaMaosDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={oNucleoGanhaMaosSchema} defaultProps={oNucleoGanhaMaosDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionOReguladorDeVazao" component={MotionOReguladorDeVazao}
        durationInFrames={oReguladorDeVazaoDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={oReguladorDeVazaoSchema} defaultProps={oReguladorDeVazaoDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionOClassificadorErraEAcerta" component={MotionOClassificadorErraEAcerta}
        durationInFrames={oClassificadorErraEAcertaDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={oClassificadorErraEAcertaSchema} defaultProps={oClassificadorErraEAcertaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionAConversaTemDuasMaos" component={MotionAConversaTemDuasMaos}
        durationInFrames={aConversaTemDuasMaosDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={aConversaTemDuasMaosSchema} defaultProps={aConversaTemDuasMaosDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionOCasoNascePelaFenda" component={MotionOCasoNascePelaFenda}
        durationInFrames={oCasoNascePelaFendaDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={oCasoNascePelaFendaSchema} defaultProps={oCasoNascePelaFendaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionOLacoFecha" component={MotionOLacoFecha}
        durationInFrames={oLacoFechaDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={oLacoFechaSchema} defaultProps={oLacoFechaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionOVivoIncluiOHumano" component={MotionOVivoIncluiOHumano}
        durationInFrames={oVivoIncluiOHumanoDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={oVivoIncluiOHumanoSchema} defaultProps={oVivoIncluiOHumanoDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionADemandaEntraNaFila" component={MotionADemandaEntraNaFila}
        durationInFrames={aDemandaEntraNaFilaDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={aDemandaEntraNaFilaSchema} defaultProps={aDemandaEntraNaFilaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionAFichaChegaVazia" component={MotionAFichaChegaVazia}
        durationInFrames={aFichaChegaVaziaDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={aFichaChegaVaziaSchema} defaultProps={aFichaChegaVaziaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionUmFunilPorObjetivo" component={MotionUmFunilPorObjetivo}
        durationInFrames={umFunilPorObjetivoDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={umFunilPorObjetivoSchema} defaultProps={umFunilPorObjetivoDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionOSistemaOperacionalDeVendas" component={MotionOSistemaOperacionalDeVendas}
        durationInFrames={oSistemaOperacionalDeVendasDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={oSistemaOperacionalDeVendasSchema} defaultProps={oSistemaOperacionalDeVendasDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionAPilhaAtravessada" component={MotionAPilhaAtravessada}
        durationInFrames={aPilhaAtravessadaDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={aPilhaAtravessadaSchema} defaultProps={aPilhaAtravessadaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionOSistemaTeLembra" component={MotionOSistemaTeLembra}
        durationInFrames={oSistemaTeLembraDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={oSistemaTeLembraSchema} defaultProps={oSistemaTeLembraDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionUmaBaiaPorNegocio" component={MotionUmaBaiaPorNegocio}
        durationInFrames={motionUmaBaiaPorNegocioDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={motionUmaBaiaPorNegocioSchema} defaultProps={motionUmaBaiaPorNegocioDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionABifurcacaoDosCaminhos" component={MotionABifurcacaoDosCaminhos}
        durationInFrames={aBifurcacaoDosCaminhosDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={aBifurcacaoDosCaminhosSchema} defaultProps={aBifurcacaoDosCaminhosDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionOAparelhoDeQuatro" component={MotionOAparelhoDeQuatro}
        durationInFrames={oAparelhoDeQuatroDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={oAparelhoDeQuatroSchema} defaultProps={oAparelhoDeQuatroDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionOBracoTrocaOEstagio" component={MotionOBracoTrocaOEstagio}
        durationInFrames={oBracoTrocaOEstagioDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={oBracoTrocaOEstagioSchema} defaultProps={oBracoTrocaOEstagioDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionTresInformacoesDaMeta" component={MotionTresInformacoesDaMeta}
        durationInFrames={tresInformacoesDaMetaDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={tresInformacoesDaMetaSchema} defaultProps={tresInformacoesDaMetaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionAReguaQueODockerEnche" component={MotionAReguaQueODockerEnche}
        durationInFrames={aReguaQueODockerEncheDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={aReguaQueODockerEncheSchema} defaultProps={aReguaQueODockerEncheDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionOsBlocosDaCadencia" component={MotionOsBlocosDaCadencia}
        durationInFrames={osBlocosDaCadenciaDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={osBlocosDaCadenciaSchema} defaultProps={osBlocosDaCadenciaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionQuatroViramUma" component={MotionQuatroViramUma}
        durationInFrames={quatroViramUmaDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={quatroViramUmaSchema} defaultProps={quatroViramUmaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionOsDoisPesos" component={MotionOsDoisPesos}
        durationInFrames={osDoisPesosDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={osDoisPesosSchema} defaultProps={osDoisPesosDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionOsFiosEmbolam" component={MotionOsFiosEmbolam}
        durationInFrames={osFiosEmbolamDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={osFiosEmbolamSchema} defaultProps={osFiosEmbolamDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionOFormularioFisga" component={MotionOFormularioFisga}
        durationInFrames={oFormularioFisgaDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={oFormularioFisgaSchema} defaultProps={oFormularioFisgaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionOGatilhoFechaOCircuito" component={MotionOGatilhoFechaOCircuito}
        durationInFrames={oGatilhoFechaOCircuitoDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={oGatilhoFechaOCircuitoSchema} defaultProps={oGatilhoFechaOCircuitoDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionAMesmaPlaquinha" component={MotionAMesmaPlaquinha}
        durationInFrames={aMesmaPlaquinhaDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={aMesmaPlaquinhaSchema} defaultProps={aMesmaPlaquinhaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionOClienteGanhaCorpo" component={MotionOClienteGanhaCorpo}
        durationInFrames={oClienteGanhaCorpoDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={oClienteGanhaCorpoSchema} defaultProps={oClienteGanhaCorpoDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionElaVaiBuscarEVolta" component={MotionElaVaiBuscarEVolta}
        durationInFrames={elaVaiBuscarEVoltaDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={elaVaiBuscarEVoltaSchema} defaultProps={elaVaiBuscarEVoltaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionOKanbanEUmaPeca" component={MotionOKanbanEUmaPeca}
        durationInFrames={motionOKanbanEUmaPecaDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={motionOKanbanEUmaPecaSchema} defaultProps={motionOKanbanEUmaPecaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionASomaDasCincoHoras" component={MotionASomaDasCincoHoras}
        durationInFrames={aSomaDasCincoHorasDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={aSomaDasCincoHorasSchema} defaultProps={aSomaDasCincoHorasDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionOsGanchosVazios" component={MotionOsGanchosVazios}
        durationInFrames={osGanchosVaziosDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={osGanchosVaziosSchema} defaultProps={osGanchosVaziosDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionOPontoDePartida" component={MotionOPontoDePartida}
        durationInFrames={oPontoDePartidaDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={oPontoDePartidaSchema} defaultProps={oPontoDePartidaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionOSeuTempero" component={MotionOSeuTempero}
        durationInFrames={oSeuTemperoDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={oSeuTemperoSchema} defaultProps={oSeuTemperoDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionOsNomesQueConstroem" component={MotionOsNomesQueConstroem}
        durationInFrames={osNomesQueConstroemDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={osNomesQueConstroemSchema} defaultProps={osNomesQueConstroemDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionAManivelaDaManutencao" component={MotionAManivelaDaManutencao}
        durationInFrames={manivelaManutencaoDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={manivelaManutencaoSchema} defaultProps={manivelaManutencaoDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionOsDoisPrimeirosPassos" component={MotionOsDoisPrimeirosPassos}
        durationInFrames={osDoisPrimeirosPassosDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={osDoisPrimeirosPassosSchema} defaultProps={osDoisPrimeirosPassosDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionOCircuitoQueBanca" component={MotionOCircuitoQueBanca}
        durationInFrames={oCircuitoQueBancaDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={oCircuitoQueBancaSchema} defaultProps={oCircuitoQueBancaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionOPassoTresEOQuatro" component={MotionOPassoTresEOQuatro}
        durationInFrames={oPassoTresEOQuatroDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={oPassoTresEOQuatroSchema} defaultProps={oPassoTresEOQuatroDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionEleInstalaSozinho" component={MotionEleInstalaSozinho}
        durationInFrames={eleInstalaSozinhoDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={eleInstalaSozinhoSchema} defaultProps={eleInstalaSozinhoDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionUmComandoSo" component={MotionUmComandoSo}
        durationInFrames={umComandoSoDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={umComandoSoSchema} defaultProps={umComandoSoDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionTodoSantoDia" component={MotionTodoSantoDia}
        durationInFrames={todoSantoDiaDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={todoSantoDiaSchema} defaultProps={todoSantoDiaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionAPopulacaoDeEmpresas" component={MotionAPopulacaoDeEmpresas}
        durationInFrames={aPopulacaoDeEmpresasDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={aPopulacaoDeEmpresasSchema} defaultProps={aPopulacaoDeEmpresasDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionAsTresPortas" component={MotionAsTresPortas}
        durationInFrames={asTresPortasDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={asTresPortasSchema} defaultProps={asTresPortasDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionAFonteEAFila" component={MotionAFonteEAFila}
        durationInFrames={aFonteEAFilaDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={aFonteEAFilaSchema} defaultProps={aFonteEAFilaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionComissaoXFixo" component={MotionComissaoXFixo}
        durationInFrames={comissaoXFixoDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={comissaoXFixoSchema} defaultProps={comissaoXFixoDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionAVarreduraDoMetodo" component={MotionAVarreduraDoMetodo}
        durationInFrames={aVarreduraDoMetodoDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={aVarreduraDoMetodoSchema} defaultProps={aVarreduraDoMetodoDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionAsCamadasDeReceita" component={MotionAsCamadasDeReceita}
        durationInFrames={asCamadasDeReceitaDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={asCamadasDeReceitaSchema} defaultProps={asCamadasDeReceitaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionOVideoNovoUltrapassa" component={MotionOVideoNovoUltrapassa}
        durationInFrames={oVideoNovoUltrapassaDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={oVideoNovoUltrapassaSchema} defaultProps={oVideoNovoUltrapassaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionACombinacaoViral" component={MotionACombinacaoViral}
        durationInFrames={aCombinacaoViralDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={aCombinacaoViralSchema} defaultProps={aCombinacaoViralDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionSemColeira" component={MotionSemColeira}
        durationInFrames={semColeiraDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={semColeiraSchema} defaultProps={semColeiraDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionOPullRequestVolta" component={MotionOPullRequestVolta}
        durationInFrames={oPullRequestVoltaDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={oPullRequestVoltaSchema} defaultProps={oPullRequestVoltaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionModeloNovoPousa" component={MotionModeloNovoPousa}
        durationInFrames={modeloNovoPousaDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={modeloNovoPousaSchema} defaultProps={modeloNovoPousaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionBenchmarkPraCaPraLa" component={MotionBenchmarkPraCaPraLa}
        durationInFrames={benchmarkPraCaPraLaDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={benchmarkPraCaPraLaSchema} defaultProps={benchmarkPraCaPraLaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionAvisoNoMeioDaLigacao" component={MotionAvisoNoMeioDaLigacao}
        durationInFrames={avisoNoMeioDaLigacaoDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={avisoNoMeioDaLigacaoSchema} defaultProps={avisoNoMeioDaLigacaoDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionLigacaoAtendidaPorIA" component={MotionLigacaoAtendidaPorIA}
        durationInFrames={ligacaoAtendidaPorIADefaults.durF} fps={FPS} width={1920} height={1080}
        schema={ligacaoAtendidaPorIASchema} defaultProps={ligacaoAtendidaPorIADefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionVpsViraOuro" component={MotionVpsViraOuro}
        durationInFrames={vpsViraOuroDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={vpsViraOuroSchema} defaultProps={vpsViraOuroDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionCentralOperadaPorAgentes" component={MotionCentralOperadaPorAgentes}
        durationInFrames={centralOperadaPorAgentesDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={centralOperadaPorAgentesSchema} defaultProps={centralOperadaPorAgentesDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionQuatroBalcoesUmAgente" component={MotionQuatroBalcoesUmAgente}
        durationInFrames={quatroBalcoesUmAgenteDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={quatroBalcoesUmAgenteSchema} defaultProps={quatroBalcoesUmAgenteDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionLigacaoNaoPausa" component={MotionLigacaoNaoPausa}
        durationInFrames={ligacaoNaoPausaDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={ligacaoNaoPausaSchema} defaultProps={ligacaoNaoPausaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionMilEstrelasLiberaSaas" component={MotionMilEstrelasLiberaSaas}
        durationInFrames={milEstrelasLiberaSaasDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={milEstrelasLiberaSaasSchema} defaultProps={milEstrelasLiberaSaasDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionQuemPensaNaLigacao" component={MotionQuemPensaNaLigacao}
        durationInFrames={quemPensaNaLigacaoDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={quemPensaNaLigacaoSchema} defaultProps={quemPensaNaLigacaoDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionComandoSshMontado" component={MotionComandoSshMontado}
        durationInFrames={comandoSshMontadoDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={comandoSshMontadoSchema} defaultProps={comandoSshMontadoDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionChegouAHoraDaLigacao" component={MotionChegouAHoraDaLigacao}
        durationInFrames={chegouAHoraDaLigacaoDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={chegouAHoraDaLigacaoSchema} defaultProps={chegouAHoraDaLigacaoDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionTresDefeitosDaLigacao" component={MotionTresDefeitosDaLigacao}
        durationInFrames={tresDefeitosDaLigacaoDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={tresDefeitosDaLigacaoSchema} defaultProps={tresDefeitosDaLigacaoDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionForkVersaoSua" component={MotionForkVersaoSua}
        durationInFrames={forkVersaoSuaDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={forkVersaoSuaSchema} defaultProps={forkVersaoSuaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionEcossistemaSeConecta" component={MotionEcossistemaSeConecta}
        durationInFrames={ecossistemaSeConectaDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={ecossistemaSeConectaSchema} defaultProps={ecossistemaSeConectaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionTampaFechaAEmpresa" component={MotionTampaFechaAEmpresa}
        durationInFrames={tampaFechaAEmpresaDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={tampaFechaAEmpresaSchema} defaultProps={tampaFechaAEmpresaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionGbETamanhoDoEscritorio" component={MotionGbETamanhoDoEscritorio}
        durationInFrames={gbETamanhoDoEscritorioDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={gbETamanhoDoEscritorioSchema} defaultProps={gbETamanhoDoEscritorioDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionAvaliadorDesliga" component={MotionAvaliadorDesliga}
        durationInFrames={avaliadorDesligaDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={avaliadorDesligaSchema} defaultProps={avaliadorDesligaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionContribuidorNaNegociacao" component={MotionContribuidorNaNegociacao}
        durationInFrames={contribuidorNaNegociacaoDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={contribuidorNaNegociacaoSchema} defaultProps={contribuidorNaNegociacaoDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionEmpresaDentroDeCasa" component={MotionEmpresaDentroDeCasa}
        durationInFrames={empresaDentroDeCasaDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={empresaDentroDeCasaSchema} defaultProps={empresaDentroDeCasaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionIaConstroiVersoes" component={MotionIaConstroiVersoes}
        durationInFrames={iaConstroiVersoesDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={iaConstroiVersoesSchema} defaultProps={iaConstroiVersoesDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionQuatroGbVinteFuncionarios" component={MotionQuatroGbVinteFuncionarios}
        durationInFrames={quatroGbVinteFuncionariosDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={quatroGbVinteFuncionariosSchema} defaultProps={quatroGbVinteFuncionariosDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionSshNaVps16" component={MotionSshNaVps16}
        durationInFrames={sshNaVps16Defaults.durF} fps={FPS} width={1920} height={1080}
        schema={sshNaVps16Schema} defaultProps={sshNaVps16Defaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionPresidenteNaoCeo" component={MotionPresidenteNaoCeo}
        durationInFrames={presidenteNaoCeoDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={presidenteNaoCeoSchema} defaultProps={presidenteNaoCeoDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionUmTimeCincoFrentes" component={MotionUmTimeCincoFrentes}
        durationInFrames={umTimeCincoFrentesDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={umTimeCincoFrentesSchema} defaultProps={umTimeCincoFrentesDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionPromptViraTime" component={MotionPromptViraTime}
        durationInFrames={promptViraTimeDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={promptViraTimeSchema} defaultProps={promptViraTimeDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionEscritorioNaoFecha" component={MotionEscritorioNaoFecha}
        durationInFrames={escritorioNaoFechaDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={escritorioNaoFechaSchema} defaultProps={escritorioNaoFechaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionUsuarioSoDoTime" component={MotionUsuarioSoDoTime}
        durationInFrames={usuarioSoDoTimeDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={usuarioSoDoTimeSchema} defaultProps={usuarioSoDoTimeDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionAssinaturaNaoCredito" component={MotionAssinaturaNaoCredito}
        durationInFrames={assinaturaNaoCreditoDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={assinaturaNaoCreditoSchema} defaultProps={assinaturaNaoCreditoDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionTunelAtePainel" component={MotionTunelAtePainel}
        durationInFrames={tunelAtePainelDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={tunelAtePainelSchema} defaultProps={tunelAtePainelDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionTimeMoraNaVps12Dias" component={MotionTimeMoraNaVps12Dias}
        durationInFrames={timeMoraNaVps12DiasDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={timeMoraNaVps12DiasSchema} defaultProps={timeMoraNaVps12DiasDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionAgenteViraBonequinho" component={MotionAgenteViraBonequinho}
        durationInFrames={agenteViraBonequinhoDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={agenteViraBonequinhoSchema} defaultProps={agenteViraBonequinhoDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionIaCuidaDosPullRequests" component={MotionIaCuidaDosPullRequests}
        durationInFrames={iaCuidaDosPullRequestsDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={iaCuidaDosPullRequestsSchema} defaultProps={iaCuidaDosPullRequestsDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionAgentesMoramNaVps" component={MotionAgentesMoramNaVps}
        durationInFrames={agentesMoramNaVpsDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={agentesMoramNaVpsSchema} defaultProps={agentesMoramNaVpsDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionTresPassosEmpresa" component={MotionTresPassosEmpresa}
        durationInFrames={tresPassosEmpresaDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={tresPassosEmpresaSchema} defaultProps={tresPassosEmpresaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionPedeProClaudeMontar" component={MotionPedeProClaudeMontar}
        durationInFrames={pedeProClaudeMontarDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={pedeProClaudeMontarSchema} defaultProps={pedeProClaudeMontarDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionClaudeConectaPraMim" component={MotionClaudeConectaPraMim}
        durationInFrames={claudeConectaPraMimDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={claudeConectaPraMimSchema} defaultProps={claudeConectaPraMimDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionAssinaturaOuChave" component={MotionAssinaturaOuChave}
        durationInFrames={assinaturaOuChaveDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={assinaturaOuChaveSchema} defaultProps={assinaturaOuChaveDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionNodeVelhoNode24" component={MotionNodeVelhoNode24}
        durationInFrames={nodeVelhoNode24Defaults.durF} fps={FPS} width={1920} height={1080}
        schema={nodeVelhoNode24Schema} defaultProps={nodeVelhoNode24Defaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionMesesSemHumano" component={MotionMesesSemHumano}
        durationInFrames={mesesSemHumanoDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={mesesSemHumanoSchema} defaultProps={mesesSemHumanoDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionVpsNuvem24h" component={MotionVpsNuvem24h}
        durationInFrames={vpsNuvem24hDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={vpsNuvem24hSchema} defaultProps={vpsNuvem24hDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionDezAnosEsperando" component={MotionDezAnosEsperando}
        durationInFrames={dezAnosEsperandoDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={dezAnosEsperandoSchema} defaultProps={dezAnosEsperandoDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionChegouHoje" component={MotionChegouHoje}
        durationInFrames={chegouHojeDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={chegouHojeSchema} defaultProps={chegouHojeDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionTresEspecialistasUmRelatorio" component={MotionTresEspecialistasUmRelatorio}
        durationInFrames={tresEspecialistasUmRelatorioDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={tresEspecialistasUmRelatorioSchema} defaultProps={tresEspecialistasUmRelatorioDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionDuasFerramentas" component={MotionDuasFerramentas}
        durationInFrames={duasFerramentasDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={duasFerramentasSchema} defaultProps={duasFerramentasDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionHierarquiaViraEmpresa" component={MotionHierarquiaViraEmpresa}
        durationInFrames={hierarquiaViraEmpresaDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={hierarquiaViraEmpresaSchema} defaultProps={hierarquiaViraEmpresaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionMitTudoLivre" component={MotionMitTudoLivre}
        durationInFrames={mitTudoLivreDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={mitTudoLivreSchema} defaultProps={mitTudoLivreDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionTodoMundoFalaOpenBot" component={MotionTodoMundoFalaOpenBot}
        durationInFrames={todoMundoFalaOpenBotDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={todoMundoFalaOpenBotSchema} defaultProps={todoMundoFalaOpenBotDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionVoceEInvestidor" component={MotionVoceEInvestidor}
        durationInFrames={voceEInvestidorDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={voceEInvestidorSchema} defaultProps={voceEInvestidorDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionYoutubeNasDuas" component={MotionYoutubeNasDuas}
        durationInFrames={youtubeNasDuasDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={youtubeNasDuasSchema} defaultProps={youtubeNasDuasDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionAfiliadoProdutoFisico" component={MotionAfiliadoProdutoFisico}
        durationInFrames={afiliadoProdutoFisicoDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={afiliadoProdutoFisicoSchema} defaultProps={afiliadoProdutoFisicoDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionRamPorAgente" component={MotionRamPorAgente}
        durationInFrames={ramPorAgenteDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={ramPorAgenteSchema} defaultProps={ramPorAgenteDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionCadaAgenteSozinho" component={MotionCadaAgenteSozinho}
        durationInFrames={cadaAgenteSozinhoDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={cadaAgenteSozinhoSchema} defaultProps={cadaAgenteSozinhoDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionFiqueAVontade" component={MotionFiqueAVontade}
        durationInFrames={fiqueAVontadeDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={fiqueAVontadeSchema} defaultProps={fiqueAVontadeDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionMesmoPromptNasDuas" component={MotionMesmoPromptNasDuas}
        durationInFrames={mesmoPromptNasDuasDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={mesmoPromptNasDuasSchema} defaultProps={mesmoPromptNasDuasDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionViewsPorInscrito" component={MotionViewsPorInscrito}
        durationInFrames={viewsPorInscritoDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={viewsPorInscritoSchema} defaultProps={viewsPorInscritoDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionRendaPagaFerramentas" component={MotionRendaPagaFerramentas}
        durationInFrames={rendaPagaFerramentasDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={rendaPagaFerramentasSchema} defaultProps={rendaPagaFerramentasDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionTudoRodandoNaVps" component={MotionTudoRodandoNaVps}
        durationInFrames={tudoRodandoNaVpsDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={tudoRodandoNaVpsSchema} defaultProps={tudoRodandoNaVpsDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionRotinaTodoDia" component={MotionRotinaTodoDia}
        durationInFrames={rotinaTodoDiaDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={rotinaTodoDiaSchema} defaultProps={rotinaTodoDiaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionNaEmpresaPodeVenderNao" component={MotionNaEmpresaPodeVenderNao}
        durationInFrames={naEmpresaPodeVenderNaoDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={naEmpresaPodeVenderNaoSchema} defaultProps={naEmpresaPodeVenderNaoDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionLiderDelegaATarefa" component={MotionLiderDelegaATarefa}
        durationInFrames={liderDelegaATarefaDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={liderDelegaATarefaSchema} defaultProps={liderDelegaATarefaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionTerrenoAlugado" component={MotionTerrenoAlugado}
        durationInFrames={terrenoAlugadoDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={terrenoAlugadoSchema} defaultProps={terrenoAlugadoDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionVendoComoAfiliado" component={MotionVendoComoAfiliado}
        durationInFrames={vendoComoAfiliadoDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={vendoComoAfiliadoSchema} defaultProps={vendoComoAfiliadoDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionVereditoDoisPontos" component={MotionVereditoDoisPontos}
        durationInFrames={vereditoDoisPontosDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={vereditoDoisPontosSchema} defaultProps={vereditoDoisPontosDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionUmDeCadaVezOuLideranca" component={MotionUmDeCadaVezOuLideranca}
        durationInFrames={umDeCadaVezOuLiderancaDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={umDeCadaVezOuLiderancaSchema} defaultProps={umDeCadaVezOuLiderancaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionCanaisETimesAutonomos" component={MotionCanaisETimesAutonomos}
        durationInFrames={canaisETimesAutonomosDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={canaisETimesAutonomosSchema} defaultProps={canaisETimesAutonomosDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionQuatroTimes" component={MotionQuatroTimes}
        durationInFrames={quatroTimesDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={quatroTimesSchema} defaultProps={quatroTimesDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionAguaLimpa" component={MotionAguaLimpa}
        durationInFrames={aguaLimpaDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={aguaLimpaSchema} defaultProps={aguaLimpaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionBolaDeNeveInscritos" component={MotionBolaDeNeveInscritos}
        durationInFrames={bolaDeNeveInscritosDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={bolaDeNeveInscritosSchema} defaultProps={bolaDeNeveInscritosDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionReviewOuEmpresa" component={MotionReviewOuEmpresa}
        durationInFrames={reviewOuEmpresaDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={reviewOuEmpresaSchema} defaultProps={reviewOuEmpresaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionNaoESaas" component={MotionNaoESaas}
        durationInFrames={naoESaasDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={naoESaasSchema} defaultProps={naoESaasDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionContaDosDuzentos" component={MotionContaDosDuzentos}
        durationInFrames={contaDosDuzentosDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={contaDosDuzentosSchema} defaultProps={contaDosDuzentosDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionMaestroEInvestidor" component={MotionMaestroEInvestidor}
        durationInFrames={maestroEInvestidorDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={maestroEInvestidorSchema} defaultProps={maestroEInvestidorDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionMitPermiteMonetizar" component={MotionMitPermiteMonetizar}
        durationInFrames={mitPermiteMonetizarDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={mitPermiteMonetizarSchema} defaultProps={mitPermiteMonetizarDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionPrateleiraDeProdutos" component={MotionPrateleiraDeProdutos}
        durationInFrames={prateleiraDeProdutosDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={prateleiraDeProdutosSchema} defaultProps={prateleiraDeProdutosDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionJanelaDoLancamento" component={MotionJanelaDoLancamento}
        durationInFrames={janelaDoLancamentoDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={janelaDoLancamentoSchema} defaultProps={janelaDoLancamentoDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionVinteOuCemDolares" component={MotionVinteOuCemDolares}
        durationInFrames={vinteOuCemDolaresDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={vinteOuCemDolaresSchema} defaultProps={vinteOuCemDolaresDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionOperaTudoDigital" component={MotionOperaTudoDigital}
        durationInFrames={operaTudoDigitalDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={operaTudoDigitalSchema} defaultProps={operaTudoDigitalDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionForkComLinkAfiliado" component={MotionForkComLinkAfiliado}
        durationInFrames={forkComLinkAfiliadoDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={forkComLinkAfiliadoSchema} defaultProps={forkComLinkAfiliadoDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionPrecisaSerVista" component={MotionPrecisaSerVista}
        durationInFrames={precisaSerVistaDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={precisaSerVistaSchema} defaultProps={precisaSerVistaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionAfiliadoDeCorretora" component={MotionAfiliadoDeCorretora}
        durationInFrames={afiliadoDeCorretoraDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={afiliadoDeCorretoraSchema} defaultProps={afiliadoDeCorretoraDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionMetaMilInscritos" component={MotionMetaMilInscritos}
        durationInFrames={metaMilInscritosDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={metaMilInscritosSchema} defaultProps={metaMilInscritosDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionTerrenoEMaoDeObra" component={MotionTerrenoEMaoDeObra}
        durationInFrames={terrenoEMaoDeObraDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={terrenoEMaoDeObraSchema} defaultProps={terrenoEMaoDeObraDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionCnpjSeuIaDentro" component={MotionCnpjSeuIaDentro}
        durationInFrames={cnpjSeuIaDentroDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={cnpjSeuIaDentroSchema} defaultProps={cnpjSeuIaDentroDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionAssinaturaSemToken" component={MotionAssinaturaSemToken}
        durationInFrames={assinaturaSemTokenDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={assinaturaSemTokenSchema} defaultProps={assinaturaSemTokenDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionPostoDeGasolina" component={MotionPostoDeGasolina}
        durationInFrames={postoDeGasolinaDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={postoDeGasolinaSchema} defaultProps={postoDeGasolinaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionClaudeCriaOTime" component={MotionClaudeCriaOTime}
        durationInFrames={claudeCriaOTimeDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={claudeCriaOTimeSchema} defaultProps={claudeCriaOTimeDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionTresFerramentasUmaLicenca" component={MotionTresFerramentasUmaLicenca}
        durationInFrames={tresFerramentasUmaLicencaDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={tresFerramentasUmaLicencaSchema} defaultProps={tresFerramentasUmaLicencaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionTresVendasCincoDias" component={MotionTresVendasCincoDias}
        durationInFrames={tresVendasCincoDiasDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={tresVendasCincoDiasSchema} defaultProps={tresVendasCincoDiasDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionVpsAndarDoPredio" component={MotionVpsAndarDoPredio}
        durationInFrames={vpsAndarDoPredioDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={vpsAndarDoPredioSchema} defaultProps={vpsAndarDoPredioDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionNegocioHibrido" component={MotionNegocioHibrido}
        durationInFrames={negocioHibridoDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={negocioHibridoSchema} defaultProps={negocioHibridoDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionCartaoVidro" component={MotionCartaoVidro}
        durationInFrames={cartaoVidroDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={cartaoVidroSchema} defaultProps={cartaoVidroDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionDarkOuMeio" component={MotionDarkOuMeio}
        durationInFrames={darkOuMeioDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={darkOuMeioSchema} defaultProps={darkOuMeioDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionEsteiraDeAgentes" component={MotionEsteiraDeAgentes}
        durationInFrames={esteiraDeAgentesDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={esteiraDeAgentesSchema} defaultProps={esteiraDeAgentesDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionClaudeNaSuaMaquina" component={MotionClaudeNaSuaMaquina}
        durationInFrames={claudeNaSuaMaquinaDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={claudeNaSuaMaquinaSchema} defaultProps={claudeNaSuaMaquinaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionRecapSuaVez" component={MotionRecapSuaVez}
        durationInFrames={recapSuaVezDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={recapSuaVezSchema} defaultProps={recapSuaVezDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionCanalVendeSistema" component={MotionCanalVendeSistema}
        durationInFrames={canalVendeSistemaDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={canalVendeSistemaSchema} defaultProps={canalVendeSistemaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionSoftwareHouseAutonoma" component={MotionSoftwareHouseAutonoma}
        durationInFrames={softwareHouseAutonomaDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={softwareHouseAutonomaSchema} defaultProps={softwareHouseAutonomaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionEscopoViraProduto" component={MotionEscopoViraProduto}
        durationInFrames={escopoViraProdutoDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={escopoViraProdutoSchema} defaultProps={escopoViraProdutoDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionOQueDiferencia" component={MotionOQueDiferencia}
        durationInFrames={oQueDiferenciaDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={oQueDiferenciaSchema} defaultProps={oQueDiferenciaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionAcessoRestrito" component={MotionAcessoRestrito}
        durationInFrames={acessoRestritoDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={acessoRestritoSchema} defaultProps={acessoRestritoDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionLicencaComercial" component={MotionLicencaComercial}
        durationInFrames={licencaComercialDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={licencaComercialSchema} defaultProps={licencaComercialDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionSuporteNosComentarios" component={MotionSuporteNosComentarios}
        durationInFrames={suporteNosComentariosDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={suporteNosComentariosSchema} defaultProps={suporteNosComentariosDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionColetaFeedback" component={MotionColetaFeedback}
        durationInFrames={coletaFeedbackDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={coletaFeedbackSchema} defaultProps={coletaFeedbackDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionFundacaoDoPredio" component={MotionFundacaoDoPredio}
        durationInFrames={fundacaoDoPredioDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={fundacaoDoPredioSchema} defaultProps={fundacaoDoPredioDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionAtalhosDoTerminal" component={MotionAtalhosDoTerminal}
        durationInFrames={atalhosDoTerminalDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={atalhosDoTerminalSchema} defaultProps={atalhosDoTerminalDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionEntrevistaDoClaude" component={MotionEntrevistaDoClaude}
        durationInFrames={entrevistaDoClaudeDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={entrevistaDoClaudeSchema} defaultProps={entrevistaDoClaudeDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionPortaDeEntradaDoLogin" component={MotionPortaDeEntradaDoLogin}
        durationInFrames={portaDeEntradaDoLoginDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={portaDeEntradaDoLoginSchema} defaultProps={portaDeEntradaDoLoginDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionVideosTrabalhamSozinhos" component={MotionVideosTrabalhamSozinhos}
        durationInFrames={videosTrabalhamSozinhosDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={videosTrabalhamSozinhosSchema} defaultProps={videosTrabalhamSozinhosDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionLinhagemAteONod" component={MotionLinhagemAteONod}
        durationInFrames={linhagemAteONodDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={linhagemAteONodSchema} defaultProps={linhagemAteONodDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionEstruturaTrabalhaSozinha" component={MotionEstruturaTrabalhaSozinha}
        durationInFrames={estruturaTrabalhaSozinhaDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={estruturaTrabalhaSozinhaSchema} defaultProps={estruturaTrabalhaSozinhaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionTodoFluxoTemGatilho" component={MotionTodoFluxoTemGatilho}
        durationInFrames={todoFluxoTemGatilhoDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={todoFluxoTemGatilhoSchema} defaultProps={todoFluxoTemGatilhoDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionTrilhoFixo" component={MotionTrilhoFixo}
        durationInFrames={trilhoFixoDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={trilhoFixoSchema} defaultProps={trilhoFixoDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionAgentePedeAoHumano" component={MotionAgentePedeAoHumano}
        durationInFrames={agentePedeAoHumanoDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={agentePedeAoHumanoSchema} defaultProps={agentePedeAoHumanoDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionCercaDoDono" component={MotionCercaDoDono}
        durationInFrames={cercaDoDonoDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={cercaDoDonoSchema} defaultProps={cercaDoDonoDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionDigitalOuFisico" component={MotionDigitalOuFisico}
        durationInFrames={digitalOuFisicoDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={digitalOuFisicoSchema} defaultProps={digitalOuFisicoDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionEsteiraDoCanalAutonomo" component={MotionEsteiraDoCanalAutonomo}
        durationInFrames={esteiraDoCanalAutonomoDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={esteiraDoCanalAutonomoSchema} defaultProps={esteiraDoCanalAutonomoDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionLicencaApache" component={MotionLicencaApache}
        durationInFrames={licencaApacheDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={licencaApacheSchema} defaultProps={licencaApacheDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionDoGratisAoCloud" component={MotionDoGratisAoCloud}
        durationInFrames={doGratisAoCloudDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={doGratisAoCloudSchema} defaultProps={doGratisAoCloudDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionMemoriaDoComputador" component={MotionMemoriaDoComputador}
        durationInFrames={memoriaDoComputadorDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={memoriaDoComputadorSchema} defaultProps={memoriaDoComputadorDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionTunelAteAVps" component={MotionTunelAteAVps}
        durationInFrames={tunelAteAVpsDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={tunelAteAVpsSchema} defaultProps={tunelAteAVpsDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionCofreDeSenhas" component={MotionCofreDeSenhas}
        durationInFrames={cofreDeSenhasDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={cofreDeSenhasSchema} defaultProps={cofreDeSenhasDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionChatOuOrganograma" component={MotionChatOuOrganograma}
        durationInFrames={chatOuOrganogramaDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={chatOuOrganogramaSchema} defaultProps={chatOuOrganogramaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionBombrilNaAntena" component={MotionBombrilNaAntena}
        durationInFrames={bombrilNaAntenaDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={bombrilNaAntenaSchema} defaultProps={bombrilNaAntenaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionEmpresaDePecas" component={MotionEmpresaDePecas}
        durationInFrames={empresaDePecasDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={empresaDePecasSchema} defaultProps={empresaDePecasDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionReuniaoComIA" component={MotionReuniaoComIA}
        durationInFrames={reuniaoComIADefaults.durF} fps={FPS} width={1920} height={1080}
        schema={reuniaoComIASchema} defaultProps={reuniaoComIADefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionVozComFerramentas" component={MotionVozComFerramentas}
        durationInFrames={vozComFerramentasDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={vozComFerramentasSchema} defaultProps={vozComFerramentasDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionMilEstrelas" component={MotionMilEstrelas}
        durationInFrames={milEstrelasDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={milEstrelasSchema} defaultProps={milEstrelasDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionAnatomiaDoAgente" component={MotionAnatomiaDoAgente}
        durationInFrames={anatomiaDoAgenteDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={anatomiaDoAgenteSchema} defaultProps={anatomiaDoAgenteDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionFerramentasNaLigacao" component={MotionFerramentasNaLigacao}
        durationInFrames={ferramentasNaLigacaoDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={ferramentasNaLigacaoSchema} defaultProps={ferramentasNaLigacaoDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionVpsMaoUnica" component={MotionVpsMaoUnica}
        durationInFrames={vpsMaoUnicaDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={vpsMaoUnicaSchema} defaultProps={vpsMaoUnicaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionMotorDeVoz" component={MotionMotorDeVoz}
        durationInFrames={motorDeVozDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={motorDeVozSchema} defaultProps={motorDeVozDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionPipelineDaVoz" component={MotionPipelineDaVoz}
        durationInFrames={pipelineDaVozDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={pipelineDaVozSchema} defaultProps={pipelineDaVozDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionLoopDeOtimizacao" component={MotionLoopDeOtimizacao}
        durationInFrames={loopDeOtimizacaoDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={loopDeOtimizacaoSchema} defaultProps={loopDeOtimizacaoDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionDezMilEstrelas" component={MotionDezMilEstrelas}
        durationInFrames={dezMilEstrelasDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={dezMilEstrelasSchema} defaultProps={dezMilEstrelasDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionSeteNaVps" component={MotionSeteNaVps}
        durationInFrames={seteNaVpsDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={seteNaVpsSchema} defaultProps={seteNaVpsDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionInvestidorEAgentes" component={MotionInvestidorEAgentes}
        durationInFrames={investidorEAgentesDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={investidorEAgentesSchema} defaultProps={investidorEAgentesDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionTiposDeOperacao" component={MotionTiposDeOperacao}
        durationInFrames={tiposDeOperacaoDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={tiposDeOperacaoSchema} defaultProps={tiposDeOperacaoDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionEstruturaFechada" component={MotionEstruturaFechada}
        durationInFrames={estruturaFechadaDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={estruturaFechadaSchema} defaultProps={estruturaFechadaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionBolhaDaIA" component={MotionBolhaDaIA}
        durationInFrames={bolhaDaIADefaults.durF} fps={FPS} width={1920} height={1080}
        schema={bolhaDaIASchema} defaultProps={bolhaDaIADefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionLoopDeConteudo" component={MotionLoopDeConteudo}
        durationInFrames={loopDeConteudoDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={loopDeConteudoSchema} defaultProps={loopDeConteudoDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionNaoDelegavel" component={MotionNaoDelegavel}
        durationInFrames={naoDelegavelDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={naoDelegavelSchema} defaultProps={naoDelegavelDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionMaquinaDeReciprocidade" component={MotionMaquinaDeReciprocidade}
        durationInFrames={maquinaDeReciprocidadeDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={maquinaDeReciprocidadeSchema} defaultProps={maquinaDeReciprocidadeDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionCustoZero" component={MotionCustoZero}
        durationInFrames={custoZeroDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={custoZeroSchema} defaultProps={custoZeroDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionModeloCaroTarefaSimples" component={MotionModeloCaroTarefaSimples}
        durationInFrames={modeloCaroTarefaSimplesDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={modeloCaroTarefaSimplesSchema} defaultProps={modeloCaroTarefaSimplesDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionAvisoNoWhatsapp" component={MotionAvisoNoWhatsapp}
        durationInFrames={avisoNoWhatsappDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={avisoNoWhatsappSchema} defaultProps={avisoNoWhatsappDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionOitoGigas" component={MotionOitoGigas}
        durationInFrames={oitoGigasDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={oitoGigasSchema} defaultProps={oitoGigasDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionEntrevistaAoRelatorio" component={MotionEntrevistaAoRelatorio}
        durationInFrames={entrevistaAoRelatorioDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={entrevistaAoRelatorioSchema} defaultProps={entrevistaAoRelatorioDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionInstalaTreinaTesta" component={MotionInstalaTreinaTesta}
        durationInFrames={instalaTreinaTestaDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={instalaTreinaTestaSchema} defaultProps={instalaTreinaTestaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionRespostaEmTrintaMin" component={MotionRespostaEmTrintaMin}
        durationInFrames={respostaEmTrintaMinDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={respostaEmTrintaMinSchema} defaultProps={respostaEmTrintaMinDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionSkillMontaCliente" component={MotionSkillMontaCliente}
        durationInFrames={skillMontaClienteDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={skillMontaClienteSchema} defaultProps={skillMontaClienteDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionCelularChatbot" component={MotionCelularChatbot}
        durationInFrames={celularChatbotDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={celularChatbotSchema} defaultProps={celularChatbotDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionDominioApontaVps" component={MotionDominioApontaVps}
        durationInFrames={dominioApontaVpsDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={dominioApontaVpsSchema} defaultProps={dominioApontaVpsDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionDuzentosContribuidores" component={MotionDuzentosContribuidores}
        durationInFrames={duzentosContribuidoresDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={duzentosContribuidoresSchema} defaultProps={duzentosContribuidoresDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionIaRespondeComentarios" component={MotionIaRespondeComentarios}
        durationInFrames={iaRespondeComentariosDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={iaRespondeComentariosSchema} defaultProps={iaRespondeComentariosDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionCelularViraSistema" component={MotionCelularViraSistema}
        durationInFrames={celularViraSistemaDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={celularViraSistemaSchema} defaultProps={celularViraSistemaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionAluguelXEstrutura" component={MotionAluguelXEstrutura}
        durationInFrames={aluguelXEstruturaDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={aluguelXEstruturaSchema} defaultProps={aluguelXEstruturaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionFollowUpPassivo" component={MotionFollowUpPassivo}
        durationInFrames={followUpPassivoDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={followUpPassivoSchema} defaultProps={followUpPassivoDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionViraSaas" component={MotionViraSaas}
        durationInFrames={viraSaasDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={viraSaasSchema} defaultProps={viraSaasDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionModulosOpcionais" component={MotionModulosOpcionais}
        durationInFrames={modulosOpcionaisDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={modulosOpcionaisSchema} defaultProps={modulosOpcionaisDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionHumanoNoLoop" component={MotionHumanoNoLoop}
        durationInFrames={humanoNoLoopDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={humanoNoLoopSchema} defaultProps={humanoNoLoopDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionQuatroOuOitoGB" component={MotionQuatroOuOitoGB}
        durationInFrames={quatroOuOitoGBDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={quatroOuOitoGBSchema} defaultProps={quatroOuOitoGBDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionInstaladorEmFases" component={MotionInstaladorEmFases}
        durationInFrames={instaladorEmFasesDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={instaladorEmFasesSchema} defaultProps={instaladorEmFasesDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionClaudeInstalaNaVps" component={MotionClaudeInstalaNaVps}
        durationInFrames={claudeInstalaNaVpsDefaults.durF} fps={FPS} width={1920} height={1080}
        schema={claudeInstalaNaVpsSchema} defaultProps={claudeInstalaNaVpsDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF })} />
      <Composition id="MotionProva" component={MotionProva}
        durationInFrames={120} fps={FPS} width={1920} height={1080}
        schema={provaSchema} defaultProps={provaDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 120 })} />
      <Composition id="MotionVpsInstala" component={MotionVpsInstala}
        durationInFrames={150} fps={FPS} width={1920} height={1080}
        schema={vpsSchema} defaultProps={vpsDefaults} />
      <Composition id="MotionAbrirTerminal" component={MotionAbrirTerminal}
        durationInFrames={150} fps={FPS} width={1920} height={1080}
        schema={termSchema} defaultProps={termDefaults}
        calculateMetadata={({ props }) => ({ durationInFrames: props.durF ?? 150 })} />
    </>
  );
};

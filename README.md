# Uai Cicloviagem

AL Sistemas · `0.1.0-beta.1` (versionCode 19)

Central de cicloviagem offline-first. Uma interface Vue 3 / TypeScript / Vite, Android via Capacitor 8 (SDK 36), navegador/PWA, IndexedDB via Dexie. API Node.js, MongoDB Atlas. Identificador `alsistemas.uaicicloviagem`.

## Funcionalidades atuais

- Tela inicial baseada na captura aprovada: saldo, receitas/despesas do dia, autonomia, estoque, atalhos, doze módulos e navegação inferior. Sem saldo fictício.
- Finanças em centavos inteiros, carteiras, reservas, transferências, contas a pagar, categorias, extrato filtrável, relatórios mensais e orçamento diário. Orçamento mensal separado do saldo real, com edição, categorias, renda líquida por descontos manuais, VA/VR restritos, frequência diária ou por dia trabalhado, reserva planejada e projeção de 3/6/12 meses.
- Reciclagem: cadastro/edição de materiais e compradores, histórico de preços, conversão unidades/peso, metas persistentes por material, estoque, coletas, vendas parciais vinculadas a carteiras e metas, relatório mensal e lançamento financeiro pelo dinheiro recebido.
- Compras: listas editáveis com limite, estabelecimento, categorias, catálogo reutilizável, favoritos, código de barras manual, preço-alvo, observações de preço e comparação do último registro por estabelecimento. Quantidade prevista e comprada separadas; conclusão registra somente despesa real. Sem frete presumido.
- Combustíveis: gasto avulso, comparação gasolina/etanol, estoque de gás em gramas e álcool em mL, compra por quantidade/cartuchos, estoque já adquirido, consumo, média de sete dias, autonomia e custo diário estimados com preço da última compra. Compras lançam despesa única; consumo não altera saldo.
- Viagem e rotas: várias viagens, etapas ordenáveis, origem/destino, distância em km, ritmo diário, dias manuais (inclusive descanso), orçamento diário e extras, previsão de chegada, progresso por etapas concluídas e insuficiência do saldo disponível para o orçamento restante. Previsões não geram lançamentos. Registros de rotas antigos continuam acessíveis em aba própria.
- Bicicleta: hodômetro acumulado manual, histórico de leituras, componentes editáveis, intervalos de revisão em km e dias, histórico de revisões e trocas, custos e lançamento opcional em carteira. Anotações antigas preservadas.
- Bagagem: inventário com quantidade planejada e embalada, peso unitário opcional, categorias, compartimentos dianteiro/traseiro/quadro/mochila/outro, limites de carga configuráveis, pesquisa, filtros e checklist reiniciável. Pesos desconhecidos são explicitamente sinalizados. Anotações antigas permanecem separadas.
- Energia: baterias/powerbanks (Wh ou mAh e tensão nominal), carga e eficiência, painéis solares com horas equivalentes de sol pleno, aparelhos consumidores, balanço e autonomia estimada. Registros antigos preservados.
- Alimentação e água: cadastro em gramas, mililitros ou unidades, consumo planejado, estoque, reposição, compras vinculadas a despesas, custo diário estimado e histórico.
- Diário de viagem: anotações por data, cidade/UF, local de acampamento, acontecimentos e vínculo opcional com viagem; filtros, edição e exclusão.
- Integrações: compras concluídas podem ser vinculadas uma única vez, mediante confirmação, à bagagem, estoque de combustível ou suprimentos, ou troca de componente. O pagamento original é reutilizado.
- Ícone: bicicleta branca centralizada em verde, recursos adaptativos Android com foreground transparente e ícones PWA maskable separados.
- Backup JSON local, tema, modo local (sincronização adiada), tela Sobre e link de releases. Consulta manual às releases na central de atualizações; sem instalação automática.

Esta é uma migração parcial, não substitui todos os recursos dos cinco apps. Consulte `docs/MIGRACAO.md`. Preserve os repositórios/ZIPs e os backups de dados dos aplicativos anteriores. Importador legado parcial em Mais → Importar aplicativos antigos; veja a matriz antes de converter.

## Estabilização (beta.1)

- Exportações de backup, CSV financeiro, JSON legado e trajetos usam o seletor nativo de arquivos no Android e downloads no navegador. Limite de exportação verificado em bytes UTF-8 (32 MB). Backups continuam sem criptografia.
- Se o banco local falhar ao abrir, a interface não mostra uma base vazia; permite tentar novamente sem substituir dados.
- Metadados Android lidos do package.json (versionCode 19); workflow verifica a versão e o código de versão dos três APKs. Schema 14 mantido. Nenhuma integração online nova.
- Beta de testes: a compilação real e os testes físicos permanecem obrigatórios. Consulte `docs/VALIDACAO.md`.

## Refatoração (alpha.18)

- Orçamento, bicicleta, bagagem e formulário central divididos em componentes Vue; filtros e abas mantidos durante a navegação. Regras do orçamento, primitivas e despacho dos formulários em módulos independentes.
- Escritas locais serializadas; proteção de versões entre abas preservada. Menos validação redundante no caminho de gravação. Quantidades editáveis sem separador de milhar, filtros corrigidos após restauração e atualização compatível com alpha, beta, rc e versões estáveis.
- Ajustes de leitura, área de toque e margem da navegação; sem alteração do ícone ou da identidade visual. Schema 14 preservado; sincronização continua desativada, API piloto mantida sem uso na interface.
- Próxima etapa: estabilização, compilação e testes no aparelho. Pendências em `docs/VALIDACAO.md`.

## Conclusão local (alpha.17)

- Mais → Backups locais: envelope JSON SHA-256, compatibilidade com snapshots antigos, prévia, confirmação e checkpoint transacional anterior à restauração. Backups não criptografados; guarde fora do aparelho. Não restaurar trajetos abertos.
- Diário: uma foto JPEG comprimida por registro, até 1024 px e 240 mil caracteres codificados; o limite total de 8 milhões de caracteres continua válido. Fotos entram no backup local.
- Lembretes dentro do aplicativo: contas próximas/vencidas e revisões próximas por data/quilometragem; não são notificações Android agendadas.
- Atualizações: consulta manual de até 30 releases no repositório drilemoz/UaiCicloviagens e links de APK; requer Internet, não instala automaticamente, nem envia dados pessoais.
- Quanto Sobra: conversão parcial de renda líquida simples e contas compatíveis, preservando o JSON original. Demais campos e Uai Combustíveis continuam parcialmente/inteiramente arquivados.
- Schema 14; online adiado. Próxima etapa: refatoração, revisão visual e estabilidade, incluindo pendências locais.

## GPS prolongado e visualização offline (alpha.16)

- Rotas → Trajetos GPS: serviço de localização nativo Android em primeiro plano com notificação, iniciado pelo usuário com a tela aberta. Permissão de localização precisa e de notificações no Android 13+. Pode continuar registrando com tela apagada, sujeito às restrições do sistema. Não reinicia sozinho após encerramento, reinício ou revogação da permissão.
- Fila SQLite privada, amostras de GPS a cada ~10 s/5 m quando disponíveis. Integração em lotes de até 250 pontos ao retornar à tela; confirmação da fila apenas após gravação local bem-sucedida. Amostras descartadas pelo filtro (imprecisão, ruído, tempo, velocidade) não geram distância. Repetição de lotes não duplica pontos. Pausas e lacunas não criam distância fictícia. Se a fila ficar bloqueada, pause e use a opção de recuperação para exportar a fila pendente em JSON, removendo-a somente após gravação bem-sucedida; esses pontos arquivados não entram no hodômetro.
- O antigo limite de 1.200 pontos passou para 40.000 pontos por trajeto; fila nativa de até 50.000 amostras e snapshot de até 8 milhões de caracteres. Ainda há limites finitos para proteger a memória. Backup de até 32 MB. O formato permanece schema 13; backups grandes da alpha.16 não são compatíveis com limites da alpha.15. Finalize e exporte trajetos periodicamente. Backups durante a gravação não incluem a fila pendente; finalize antes de restaurar.
- Esquema vetorial offline norte-acima do trajeto, sem conexão, com início/fim e pausas separadas; simplificação apenas da visualização. Não inclui mapa cartográfico, ruas, relevo, download de áreas nem navegação. Exportação GPX 1.1 segmentada e JSON; Android utiliza seletor de arquivo do sistema, navegador usa download. Web permanece com GPS em primeiro plano.
- Nenhuma funcionalidade online nova. O protótipo de sincronização foi desativado na interface; backend preservado para retomada futura. Não envie dados antes de revisar limites, autenticação e segurança. Próxima etapa: backup local, importação, notificações, fotos e atualizações.

## Histórico: importação legada e GPS (alpha.15)

- Reconhece backups JSON dos cinco formatos de origem (Quanto Sobra: apenas JSON interno schema 9, não exportado pelo app original). Arquiva o JSON original na base e permite exportá-lo novamente. Conversão opcional de finanças, materiais de reciclagem e catálogo/listas pendentes; exige módulos vazios. Não converte estoque calculado nem recria despesas históricas de compras. Uai Combustíveis e Quanto Sobra são apenas arquivos históricos nesta versão.
- Rotas → Registrar trajeto GPS: criação, associação opcional com viagem, início, pausa, retomada, distância aproximada, histórico, exportação JSON. Posições registradas localmente, em primeiro plano, com permissão explícita; limite de 1.200 pontos por trajeto e limite global de snapshot preservado. Intervalos longos/pausas não contam como distância. Soma opcional ao hodômetro no encerramento, bloqueada se a leitura mudou durante o trajeto. Sem serviço de localização em segundo plano, mapa, navegação ou rastreamento remoto.
- Schema 13: migração de schema 12 cria `tracks` e `legacyImports` vazios. GPS e arquivos históricos entram no backup e na sincronização manual; contenham dados pessoais, mantenha-os em local privado. Android usa Capacitor Geolocation 8, com permissões fina e aproximada. Web exige HTTPS e autorização.

## Correções e recursos recuperados (alpha.14)

- Extrato: edição de receitas/despesas manuais e estorno de registros incorretos, com motivo obrigatório, histórico antes/depois e cópia dos vínculos removidos. Uma devolução real de dinheiro deve ser registrada como nova movimentação, não como correção histórica.
- Estornos vinculados: pagamento de conta reabre a pendência; venda devolve peso ao estoque; compra não integrada reabre item e remove preço derivado; compra de combustível/suprimento ou manutenção paga pode ser corrigida quando a validação integral permite. Compras já integradas são bloqueadas. Não há estorno parcial, desfazimento de integração ou edição direta de lançamentos vinculados.
- Carteiras: edição de nome, saldo inicial (inclusive negativo) e reserva; conta principal não pode virar reserva. Contas pendentes editáveis. Transferências incorretas podem ser estornadas. Correções podem revelar saldo negativo real; não há movimentação artificial de compensação.
- CSV UTF-8 com BOM e ponto e vírgula para extrato filtrado, transferências e contas; proteção de texto contra fórmulas. Exportação usa download da WebView/navegador e requer validação no Android.
- Duplicação de lista: copia itens e preços planejados, todos pendentes, sem copiar despesas, históricos ou integrações. Não há modelos persistentes nesta versão.

## Atualização de dados

A alpha.14 migra automaticamente snapshots e backups JSON das versões anteriores (schemas 1 a 11) para schema 12, inicializando um histórico de correções vazio. Diário e vínculos de compras começam vazios, sem inferir registros antigos. Os cadastros de energia e suprimentos novos começam vazios; as anotações de energia anteriores permanecem preservadas. O novo inventário começa vazio; as anotações antigas de bagagem são preservadas sem presumir quantidade ou peso unitário. Limites de carga começam indefinidos. Anotações antigas de bicicleta permanecem intactas; hodômetro, componentes e serviços começam vazios, sem inferir medições. Os registros antigos de rotas permanecem intactos; viagens e etapas novas começam vazias, sem inferência de origem, destino ou status. Lançamentos e IDs anteriores são preservados. Itens antigos do orçamento passam a ter categoria Outros, cobertura em dinheiro, sem descontos adicionais e uma ocorrência por período. A reserva planejada começa em zero e a estimativa manual de dias trabalhados em 22; esses parâmetros são editáveis. Os nomes de listas anteriores são preservados; compras antigas concluídas mantêm o total pago e a data do lançamento, sem inventar quantidade real ou histórico de preços. Gastos de combustível antigos permanecem intactos; novo estoque começa vazio e consumo diário começa desativado. Atualize todos os clientes e a API juntos; faça backup antes.

## Executar

Node.js 22. Em uma máquina com internet: `npm install`, `npm test`, `npm run dev`. Para web: `npm run build`. O lockfile ainda não foi produzido para o novo conjunto de dependências: execute `npm install` e versione o `package-lock.json` gerado. O workflow disponibiliza uma cópia como artifact. O lockfile original do Eu Reciclo não é compatível com as novas dependências.

## Android

O CI usa o SDK 36 do runner e gera APKs independentes `armeabi-v7a` (32 bits), `arm64-v8a` (64 bits) e `universal`. GitHub Actions → Gerar Uai Cicloviagem APK → Run workflow na branch main/master. Após validar assinatura, identidade e ABIs, publica os três arquivos `.apk` diretamente em GitHub Releases (pré-lançamento). Os artifacts ZIP continuam disponíveis temporariamente para diagnóstico, não são necessários para instalar.

Com os quatro secrets de assinatura (`ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, `ANDROID_KEY_PASSWORD`), publica release assinado com chave permanente. Sem nenhum secret, publica uma pré-release `v<versão>-debug` com APKs de teste; uma chave efêmera pode impedir atualização sem desinstalar. Exporte backup antes de desinstalar. Se os secrets estiverem incompletos, falha explicitamente. Nunca publique keystore ou secrets. Releases existentes não são sobrescritas; incremente a versão para nova publicação. Pull requests não publicam releases.

Local: `npx cap add android`, `npm run android:prepare`, `cd android && ./gradlew assembleDebug`. Requer JDK 21 e Android SDK 36. Se não houver bibliotecas nativas, os APKs por ABI poderão ter tamanhos praticamente iguais; compatibilidade também depende da versão mínima Android e WebView.

## Online

Domínios solicitados: `https://cicloviajante.iguatama.online` (VPS) e `https://cicloviajante.vercel.app` (alternativa). Nenhum foi provisionado nesta entrega. A configuração online foi adiada; `docs/DEPLOY.md` é referência histórica, não instrução para implantação agora. A API piloto é pessoal, de um único usuário, protegida por chave; ainda não há contas individuais nem sincronização automática. Os dados ficam separados por origem web/Android até sincronizar.

## Validação

`npm test` e testes do empacotamento: ver `docs/VALIDACAO.md`. O build real da beta.1, publicação e instalação em dispositivos ainda precisam ser confirmados.

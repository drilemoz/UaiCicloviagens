# Uai Cicloviagem

AL Sistemas · `0.1.0-alpha.12` (versionCode 12)

Central de cicloviagem offline-first. Uma interface Vue 3 / TypeScript / Vite, Android via Capacitor 8 (SDK 36), navegador/PWA, IndexedDB via Dexie. API Node.js, MongoDB Atlas. Identificador `alsistemas.uaicicloviagem`.

## Funcionalidades atuais

- Tela inicial baseada na captura aprovada: saldo, receitas/despesas do dia, autonomia, estoque, atalhos, dez módulos e navegação inferior. Sem saldo fictício.
- Finanças em centavos inteiros, carteiras, reservas, transferências, contas a pagar, categorias, extrato filtrável, relatórios mensais e orçamento diário. Orçamento mensal separado do saldo real, com edição, categorias, renda líquida por descontos manuais, VA/VR restritos, frequência diária ou por dia trabalhado, reserva planejada e projeção de 3/6/12 meses.
- Reciclagem: cadastro/edição de materiais e compradores, histórico de preços, conversão unidades/peso, metas persistentes por material, estoque, coletas, vendas parciais vinculadas a carteiras e metas, relatório mensal e lançamento financeiro pelo dinheiro recebido.
- Compras: listas editáveis com limite, estabelecimento, categorias, catálogo reutilizável, favoritos, código de barras manual, preço-alvo, observações de preço e comparação do último registro por estabelecimento. Quantidade prevista e comprada separadas; conclusão registra somente despesa real. Sem frete presumido.
- Combustíveis: gasto avulso, comparação gasolina/etanol, estoque de gás em gramas e álcool em mL, compra por quantidade/cartuchos, estoque já adquirido, consumo, média de sete dias, autonomia e custo diário estimados com preço da última compra. Compras lançam despesa única; consumo não altera saldo.
- Viagem e rotas: várias viagens, etapas ordenáveis, origem/destino, distância em km, ritmo diário, dias manuais (inclusive descanso), orçamento diário e extras, previsão de chegada, progresso por etapas concluídas e insuficiência do saldo disponível para o orçamento restante. Previsões não geram lançamentos. Registros de rotas antigos continuam acessíveis em aba própria.
- Bicicleta: hodômetro acumulado manual, histórico de leituras, componentes editáveis, intervalos de revisão em km e dias, histórico de revisões e trocas, custos e lançamento opcional em carteira. Anotações antigas preservadas.
- Bagagem: inventário com quantidade planejada e embalada, peso unitário opcional, categorias, compartimentos dianteiro/traseiro/quadro/mochila/outro, limites de carga configuráveis, pesquisa, filtros e checklist reiniciável. Pesos desconhecidos são explicitamente sinalizados. Anotações antigas permanecem separadas.
- Energia: baterias/powerbanks (Wh ou mAh e tensão nominal), carga e eficiência, painéis solares com horas equivalentes de sol pleno, aparelhos consumidores, balanço e autonomia estimada. Registros antigos preservados.
- Alimentação e água: cadastro em gramas, mililitros ou unidades, consumo planejado, estoque, reposição, compras vinculadas a despesas, custo diário estimado e histórico.
- Ícone: bicicleta branca centralizada em verde, recursos adaptativos Android com foreground transparente e ícones PWA maskable separados.
- Backup JSON local, tema, configuração de sincronização manual privada, tela Sobre e link de releases. Sem atualização automática nesta versão.

Esta é uma migração parcial, não substitui todos os recursos dos cinco apps. Consulte `docs/MIGRACAO.md`. Preserve os repositórios/ZIPs e os backups de dados dos aplicativos anteriores. Não há importador de formatos legados nesta entrega.

## Atualização de dados

A alpha.12 migra automaticamente snapshots e backups JSON das alpha.1–11 (schemas 1 a 9) para schema 10. Os cadastros de energia e suprimentos novos começam vazios; as anotações de energia anteriores permanecem preservadas. O novo inventário começa vazio; as anotações antigas de bagagem são preservadas sem presumir quantidade ou peso unitário. Limites de carga começam indefinidos. Anotações antigas de bicicleta permanecem intactas; hodômetro, componentes e serviços começam vazios, sem inferir medições. Os registros antigos de rotas permanecem intactos; viagens e etapas novas começam vazias, sem inferência de origem, destino ou status. Lançamentos e IDs anteriores são preservados. Itens antigos do orçamento passam a ter categoria Outros, cobertura em dinheiro, sem descontos adicionais e uma ocorrência por período. A reserva planejada começa em zero e a estimativa manual de dias trabalhados em 22; esses parâmetros são editáveis. Os nomes de listas anteriores são preservados; compras antigas concluídas mantêm o total pago e a data do lançamento, sem inventar quantidade real ou histórico de preços. Gastos de combustível antigos permanecem intactos; novo estoque começa vazio e consumo diário começa desativado. Atualize todos os clientes e a API juntos; faça backup antes.

## Executar

Node.js 22. Em uma máquina com internet: `npm install`, `npm test`, `npm run dev`. Para web: `npm run build`. O lockfile ainda não foi produzido para o novo conjunto de dependências: execute `npm install` e versione o `package-lock.json` gerado. O workflow disponibiliza uma cópia como artifact. O lockfile original do Eu Reciclo não é compatível com as novas dependências.

## Android

O CI usa o SDK 36 do runner e gera APKs independentes `armeabi-v7a` (32 bits), `arm64-v8a` (64 bits) e `universal`. GitHub Actions → Gerar Uai Cicloviagem APK → Run workflow na branch main/master. Após validar assinatura, identidade e ABIs, publica os três arquivos `.apk` diretamente em GitHub Releases (pré-lançamento). Os artifacts ZIP continuam disponíveis temporariamente para diagnóstico, não são necessários para instalar.

Com os quatro secrets de assinatura (`ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, `ANDROID_KEY_PASSWORD`), publica release assinado com chave permanente. Sem nenhum secret, publica uma pré-release `v<versão>-debug` com APKs de teste; uma chave efêmera pode impedir atualização sem desinstalar. Exporte backup antes de desinstalar. Se os secrets estiverem incompletos, falha explicitamente. Nunca publique keystore ou secrets. Releases existentes não são sobrescritas; incremente a versão para nova publicação. Pull requests não publicam releases.

Local: `npx cap add android`, `npm run android:prepare`, `cd android && ./gradlew assembleDebug`. Requer JDK 21 e Android SDK 36. Se não houver bibliotecas nativas, os APKs por ABI poderão ter tamanhos praticamente iguais; compatibilidade também depende da versão mínima Android e WebView.

## Online

Domínios solicitados: `https://cicloviajante.iguatama.online` (VPS) e `https://cicloviajante.vercel.app` (alternativa). Nenhum foi provisionado nesta entrega. Ver `docs/DEPLOY.md` para configurar ambos com o mesmo banco. A API piloto é pessoal, de um único usuário, protegida por chave; ainda não há contas individuais nem sincronização automática. Os dados ficam separados por origem web/Android até sincronizar.

## Validação

`npm test` e testes do empacotamento: ver `docs/VALIDACAO.md`. O build real da alpha.12, publicação e instalação em dispositivos ainda precisam ser confirmados.

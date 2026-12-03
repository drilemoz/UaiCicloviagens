# Validação — alpha.3

A captura da alpha.2 mostra dois artifacts (package-lock e debug) e zero Releases. A compilação debug anterior gerou um artifact de 3,7 MB; a captura não comprova instalação.

## Alterações
- Gradle ABI splits: armeabi-v7a, arm64-v8a e universal; versionCode 3, versionName 0.1.0-alpha.3, SDK 36. Mesmo versionCode nas três variantes para distribuição direta, sem Google Play.
- O coletor lê output-metadata.json real e verifica as três saídas, nomes, estrutura ZIP interna do APK e bibliotecas nativas quando presentes. Não cria APKs por simples duplicação do universal. O CI verifica também assinatura, pacote, versão e target SDK via apksigner/aapt.
- Publicação em GitHub Releases (pré-release), após testes, com permissão contents:write apenas no job publish e apenas main/master. Sem assinatura permanente, publica a tag de teste com sufixo -debug; com os quatro secrets, publica a tag normal. Não sobrescreve versões existentes. Artifacts temporários continuam como transporte e diagnóstico.

## Testes locais
- 7/7 testes Node das regras de negócio.
- 3/3 testes Python do coletor usando APKs sintéticos (com/sem bibliotecas, saída faltante e ABI incompatível). Não equivalem a APKs instaláveis.
- Aplicação do patch Gradle em estrutura de teste e repetição idempotente, node --check, YAML e bash -n aprovados.

Pendente: build Gradle/Vite real, confirmação das três saídas e assinatura, publicação no GitHub e instalação física 32/64 bits. Não há Android SDK/Gradle instalado neste ambiente; o package-lock gerado na execução anterior não foi anexado, portanto continua a política npm ci quando disponível ou npm install. A versão mínima Android depende do Capacitor gerado, não apenas da ABI. Sem bibliotecas nativas, as variantes podem ter tamanho similar. Sem mudanças funcionais ou de dados.

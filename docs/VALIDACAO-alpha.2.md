# Validação — alpha.2

## Diagnóstico do workflow anterior
O log `UaiCicloviagens-Gerar-Uai-Cicloviagem-APK-1-logs.zip`, etapa 5, mostra que o runner Ubuntu tinha cmdline-tools 20.0. A ação `android-actions/setup-android@v3` baixou cmdline-tools 16.0 e executou `sdkmanager tools`, que falhou com `Warning: Failed to find package 'tools'` e exit code 1. As etapas npm e Gradle não chegaram a rodar.

## Correção
O workflow reutiliza sdkmanager do runner, aceita licenças, instala somente platform-tools, platforms;android-36 e build-tools;36.0.0 e verifica arquivos do SDK. O script preserva a falha real de sdkmanager e evita falso erro de SIGPIPE de yes. O build usa npm ci se existir lockfile; caso contrário gera o lockfile com npm install. Versão alpha.2, versionCode 2, ID e domínios inalterados. Link de releases ajustado ao repositório efetivo do log.

## Testes executados
- `npm test`: 7/7 aprovados com Node.js 22.16.0.
- `node --check`: JS/MJS aprovados.
- Parse JSON/YAML e `bash -n`: aprovados.
- Simulação do sdkmanager com executável de teste: confirmou licenças e os três pacotes solicitados, sem pacote legado. Não equivale a instalação real do SDK.
- `npm ping`: EAI_AGAIN no registry npm. Não foi possível gerar lockfile real ou compilar web/Android localmente.

Pendente: novo workflow real no GitHub, build Vite, APK, testes físicos Android, PWA, MongoDB e implantação web. Sem alterações no esquema de dados ou nos módulos funcionais.

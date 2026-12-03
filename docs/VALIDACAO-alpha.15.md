# Validação — alpha.15

- 100 testes Node (86 regressão + 14 novos de importação, reconhecimento de formatos, duplicidade, atomicidade e GPS simulado).
- 3 testes Python de empacotamento simulado.
- Verificação de sintaxe dos módulos JS/MJS.
- SDK 36, versionCode 15, ARM 32/64/universal, publicação em Releases e ícone preservados.

Pendências: `npm install --offline` falhou ENOTCACHED em @capacitor/android, portanto nenhum build web/APK, validação Vue em runtime, GPS físico, permissões em dispositivo, modo avião, IndexedDB real ou MongoDB real foram testados. Importação validada com fixtures baseadas nos fontes, não com arquivos de dados reais. Plugin GPS 8 requer teste Android e navegador. Limite global 800 mil caracteres inclui trajetos e arquivos históricos; exporte antes de atingir o limite. Sem secrets permanentes, workflow publica debug. Atualize API/clientes juntos (schema 13). Conversão de backup parcial, conforme matriz.

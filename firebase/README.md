# Firebase central dos jogos

Projeto: cinemabattle-6ecc7. Fonte de verdade: `firebase/firestore.rules`.

Inclui CinemaBattle e Ordene. Novos jogos devem adicionar seus blocos de regras neste arquivo. Não publique regras isoladas dos repositórios individuais.

## Configuração única

1. Abra https://shell.cloud.google.com/ com a conta proprietária do projeto.
2. Revise `setup-github-identity.sh` e execute o script no Cloud Shell. Ele cria uma conta de serviço limitada à administração de regras e uma identidade federada exclusiva deste repositório, branch main e workflow. Nenhuma chave privada é criada.
3. Abra https://github.com/opaulofelipe/games/actions/workflows/firebase-rules.yml e execute Run workflow na branch main. A propagação das permissões IAM pode exigir nova tentativa.

O workflow roda automaticamente quando as regras ou o mecanismo de deploy são alterados em main. Ele compara as regras em produção com versões conhecidas e aborta se detectar regras não importadas. Se o primeiro deploy for bloqueado por divergência, obtenha as regras atuais, mescle-as com as do repositório e registre a versão atual como baseline após revisão. Não desative a proteção. A API valida o ruleset antes de atualizar o release padrão do Firestore. Não faz deploy de Hosting, Authentication, Storage ou outros bancos. Não modifica os documentos de dados.

# Política de Privacidade — Legra UFOPA

A extensão **Legra UFOPA** foi desenvolvida exclusivamente para melhorar a usabilidade, responsividade mobile e acessibilidade dos sistemas acadêmicos da Universidade Federal do Oeste do Pará (**UFOPA**).

## 1. Coleta de dados
- **Nenhum dado pessoal é coletado, armazenado em servidores externos ou compartilhado com terceiros.**
- A extensão não usa telemetria, analytics, rastreadores ou anúncios.
- A extensão não lê nem envia senhas, cookies de sessão ou dados acadêmicos para fora do navegador.

## 2. Escopo de atuação
A extensão atua exclusivamente nos domínios oficiais da UFOPA declarados em [manifest.json](manifest.json):
- `https://sigaa.ufopa.edu.br/*`
- `https://sipac.ufopa.edu.br/*`
- `https://sigadmin.ufopa.edu.br/*`
- `https://sigrh.ufopa.edu.br/*`
- `https://siged.ufopa.edu.br/*`
- `https://sigeventos.ufopa.edu.br/*`
- `https://sigeleicao.ufopa.edu.br/*`

As únicas requisições feitas pelos scripts ocorrem com política `same-origin` para o próprio domínio da UFOPA (ex.: carregar a estrutura do menu do Portal do Discente ou do SIPAC).

## 3. Armazenamento local (`storage`)
A permissão `storage` é utilizada **apenas localmente no seu navegador** para salvar preferências visuais e melhorar o carregamento da interface:
- Tema selecionado (Claro, Modo Escuro ou Alto Contraste);
- Escala de tamanho da fonte (`A+` / `A-`);
- Cache local temporário da árvore de menu para busca rápida.

Esses dados nunca saem do seu dispositivo e são apagados ao limpar os dados da extensão ou desinstalá-la.

## 4. Contato
Dúvidas, relatos de erro ou questões de segurança podem ser enviados para:
- **E-mail:** [fabioargel3@gmail.com](mailto:fabioargel3@gmail.com)

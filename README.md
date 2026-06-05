# WhatsApp Atendimento Bot - Javascript

MVP de bot para WhatsApp feito como estudo de automação de atendimento com `@wppconnect-team/wppconnect`.

O projeto simula o fluxo de atendimento de mercadinhos em condomínios fechados, com foco em cadastro inicial do cliente e apoio ao processo de liberação facial.

## Objetivo

Explorar um fluxo simples de atendimento automatizado no WhatsApp em que o usuário pode:

- solicitar atendimento humano;
- iniciar cadastro;
- informar se é maior ou menor de idade;
- enviar foto para alimentar o sistema de liberação facial;
- receber instruções para pagamento por PIX.

## Fluxo do MVP

1. O usuário recebe a mensagem inicial com as opções do menu.
2. Se escolher atendimento humano, a conversa é marcada para redirecionamento.
3. Se escolher cadastro, o bot pergunta se o usuário é maior ou menor de idade.
4. Se for maior de idade, o bot solicita selfie e dados básicos do cadastro.
5. Se for menor de idade, o fluxo orienta que o cadastro seja feito pelo responsável.
6. Se o usuário enviar uma imagem no ponto esperado do fluxo, o arquivo é baixado e salvo localmente.
7. O bot também possui uma opção simples de instrução para pagamento por PIX.

## Diagramas

### Fluxo principal

![Fluxo principal do bot](docs/whatsapp-atendimento-bot-flow.drawio.png)

Arquivo editável: [docs/whatsapp-atendimento-bot-flow.drawio](docs/whatsapp-atendimento-bot-flow.drawio)

### Máquina de estados

![Máquina de estados do bot](docs/whatsapp-atendimento-bot-state-machine.drawio.png)

Arquivo editável: [docs/whatsapp-atendimento-bot-state-machine.drawio](docs/whatsapp-atendimento-bot-state-machine.drawio)

## Regra de maioridade no fluxo

A pergunta sobre maioridade tem duas funções dentro do MVP:

1. Definir se o usuário pode concluir o próprio cadastro sozinho.
   Se for menor de idade, o fluxo exige a participação de um responsável legal, porque o cadastro não deve seguir sem autorização.

2. Apoiar regras de acesso do mercadinho.
   Dentro do contexto do projeto, a informação de maioridade também é relevante para produtos com restrição, como bebidas alcoólicas.

Ou seja, no fluxo o tema da idade não aparece apenas por causa da venda de bebidas. Ele também existe como regra de validação do próprio cadastro.

## Estrutura

- `index.js`: fluxo principal do bot e controle de estados da conversa
- `package.json`: dependências e script de execução
- `downloads/`: destino local das imagens recebidas em tempo de execução
- `docs/`: diagramas do fluxo e da máquina de estados

## Observação

Este projeto representa um estudo/MVP. A implementação foi mantida próxima da versão original, com limpeza de arquivos locais e de sessão antes da publicação.

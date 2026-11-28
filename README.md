# Sport Match — landing page de validação

Projeto acadêmico de Empreendedorismo — Sistemas de Informação, UFVJM.

## Executar

**Prévia sem servidor:** abra `index.html` no navegador, mantendo a pasta `assets` e os arquivos CSS e JS no mesmo diretório. As respostas ficam no armazenamento local do navegador; o rodapé permite exportar CSV ou limpar os testes. Essa modalidade não coleta dados de outros visitantes.

**Coleta centralizada:** instale Node.js 20 ou superior; abra um terminal nesta pasta e execute:

```sh
node server.js
```

Acesse `http://localhost:3000`. O servidor usa somente recursos nativos do Node.js. Registros ficam em `private-data/responses.jsonl`, fora das rotas públicas. Para gerar um CSV (separador ponto e vírgula, UTF-8):

```sh
node server.js --export
```

O arquivo resultante será `private-data/responses.csv`. Não compartilhe essa pasta, pois contém contatos pessoais. Use `SPORT_MATCH_DATA` para indicar um diretório privado/persistente diferente. Para disponibilização externa, configure o ambiente com HTTPS, acesso restrito aos dados, proteção contra spam/abuso, backup, revisão de privacidade e armazenamento persistente. Por padrão, o servidor escuta apenas em 127.0.0.1; configure `HOST=0.0.0.0` e `PORT` se a plataforma de hospedagem exigir. O servidor é um exemplo acadêmico, não uma solução de produção endurecida.

Não há envio automático de e-mail; a equipe poderá contatar voluntários posteriormente, ou implementar uma integração própria. Antes da publicação, substitua o aviso de privacidade provisório por informações verificadas da equipe (canal de contato, prazo de conservação, processo de exclusão e demais informações aplicáveis). Confirme também a autorização de uso das imagens retiradas do protótipo enviado. Não publique os registros pessoais.

## O que a página mede

- Formulário de interesse do praticante e formulário separado de parceria com estabelecimento. Inclui modalidade, cidade, contato e autorização explícita. Telefone é opcional; gênero foi omitido por não ser necessário à finalidade imediata.
- Questionários de preço separados, sem dados de contato. Cada perfil responde qual seria o valor mensal máximo, incluindo zero, outro valor e indecisão. A referência de R$ 10/mês para praticantes vem do roteiro de ideação. As faixas para estabelecimentos foram definidas para o teste, não são preços confirmados. O modelo de divulgação, sem comissão de aluguel, segue o documento de validação mais específico.
- `kind=interest` identifica contatos; `kind=price` identifica opiniões sobre preço. `profile=athlete` identifica praticantes e `profile=partner`, estabelecimentos. `maxMonthly` é numérico em reais; vazio significa indecisão e zero significa que não pagaria. `benefit` é opcional.
- As respostas são intenção declarada e não comprovam vendas. Não há deduplicação nem contagem de visitantes; portanto, não calcule conversão de visitantes sem instrumentação adicional. Não há vinculação automática entre contatos e pesquisas de preço, para preservar a separação das respostas.

## Arquivos

- `index.html`: conteúdo, seções, formulários e diálogos.
- `style.css`: identidade azul e grafite, responsividade e acessibilidade visual.
- `script.js`: carrossel, formulários, validação nativa, modo local e envio ao servidor.
- `server.js`: servidor opcional, validação e gravação de respostas e exportação CSV.
- `assets/`: recortes ilustrativos do protótipo fornecido pelo grupo.

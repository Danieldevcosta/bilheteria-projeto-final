# Bilheteria concorrente

Link do vídeo: [Assistir à apresentação](https://drive.google.com/drive/folders/1yZxqjL9GTj6yCeq0t8AUaRSf0bFVYlp9?usp=sharing)

## Integrantes

| Nome | Usuário do GitHub | Parte principal |
| LUIS HENRIQUE ARAUJO BELMONT | Luishenriquebelmont | Desenvolvimento do sistema, testes automatizados e simulação de pedidos concorrentes|
| Daniel da Costa Bezerril | Danieldevcosta | Desenvolvimento do sistema, testes automatizados e simulação de pedidos concorrentes |



## Execução

Instalar as dependências:

    npm install

Executar os testes:

    npm test

Iniciar o servidor:

    npm start

Em outro terminal, executar a simulação:

    npm run bench

## Decisões

1. **Concorrência:** As poltronas são reservadas antes do pagamento para impedir que duas pessoas comprem o mesmo lugar. Enquanto um pedido aguarda a aprovação do pagamento, outros pedidos podem ser atendidos normalmente. Se a reserva acontecesse depois do await, duas pessoas poderiam ser cobradas pela mesma poltrona.

2. **OO:** A classe Evento utiliza um atributo privado para armazenar as poltronas vendidas, impedindo alterações externas. Todas as poltronas do pedido são verificadas antes da reserva, evitando que uma compra seja realizada parcialmente. As classes de erro utilizam herança para que o servidor possa identificar cada problema e retornar o status HTTP correspondente.

3. **Funcional:** As funções responsáveis pelos preços não modificam os dados recebidos e não dependem de informações externas. Utilizamos map para montar os ingressos e reduce para somar seus valores. Isso facilita os testes e torna os cálculos mais previsíveis.

4. **Outro paradigma:** O cálculo dos preços também poderia ser desenvolvido utilizando orientação a objetos, com uma classe responsável pelos valores e pelas taxas. Entretanto, a programação funcional é mais simples nesse caso, pois não precisamos armazenar estados para realizar os cálculos.

5. **Concorrente e paralelo:** A concorrência permite que o Node.js atenda outros pedidos enquanto aguarda a conclusão de um pagamento. Já o paralelismo permite que operações sejam executadas ao mesmo tempo em diferentes núcleos ou processos. Caso o sistema utilizasse vários processos com dados compartilhados, seria necessário utilizar mecanismos como transações no banco de dados para evitar reservas duplicadas.

## Resultados do bench

| Cenário | Pedidos | Tempo (ms) | Vendidos | Poltrona ocupada | Falha de pagamento |
| --- | ---: | ---: | ---: | ---: | ---: |
| Padrão (main.ts) | 200 | 249 | 94 | 100 | 6 |

O sistema processou 200 pedidos em 249 milissegundos, alcançando uma média de 803 pedidos por segundo.

Dos 200 pedidos realizados, 94 foram aprovados, 100 foram recusados por poltronas ocupadas e 6 apresentaram falhas no pagamento.

As 6 poltronas cujos pagamentos falharam foram liberadas e ficaram disponíveis para novas compras.

Os resultados mostram que o sistema conseguiu atender aos pedidos concorrentes sem vender a mesma poltrona duas vezes.

## Testes automatizados

Todos os testes disponibilizados pelo professor foram aprovados, alcançando 16 de 16 pontos (100%).
## Rotas da API

| Método | Rota | Descrição |
| --- | --- | --- |
| GET | /eventos | Lista os eventos cadastrados e a quantidade de poltronas disponíveis |
| POST | /reservas | Processa os pedidos de compra de ingressos |

## Códigos de resposta HTTP

| Código | Descrição |
| --- | --- |
| 200 | Consulta realizada com sucesso |
| 201 | Reserva realizada com sucesso |
| 400 | Dados inválidos |
| 404 | Evento não encontrado |
| 409 | Poltrona ocupada |
| 502 | Falha ou tempo limite de pagamento |

## Exemplo de compra

Uma estudante de 22 anos solicita a poltrona 10 do Festival de Música.

O preço original do ingresso é R$ 80,00. Com a meia-entrada, o valor passa para R$ 40,00. Após acrescentar a taxa de serviço de 10%, o total da compra fica em R$ 44,00.

Se outro cliente tentar comprar a mesma poltrona, o sistema retorna o status HTTP 409, impedindo uma segunda cobrança.

Caso o pagamento falhe ou ultrapasse o tempo limite, a poltrona é liberada e fica disponível para uma nova compra.

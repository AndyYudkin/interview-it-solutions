# Задание

## Запрос

Реализуйте для GraphQL API запрос на подсчёт баланса в виде:

```graphql
query {
  user(name: "Alice") {
    name
    accounts {
      currency
      balance
      available
      transactions {
        amount
        createdAt
      }
    }
    monthlyStats {
      month
      income
      expense
      count
    }
  }
}
```

## Мутации

Реализуйте для GraphQL API мутации на:

- пополнение счёта;
- списание средств;
- перевод средств.

## Требования

- использование ИИ не допускается;
- выполненное задание должно быть production-ready и запускаться командой `make up` или `docker compose up`;
- одновременно должны работать сразу две реплики приложения;
- выполните запрос `Query.user` для пользователей Alice, Bob и Charlie и сохраните результат выполнения в [`README.md`](README.md);
- обоснуйте свои решения в файле [`DECISIONS.md`](DECISIONS.md).

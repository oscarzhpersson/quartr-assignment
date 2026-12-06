# quartr-assignment

## Tests

Run the API regression suite from the repository root:

```sh
pnpm test
```

The suite covers filing response shapes, filtering, pagination, summary counts
and dates, query validation, and error responses. It uses synthetic SEC fixtures
and a fixed clock; HTTP tests run on temporary local ports and make no live SEC
requests. No additional testing dependencies are required.

Check the application and test types, and lint both:

```sh
pnpm --filter api typecheck
pnpm --filter api lint
```

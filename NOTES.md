# Notes

## Decisions

I kept this simple. I chose Turborepo because I am familiar with it and it provides a ready project setup. React, Express and Tailwind let me get started quickly. SEC requests stay in the backend, with shared types for the API responses.

## Scope and limitations

- Only `filings.recent` is loaded. Pagination totals and the latest 10-K date reflect that data. A missing 10-K means it was not found there.
- Summary counts use filing dates over the last twelve calendar months in UTC. Amendments are counted separately from the original form type.
- The ticker lookup is cached for 24 hours. Submissions are fetched again for each request. Company requests run sequentially, but there is no global rate limiter or retry logic.
- One failed company request fails the full summary. Unknown tickers currently return 502 from summary and 404 from filings.

With more time, I would add historical filing support, submissions caching, consistent error handling and a global request limit.

## Checks and AI use

There are 14 API tests using mocked SEC responses. The UI was also checked against live data using Codex's browser tools. There are no automated frontend tests yet.

I used Codex to discuss decisions and implement shared types, SEC helpers, response mapping, tests and the frontend. I chose the stack and steered the scope and layout through the conversation.

There doesn't seem to be an explicit export logs button in Codex. I have put the logs, or rather asked it to put the logs, in PROMPT_LOG.md in accordance with the instructions. If you would like more information or to receive the logs in another format please don't hesitate to reach out.

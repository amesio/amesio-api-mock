# Amesio API mock

A local server that answers every operation of the public Amesio API with an
example response, for tests: no network, no API key, no workspace. It is
generated from the same route definitions as the API and the Amesio SDKs,
which run their own tests against it.

- API reference and guides: https://amesio.com/business/docs/api
- Real API: `https://api.amesio.com`. Point your client at the mock instead.

## For tests only

The mock exists to test your own SDK, client or integration against the
Amesio API's contract. Run it on a development machine or in a CI job, and
never expose it beyond them: no public or shared network, no deployment, no
production traffic. It answers every call with success and checks no
credential, so anything that reaches it gets a valid-looking answer. It is not
a stand-in for the API, and it is not hardened to serve one.

## Run it

With Node.js 20 or later, without installing anything:

```bash
npx @amesio/oss-integration-api-mock
curl http://127.0.0.1:3003/v1/auth/whoami
```

As a development dependency of your project:

```bash
npm install --save-dev @amesio/oss-integration-api-mock
npx amesio-api-mock
```

The package installs one command, `amesio-api-mock`. In a `package.json`
script, run it before your tests, for example with
[start-server-and-test](https://github.com/bahmutov/start-server-and-test):

```json
{
  "scripts": {
    "mock": "amesio-api-mock",
    "test:integration": "start-server-and-test mock http://127.0.0.1:3003/_coverage test"
  }
}
```

From this repository:

```bash
npm install
npm start
```

In Docker (the image listens on every interface inside the container, so
publish the port on the host's loopback only):

```bash
docker build -t amesio-api-mock .
docker run --rm -p 127.0.0.1:3003:3003 amesio-api-mock
```

In CI, run it as a service of the job, reached only by the job's own
containers or runner.

## Configuration

| Variable | Default | |
|---|---|---|
| `MOCK_SERVER_PORT` | `3003` | The port. |
| `MOCK_SERVER_HOST` | `127.0.0.1` | The interface. Loopback by default, so a server that answers every call with success is not reachable from the network. The Docker image sets `0.0.0.0`. |

Set your client's base URL to `http://127.0.0.1:3003` (the real API is
`https://api.amesio.com`). Paths are the API's own, `/v1/...`.

## Choosing a response

- An operation answers its success status and an example body built from its
  response schema. Every answer carries the operation's id in
  `X-Operation-Id`.
- Send `X-Mock-Response-Name` with the name of one of the operation's
  documented errors (`BadRequest`, `Unauthorized`, `Forbidden`, `NotFound`,
  ...) to get that status and its example body. A name the operation does not
  document answers the success response.
- A path that matches no operation answers `404` with
  `{ "message": "Resource not found" }`.

```bash
curl -i http://127.0.0.1:3003/v1/auth/whoami \
  -H "X-Mock-Response-Name: BadRequest"
```

## Coverage

- `GET /_coverage` reports which operations were called and how often:
  `total`, `called`, `uncalled`, `percentage` and `routes`.
- `POST /_coverage/reset` sets the counts back to zero.
- `routes.json` lists every operation the mock serves (42).

## What it does not do

The mock checks nothing: no credential, no scope, no request body, no rate
limit, and it keeps no state, so a booking you create is not in the next list.
Test those against a real workspace. It logs each request's method and path
only, never headers, query or body.

## Licence

Apache-2.0 (see `LICENSE`).

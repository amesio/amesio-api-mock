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

It is on no package registry: run it from a clone of this repository, at the
release tag that matches the API version you test against. With Node.js 20 or
later:

```bash
git clone --depth 1 --branch v1.0.5 https://github.com/amesio/amesio-api-mock.git
cd amesio-api-mock
npm install
npm start   # builds dist/index.js, then listens on http://127.0.0.1:3003
curl http://127.0.0.1:3003/v1/auth/whoami
```

In a GitHub Actions job, start it in the background before your tests and wait
until it answers:

```yaml
- name: Start the Amesio API mock
  run: |
    git clone --depth 1 --branch v1.0.5 https://github.com/amesio/amesio-api-mock.git "$RUNNER_TEMP/amesio-api-mock"
    npm --prefix "$RUNNER_TEMP/amesio-api-mock" install --no-audit --no-fund
    npm --prefix "$RUNNER_TEMP/amesio-api-mock" start &
    for attempt in $(seq 30); do curl -sf http://127.0.0.1:3003/_coverage > /dev/null && break; sleep 1; done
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

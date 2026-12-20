# rest-demo · REST controller on Rattle

A small plain-HTTP REST controller compiled by Rattle to a static x86-64 Linux binary.
It combines a memory-safe network layer with verified business logic that calls the external
contract crates in this repository.

## Endpoints

| Method | Path | Query / body | Response |
|---|---|---|---|
| GET | `/health` | — | `200 ok` |
| GET | `/agent-days` | `days=1..5&agents=1..1000` | `200` product `days × agents` (`1826` for `2,913`), or `400` |
| GET | `/sum` | `first=1..1000&second=1..1000` | `200` `first + second`, or `400` |
| POST | `/clamp` | form body `low=..&value=..&high=..`, `low <= high` | `200` clamped value, or `400` |
| any | other | — | `404 not found` |

## Architecture

| Layer | Path | What is checked |
|---|---|---|
| Business logic (plain Rattle, `rattle_library`) | `api/` | `agent_days`, `clamp_value`, `sum_values` have `requires`/`ensures`; proofs are closed by Rattle (`auto`). They call the verified external contracts `//contracts/resume:experience`, `//contracts/clamp:clamp`, `//dp-demo/bridge:agent_days`. |
| HTTP server (`#![dialect(Rust)]`, `rattle_binary`) | `server/` | Rattle proves memory safety of the whole binary, and the prover checks that every range guard before a call into `api` satisfies its `requires` (goals discharged by `auto`). |
| Negative contract | `api-neg` (temporary) | Wrong postcondition `agent_days ensures result ≡ days` is rejected as `proof_failure`. |

The network layer is intentionally outside functional proof: Rattle `std` has no functional
contracts for sockets/IO, and HTTP parsing lives in the Rust dialect (memory safe only).
There is no TLS, HTTP/2, keep-alive, chunked encoding or async runtime; requests are read into
a bounded byte buffer until `Content-Length` bytes arrive, served sequentially on `127.0.0.1:8097`.

## Run the check

```sh
cargo run --quiet --bin dp -- check rest-demo --rattle-dir /path/to/rattle-repo/rattle
```

The command installs `dp-demo/`, `contracts/clamp/`, `contracts/resume/` and `rest-demo/` into the
checkout, builds `//rest-demo/server:server` (theorem + verdict), builds the negative contract,
starts the binary, runs 14 HTTP requests against `127.0.0.1:8097`, and writes `out/e2e.json`
with separate build, negative-contract, cases, `compiler`, `trust_boundaries` and `assumptions`
sections.

Manual server run inside a prepared checkout (after the same driver or
`scripts/export-standalone.sh` installed the packages):

```sh
bash rest-demo/run.sh          # serves on 127.0.0.1:8097
curl -s http://127.0.0.1:8097/health
curl -s "http://127.0.0.1:8097/agent-days?days=2&agents=913"   # 1826
curl -s -d 'low=1&value=20&high=10' http://127.0.0.1:8097/clamp # 10
```

## Observed result

- `//rest-demo/server:server` — `accepted / theorem_verified`.
- Negative `api-neg` — `rejected / proof_failure`.
- 14/14 HTTP cases passed (`out/e2e.json`), compiler `build/rattle`
  SHA-256 `f33002fbf311d44a0c1d4df229dbcbed5bdb06e401a992fb12f615fdc35747e0` (full stages 0–5 bootstrap).

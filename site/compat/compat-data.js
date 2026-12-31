window.RATTLE_COMPAT_DATA = {
  "schema": "definitely-proved.compat-benchmark.v1",
  "generated_at": "2026-12-31T05:40:45.598406+00:00",
  "platform": "x86_64-unknown-linux-gnu",
  "rattle_commit": "3237c1496bb7566637d2bacf51c67d8c984d4e56",
  "variant": "unchanged",
  "method": {
    "importer": "dp import",
    "build_timeout_seconds": 120,
    "crate_list": "benchmarks/rust-rattle-compatibility/crates-300.json",
    "classification": "dp import --diagnose-log"
  },
  "summary": {
    "total": 300,
    "import_ok": 300,
    "import_errors": 0,
    "unproved_accepted": 55,
    "unproved_failed": 225,
    "unproved_blocked": 20,
    "unproved_timeout": 0,
    "proved_accepted": 33,
    "proved_failed": 22,
    "proved_timeout": 0,
    "proved_not_accepted": 0,
    "blocker_categories": {
      "unsized-type": 42,
      "unresolved-name": 40,
      "syntax-unsupported": 39,
      "importer-blocked-dependency": 30,
      "union-unsupported": 25,
      "importer_blocker": 20,
      "other": 20,
      "trait-resolution": 20,
      "generic-const": 17,
      "drop-bound-unsupported": 15,
      "unsized-pointer-cast": 15,
      "unsupported-attribute": 15,
      "final-trait-method-override": 12,
      "unsafe-required": 12,
      "unsupported-macro": 7,
      "dependent-error": 6,
      "macro-module": 6,
      "missing-method": 6,
      "pointer-type-mismatch": 4,
      "closure-type": 1
    },
    "proved_blocker_categories": {
      "proof-failure": 12,
      "unresolved-name": 4,
      "other": 3,
      "auto-trait-unsupported": 2,
      "unclassified": 1,
      "union-unsupported": 1,
      "unsupported-macro": 1
    },
    "blocked_crates_by_package": [
      {
        "package": "pin-project-lite-0.2.19",
        "crates": 15,
        "samples": [
          "axum-core",
          "event-listener",
          "futures-executor",
          "h2",
          "http-body-util",
          "hyper",
          "hyper-rustls",
          "hyper-util"
        ]
      },
      {
        "package": "displaydoc-0.2.7",
        "crates": 10,
        "samples": [
          "icu_collections",
          "icu_locale_core",
          "icu_normalizer",
          "icu_properties",
          "icu_provider",
          "idna",
          "idna_adapter",
          "tinystr"
        ]
      },
      {
        "package": "itoa-1.0.19",
        "crates": 10,
        "samples": [
          "http",
          "http-body",
          "http-body-util",
          "hyper",
          "hyper-rustls",
          "hyper-util",
          "itoa",
          "serde_json"
        ]
      },
      {
        "package": "libc-0.2.192",
        "crates": 10,
        "samples": [
          "errno",
          "getrandom",
          "is_terminal_polyfill",
          "jobserver",
          "libc",
          "nix",
          "num_cpus",
          "ring"
        ]
      },
      {
        "package": "futures-core-0.3.34",
        "crates": 9,
        "samples": [
          "axum-core",
          "futures-channel",
          "futures-core",
          "futures-executor",
          "h2",
          "http-body-util",
          "hyper-rustls",
          "tokio-stream"
        ]
      },
      {
        "package": "memchr-2.8.4",
        "crates": 9,
        "samples": [
          "addr2line",
          "aho-corasick",
          "backtrace",
          "memchr",
          "nom",
          "object",
          "quick-xml",
          "regex"
        ]
      },
      {
        "package": "zeroize-1.9.2",
        "crates": 7,
        "samples": [
          "rustls",
          "rustls-native-certs",
          "rustls-pemfile",
          "rustls-pki-types",
          "rustls-webpki",
          "tokio-rustls",
          "zeroize"
        ]
      },
      {
        "package": "bytes-1.12.2",
        "crates": 6,
        "samples": [
          "bytes",
          "http",
          "http-body",
          "hyper",
          "hyper-util",
          "tower-http"
        ]
      },
      {
        "package": "crossbeam-utils-0.8.23",
        "crates": 6,
        "samples": [
          "crossbeam-channel",
          "crossbeam-deque",
          "crossbeam-epoch",
          "crossbeam-utils",
          "rayon",
          "rayon-core"
        ]
      },
      {
        "package": "log-0.4.35",
        "crates": 6,
        "samples": [
          "env_logger",
          "hyper-rustls",
          "log",
          "mio",
          "tokio-rustls",
          "tracing-log"
        ]
      },
      {
        "package": "serde_core-1.0.230",
        "crates": 6,
        "samples": [
          "serde",
          "serde_core",
          "serde_json",
          "serde_spanned",
          "serde_urlencoded",
          "toml"
        ]
      },
      {
        "package": "anstyle-parse-1.0.1",
        "crates": 5,
        "samples": [
          "anstream",
          "anstyle-parse",
          "clap",
          "clap_builder",
          "env_logger"
        ]
      },
      {
        "package": "num-traits-0.2.19",
        "crates": 5,
        "samples": [
          "chrono",
          "num-bigint",
          "num-integer",
          "num-traits",
          "ordered-float"
        ]
      },
      {
        "package": "once_cell-1.21.4",
        "crates": 5,
        "samples": [
          "ahash",
          "once_cell",
          "tempfile",
          "tokio-rustls",
          "tracing-log"
        ]
      },
      {
        "package": "proc-macro2-1.0.113",
        "crates": 5,
        "samples": [
          "darling_core",
          "quote",
          "syn",
          "synstructure",
          "wasm-bindgen-macro-support"
        ]
      },
      {
        "package": "smallvec-1.16.7",
        "crates": 5,
        "samples": [
          "addr2line",
          "hyper-rustls",
          "parking_lot",
          "parking_lot_core",
          "smallvec"
        ]
      },
      {
        "package": "typenum-1.20.1",
        "crates": 5,
        "samples": [
          "block-buffer",
          "crypto-common",
          "digest",
          "sha1",
          "typenum"
        ]
      },
      {
        "package": "const-oid-0.10.3",
        "crates": 4,
        "samples": [
          "const-oid",
          "pkcs8",
          "sha2",
          "spki"
        ]
      },
      {
        "package": "miniz_oxide-0.9.1",
        "crates": 4,
        "samples": [
          "backtrace",
          "flate2",
          "miniz_oxide",
          "object"
        ]
      },
      {
        "package": "percent-encoding-2.3.2",
        "crates": 4,
        "samples": [
          "form_urlencoded",
          "percent-encoding",
          "serde_urlencoded",
          "tower-http"
        ]
      },
      {
        "package": "anstream-1.0.1",
        "crates": 3,
        "samples": [
          "anstream",
          "clap",
          "env_logger"
        ]
      },
      {
        "package": "clap_lex-1.1.2",
        "crates": 3,
        "samples": [
          "clap",
          "clap_builder",
          "clap_lex"
        ]
      },
      {
        "package": "cpufeatures-0.3.2",
        "crates": 3,
        "samples": [
          "cpufeatures",
          "rand",
          "sha2"
        ]
      },
      {
        "package": "either-1.19.0",
        "crates": 3,
        "samples": [
          "either",
          "itertools",
          "rayon"
        ]
      },
      {
        "package": "futures-sink-0.3.34",
        "crates": 3,
        "samples": [
          "futures-sink",
          "h2",
          "tokio-util"
        ]
      },
      {
        "package": "hashbrown-0.17.2",
        "crates": 3,
        "samples": [
          "indexmap",
          "proc-macro-crate",
          "toml_edit"
        ]
      },
      {
        "package": "lazy_static-1.5.1",
        "crates": 3,
        "samples": [
          "lazy_static",
          "sharded-slab",
          "tracing-subscriber"
        ]
      },
      {
        "package": "phf_shared-0.14.0",
        "crates": 3,
        "samples": [
          "phf",
          "phf_generator",
          "phf_shared"
        ]
      },
      {
        "package": "siphasher-1.0.6",
        "crates": 3,
        "samples": [
          "phf",
          "phf_generator",
          "phf_shared"
        ]
      },
      {
        "package": "slab-0.4.12",
        "crates": 3,
        "samples": [
          "futures-executor",
          "h2",
          "slab"
        ]
      },
      {
        "package": "stable_deref_trait-1.2.1",
        "crates": 3,
        "samples": [
          "gimli",
          "stable_deref_trait",
          "yoke"
        ]
      },
      {
        "package": "tower-layer-0.3.3",
        "crates": 3,
        "samples": [
          "tower",
          "tower-http",
          "tower-layer"
        ]
      },
      {
        "package": "tracing-core-0.1.37",
        "crates": 3,
        "samples": [
          "rustls",
          "tracing-core",
          "tracing-log"
        ]
      },
      {
        "package": "zerofrom-0.1.8",
        "crates": 3,
        "samples": [
          "yoke",
          "zerofrom",
          "zerovec"
        ]
      },
      {
        "package": "allocator-api2-0.2.22",
        "crates": 2,
        "samples": [
          "allocator-api2",
          "hashbrown"
        ]
      },
      {
        "package": "bit-vec-0.10.2",
        "crates": 2,
        "samples": [
          "bit-set",
          "bit-vec"
        ]
      },
      {
        "package": "bumpalo-3.20.4",
        "crates": 2,
        "samples": [
          "bumpalo",
          "wasm-bindgen-macro-support"
        ]
      },
      {
        "package": "core-foundation-sys-0.8.7",
        "crates": 2,
        "samples": [
          "core-foundation",
          "core-foundation-sys"
        ]
      },
      {
        "package": "find-msvc-tools-0.1.18",
        "crates": 2,
        "samples": [
          "cc",
          "find-msvc-tools"
        ]
      },
      {
        "package": "foldhash-0.2.0",
        "crates": 2,
        "samples": [
          "foldhash",
          "hashbrown"
        ]
      },
      {
        "package": "form_urlencoded-1.2.3",
        "crates": 2,
        "samples": [
          "form_urlencoded",
          "serde_urlencoded"
        ]
      },
      {
        "package": "futures-macro-0.3.34",
        "crates": 2,
        "samples": [
          "futures",
          "futures-util"
        ]
      },
      {
        "package": "futures-task-0.3.34",
        "crates": 2,
        "samples": [
          "futures-executor",
          "futures-task"
        ]
      },
      {
        "package": "httparse-1.10.1",
        "crates": 2,
        "samples": [
          "httparse",
          "hyper-rustls"
        ]
      },
      {
        "package": "ident_case-1.0.1",
        "crates": 2,
        "samples": [
          "darling_core",
          "ident_case"
        ]
      },
      {
        "package": "linux-raw-sys-0.12.1",
        "crates": 2,
        "samples": [
          "linux-raw-sys",
          "rustix"
        ]
      },
      {
        "package": "lock_api-0.5.0",
        "crates": 2,
        "samples": [
          "lock_api",
          "parking_lot"
        ]
      },
      {
        "package": "mime-0.3.18",
        "crates": 2,
        "samples": [
          "axum-core",
          "mime"
        ]
      },
      {
        "package": "multiversion_no_op-1.0.0",
        "crates": 2,
        "samples": [
          "encoding_rs",
          "reqwest"
        ]
      },
      {
        "package": "nu-ansi-term-0.50.3",
        "crates": 2,
        "samples": [
          "nu-ansi-term",
          "tracing-subscriber"
        ]
      },
      {
        "package": "openssl-probe-0.2.2",
        "crates": 2,
        "samples": [
          "openssl-probe",
          "rustls-native-certs"
        ]
      },
      {
        "package": "prost-derive-0.14.6",
        "crates": 2,
        "samples": [
          "prost",
          "prost-types"
        ]
      },
      {
        "package": "rand_core-0.10.1",
        "crates": 2,
        "samples": [
          "rand",
          "rand_chacha"
        ]
      },
      {
        "package": "same-file-1.0.6",
        "crates": 2,
        "samples": [
          "same-file",
          "walkdir"
        ]
      },
      {
        "package": "shlex-2.0.1",
        "crates": 2,
        "samples": [
          "cc",
          "shlex"
        ]
      },
      {
        "package": "subtle-2.6.1",
        "crates": 2,
        "samples": [
          "rustls",
          "subtle"
        ]
      },
      {
        "package": "sync_wrapper-1.0.3",
        "crates": 2,
        "samples": [
          "axum-core",
          "sync_wrapper"
        ]
      },
      {
        "package": "thread_local-1.1.10",
        "crates": 2,
        "samples": [
          "thread_local",
          "tracing-subscriber"
        ]
      },
      {
        "package": "time-core-0.1.9",
        "crates": 2,
        "samples": [
          "time",
          "time-core"
        ]
      },
      {
        "package": "tinyvec-1.13.3",
        "crates": 2,
        "samples": [
          "tinyvec",
          "unicode-normalization"
        ]
      },
      {
        "package": "unicode-segmentation-1.14.0",
        "crates": 2,
        "samples": [
          "convert_case",
          "unicode-segmentation"
        ]
      },
      {
        "package": "wasm-bindgen-macro-0.2.130",
        "crates": 2,
        "samples": [
          "js-sys",
          "wasm-bindgen"
        ]
      },
      {
        "package": "writeable-0.6.4",
        "crates": 2,
        "samples": [
          "potential_utf",
          "writeable"
        ]
      },
      {
        "package": "zerocopy-0.8.66",
        "crates": 2,
        "samples": [
          "ppv-lite86",
          "zerocopy"
        ]
      },
      {
        "package": "zmij-1.0.23",
        "crates": 2,
        "samples": [
          "serde_json",
          "zmij"
        ]
      },
      {
        "package": "anyhow-1.0.105",
        "crates": 1,
        "samples": [
          "anyhow"
        ]
      },
      {
        "package": "arrayvec-0.7.9",
        "crates": 1,
        "samples": [
          "arrayvec"
        ]
      },
      {
        "package": "autocfg-1.5.2",
        "crates": 1,
        "samples": [
          "autocfg"
        ]
      },
      {
        "package": "base64-0.23.1",
        "crates": 1,
        "samples": [
          "base64"
        ]
      },
      {
        "package": "cmov-0.5.4",
        "crates": 1,
        "samples": [
          "hmac"
        ]
      },
      {
        "package": "cpp_demangle-0.5.1",
        "crates": 1,
        "samples": [
          "addr2line"
        ]
      },
      {
        "package": "darling_macro-0.24.1",
        "crates": 1,
        "samples": [
          "darling"
        ]
      },
      {
        "package": "der-0.8.3",
        "crates": 1,
        "samples": [
          "der"
        ]
      },
      {
        "package": "deranged-0.5.9",
        "crates": 1,
        "samples": [
          "deranged"
        ]
      },
      {
        "package": "derive_more-impl-2.1.1",
        "crates": 1,
        "samples": [
          "derive_more"
        ]
      },
      {
        "package": "fixedbitset-0.5.9",
        "crates": 1,
        "samples": [
          "fixedbitset"
        ]
      },
      {
        "package": "flate2-1.1.11",
        "crates": 1,
        "samples": [
          "flate2"
        ]
      },
      {
        "package": "flate2-1.2.0",
        "crates": 1,
        "samples": [
          "object"
        ]
      },
      {
        "package": "futures-io-0.3.34",
        "crates": 1,
        "samples": [
          "futures-io"
        ]
      },
      {
        "package": "glob-0.3.4",
        "crates": 1,
        "samples": [
          "glob"
        ]
      },
      {
        "package": "hashbrown-0.15.5",
        "crates": 1,
        "samples": [
          "petgraph"
        ]
      },
      {
        "package": "heck-0.5.0",
        "crates": 1,
        "samples": [
          "heck"
        ]
      },
      {
        "package": "hermit-abi-0.6.0",
        "crates": 1,
        "samples": [
          "hermit-abi"
        ]
      },
      {
        "package": "icu_normalizer_data-2.4.0",
        "crates": 1,
        "samples": [
          "icu_normalizer_data"
        ]
      },
      {
        "package": "icu_properties_data-2.4.0",
        "crates": 1,
        "samples": [
          "icu_properties_data"
        ]
      },
      {
        "package": "ipnet-2.12.3",
        "crates": 1,
        "samples": [
          "ipnet"
        ]
      },
      {
        "package": "libloading-0.9.1",
        "crates": 1,
        "samples": [
          "libloading"
        ]
      },
      {
        "package": "libm-0.2.16",
        "crates": 1,
        "samples": [
          "libm"
        ]
      },
      {
        "package": "litemap-0.8.3",
        "crates": 1,
        "samples": [
          "litemap"
        ]
      },
      {
        "package": "lock_api-0.4.14",
        "crates": 1,
        "samples": [
          "spin"
        ]
      },
      {
        "package": "minimal-lexical-0.1.4",
        "crates": 1,
        "samples": [
          "minimal-lexical"
        ]
      },
      {
        "package": "pin-project-internal-1.2.0",
        "crates": 1,
        "samples": [
          "pin-project"
        ]
      },
      {
        "package": "pkg-config-0.3.34",
        "crates": 1,
        "samples": [
          "pkg-config"
        ]
      },
      {
        "package": "portable-atomic-1.15.0",
        "crates": 1,
        "samples": [
          "portable-atomic"
        ]
      },
      {
        "package": "powerfmt-0.2.1",
        "crates": 1,
        "samples": [
          "time"
        ]
      },
      {
        "package": "powerfmt-macros-0.1.1",
        "crates": 1,
        "samples": [
          "powerfmt"
        ]
      },
      {
        "package": "proc-macro2-1.0.107",
        "crates": 1,
        "samples": [
          "proc-macro2"
        ]
      },
      {
        "package": "r-efi-7.2.0",
        "crates": 1,
        "samples": [
          "r-efi"
        ]
      },
      {
        "package": "rand_core-0.1.1",
        "crates": 1,
        "samples": [
          "rand_core"
        ]
      },
      {
        "package": "redox_syscall-0.10.0",
        "crates": 1,
        "samples": [
          "redox_syscall"
        ]
      },
      {
        "package": "regex-automata-0.4.19",
        "crates": 1,
        "samples": [
          "matchers"
        ]
      },
      {
        "package": "regex-syntax-0.8.12",
        "crates": 1,
        "samples": [
          "regex-syntax"
        ]
      },
      {
        "package": "rustc_version-0.4.1",
        "crates": 1,
        "samples": [
          "rustc_version"
        ]
      },
      {
        "package": "rustls-pki-types-1.16.0",
        "crates": 1,
        "samples": [
          "webpki-roots"
        ]
      },
      {
        "package": "rustversion-1.0.23",
        "crates": 1,
        "samples": [
          "generic-array"
        ]
      },
      {
        "package": "ruzstd-0.9.1",
        "crates": 1,
        "samples": [
          "object"
        ]
      },
      {
        "package": "schemars_derive-1.2.3",
        "crates": 1,
        "samples": [
          "schemars"
        ]
      },
      {
        "package": "simd-adler32-0.3.10",
        "crates": 1,
        "samples": [
          "simd-adler32"
        ]
      },
      {
        "package": "siphasher-1.0.5",
        "crates": 1,
        "samples": [
          "siphasher"
        ]
      },
      {
        "package": "syn-3.0.14",
        "crates": 1,
        "samples": [
          "prettyplease"
        ]
      },
      {
        "package": "thiserror-impl-2.0.21",
        "crates": 1,
        "samples": [
          "thiserror"
        ]
      },
      {
        "package": "tokio-macros-2.7.2",
        "crates": 1,
        "samples": [
          "axum"
        ]
      },
      {
        "package": "tracing-attributes-0.1.32",
        "crates": 1,
        "samples": [
          "tracing"
        ]
      },
      {
        "package": "typed-arena-2.0.2",
        "crates": 1,
        "samples": [
          "addr2line"
        ]
      },
      {
        "package": "unicode-bidi-0.3.18",
        "crates": 1,
        "samples": [
          "unicode-bidi"
        ]
      },
      {
        "package": "unknown",
        "crates": 1,
        "samples": [
          "tokio-rustls"
        ]
      },
      {
        "package": "uuid-1.30.0",
        "crates": 1,
        "samples": [
          "uuid"
        ]
      },
      {
        "package": "vcpkg-0.2.15",
        "crates": 1,
        "samples": [
          "vcpkg"
        ]
      },
      {
        "package": "version_check-0.9.5",
        "crates": 1,
        "samples": [
          "version_check"
        ]
      },
      {
        "package": "wasip2-1.0.4_wasi-0.2.12",
        "crates": 1,
        "samples": [
          "wasi"
        ]
      },
      {
        "package": "windows-implement-0.101.0",
        "crates": 1,
        "samples": [
          "windows-core"
        ]
      },
      {
        "package": "windows-sys-0.101.0",
        "crates": 1,
        "samples": [
          "windows-sys"
        ]
      },
      {
        "package": "winnow-1.0.5",
        "crates": 1,
        "samples": [
          "winnow"
        ]
      },
      {
        "package": "zerocopy-derive-0.8.66",
        "crates": 1,
        "samples": [
          "half"
        ]
      }
    ],
    "importer_blockers": {
      "proc-macro crate is not supported by Rattle": 20
    },
    "import_error_samples": [],
    "root_vs_dependency": {
      "root": 111,
      "dependency": 134,
      "unknown": 0
    },
    "breakdown": {
      "dependency_free": {
        "total": 130,
        "unproved_accepted": 50,
        "unproved_accepted_crates": [
          "adler2",
          "anstyle",
          "anstyle-query",
          "atomic-waker",
          "base64ct",
          "bitflags",
          "byteorder",
          "cfg-if",
          "cfg_aliases",
          "colorchoice",
          "data-encoding",
          "equivalent",
          "fastrand",
          "fnv",
          "hex",
          "httpdate",
          "iana-time-zone",
          "matchit",
          "memoffset",
          "num-conv",
          "pin-utils",
          "rustc-demangle",
          "rustc-hash",
          "ryu",
          "scopeguard",
          "semver",
          "signature",
          "static_assertions",
          "strsim",
          "strum",
          "termcolor",
          "tinyvec_macros",
          "toml_datetime",
          "tower-service",
          "try-lock",
          "unicode-ident",
          "unicode-width",
          "unicode-xid",
          "untrusted",
          "utf8parse",
          "winapi",
          "windows-link",
          "windows_aarch64_gnullvm",
          "windows_aarch64_msvc",
          "windows_i686_gnu",
          "windows_i686_gnullvm",
          "windows_i686_msvc",
          "windows_x86_64_gnu",
          "windows_x86_64_gnullvm",
          "windows_x86_64_msvc"
        ],
        "proved_accepted": 32,
        "proved_accepted_crates": [
          "adler2",
          "anstyle-query",
          "cfg-if",
          "cfg_aliases",
          "colorchoice",
          "equivalent",
          "fastrand",
          "fnv",
          "httpdate",
          "num-conv",
          "pin-utils",
          "rustc-hash",
          "signature",
          "static_assertions",
          "strsim",
          "strum",
          "termcolor",
          "tinyvec_macros",
          "toml_datetime",
          "tower-service",
          "unicode-xid",
          "untrusted",
          "winapi",
          "windows-link",
          "windows_aarch64_gnullvm",
          "windows_aarch64_msvc",
          "windows_i686_gnu",
          "windows_i686_gnullvm",
          "windows_i686_msvc",
          "windows_x86_64_gnu",
          "windows_x86_64_gnullvm",
          "windows_x86_64_msvc"
        ]
      },
      "with_dependencies": {
        "total": 170,
        "unproved_accepted": 5,
        "unproved_accepted_crates": [
          "crc32fast",
          "utf8_iter",
          "want",
          "wasm-bindgen-shared",
          "windows-targets"
        ],
        "proved_accepted": 1,
        "proved_accepted_crates": [
          "windows-targets"
        ]
      },
      "platform_crates": {
        "total": 12,
        "unproved_accepted": 10,
        "unproved_accepted_crates": [
          "windows-link",
          "windows-targets",
          "windows_aarch64_gnullvm",
          "windows_aarch64_msvc",
          "windows_i686_gnu",
          "windows_i686_gnullvm",
          "windows_i686_msvc",
          "windows_x86_64_gnu",
          "windows_x86_64_gnullvm",
          "windows_x86_64_msvc"
        ],
        "proved_accepted": 10,
        "proved_accepted_crates": [
          "windows-link",
          "windows-targets",
          "windows_aarch64_gnullvm",
          "windows_aarch64_msvc",
          "windows_i686_gnu",
          "windows_i686_gnullvm",
          "windows_i686_msvc",
          "windows_x86_64_gnu",
          "windows_x86_64_gnullvm",
          "windows_x86_64_msvc"
        ]
      },
      "non_platform_crates": {
        "total": 288,
        "unproved_accepted": 45,
        "unproved_accepted_crates": [
          "adler2",
          "anstyle",
          "anstyle-query",
          "atomic-waker",
          "base64ct",
          "bitflags",
          "byteorder",
          "cfg-if",
          "cfg_aliases",
          "colorchoice",
          "crc32fast",
          "data-encoding",
          "equivalent",
          "fastrand",
          "fnv",
          "hex",
          "httpdate",
          "iana-time-zone",
          "matchit",
          "memoffset",
          "num-conv",
          "pin-utils",
          "rustc-demangle",
          "rustc-hash",
          "ryu",
          "scopeguard",
          "semver",
          "signature",
          "static_assertions",
          "strsim",
          "strum",
          "termcolor",
          "tinyvec_macros",
          "toml_datetime",
          "tower-service",
          "try-lock",
          "unicode-ident",
          "unicode-width",
          "unicode-xid",
          "untrusted",
          "utf8_iter",
          "utf8parse",
          "want",
          "wasm-bindgen-shared",
          "winapi"
        ],
        "proved_accepted": 23,
        "proved_accepted_crates": [
          "adler2",
          "anstyle-query",
          "cfg-if",
          "cfg_aliases",
          "colorchoice",
          "equivalent",
          "fastrand",
          "fnv",
          "httpdate",
          "num-conv",
          "pin-utils",
          "rustc-hash",
          "signature",
          "static_assertions",
          "strsim",
          "strum",
          "termcolor",
          "tinyvec_macros",
          "toml_datetime",
          "tower-service",
          "unicode-xid",
          "untrusted",
          "winapi"
        ]
      },
      "multi_package_unproved_failures": {
        "total": 147,
        "without_root_blocker": 134,
        "dependency_only_crates": [
          "addr2line",
          "ahash",
          "aho-corasick",
          "axum",
          "axum-core",
          "backtrace",
          "bit-set",
          "block-buffer",
          "cc",
          "chrono",
          "clap",
          "clap_builder",
          "convert_case",
          "core-foundation",
          "crossbeam-channel",
          "crossbeam-deque",
          "crossbeam-epoch",
          "crypto-common",
          "darling",
          "darling_core",
          "derive_more",
          "digest",
          "encoding_rs",
          "env_logger",
          "errno",
          "event-listener",
          "futures",
          "futures-channel",
          "futures-executor",
          "futures-util",
          "generic-array",
          "getrandom",
          "gimli",
          "h2",
          "half",
          "hashbrown",
          "hmac",
          "http",
          "http-body",
          "http-body-util",
          "hyper",
          "hyper-rustls",
          "hyper-util",
          "icu_collections",
          "icu_locale_core",
          "icu_normalizer",
          "icu_properties",
          "icu_provider",
          "idna",
          "idna_adapter",
          "indexmap",
          "is_terminal_polyfill",
          "itertools",
          "jobserver",
          "js-sys",
          "matchers",
          "mio",
          "nix",
          "nom",
          "num-bigint",
          "num-integer",
          "num_cpus",
          "object",
          "ordered-float",
          "parking_lot",
          "parking_lot_core",
          "petgraph",
          "phf",
          "phf_generator",
          "pin-project",
          "pkcs8",
          "potential_utf",
          "powerfmt",
          "ppv-lite86",
          "prettyplease",
          "proc-macro-crate",
          "prost",
          "prost-types",
          "quick-xml",
          "quote",
          "rand",
          "rand_chacha",
          "rayon",
          "rayon-core",
          "regex",
          "regex-automata",
          "reqwest",
          "ring",
          "rustix",
          "rustls",
          "rustls-native-certs",
          "rustls-pemfile",
          "rustls-pki-types",
          "rustls-webpki",
          "schemars",
          "serde",
          "serde_json",
          "serde_spanned",
          "serde_urlencoded",
          "sha1",
          "sha2",
          "sharded-slab",
          "signal-hook-registry",
          "socket2",
          "spin",
          "spki",
          "syn",
          "synstructure",
          "tempfile",
          "thiserror",
          "time",
          "tinystr",
          "tokio",
          "tokio-rustls",
          "tokio-stream",
          "tokio-util",
          "toml",
          "toml_edit",
          "tower",
          "tower-http",
          "tracing",
          "tracing-log",
          "tracing-subscriber",
          "unicode-normalization",
          "url",
          "walkdir",
          "wasi",
          "wasm-bindgen",
          "wasm-bindgen-macro-support",
          "webpki-roots",
          "windows-core",
          "yoke",
          "zerotrie",
          "zerovec"
        ]
      }
    },
    "buckets": {
      "unchanged": {
        "total": 300,
        "unproved_accepted": 55,
        "unproved_accepted_crates": [
          "adler2",
          "anstyle",
          "anstyle-query",
          "atomic-waker",
          "base64ct",
          "bitflags",
          "byteorder",
          "cfg-if",
          "cfg_aliases",
          "colorchoice",
          "crc32fast",
          "data-encoding",
          "equivalent",
          "fastrand",
          "fnv",
          "hex",
          "httpdate",
          "iana-time-zone",
          "matchit",
          "memoffset",
          "num-conv",
          "pin-utils",
          "rustc-demangle",
          "rustc-hash",
          "ryu",
          "scopeguard",
          "semver",
          "signature",
          "static_assertions",
          "strsim",
          "strum",
          "termcolor",
          "tinyvec_macros",
          "toml_datetime",
          "tower-service",
          "try-lock",
          "unicode-ident",
          "unicode-width",
          "unicode-xid",
          "untrusted",
          "utf8_iter",
          "utf8parse",
          "want",
          "wasm-bindgen-shared",
          "winapi",
          "windows-link",
          "windows-targets",
          "windows_aarch64_gnullvm",
          "windows_aarch64_msvc",
          "windows_i686_gnu",
          "windows_i686_gnullvm",
          "windows_i686_msvc",
          "windows_x86_64_gnu",
          "windows_x86_64_gnullvm",
          "windows_x86_64_msvc"
        ],
        "proved_accepted": 33,
        "proved_accepted_crates": [
          "adler2",
          "anstyle-query",
          "cfg-if",
          "cfg_aliases",
          "colorchoice",
          "equivalent",
          "fastrand",
          "fnv",
          "httpdate",
          "num-conv",
          "pin-utils",
          "rustc-hash",
          "signature",
          "static_assertions",
          "strsim",
          "strum",
          "termcolor",
          "tinyvec_macros",
          "toml_datetime",
          "tower-service",
          "unicode-xid",
          "untrusted",
          "winapi",
          "windows-link",
          "windows-targets",
          "windows_aarch64_gnullvm",
          "windows_aarch64_msvc",
          "windows_i686_gnu",
          "windows_i686_gnullvm",
          "windows_i686_msvc",
          "windows_x86_64_gnu",
          "windows_x86_64_gnullvm",
          "windows_x86_64_msvc"
        ]
      },
      "automatically_adapted": {
        "total": 16,
        "unproved_accepted": 16,
        "unproved_accepted_crates": [
          "anstyle-parse",
          "bit-set",
          "bit-vec",
          "fixedbitset",
          "foldhash",
          "form_urlencoded",
          "ident_case",
          "itoa",
          "lazy_static",
          "libloading",
          "once_cell",
          "percent-encoding",
          "pin-project-lite",
          "same-file",
          "slab",
          "thread_local"
        ],
        "proved_accepted": 1,
        "proved_accepted_crates": [
          "ident_case"
        ]
      },
      "manually_ported": {
        "total": 0,
        "unproved_accepted": 0,
        "unproved_accepted_crates": [],
        "proved_accepted": 0,
        "proved_accepted_crates": []
      }
    },
    "scoreboard": {
      "benchmark_size": 300,
      "unproved_accepted_total": 71,
      "unchanged_unproved_accepted": 55,
      "automatically_adapted_unproved_accepted": 16,
      "manually_ported_unproved_accepted": 0,
      "proved_accepted_total": 34,
      "unchanged_proved_accepted": 33,
      "automatically_adapted_proved_accepted": 1,
      "dependency_builds_unproved_accepted": 10,
      "dependency_build_crates": [
        {
          "crate": "anstyle-parse",
          "version": "1.0.1",
          "bucket": "automatically_adapted",
          "packages": 2
        },
        {
          "crate": "bit-set",
          "version": "0.11.1",
          "bucket": "automatically_adapted",
          "packages": 2
        },
        {
          "crate": "form_urlencoded",
          "version": "1.2.3",
          "bucket": "automatically_adapted",
          "packages": 2
        },
        {
          "crate": "libloading",
          "version": "0.9.1",
          "bucket": "automatically_adapted",
          "packages": 2
        },
        {
          "crate": "thread_local",
          "version": "1.1.10",
          "bucket": "automatically_adapted",
          "packages": 2
        },
        {
          "crate": "crc32fast",
          "version": "1.5.6",
          "bucket": "unchanged",
          "packages": 2
        },
        {
          "crate": "utf8_iter",
          "version": "1.1.0",
          "bucket": "unchanged",
          "packages": 2
        },
        {
          "crate": "want",
          "version": "0.3.2",
          "bucket": "unchanged",
          "packages": 2
        },
        {
          "crate": "wasm-bindgen-shared",
          "version": "0.2.130",
          "bucket": "unchanged",
          "packages": 2
        },
        {
          "crate": "windows-targets",
          "version": "0.53.5",
          "bucket": "unchanged",
          "packages": 2
        }
      ],
      "api_calls_verified": 20
    }
  },
  "crates": [
    {
      "crate": "addr2line",
      "version": "0.27.1",
      "import": {
        "status": "ok",
        "seconds": 2.0,
        "packages": 19,
        "resolved_packages": [
          {
            "name": "addr2line",
            "version": "0.27.1"
          },
          {
            "name": "adler2",
            "version": "2.0.1"
          },
          {
            "name": "cfg-if",
            "version": "1.0.5"
          },
          {
            "name": "cpp_demangle",
            "version": "0.5.1"
          },
          {
            "name": "crc32fast",
            "version": "1.5.6"
          },
          {
            "name": "fallible-iterator",
            "version": "0.3.0"
          },
          {
            "name": "flate2",
            "version": "1.2.0"
          },
          {
            "name": "gimli",
            "version": "0.34.1"
          },
          {
            "name": "libc",
            "version": "0.2.192"
          },
          {
            "name": "memchr",
            "version": "2.8.4"
          },
          {
            "name": "memmap2",
            "version": "0.9.12"
          },
          {
            "name": "miniz_oxide",
            "version": "0.9.1"
          },
          {
            "name": "object",
            "version": "0.40.0"
          },
          {
            "name": "rustc-demangle",
            "version": "0.1.28"
          },
          {
            "name": "ruzstd",
            "version": "0.9.1"
          },
          {
            "name": "simd-adler32",
            "version": "0.3.10"
          },
          {
            "name": "smallvec",
            "version": "1.16.7"
          },
          {
            "name": "twox-hash",
            "version": "2.1.5"
          },
          {
            "name": "typed-arena",
            "version": "2.0.2"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 27.5,
        "categories": [
          "other",
          "syntax-unsupported",
          "union-unsupported",
          "unsized-type"
        ],
        "packages": [
          "cpp_demangle-0.5.1",
          "memchr-2.8.4",
          "smallvec-1.16.7",
          "typed-arena-2.0.2"
        ],
        "root_blocked": false,
        "diagnostics": [
          {
            "category": "other",
            "file": "crates/cpp_demangle-0.5.1/src/ast.rs",
            "line": 20,
            "message": "no token starts with this character",
            "package": "cpp_demangle-0.5.1"
          },
          {
            "category": "unsized-type",
            "file": "crates/typed-arena-2.0.2/src/lib.rs",
            "line": 400,
            "message": "this has no size, so it has to be behind a reference, or in a type such as `Box`",
            "package": "typed-arena-2.0.2"
          },
          {
            "category": "unsized-type",
            "file": "crates/typed-arena-2.0.2/src/lib.rs",
            "line": 534,
            "message": "this has no size, so it has to be behind a reference, or in a type such as `Box`",
            "package": "typed-arena-2.0.2"
          },
          {
            "category": "union-unsupported",
            "file": "crates/smallvec-1.16.7/src/lib.rs",
            "line": 704,
            "message": "unions aren't supported yet",
            "package": "smallvec-1.16.7"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/smallvec-1.16.7/src/specialization.rs",
            "line": 19,
            "message": "expected an item",
            "package": "smallvec-1.16.7"
          },
          {
            "category": "union-unsupported",
            "file": "crates/memchr-2.8.4/src/memmem/searcher.rs",
            "line": 245,
            "message": "unions aren't supported yet",
            "package": "memchr-2.8.4"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/addr2line-0.27.1/build.log"
      }
    },
    {
      "crate": "adler2",
      "version": "2.0.1",
      "import": {
        "status": "ok",
        "seconds": 0.8,
        "packages": 1,
        "resolved_packages": [
          {
            "name": "adler2",
            "version": "2.0.1"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "accepted",
        "exit_code": 0,
        "seconds": 28.2,
        "categories": [],
        "packages": [],
        "root_blocked": false,
        "diagnostics": [],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/adler2-2.0.1/build.log"
      },
      "proved": {
        "status": "accepted",
        "exit_code": 0,
        "seconds": 30.8,
        "categories": [],
        "packages": [],
        "root_blocked": false,
        "diagnostics": [],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/adler2-2.0.1-proved/build.log"
      }
    },
    {
      "crate": "ahash",
      "version": "0.8.17",
      "import": {
        "status": "ok",
        "seconds": 2.3,
        "packages": 6,
        "resolved_packages": [
          {
            "name": "ahash",
            "version": "0.8.17"
          },
          {
            "name": "cfg-if",
            "version": "1.0.5"
          },
          {
            "name": "getrandom",
            "version": "0.4.4"
          },
          {
            "name": "libc",
            "version": "0.2.192"
          },
          {
            "name": "once_cell",
            "version": "1.21.4"
          },
          {
            "name": "zerocopy",
            "version": "0.8.66"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [
          "build.rs is not executed by Rattle"
        ],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 27.2,
        "categories": [
          "final-trait-method-override"
        ],
        "packages": [
          "once_cell-1.21.4"
        ],
        "root_blocked": false,
        "diagnostics": [
          {
            "category": "final-trait-method-override",
            "file": "crates/once_cell-1.21.4/src/lib.rs",
            "line": 456,
            "message": "delete this override: the trait's method is `final`, as is any provided one that is `async` or returns `impl Trait`. If another method of the impl calls it, as a `clone` may call `clone_from`, move its body into a function of its own",
            "package": "once_cell-1.21.4"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/ahash-0.8.17/build.log"
      }
    },
    {
      "crate": "aho-corasick",
      "version": "1.1.5",
      "import": {
        "status": "ok",
        "seconds": 1.1,
        "packages": 2,
        "resolved_packages": [
          {
            "name": "aho-corasick",
            "version": "1.1.5"
          },
          {
            "name": "memchr",
            "version": "2.8.4"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 34.5,
        "categories": [
          "union-unsupported"
        ],
        "packages": [
          "memchr-2.8.4"
        ],
        "root_blocked": false,
        "diagnostics": [
          {
            "category": "union-unsupported",
            "file": "crates/memchr-2.8.4/src/memmem/searcher.rs",
            "line": 245,
            "message": "unions aren't supported yet",
            "package": "memchr-2.8.4"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/aho-corasick-1.1.5/build.log"
      }
    },
    {
      "crate": "allocator-api2",
      "version": "0.2.22",
      "import": {
        "status": "ok",
        "seconds": 0.8,
        "packages": 1,
        "resolved_packages": [
          {
            "name": "allocator-api2",
            "version": "0.2.22"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 26.9,
        "categories": [
          "unresolved-name"
        ],
        "packages": [
          "allocator-api2-0.2.22"
        ],
        "root_blocked": true,
        "diagnostics": [
          {
            "category": "unresolved-name",
            "file": "crates/allocator-api2-0.2.22/src/stable/alloc/mod.rs",
            "line": 14,
            "message": "nothing named `GlobalAlloc` is in scope",
            "package": "allocator-api2-0.2.22"
          },
          {
            "category": "unresolved-name",
            "file": "crates/allocator-api2-0.2.22/src/stable/alloc/mod.rs",
            "line": 20,
            "message": "nothing named `System` is in scope",
            "package": "allocator-api2-0.2.22"
          },
          {
            "category": "unresolved-name",
            "file": "crates/allocator-api2-0.2.22/src/stable/alloc/system.rs",
            "line": 2,
            "message": "nothing named `System` is in scope",
            "package": "allocator-api2-0.2.22"
          },
          {
            "category": "unresolved-name",
            "file": "crates/allocator-api2-0.2.22/src/stable/alloc/system.rs",
            "line": 6,
            "message": "nothing named `GlobalAlloc` is in scope",
            "package": "allocator-api2-0.2.22"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/allocator-api2-0.2.22/build.log"
      }
    },
    {
      "crate": "anstream",
      "version": "1.0.1",
      "import": {
        "status": "ok",
        "seconds": 1.8,
        "packages": 7,
        "resolved_packages": [
          {
            "name": "anstream",
            "version": "1.0.1"
          },
          {
            "name": "anstyle",
            "version": "1.0.15"
          },
          {
            "name": "anstyle-parse",
            "version": "1.0.1"
          },
          {
            "name": "anstyle-query",
            "version": "1.1.6"
          },
          {
            "name": "colorchoice",
            "version": "1.0.6"
          },
          {
            "name": "is_terminal_polyfill",
            "version": "1.70.2"
          },
          {
            "name": "utf8parse",
            "version": "0.2.2"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 31.1,
        "categories": [
          "syntax-unsupported",
          "unsized-pointer-cast",
          "unsized-type"
        ],
        "packages": [
          "anstream-1.0.1",
          "anstyle-parse-1.0.1"
        ],
        "root_blocked": true,
        "diagnostics": [
          {
            "category": "syntax-unsupported",
            "file": "crates/anstream-1.0.1/src/stream.rs",
            "line": 25,
            "message": "not supported yet: an impl of a trait for a `dyn`; write it for a pointer, such as `&dyn A` or `Box<dyn A>`",
            "package": "anstream-1.0.1"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/anstream-1.0.1/src/stream.rs",
            "line": 26,
            "message": "not supported yet: an impl of a trait for a `dyn`; write it for a pointer, such as `&dyn A` or `Box<dyn A>`",
            "package": "anstream-1.0.1"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/anstream-1.0.1/src/stream.rs",
            "line": 27,
            "message": "not supported yet: an impl of a trait for a `dyn`; write it for a pointer, such as `&dyn A` or `Box<dyn A>`",
            "package": "anstream-1.0.1"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/anstream-1.0.1/src/stream.rs",
            "line": 91,
            "message": "not supported yet: an impl of a trait for a `dyn`; write it for a pointer, such as `&dyn A` or `Box<dyn A>`",
            "package": "anstream-1.0.1"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/anstream-1.0.1/src/stream.rs",
            "line": 98,
            "message": "not supported yet: an impl of a trait for a `dyn`; write it for a pointer, such as `&dyn A` or `Box<dyn A>`",
            "package": "anstream-1.0.1"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/anstream-1.0.1/src/stream.rs",
            "line": 105,
            "message": "not supported yet: an impl of a trait for a `dyn`; write it for a pointer, such as `&dyn A` or `Box<dyn A>`",
            "package": "anstream-1.0.1"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/anstream-1.0.1/src/stream.rs",
            "line": 205,
            "message": "not supported yet: an impl of a trait for a `dyn`; write it for a pointer, such as `&dyn A` or `Box<dyn A>`",
            "package": "anstream-1.0.1"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/anstream-1.0.1/src/stream.rs",
            "line": 214,
            "message": "not supported yet: an impl of a trait for a `dyn`; write it for a pointer, such as `&dyn A` or `Box<dyn A>`",
            "package": "anstream-1.0.1"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/anstream-1.0.1/src/stream.rs",
            "line": 223,
            "message": "not supported yet: an impl of a trait for a `dyn`; write it for a pointer, such as `&dyn A` or `Box<dyn A>`",
            "package": "anstream-1.0.1"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/anstream-1.0.1/src/stream.rs",
            "line": 276,
            "message": "not supported yet: an impl of a trait for a `dyn`; write it for a pointer, such as `&dyn A` or `Box<dyn A>`",
            "package": "anstream-1.0.1"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/anstream-1.0.1/src/stream.rs",
            "line": 277,
            "message": "not supported yet: an impl of a trait for a `dyn`; write it for a pointer, such as `&dyn A` or `Box<dyn A>`",
            "package": "anstream-1.0.1"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/anstream-1.0.1/src/stream.rs",
            "line": 278,
            "message": "not supported yet: an impl of a trait for a `dyn`; write it for a pointer, such as `&dyn A` or `Box<dyn A>`",
            "package": "anstream-1.0.1"
          },
          {
            "category": "unsized-type",
            "file": "crates/anstyle-parse-1.0.1/src/lib.rs",
            "line": 185,
            "message": "this has no size, so it has to be behind a reference, or in a type such as `Box`",
            "package": "anstyle-parse-1.0.1"
          },
          {
            "category": "unsized-pointer-cast",
            "file": "crates/anstyle-parse-1.0.1/src/lib.rs",
            "line": 186,
            "message": "expected `&[&[u8]]`, found `&_`",
            "package": "anstyle-parse-1.0.1"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/anstream-1.0.1/build.log"
      }
    },
    {
      "crate": "anstyle",
      "version": "1.0.15",
      "import": {
        "status": "ok",
        "seconds": 0.9,
        "packages": 1,
        "resolved_packages": [
          {
            "name": "anstyle",
            "version": "1.0.15"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "accepted",
        "exit_code": 0,
        "seconds": 31.1,
        "categories": [],
        "packages": [],
        "root_blocked": false,
        "diagnostics": [],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/anstyle-1.0.15/build.log"
      },
      "proved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 44.3,
        "categories": [
          "proof-failure"
        ],
        "packages": [
          "anstyle-1.0.15"
        ],
        "root_blocked": true,
        "diagnostics": [
          {
            "category": "proof-failure",
            "file": "crates/anstyle-1.0.15/src/color.rs",
            "line": 612,
            "message": "`color-impl-DisplayBuffer-as_str` has goals that proofs/ doesn't answer",
            "package": "anstyle-1.0.15"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/anstyle-1.0.15-proved/build.log"
      }
    },
    {
      "crate": "anstyle-parse",
      "version": "1.0.1",
      "import": {
        "status": "ok",
        "seconds": 1.0,
        "packages": 2,
        "resolved_packages": [
          {
            "name": "anstyle-parse",
            "version": "1.0.1"
          },
          {
            "name": "utf8parse",
            "version": "0.2.2"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 29.5,
        "categories": [
          "unsized-pointer-cast",
          "unsized-type"
        ],
        "packages": [
          "anstyle-parse-1.0.1"
        ],
        "root_blocked": true,
        "diagnostics": [
          {
            "category": "unsized-type",
            "file": "crates/anstyle-parse-1.0.1/src/lib.rs",
            "line": 185,
            "message": "this has no size, so it has to be behind a reference, or in a type such as `Box`",
            "package": "anstyle-parse-1.0.1"
          },
          {
            "category": "unsized-pointer-cast",
            "file": "crates/anstyle-parse-1.0.1/src/lib.rs",
            "line": 186,
            "message": "expected `&[&[u8]]`, found `&_`",
            "package": "anstyle-parse-1.0.1"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/anstyle-parse-1.0.1/build.log"
      }
    },
    {
      "crate": "anstyle-query",
      "version": "1.1.6",
      "import": {
        "status": "ok",
        "seconds": 2.4,
        "packages": 1,
        "resolved_packages": [
          {
            "name": "anstyle-query",
            "version": "1.1.6"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "accepted",
        "exit_code": 0,
        "seconds": 31.0,
        "categories": [],
        "packages": [],
        "root_blocked": false,
        "diagnostics": [],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/anstyle-query-1.1.6/build.log"
      },
      "proved": {
        "status": "accepted",
        "exit_code": 0,
        "seconds": 33.4,
        "categories": [],
        "packages": [],
        "root_blocked": false,
        "diagnostics": [],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/anstyle-query-1.1.6-proved/build.log"
      }
    },
    {
      "crate": "anyhow",
      "version": "1.0.105",
      "import": {
        "status": "ok",
        "seconds": 0.7,
        "packages": 1,
        "resolved_packages": [
          {
            "name": "anyhow",
            "version": "1.0.105"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [
          "build.rs is not executed by Rattle"
        ],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 33.1,
        "categories": [
          "syntax-unsupported",
          "unsized-type"
        ],
        "packages": [
          "anyhow-1.0.105"
        ],
        "root_blocked": true,
        "diagnostics": [
          {
            "category": "unsized-type",
            "file": "crates/anyhow-1.0.105/src/error.rs",
            "line": 687,
            "message": "this has no size, so it has to be behind a reference, or in a type such as `Box`",
            "package": "anyhow-1.0.105"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/anyhow-1.0.105/src/error.rs",
            "line": 1055,
            "message": "not supported yet: `str`, a slice or a `dyn` as an argument of this trait",
            "package": "anyhow-1.0.105"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/anyhow-1.0.105/src/error.rs",
            "line": 1062,
            "message": "not supported yet: `str`, a slice or a `dyn` as an argument of this trait",
            "package": "anyhow-1.0.105"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/anyhow-1.0.105/build.log"
      }
    },
    {
      "crate": "arrayvec",
      "version": "0.7.9",
      "import": {
        "status": "ok",
        "seconds": 0.9,
        "packages": 1,
        "resolved_packages": [
          {
            "name": "arrayvec",
            "version": "0.7.9"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 25.4,
        "categories": [
          "syntax-unsupported"
        ],
        "packages": [
          "arrayvec-0.7.9"
        ],
        "root_blocked": true,
        "diagnostics": [
          {
            "category": "syntax-unsupported",
            "file": "crates/arrayvec-0.7.9/src/arrayvec.rs",
            "line": 1268,
            "message": "not supported yet: `str`, a slice or a `dyn` as an argument of this trait",
            "package": "arrayvec-0.7.9"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/arrayvec-0.7.9/src/array_string.rs",
            "line": 459,
            "message": "not supported yet: `str`, a slice or a `dyn` as an argument of this trait",
            "package": "arrayvec-0.7.9"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/arrayvec-0.7.9/src/array_string.rs",
            "line": 466,
            "message": "not supported yet: an impl for `str` or a slice, of another crate's trait or with an associated type",
            "package": "arrayvec-0.7.9"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/arrayvec-0.7.9/src/array_string.rs",
            "line": 488,
            "message": "not supported yet: `str`, a slice or a `dyn` as an argument of this trait",
            "package": "arrayvec-0.7.9"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/arrayvec-0.7.9/src/array_string.rs",
            "line": 550,
            "message": "not supported yet: `str`, a slice or a `dyn` as an argument of this trait",
            "package": "arrayvec-0.7.9"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/arrayvec-0.7.9/src/array_string.rs",
            "line": 561,
            "message": "not supported yet: an impl for `str` or a slice, of another crate's trait or with an associated type",
            "package": "arrayvec-0.7.9"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/arrayvec-0.7.9/build.log"
      }
    },
    {
      "crate": "async-trait",
      "version": "0.1.92",
      "import": {
        "status": "ok",
        "seconds": 1.1,
        "packages": 5,
        "resolved_packages": [
          {
            "name": "async-trait",
            "version": "0.1.92"
          },
          {
            "name": "proc-macro2",
            "version": "1.0.113"
          },
          {
            "name": "quote",
            "version": "1.0.47"
          },
          {
            "name": "syn",
            "version": "3.0.14"
          },
          {
            "name": "unicode-ident",
            "version": "1.0.27"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [
          "proc-macro crate is not supported by Rattle"
        ],
        "root_warnings": [],
        "package_blockers": {
          "async-trait": [
            "proc-macro crate is not supported by Rattle"
          ]
        }
      },
      "unproved": {
        "status": "blocked",
        "categories": [
          "importer_blocker"
        ]
      }
    },
    {
      "crate": "atomic-waker",
      "version": "1.1.2",
      "import": {
        "status": "ok",
        "seconds": 1.2,
        "packages": 1,
        "resolved_packages": [
          {
            "name": "atomic-waker",
            "version": "1.1.2"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "accepted",
        "exit_code": 0,
        "seconds": 29.7,
        "categories": [],
        "packages": [],
        "root_blocked": false,
        "diagnostics": [],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/atomic-waker-1.1.2/build.log"
      },
      "proved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 34.4,
        "categories": [
          "proof-failure"
        ],
        "packages": [
          "atomic-waker-1.1.2"
        ],
        "root_blocked": true,
        "diagnostics": [
          {
            "category": "proof-failure",
            "file": "crates/atomic-waker-1.1.2/src/lib.rs",
            "line": 296,
            "message": "no rule proves this statement: this makes or follows a raw pointer",
            "package": "atomic-waker-1.1.2"
          },
          {
            "category": "proof-failure",
            "file": "crates/atomic-waker-1.1.2/src/lib.rs",
            "line": 298,
            "message": "no rule proves this statement: this makes or follows a raw pointer",
            "package": "atomic-waker-1.1.2"
          },
          {
            "category": "proof-failure",
            "file": "crates/atomic-waker-1.1.2/src/lib.rs",
            "line": 332,
            "message": "no rule proves this statement: this makes or follows a raw pointer",
            "package": "atomic-waker-1.1.2"
          },
          {
            "category": "proof-failure",
            "file": "crates/atomic-waker-1.1.2/src/lib.rs",
            "line": 285,
            "message": "`impl-AtomicWaker-register` has goals that proofs/ doesn't answer",
            "package": "atomic-waker-1.1.2"
          },
          {
            "category": "proof-failure",
            "file": "crates/atomic-waker-1.1.2/src/lib.rs",
            "line": 406,
            "message": "no rule proves this statement: this makes or follows a raw pointer",
            "package": "atomic-waker-1.1.2"
          },
          {
            "category": "proof-failure",
            "file": "crates/atomic-waker-1.1.2/src/lib.rs",
            "line": 399,
            "message": "`impl-AtomicWaker-take` has goals that proofs/ doesn't answer",
            "package": "atomic-waker-1.1.2"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/atomic-waker-1.1.2-proved/build.log"
      }
    },
    {
      "crate": "autocfg",
      "version": "1.5.2",
      "import": {
        "status": "ok",
        "seconds": 1.2,
        "packages": 1,
        "resolved_packages": [
          {
            "name": "autocfg",
            "version": "1.5.2"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 42.3,
        "categories": [
          "syntax-unsupported"
        ],
        "packages": [
          "autocfg-1.5.2"
        ],
        "root_blocked": true,
        "diagnostics": [
          {
            "category": "syntax-unsupported",
            "file": "crates/autocfg-1.5.2/src/lib.rs",
            "line": 54,
            "message": "this keyword isn't supported yet",
            "package": "autocfg-1.5.2"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/autocfg-1.5.2/build.log"
      }
    },
    {
      "crate": "axum",
      "version": "0.8.9",
      "import": {
        "status": "ok",
        "seconds": 3.3,
        "packages": 46,
        "resolved_packages": [
          {
            "name": "atomic-waker",
            "version": "1.1.2"
          },
          {
            "name": "axum",
            "version": "0.8.9"
          },
          {
            "name": "axum-core",
            "version": "0.5.6"
          },
          {
            "name": "bytes",
            "version": "1.12.2"
          },
          {
            "name": "form_urlencoded",
            "version": "1.2.3"
          },
          {
            "name": "futures-core",
            "version": "0.3.34"
          },
          {
            "name": "futures-task",
            "version": "0.3.34"
          },
          {
            "name": "futures-util",
            "version": "0.3.34"
          },
          {
            "name": "http",
            "version": "1.6.0"
          },
          {
            "name": "http-body",
            "version": "1.1.0"
          },
          {
            "name": "http-body-util",
            "version": "0.1.5"
          },
          {
            "name": "httparse",
            "version": "1.10.1"
          },
          {
            "name": "httpdate",
            "version": "1.0.4"
          },
          {
            "name": "hyper",
            "version": "1.13.1"
          },
          {
            "name": "hyper-util",
            "version": "0.1.23"
          },
          {
            "name": "itoa",
            "version": "1.0.19"
          },
          {
            "name": "libc",
            "version": "0.2.192"
          },
          {
            "name": "log",
            "version": "0.4.35"
          },
          {
            "name": "matchit",
            "version": "0.8.4"
          },
          {
            "name": "memchr",
            "version": "2.8.4"
          },
          {
            "name": "mime",
            "version": "0.3.18"
          },
          {
            "name": "mio",
            "version": "1.2.6"
          },
          {
            "name": "percent-encoding",
            "version": "2.3.2"
          },
          {
            "name": "pin-project-lite",
            "version": "0.2.19"
          },
          {
            "name": "proc-macro2",
            "version": "1.0.113"
          },
          {
            "name": "quote",
            "version": "1.0.47"
          },
          {
            "name": "ryu",
            "version": "1.0.23"
          },
          {
            "name": "serde",
            "version": "1.0.230"
          },
          {
            "name": "serde_core",
            "version": "1.0.230"
          },
          {
            "name": "serde_json",
            "version": "1.0.158"
          },
          {
            "name": "serde_path_to_error",
            "version": "0.1.20"
          },
          {
            "name": "serde_urlencoded",
            "version": "0.7.1"
          },
          {
            "name": "slab",
            "version": "0.4.12"
          },
          {
            "name": "smallvec",
            "version": "1.16.7"
          },
          {
            "name": "socket2",
            "version": "0.6.7"
          },
          {
            "name": "syn",
            "version": "3.0.14"
          },
          {
            "name": "sync_wrapper",
            "version": "1.0.3"
          },
          {
            "name": "tokio",
            "version": "1.55.1"
          },
          {
            "name": "tokio-macros",
            "version": "2.7.2"
          },
          {
            "name": "tower",
            "version": "0.5.3"
          },
          {
            "name": "tower-layer",
            "version": "0.3.3"
          },
          {
            "name": "tower-service",
            "version": "0.3.3"
          },
          {
            "name": "tracing",
            "version": "0.1.45"
          },
          {
            "name": "tracing-core",
            "version": "0.1.37"
          },
          {
            "name": "unicode-ident",
            "version": "1.0.27"
          },
          {
            "name": "zmij",
            "version": "1.0.23"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {
          "tokio-macros": [
            "proc-macro crate is not supported by Rattle"
          ]
        }
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 17.6,
        "categories": [
          "importer-blocked-dependency"
        ],
        "packages": [
          "tokio-macros-2.7.2"
        ],
        "root_blocked": false,
        "diagnostics": [
          {
            "category": "importer-blocked-dependency",
            "file": "crates/tokio-macros-2.7.2/BUILD.bazel",
            "line": 0,
            "message": "missing imported package crates/tokio-macros-2.7.2 (blocked dependency)",
            "package": "tokio-macros-2.7.2"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/axum-0.8.9/build.log"
      }
    },
    {
      "crate": "axum-core",
      "version": "0.5.6",
      "import": {
        "status": "ok",
        "seconds": 1.3,
        "packages": 12,
        "resolved_packages": [
          {
            "name": "axum-core",
            "version": "0.5.6"
          },
          {
            "name": "bytes",
            "version": "1.12.2"
          },
          {
            "name": "futures-core",
            "version": "0.3.34"
          },
          {
            "name": "http",
            "version": "1.6.0"
          },
          {
            "name": "http-body",
            "version": "1.1.0"
          },
          {
            "name": "http-body-util",
            "version": "0.1.5"
          },
          {
            "name": "itoa",
            "version": "1.0.19"
          },
          {
            "name": "mime",
            "version": "0.3.18"
          },
          {
            "name": "pin-project-lite",
            "version": "0.2.19"
          },
          {
            "name": "sync_wrapper",
            "version": "1.0.3"
          },
          {
            "name": "tower-layer",
            "version": "0.3.3"
          },
          {
            "name": "tower-service",
            "version": "0.3.3"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 28.0,
        "categories": [
          "drop-bound-unsupported",
          "other",
          "trait-resolution",
          "unresolved-name"
        ],
        "packages": [
          "futures-core-0.3.34",
          "mime-0.3.18",
          "pin-project-lite-0.2.19",
          "sync_wrapper-1.0.3"
        ],
        "root_blocked": false,
        "diagnostics": [
          {
            "category": "trait-resolution",
            "file": "crates/futures-core-0.3.34/src/future.rs",
            "line": 48,
            "message": "no bound in scope and no impl shows what this type needs",
            "package": "futures-core-0.3.34"
          },
          {
            "category": "trait-resolution",
            "file": "crates/futures-core-0.3.34/src/stream.rs",
            "line": 122,
            "message": "no bound in scope and no impl shows what this type needs",
            "package": "futures-core-0.3.34"
          },
          {
            "category": "trait-resolution",
            "file": "crates/futures-core-0.3.34/src/stream.rs",
            "line": 157,
            "message": "no bound in scope and no impl shows what this type needs",
            "package": "futures-core-0.3.34"
          },
          {
            "category": "unresolved-name",
            "file": "crates/mime-0.3.18/src/parse.rs",
            "line": 2,
            "message": "nothing named `AsciiExt` is in scope",
            "package": "mime-0.3.18"
          },
          {
            "category": "unresolved-name",
            "file": "crates/mime-0.3.18/src/lib.rs",
            "line": 260,
            "message": "nothing named `AsciiExt` is in scope",
            "package": "mime-0.3.18"
          },
          {
            "category": "drop-bound-unsupported",
            "file": "crates/pin-project-lite-0.2.19/src/lib.rs",
            "line": 1768,
            "message": "in this dialect every type is `Drop`, so an impl can't have this bound",
            "package": "pin-project-lite-0.2.19"
          },
          {
            "category": "other",
            "file": "crates/sync_wrapper-1.0.3/src/lib.rs",
            "line": 139,
            "message": "this type or trait has no member `map_unchecked_mut`",
            "package": "sync_wrapper-1.0.3"
          },
          {
            "category": "other",
            "file": "crates/sync_wrapper-1.0.3/src/lib.rs",
            "line": 212,
            "message": "calls of this method on a pinned pointer aren't supported yet",
            "package": "sync_wrapper-1.0.3"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/axum-core-0.5.6/build.log"
      }
    },
    {
      "crate": "backtrace",
      "version": "0.3.77",
      "import": {
        "status": "ok",
        "seconds": 1.6,
        "packages": 10,
        "resolved_packages": [
          {
            "name": "addr2line",
            "version": "0.27.1"
          },
          {
            "name": "adler2",
            "version": "2.0.1"
          },
          {
            "name": "backtrace",
            "version": "0.3.77"
          },
          {
            "name": "cfg-if",
            "version": "1.0.5"
          },
          {
            "name": "gimli",
            "version": "0.34.1"
          },
          {
            "name": "libc",
            "version": "0.2.192"
          },
          {
            "name": "memchr",
            "version": "2.8.4"
          },
          {
            "name": "miniz_oxide",
            "version": "0.9.1"
          },
          {
            "name": "object",
            "version": "0.40.0"
          },
          {
            "name": "rustc-demangle",
            "version": "0.1.28"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 30.4,
        "categories": [
          "missing-method",
          "union-unsupported",
          "unsized-type"
        ],
        "packages": [
          "memchr-2.8.4",
          "miniz_oxide-0.9.1"
        ],
        "root_blocked": false,
        "diagnostics": [
          {
            "category": "union-unsupported",
            "file": "crates/memchr-2.8.4/src/memmem/searcher.rs",
            "line": 245,
            "message": "unions aren't supported yet",
            "package": "memchr-2.8.4"
          },
          {
            "category": "unsized-type",
            "file": "crates/miniz_oxide-0.9.1/src/inflate/core.rs",
            "line": 1166,
            "message": "a type parameter can't be `str`, a slice or a `dyn`, even with `?Sized`, so write that type in its place, or make the pointer the parameter",
            "package": "miniz_oxide-0.9.1"
          },
          {
            "category": "missing-method",
            "file": "crates/miniz_oxide-0.9.1/src/inflate/core.rs",
            "line": 1166,
            "message": "`&Cell<_>` has no method `as_slice_of_cells` in scope",
            "package": "miniz_oxide-0.9.1"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/backtrace-0.3.77/build.log"
      }
    },
    {
      "crate": "base64",
      "version": "0.23.1",
      "import": {
        "status": "ok",
        "seconds": 0.8,
        "packages": 1,
        "resolved_packages": [
          {
            "name": "base64",
            "version": "0.23.1"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 49.5,
        "categories": [
          "unsupported-attribute"
        ],
        "packages": [
          "base64-0.23.1"
        ],
        "root_blocked": true,
        "diagnostics": [
          {
            "category": "unsupported-attribute",
            "file": "crates/base64-0.23.1/src/engine/simd.rs",
            "line": 119,
            "message": "unknown attribute",
            "package": "base64-0.23.1"
          },
          {
            "category": "unsupported-attribute",
            "file": "crates/base64-0.23.1/src/engine/simd.rs",
            "line": 181,
            "message": "unknown attribute",
            "package": "base64-0.23.1"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/base64-0.23.1/build.log"
      }
    },
    {
      "crate": "base64ct",
      "version": "1.8.3",
      "import": {
        "status": "ok",
        "seconds": 0.9,
        "packages": 1,
        "resolved_packages": [
          {
            "name": "base64ct",
            "version": "1.8.3"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "accepted",
        "exit_code": 0,
        "seconds": 26.8,
        "categories": [],
        "packages": [],
        "root_blocked": false,
        "diagnostics": [],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/base64ct-1.8.3/build.log"
      },
      "proved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 36.9,
        "categories": [
          "other"
        ],
        "packages": [
          "base64ct-1.8.3"
        ],
        "root_blocked": true,
        "diagnostics": [
          {
            "category": "other",
            "file": "crates/base64ct-1.8.3/src/decoder.rs",
            "line": 618,
            "message": "two routes to one impl or associated type, as through a shared supertrait, aren't supported yet",
            "package": "base64ct-1.8.3"
          },
          {
            "category": "other",
            "file": "crates/base64ct-1.8.3/src/decoder.rs",
            "line": 622,
            "message": "two routes to one impl or associated type, as through a shared supertrait, aren't supported yet",
            "package": "base64ct-1.8.3"
          },
          {
            "category": "other",
            "file": "crates/base64ct-1.8.3/src/decoder.rs",
            "line": 623,
            "message": "two routes to one impl or associated type, as through a shared supertrait, aren't supported yet",
            "package": "base64ct-1.8.3"
          },
          {
            "category": "other",
            "file": "crates/base64ct-1.8.3/src/decoder.rs",
            "line": 628,
            "message": "two routes to one impl or associated type, as through a shared supertrait, aren't supported yet",
            "package": "base64ct-1.8.3"
          },
          {
            "category": "other",
            "file": "crates/base64ct-1.8.3/src/decoder.rs",
            "line": 631,
            "message": "two routes to one impl or associated type, as through a shared supertrait, aren't supported yet",
            "package": "base64ct-1.8.3"
          },
          {
            "category": "other",
            "file": "crates/base64ct-1.8.3/src/decoder.rs",
            "line": 632,
            "message": "two routes to one impl or associated type, as through a shared supertrait, aren't supported yet",
            "package": "base64ct-1.8.3"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/base64ct-1.8.3-proved/build.log"
      }
    },
    {
      "crate": "bit-set",
      "version": "0.11.1",
      "import": {
        "status": "ok",
        "seconds": 1.9,
        "packages": 2,
        "resolved_packages": [
          {
            "name": "bit-set",
            "version": "0.11.1"
          },
          {
            "name": "bit-vec",
            "version": "0.10.2"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 25.5,
        "categories": [
          "final-trait-method-override"
        ],
        "packages": [
          "bit-vec-0.10.2"
        ],
        "root_blocked": false,
        "diagnostics": [
          {
            "category": "final-trait-method-override",
            "file": "crates/bit-vec-0.10.2/src/lib.rs",
            "line": 2100,
            "message": "delete this override: the trait's method is `final`, as is any provided one that is `async` or returns `impl Trait`. If another method of the impl calls it, as a `clone` may call `clone_from`, move its body into a function of its own",
            "package": "bit-vec-0.10.2"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/bit-set-0.11.1/build.log"
      }
    },
    {
      "crate": "bit-vec",
      "version": "0.10.2",
      "import": {
        "status": "ok",
        "seconds": 2.2,
        "packages": 1,
        "resolved_packages": [
          {
            "name": "bit-vec",
            "version": "0.10.2"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 27.3,
        "categories": [
          "final-trait-method-override"
        ],
        "packages": [
          "bit-vec-0.10.2"
        ],
        "root_blocked": true,
        "diagnostics": [
          {
            "category": "final-trait-method-override",
            "file": "crates/bit-vec-0.10.2/src/lib.rs",
            "line": 2100,
            "message": "delete this override: the trait's method is `final`, as is any provided one that is `async` or returns `impl Trait`. If another method of the impl calls it, as a `clone` may call `clone_from`, move its body into a function of its own",
            "package": "bit-vec-0.10.2"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/bit-vec-0.10.2/build.log"
      }
    },
    {
      "crate": "bitflags",
      "version": "2.13.2",
      "import": {
        "status": "ok",
        "seconds": 3.0,
        "packages": 1,
        "resolved_packages": [
          {
            "name": "bitflags",
            "version": "2.13.2"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "accepted",
        "exit_code": 0,
        "seconds": 45.2,
        "categories": [],
        "packages": [],
        "root_blocked": false,
        "diagnostics": [],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/bitflags-2.13.2/build.log"
      },
      "proved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 55.8,
        "categories": [
          "other"
        ],
        "packages": [
          "bitflags-2.13.2"
        ],
        "root_blocked": true,
        "diagnostics": [
          {
            "category": "other",
            "file": "crates/bitflags-2.13.2/src/tests.rs",
            "line": 39,
            "message": "this macro's arguments or its expansion have a syntax error",
            "package": "bitflags-2.13.2"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/bitflags-2.13.2-proved/build.log"
      }
    },
    {
      "crate": "block-buffer",
      "version": "0.12.3",
      "import": {
        "status": "ok",
        "seconds": 1.1,
        "packages": 3,
        "resolved_packages": [
          {
            "name": "block-buffer",
            "version": "0.12.3"
          },
          {
            "name": "hybrid-array",
            "version": "0.4.16"
          },
          {
            "name": "typenum",
            "version": "1.20.1"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 30.9,
        "categories": [
          "dependent-error",
          "generic-const"
        ],
        "packages": [
          "typenum-1.20.1"
        ],
        "root_blocked": false,
        "diagnostics": [
          {
            "category": "generic-const",
            "file": "crates/typenum-1.20.1/src/int.rs",
            "line": 163,
            "message": "a constant can't depend on a generic parameter, except to forward a bound's constant, or its impl's const parameter (a `usize` in a trait's impl)",
            "package": "typenum-1.20.1"
          },
          {
            "category": "generic-const",
            "file": "crates/typenum-1.20.1/src/int.rs",
            "line": 164,
            "message": "a constant can't depend on a generic parameter, except to forward a bound's constant, or its impl's const parameter (a `usize` in a trait's impl)",
            "package": "typenum-1.20.1"
          },
          {
            "category": "generic-const",
            "file": "crates/typenum-1.20.1/src/int.rs",
            "line": 165,
            "message": "a constant can't depend on a generic parameter, except to forward a bound's constant, or its impl's const parameter (a `usize` in a trait's impl)",
            "package": "typenum-1.20.1"
          },
          {
            "category": "generic-const",
            "file": "crates/typenum-1.20.1/src/int.rs",
            "line": 166,
            "message": "a constant can't depend on a generic parameter, except to forward a bound's constant, or its impl's const parameter (a `usize` in a trait's impl)",
            "package": "typenum-1.20.1"
          },
          {
            "category": "generic-const",
            "file": "crates/typenum-1.20.1/src/int.rs",
            "line": 169,
            "message": "a constant can't depend on a generic parameter, except to forward a bound's constant, or its impl's const parameter (a `usize` in a trait's impl)",
            "package": "typenum-1.20.1"
          },
          {
            "category": "dependent-error",
            "file": "crates/typenum-1.20.1/src/int.rs",
            "line": 1265,
            "message": "this depends on itself, or on an item that has an error",
            "package": "typenum-1.20.1"
          },
          {
            "category": "dependent-error",
            "file": "crates/typenum-1.20.1/src/int.rs",
            "line": 1276,
            "message": "this depends on itself, or on an item that has an error",
            "package": "typenum-1.20.1"
          },
          {
            "category": "dependent-error",
            "file": "crates/typenum-1.20.1/src/int.rs",
            "line": 1287,
            "message": "this depends on itself, or on an item that has an error",
            "package": "typenum-1.20.1"
          },
          {
            "category": "dependent-error",
            "file": "crates/typenum-1.20.1/src/int.rs",
            "line": 1298,
            "message": "this depends on itself, or on an item that has an error",
            "package": "typenum-1.20.1"
          },
          {
            "category": "dependent-error",
            "file": "crates/typenum-1.20.1/src/int.rs",
            "line": 1309,
            "message": "this depends on itself, or on an item that has an error",
            "package": "typenum-1.20.1"
          },
          {
            "category": "generic-const",
            "file": "crates/typenum-1.20.1/src/uint.rs",
            "line": 164,
            "message": "a constant can't depend on a generic parameter, except to forward a bound's constant, or its impl's const parameter (a `usize` in a trait's impl)",
            "package": "typenum-1.20.1"
          },
          {
            "category": "generic-const",
            "file": "crates/typenum-1.20.1/src/uint.rs",
            "line": 165,
            "message": "a constant can't depend on a generic parameter, except to forward a bound's constant, or its impl's const parameter (a `usize` in a trait's impl)",
            "package": "typenum-1.20.1"
          },
          {
            "category": "generic-const",
            "file": "crates/typenum-1.20.1/src/uint.rs",
            "line": 166,
            "message": "a constant can't depend on a generic parameter, except to forward a bound's constant, or its impl's const parameter (a `usize` in a trait's impl)",
            "package": "typenum-1.20.1"
          },
          {
            "category": "generic-const",
            "file": "crates/typenum-1.20.1/src/uint.rs",
            "line": 167,
            "message": "a constant can't depend on a generic parameter, except to forward a bound's constant, or its impl's const parameter (a `usize` in a trait's impl)",
            "package": "typenum-1.20.1"
          },
          {
            "category": "generic-const",
            "file": "crates/typenum-1.20.1/src/uint.rs",
            "line": 170,
            "message": "a constant can't depend on a generic parameter, except to forward a bound's constant, or its impl's const parameter (a `usize` in a trait's impl)",
            "package": "typenum-1.20.1"
          },
          {
            "category": "generic-const",
            "file": "crates/typenum-1.20.1/src/uint.rs",
            "line": 172,
            "message": "a constant can't depend on a generic parameter, except to forward a bound's constant, or its impl's const parameter (a `usize` in a trait's impl)",
            "package": "typenum-1.20.1"
          },
          {
            "category": "generic-const",
            "file": "crates/typenum-1.20.1/src/uint.rs",
            "line": 173,
            "message": "a constant can't depend on a generic parameter, except to forward a bound's constant, or its impl's const parameter (a `usize` in a trait's impl)",
            "package": "typenum-1.20.1"
          },
          {
            "category": "generic-const",
            "file": "crates/typenum-1.20.1/src/uint.rs",
            "line": 174,
            "message": "a constant can't depend on a generic parameter, except to forward a bound's constant, or its impl's const parameter (a `usize` in a trait's impl)",
            "package": "typenum-1.20.1"
          },
          {
            "category": "generic-const",
            "file": "crates/typenum-1.20.1/src/uint.rs",
            "line": 175,
            "message": "a constant can't depend on a generic parameter, except to forward a bound's constant, or its impl's const parameter (a `usize` in a trait's impl)",
            "package": "typenum-1.20.1"
          },
          {
            "category": "generic-const",
            "file": "crates/typenum-1.20.1/src/uint.rs",
            "line": 178,
            "message": "a constant can't depend on a generic parameter, except to forward a bound's constant, or its impl's const parameter (a `usize` in a trait's impl)",
            "package": "typenum-1.20.1"
          },
          {
            "category": "dependent-error",
            "file": "crates/typenum-1.20.1/src/uint.rs",
            "line": 2533,
            "message": "this depends on itself, or on an item that has an error",
            "package": "typenum-1.20.1"
          },
          {
            "category": "dependent-error",
            "file": "crates/typenum-1.20.1/src/uint.rs",
            "line": 2545,
            "message": "this depends on itself, or on an item that has an error",
            "package": "typenum-1.20.1"
          },
          {
            "category": "dependent-error",
            "file": "crates/typenum-1.20.1/src/uint.rs",
            "line": 2557,
            "message": "this depends on itself, or on an item that has an error",
            "package": "typenum-1.20.1"
          },
          {
            "category": "dependent-error",
            "file": "crates/typenum-1.20.1/src/uint.rs",
            "line": 2569,
            "message": "this depends on itself, or on an item that has an error",
            "package": "typenum-1.20.1"
          },
          {
            "category": "dependent-error",
            "file": "crates/typenum-1.20.1/src/uint.rs",
            "line": 2581,
            "message": "this depends on itself, or on an item that has an error",
            "package": "typenum-1.20.1"
          },
          {
            "category": "dependent-error",
            "file": "crates/typenum-1.20.1/src/uint.rs",
            "line": 2606,
            "message": "this depends on itself, or on an item that has an error",
            "package": "typenum-1.20.1"
          },
          {
            "category": "dependent-error",
            "file": "crates/typenum-1.20.1/src/uint.rs",
            "line": 2618,
            "message": "this depends on itself, or on an item that has an error",
            "package": "typenum-1.20.1"
          },
          {
            "category": "dependent-error",
            "file": "crates/typenum-1.20.1/src/uint.rs",
            "line": 2630,
            "message": "this depends on itself, or on an item that has an error",
            "package": "typenum-1.20.1"
          },
          {
            "category": "dependent-error",
            "file": "crates/typenum-1.20.1/src/uint.rs",
            "line": 2642,
            "message": "this depends on itself, or on an item that has an error",
            "package": "typenum-1.20.1"
          },
          {
            "category": "dependent-error",
            "file": "crates/typenum-1.20.1/src/uint.rs",
            "line": 2654,
            "message": "this depends on itself, or on an item that has an error",
            "package": "typenum-1.20.1"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/block-buffer-0.12.3/build.log"
      }
    },
    {
      "crate": "bumpalo",
      "version": "3.20.4",
      "import": {
        "status": "ok",
        "seconds": 1.1,
        "packages": 1,
        "resolved_packages": [
          {
            "name": "bumpalo",
            "version": "3.20.4"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 29.3,
        "categories": [
          "unresolved-name"
        ],
        "packages": [
          "bumpalo-3.20.4"
        ],
        "root_blocked": true,
        "diagnostics": [
          {
            "category": "unresolved-name",
            "file": "crates/bumpalo-3.20.4/src/alloc.rs",
            "line": 23,
            "message": "nothing named `LayoutErr` is in scope",
            "package": "bumpalo-3.20.4"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/bumpalo-3.20.4/build.log"
      }
    },
    {
      "crate": "byteorder",
      "version": "1.5.1",
      "import": {
        "status": "ok",
        "seconds": 1.1,
        "packages": 1,
        "resolved_packages": [
          {
            "name": "byteorder",
            "version": "1.5.1"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "accepted",
        "exit_code": 0,
        "seconds": 29.2,
        "categories": [],
        "packages": [],
        "root_blocked": false,
        "diagnostics": [],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/byteorder-1.5.1/build.log"
      },
      "proved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 43.5,
        "categories": [
          "unresolved-name"
        ],
        "packages": [
          "byteorder-1.5.1"
        ],
        "root_blocked": true,
        "diagnostics": [
          {
            "category": "unresolved-name",
            "file": "crates/byteorder-1.5.1/src/lib.rs",
            "line": 3260,
            "message": "nothing named `quickcheck` is in scope",
            "package": "byteorder-1.5.1"
          },
          {
            "category": "unresolved-name",
            "file": "crates/byteorder-1.5.1/src/lib.rs",
            "line": 3261,
            "message": "nothing named `rand` is in scope",
            "package": "byteorder-1.5.1"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/byteorder-1.5.1-proved/build.log"
      }
    },
    {
      "crate": "bytes",
      "version": "1.12.2",
      "import": {
        "status": "ok",
        "seconds": 0.9,
        "packages": 1,
        "resolved_packages": [
          {
            "name": "bytes",
            "version": "1.12.2"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 31.3,
        "categories": [
          "syntax-unsupported"
        ],
        "packages": [
          "bytes-1.12.2"
        ],
        "root_blocked": true,
        "diagnostics": [
          {
            "category": "syntax-unsupported",
            "file": "crates/bytes-1.12.2/src/bytes.rs",
            "line": 793,
            "message": "not supported yet: `str`, a slice or a `dyn` as an argument of this trait",
            "package": "bytes-1.12.2"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/bytes-1.12.2/src/bytes.rs",
            "line": 799,
            "message": "not supported yet: `str`, a slice or a `dyn` as an argument of this trait",
            "package": "bytes-1.12.2"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/bytes-1.12.2/src/bytes.rs",
            "line": 805,
            "message": "not supported yet: an impl for `str` or a slice, of another crate's trait or with an associated type",
            "package": "bytes-1.12.2"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/bytes-1.12.2/src/bytes.rs",
            "line": 811,
            "message": "not supported yet: an impl for `str` or a slice, of another crate's trait or with an associated type",
            "package": "bytes-1.12.2"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/bytes-1.12.2/src/bytes.rs",
            "line": 817,
            "message": "not supported yet: `str`, a slice or a `dyn` as an argument of this trait",
            "package": "bytes-1.12.2"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/bytes-1.12.2/src/bytes.rs",
            "line": 823,
            "message": "not supported yet: `str`, a slice or a `dyn` as an argument of this trait",
            "package": "bytes-1.12.2"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/bytes-1.12.2/src/bytes.rs",
            "line": 829,
            "message": "not supported yet: an impl for `str` or a slice, of another crate's trait or with an associated type",
            "package": "bytes-1.12.2"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/bytes-1.12.2/src/bytes.rs",
            "line": 835,
            "message": "not supported yet: an impl for `str` or a slice, of another crate's trait or with an associated type",
            "package": "bytes-1.12.2"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/bytes-1.12.2/src/bytes_mut.rs",
            "line": 1733,
            "message": "not supported yet: `str`, a slice or a `dyn` as an argument of this trait",
            "package": "bytes-1.12.2"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/bytes-1.12.2/src/bytes_mut.rs",
            "line": 1739,
            "message": "not supported yet: `str`, a slice or a `dyn` as an argument of this trait",
            "package": "bytes-1.12.2"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/bytes-1.12.2/src/bytes_mut.rs",
            "line": 1745,
            "message": "not supported yet: an impl for `str` or a slice, of another crate's trait or with an associated type",
            "package": "bytes-1.12.2"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/bytes-1.12.2/src/bytes_mut.rs",
            "line": 1751,
            "message": "not supported yet: an impl for `str` or a slice, of another crate's trait or with an associated type",
            "package": "bytes-1.12.2"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/bytes-1.12.2/src/bytes_mut.rs",
            "line": 1757,
            "message": "not supported yet: `str`, a slice or a `dyn` as an argument of this trait",
            "package": "bytes-1.12.2"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/bytes-1.12.2/src/bytes_mut.rs",
            "line": 1763,
            "message": "not supported yet: `str`, a slice or a `dyn` as an argument of this trait",
            "package": "bytes-1.12.2"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/bytes-1.12.2/src/bytes_mut.rs",
            "line": 1769,
            "message": "not supported yet: an impl for `str` or a slice, of another crate's trait or with an associated type",
            "package": "bytes-1.12.2"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/bytes-1.12.2/src/bytes_mut.rs",
            "line": 1775,
            "message": "not supported yet: an impl for `str` or a slice, of another crate's trait or with an associated type",
            "package": "bytes-1.12.2"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/bytes-1.12.2/build.log"
      }
    },
    {
      "crate": "cc",
      "version": "1.15.0",
      "import": {
        "status": "ok",
        "seconds": 1.3,
        "packages": 3,
        "resolved_packages": [
          {
            "name": "cc",
            "version": "1.15.0"
          },
          {
            "name": "find-msvc-tools",
            "version": "0.1.18"
          },
          {
            "name": "shlex",
            "version": "2.0.1"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 32.0,
        "categories": [
          "missing-method",
          "unresolved-name"
        ],
        "packages": [
          "find-msvc-tools-0.1.18",
          "shlex-2.0.1"
        ],
        "root_blocked": false,
        "diagnostics": [
          {
            "category": "unresolved-name",
            "file": "crates/find-msvc-tools-0.1.18/src/find_tools.rs",
            "line": 23,
            "message": "nothing named `Command` is in scope",
            "package": "find-msvc-tools-0.1.18"
          },
          {
            "category": "unresolved-name",
            "file": "crates/find-msvc-tools-0.1.18/src/tool.rs",
            "line": 4,
            "message": "nothing named `Command` is in scope",
            "package": "find-msvc-tools-0.1.18"
          },
          {
            "category": "missing-method",
            "file": "crates/shlex-2.0.1/src/bytes.rs",
            "line": 195,
            "message": "`Vec<Cow<&[u8], Vec<u8, Global>>, Global>` has no method `join` in scope",
            "package": "shlex-2.0.1"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/cc-1.15.0/build.log"
      }
    },
    {
      "crate": "cfg-if",
      "version": "1.0.5",
      "import": {
        "status": "ok",
        "seconds": 1.1,
        "packages": 1,
        "resolved_packages": [
          {
            "name": "cfg-if",
            "version": "1.0.5"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "accepted",
        "exit_code": 0,
        "seconds": 40.6,
        "categories": [],
        "packages": [],
        "root_blocked": false,
        "diagnostics": [],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/cfg-if-1.0.5/build.log"
      },
      "proved": {
        "status": "accepted",
        "exit_code": 0,
        "seconds": 41.4,
        "categories": [],
        "packages": [],
        "root_blocked": false,
        "diagnostics": [],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/cfg-if-1.0.5-proved/build.log"
      }
    },
    {
      "crate": "cfg_aliases",
      "version": "0.2.2",
      "import": {
        "status": "ok",
        "seconds": 0.9,
        "packages": 1,
        "resolved_packages": [
          {
            "name": "cfg_aliases",
            "version": "0.2.2"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "accepted",
        "exit_code": 0,
        "seconds": 32.0,
        "categories": [],
        "packages": [],
        "root_blocked": false,
        "diagnostics": [],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/cfg_aliases-0.2.2/build.log"
      },
      "proved": {
        "status": "accepted",
        "exit_code": 0,
        "seconds": 31.7,
        "categories": [],
        "packages": [],
        "root_blocked": false,
        "diagnostics": [],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/cfg_aliases-0.2.2-proved/build.log"
      }
    },
    {
      "crate": "chrono",
      "version": "0.4.46",
      "import": {
        "status": "ok",
        "seconds": 2.5,
        "packages": 3,
        "resolved_packages": [
          {
            "name": "chrono",
            "version": "0.4.46"
          },
          {
            "name": "iana-time-zone",
            "version": "0.1.65"
          },
          {
            "name": "num-traits",
            "version": "0.2.19"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 28.9,
        "categories": [
          "generic-const"
        ],
        "packages": [
          "num-traits-0.2.19"
        ],
        "root_blocked": false,
        "diagnostics": [
          {
            "category": "generic-const",
            "file": "crates/num-traits-0.2.19/src/identities.rs",
            "line": 95,
            "message": "a constant can't depend on a generic parameter, except to forward a bound's constant, or its impl's const parameter (a `usize` in a trait's impl)",
            "package": "num-traits-0.2.19"
          },
          {
            "category": "generic-const",
            "file": "crates/num-traits-0.2.19/src/identities.rs",
            "line": 196,
            "message": "a constant can't depend on a generic parameter, except to forward a bound's constant, or its impl's const parameter (a `usize` in a trait's impl)",
            "package": "num-traits-0.2.19"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/chrono-0.4.46/build.log"
      }
    },
    {
      "crate": "clap",
      "version": "4.6.10",
      "import": {
        "status": "ok",
        "seconds": 2.0,
        "packages": 11,
        "resolved_packages": [
          {
            "name": "anstream",
            "version": "1.0.1"
          },
          {
            "name": "anstyle",
            "version": "1.0.15"
          },
          {
            "name": "anstyle-parse",
            "version": "1.0.1"
          },
          {
            "name": "anstyle-query",
            "version": "1.1.6"
          },
          {
            "name": "clap",
            "version": "4.6.10"
          },
          {
            "name": "clap_builder",
            "version": "4.6.10"
          },
          {
            "name": "clap_lex",
            "version": "1.1.2"
          },
          {
            "name": "colorchoice",
            "version": "1.0.6"
          },
          {
            "name": "is_terminal_polyfill",
            "version": "1.70.2"
          },
          {
            "name": "strsim",
            "version": "0.11.1"
          },
          {
            "name": "utf8parse",
            "version": "0.2.2"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 29.6,
        "categories": [
          "syntax-unsupported",
          "unsized-pointer-cast",
          "unsized-type"
        ],
        "packages": [
          "anstream-1.0.1",
          "anstyle-parse-1.0.1",
          "clap_lex-1.1.2"
        ],
        "root_blocked": false,
        "diagnostics": [
          {
            "category": "unsized-type",
            "file": "crates/anstyle-parse-1.0.1/src/lib.rs",
            "line": 185,
            "message": "this has no size, so it has to be behind a reference, or in a type such as `Box`",
            "package": "anstyle-parse-1.0.1"
          },
          {
            "category": "unsized-pointer-cast",
            "file": "crates/anstyle-parse-1.0.1/src/lib.rs",
            "line": 186,
            "message": "expected `&[&[u8]]`, found `&_`",
            "package": "anstyle-parse-1.0.1"
          },
          {
            "category": "unsized-type",
            "file": "crates/clap_lex-1.1.2/src/ext.rs",
            "line": 185,
            "message": "this has no size, so it has to be behind a reference, or in a type such as `Box`",
            "package": "clap_lex-1.1.2"
          },
          {
            "category": "unsized-type",
            "file": "crates/clap_lex-1.1.2/src/ext.rs",
            "line": 244,
            "message": "this has no size, so it has to be behind a reference, or in a type such as `Box`",
            "package": "clap_lex-1.1.2"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/anstream-1.0.1/src/stream.rs",
            "line": 25,
            "message": "not supported yet: an impl of a trait for a `dyn`; write it for a pointer, such as `&dyn A` or `Box<dyn A>`",
            "package": "anstream-1.0.1"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/anstream-1.0.1/src/stream.rs",
            "line": 26,
            "message": "not supported yet: an impl of a trait for a `dyn`; write it for a pointer, such as `&dyn A` or `Box<dyn A>`",
            "package": "anstream-1.0.1"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/anstream-1.0.1/src/stream.rs",
            "line": 27,
            "message": "not supported yet: an impl of a trait for a `dyn`; write it for a pointer, such as `&dyn A` or `Box<dyn A>`",
            "package": "anstream-1.0.1"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/anstream-1.0.1/src/stream.rs",
            "line": 91,
            "message": "not supported yet: an impl of a trait for a `dyn`; write it for a pointer, such as `&dyn A` or `Box<dyn A>`",
            "package": "anstream-1.0.1"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/anstream-1.0.1/src/stream.rs",
            "line": 98,
            "message": "not supported yet: an impl of a trait for a `dyn`; write it for a pointer, such as `&dyn A` or `Box<dyn A>`",
            "package": "anstream-1.0.1"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/anstream-1.0.1/src/stream.rs",
            "line": 105,
            "message": "not supported yet: an impl of a trait for a `dyn`; write it for a pointer, such as `&dyn A` or `Box<dyn A>`",
            "package": "anstream-1.0.1"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/anstream-1.0.1/src/stream.rs",
            "line": 205,
            "message": "not supported yet: an impl of a trait for a `dyn`; write it for a pointer, such as `&dyn A` or `Box<dyn A>`",
            "package": "anstream-1.0.1"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/anstream-1.0.1/src/stream.rs",
            "line": 214,
            "message": "not supported yet: an impl of a trait for a `dyn`; write it for a pointer, such as `&dyn A` or `Box<dyn A>`",
            "package": "anstream-1.0.1"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/anstream-1.0.1/src/stream.rs",
            "line": 223,
            "message": "not supported yet: an impl of a trait for a `dyn`; write it for a pointer, such as `&dyn A` or `Box<dyn A>`",
            "package": "anstream-1.0.1"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/anstream-1.0.1/src/stream.rs",
            "line": 276,
            "message": "not supported yet: an impl of a trait for a `dyn`; write it for a pointer, such as `&dyn A` or `Box<dyn A>`",
            "package": "anstream-1.0.1"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/anstream-1.0.1/src/stream.rs",
            "line": 277,
            "message": "not supported yet: an impl of a trait for a `dyn`; write it for a pointer, such as `&dyn A` or `Box<dyn A>`",
            "package": "anstream-1.0.1"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/anstream-1.0.1/src/stream.rs",
            "line": 278,
            "message": "not supported yet: an impl of a trait for a `dyn`; write it for a pointer, such as `&dyn A` or `Box<dyn A>`",
            "package": "anstream-1.0.1"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/clap-4.6.10/build.log"
      }
    },
    {
      "crate": "clap_builder",
      "version": "4.6.10",
      "import": {
        "status": "ok",
        "seconds": 2.6,
        "packages": 10,
        "resolved_packages": [
          {
            "name": "anstream",
            "version": "1.0.1"
          },
          {
            "name": "anstyle",
            "version": "1.0.15"
          },
          {
            "name": "anstyle-parse",
            "version": "1.0.1"
          },
          {
            "name": "anstyle-query",
            "version": "1.1.6"
          },
          {
            "name": "clap_builder",
            "version": "4.6.10"
          },
          {
            "name": "clap_lex",
            "version": "1.1.2"
          },
          {
            "name": "colorchoice",
            "version": "1.0.6"
          },
          {
            "name": "is_terminal_polyfill",
            "version": "1.70.2"
          },
          {
            "name": "strsim",
            "version": "0.11.1"
          },
          {
            "name": "utf8parse",
            "version": "0.2.2"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 39.5,
        "categories": [
          "unsized-pointer-cast",
          "unsized-type"
        ],
        "packages": [
          "anstyle-parse-1.0.1",
          "clap_lex-1.1.2"
        ],
        "root_blocked": false,
        "diagnostics": [
          {
            "category": "unsized-type",
            "file": "crates/clap_lex-1.1.2/src/ext.rs",
            "line": 185,
            "message": "this has no size, so it has to be behind a reference, or in a type such as `Box`",
            "package": "clap_lex-1.1.2"
          },
          {
            "category": "unsized-type",
            "file": "crates/clap_lex-1.1.2/src/ext.rs",
            "line": 244,
            "message": "this has no size, so it has to be behind a reference, or in a type such as `Box`",
            "package": "clap_lex-1.1.2"
          },
          {
            "category": "unsized-type",
            "file": "crates/anstyle-parse-1.0.1/src/lib.rs",
            "line": 185,
            "message": "this has no size, so it has to be behind a reference, or in a type such as `Box`",
            "package": "anstyle-parse-1.0.1"
          },
          {
            "category": "unsized-pointer-cast",
            "file": "crates/anstyle-parse-1.0.1/src/lib.rs",
            "line": 186,
            "message": "expected `&[&[u8]]`, found `&_`",
            "package": "anstyle-parse-1.0.1"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/clap_builder-4.6.10/build.log"
      }
    },
    {
      "crate": "clap_derive",
      "version": "4.6.9",
      "import": {
        "status": "ok",
        "seconds": 1.6,
        "packages": 6,
        "resolved_packages": [
          {
            "name": "clap_derive",
            "version": "4.6.9"
          },
          {
            "name": "heck",
            "version": "0.5.0"
          },
          {
            "name": "proc-macro2",
            "version": "1.0.113"
          },
          {
            "name": "quote",
            "version": "1.0.47"
          },
          {
            "name": "syn",
            "version": "3.0.14"
          },
          {
            "name": "unicode-ident",
            "version": "1.0.27"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [
          "proc-macro crate is not supported by Rattle"
        ],
        "root_warnings": [],
        "package_blockers": {
          "clap_derive": [
            "proc-macro crate is not supported by Rattle"
          ]
        }
      },
      "unproved": {
        "status": "blocked",
        "categories": [
          "importer_blocker"
        ]
      }
    },
    {
      "crate": "clap_lex",
      "version": "1.1.2",
      "import": {
        "status": "ok",
        "seconds": 0.8,
        "packages": 1,
        "resolved_packages": [
          {
            "name": "clap_lex",
            "version": "1.1.2"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 29.7,
        "categories": [
          "unsized-type"
        ],
        "packages": [
          "clap_lex-1.1.2"
        ],
        "root_blocked": true,
        "diagnostics": [
          {
            "category": "unsized-type",
            "file": "crates/clap_lex-1.1.2/src/ext.rs",
            "line": 185,
            "message": "this has no size, so it has to be behind a reference, or in a type such as `Box`",
            "package": "clap_lex-1.1.2"
          },
          {
            "category": "unsized-type",
            "file": "crates/clap_lex-1.1.2/src/ext.rs",
            "line": 244,
            "message": "this has no size, so it has to be behind a reference, or in a type such as `Box`",
            "package": "clap_lex-1.1.2"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/clap_lex-1.1.2/build.log"
      }
    },
    {
      "crate": "colorchoice",
      "version": "1.0.6",
      "import": {
        "status": "ok",
        "seconds": 0.8,
        "packages": 1,
        "resolved_packages": [
          {
            "name": "colorchoice",
            "version": "1.0.6"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "accepted",
        "exit_code": 0,
        "seconds": 28.2,
        "categories": [],
        "packages": [],
        "root_blocked": false,
        "diagnostics": [],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/colorchoice-1.0.6/build.log"
      },
      "proved": {
        "status": "accepted",
        "exit_code": 0,
        "seconds": 32.1,
        "categories": [],
        "packages": [],
        "root_blocked": false,
        "diagnostics": [],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/colorchoice-1.0.6-proved/build.log"
      }
    },
    {
      "crate": "const-oid",
      "version": "0.10.3",
      "import": {
        "status": "ok",
        "seconds": 1.4,
        "packages": 1,
        "resolved_packages": [
          {
            "name": "const-oid",
            "version": "0.10.3"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 29.5,
        "categories": [
          "unsized-type"
        ],
        "packages": [
          "const-oid-0.10.3"
        ],
        "root_blocked": true,
        "diagnostics": [
          {
            "category": "unsized-type",
            "file": "crates/const-oid-0.10.3/src/lib.rs",
            "line": 299,
            "message": "this has no size, so it has to be behind a reference, or in a type such as `Box`",
            "package": "const-oid-0.10.3"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/const-oid-0.10.3/build.log"
      }
    },
    {
      "crate": "convert_case",
      "version": "0.12.0",
      "import": {
        "status": "ok",
        "seconds": 1.1,
        "packages": 2,
        "resolved_packages": [
          {
            "name": "convert_case",
            "version": "0.12.0"
          },
          {
            "name": "unicode-segmentation",
            "version": "1.14.0"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 26.2,
        "categories": [
          "other"
        ],
        "packages": [
          "unicode-segmentation-1.14.0"
        ],
        "root_blocked": false,
        "diagnostics": [
          {
            "category": "other",
            "file": "crates/unicode-segmentation-1.14.0/src/tables.rs",
            "line": 34,
            "message": "this type or trait has no member `UNICODE_VERSION`",
            "package": "unicode-segmentation-1.14.0"
          },
          {
            "category": "other",
            "file": "crates/unicode-segmentation-1.14.0/src/tables.rs",
            "line": 47,
            "message": "this type or trait has no member `UNICODE_VERSION`",
            "package": "unicode-segmentation-1.14.0"
          },
          {
            "category": "other",
            "file": "crates/unicode-segmentation-1.14.0/src/word.rs",
            "line": 1057,
            "message": "this has to work for every lifetime, and doesn't",
            "package": "unicode-segmentation-1.14.0"
          },
          {
            "category": "other",
            "file": "crates/unicode-segmentation-1.14.0/src/word.rs",
            "line": 1058,
            "message": "this has to work for every lifetime, and doesn't",
            "package": "unicode-segmentation-1.14.0"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/convert_case-0.12.0/build.log"
      }
    },
    {
      "crate": "core-foundation",
      "version": "0.10.1",
      "import": {
        "status": "ok",
        "seconds": 1.5,
        "packages": 3,
        "resolved_packages": [
          {
            "name": "core-foundation",
            "version": "0.10.1"
          },
          {
            "name": "core-foundation-sys",
            "version": "0.8.7"
          },
          {
            "name": "libc",
            "version": "0.2.192"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 33.3,
        "categories": [
          "other"
        ],
        "packages": [
          "core-foundation-sys-0.8.7"
        ],
        "root_blocked": false,
        "diagnostics": [
          {
            "category": "other",
            "file": "crates/core-foundation-sys-0.8.7/src/calendar.rs",
            "line": 57,
            "message": "`...` isn't supported, in a variadic function or in a range",
            "package": "core-foundation-sys-0.8.7"
          },
          {
            "category": "other",
            "file": "crates/core-foundation-sys-0.8.7/src/calendar.rs",
            "line": 63,
            "message": "`...` isn't supported, in a variadic function or in a range",
            "package": "core-foundation-sys-0.8.7"
          },
          {
            "category": "other",
            "file": "crates/core-foundation-sys-0.8.7/src/calendar.rs",
            "line": 69,
            "message": "`...` isn't supported, in a variadic function or in a range",
            "package": "core-foundation-sys-0.8.7"
          },
          {
            "category": "other",
            "file": "crates/core-foundation-sys-0.8.7/src/calendar.rs",
            "line": 77,
            "message": "`...` isn't supported, in a variadic function or in a range",
            "package": "core-foundation-sys-0.8.7"
          },
          {
            "category": "other",
            "file": "crates/core-foundation-sys-0.8.7/src/string.rs",
            "line": 276,
            "message": "`...` isn't supported, in a variadic function or in a range",
            "package": "core-foundation-sys-0.8.7"
          },
          {
            "category": "other",
            "file": "crates/core-foundation-sys-0.8.7/src/string.rs",
            "line": 485,
            "message": "`...` isn't supported, in a variadic function or in a range",
            "package": "core-foundation-sys-0.8.7"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/core-foundation-0.10.1/build.log"
      }
    },
    {
      "crate": "core-foundation-sys",
      "version": "0.8.7",
      "import": {
        "status": "ok",
        "seconds": 0.9,
        "packages": 1,
        "resolved_packages": [
          {
            "name": "core-foundation-sys",
            "version": "0.8.7"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 23.5,
        "categories": [
          "other"
        ],
        "packages": [
          "core-foundation-sys-0.8.7"
        ],
        "root_blocked": true,
        "diagnostics": [
          {
            "category": "other",
            "file": "crates/core-foundation-sys-0.8.7/src/calendar.rs",
            "line": 57,
            "message": "`...` isn't supported, in a variadic function or in a range",
            "package": "core-foundation-sys-0.8.7"
          },
          {
            "category": "other",
            "file": "crates/core-foundation-sys-0.8.7/src/calendar.rs",
            "line": 63,
            "message": "`...` isn't supported, in a variadic function or in a range",
            "package": "core-foundation-sys-0.8.7"
          },
          {
            "category": "other",
            "file": "crates/core-foundation-sys-0.8.7/src/calendar.rs",
            "line": 69,
            "message": "`...` isn't supported, in a variadic function or in a range",
            "package": "core-foundation-sys-0.8.7"
          },
          {
            "category": "other",
            "file": "crates/core-foundation-sys-0.8.7/src/calendar.rs",
            "line": 77,
            "message": "`...` isn't supported, in a variadic function or in a range",
            "package": "core-foundation-sys-0.8.7"
          },
          {
            "category": "other",
            "file": "crates/core-foundation-sys-0.8.7/src/string.rs",
            "line": 276,
            "message": "`...` isn't supported, in a variadic function or in a range",
            "package": "core-foundation-sys-0.8.7"
          },
          {
            "category": "other",
            "file": "crates/core-foundation-sys-0.8.7/src/string.rs",
            "line": 485,
            "message": "`...` isn't supported, in a variadic function or in a range",
            "package": "core-foundation-sys-0.8.7"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/core-foundation-sys-0.8.7/build.log"
      }
    },
    {
      "crate": "cpufeatures",
      "version": "0.3.2",
      "import": {
        "status": "ok",
        "seconds": 1.0,
        "packages": 1,
        "resolved_packages": [
          {
            "name": "cpufeatures",
            "version": "0.3.2"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [
          "build.rs is not executed by Rattle"
        ],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 29.2,
        "categories": [
          "unsupported-macro"
        ],
        "packages": [
          "cpufeatures-0.3.2"
        ],
        "root_blocked": true,
        "diagnostics": [
          {
            "category": "unsupported-macro",
            "file": "crates/cpufeatures-0.3.2/src/x86.rs",
            "line": 6,
            "message": "no macro named `include` is in scope",
            "package": "cpufeatures-0.3.2"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/cpufeatures-0.3.2/build.log"
      }
    },
    {
      "crate": "crc32fast",
      "version": "1.5.6",
      "import": {
        "status": "ok",
        "seconds": 1.2,
        "packages": 2,
        "resolved_packages": [
          {
            "name": "cfg-if",
            "version": "1.0.5"
          },
          {
            "name": "crc32fast",
            "version": "1.5.6"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [
          "build.rs is not executed by Rattle"
        ],
        "package_blockers": {}
      },
      "unproved": {
        "status": "accepted",
        "exit_code": 0,
        "seconds": 33.2,
        "categories": [],
        "packages": [],
        "root_blocked": false,
        "diagnostics": [],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/crc32fast-1.5.6/build.log"
      },
      "proved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 34.8,
        "categories": [
          "unsupported-macro"
        ],
        "packages": [
          "crc32fast-1.5.6"
        ],
        "root_blocked": true,
        "diagnostics": [
          {
            "category": "unsupported-macro",
            "file": "crates/crc32fast-1.5.6/src/lib.rs",
            "line": 243,
            "message": "no macro named `quickcheck` is in scope",
            "package": "crc32fast-1.5.6"
          },
          {
            "category": "unsupported-macro",
            "file": "crates/crc32fast-1.5.6/src/baseline.rs",
            "line": 132,
            "message": "no macro named `quickcheck` is in scope",
            "package": "crc32fast-1.5.6"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/crc32fast-1.5.6-proved/build.log"
      }
    },
    {
      "crate": "crossbeam-channel",
      "version": "0.5.17",
      "import": {
        "status": "ok",
        "seconds": 1.6,
        "packages": 2,
        "resolved_packages": [
          {
            "name": "crossbeam-channel",
            "version": "0.5.17"
          },
          {
            "name": "crossbeam-utils",
            "version": "0.8.23"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 31.0,
        "categories": [
          "union-unsupported"
        ],
        "packages": [
          "crossbeam-utils-0.8.23"
        ],
        "root_blocked": false,
        "diagnostics": [
          {
            "category": "union-unsupported",
            "file": "crates/crossbeam-utils-0.8.23/src/atomic/atomic_cell.rs",
            "line": 102,
            "message": "unions aren't supported yet",
            "package": "crossbeam-utils-0.8.23"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/crossbeam-channel-0.5.17/build.log"
      }
    },
    {
      "crate": "crossbeam-deque",
      "version": "0.8.8",
      "import": {
        "status": "ok",
        "seconds": 1.0,
        "packages": 3,
        "resolved_packages": [
          {
            "name": "crossbeam-deque",
            "version": "0.8.8"
          },
          {
            "name": "crossbeam-epoch",
            "version": "0.9.21"
          },
          {
            "name": "crossbeam-utils",
            "version": "0.8.23"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [
          "build.rs is not executed by Rattle"
        ],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 30.0,
        "categories": [
          "union-unsupported"
        ],
        "packages": [
          "crossbeam-utils-0.8.23"
        ],
        "root_blocked": false,
        "diagnostics": [
          {
            "category": "union-unsupported",
            "file": "crates/crossbeam-utils-0.8.23/src/atomic/atomic_cell.rs",
            "line": 102,
            "message": "unions aren't supported yet",
            "package": "crossbeam-utils-0.8.23"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/crossbeam-deque-0.8.8/build.log"
      }
    },
    {
      "crate": "crossbeam-epoch",
      "version": "0.9.21",
      "import": {
        "status": "ok",
        "seconds": 2.6,
        "packages": 2,
        "resolved_packages": [
          {
            "name": "crossbeam-epoch",
            "version": "0.9.21"
          },
          {
            "name": "crossbeam-utils",
            "version": "0.8.23"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [
          "build.rs is not executed by Rattle"
        ],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 32.4,
        "categories": [
          "union-unsupported"
        ],
        "packages": [
          "crossbeam-utils-0.8.23"
        ],
        "root_blocked": false,
        "diagnostics": [
          {
            "category": "union-unsupported",
            "file": "crates/crossbeam-utils-0.8.23/src/atomic/atomic_cell.rs",
            "line": 102,
            "message": "unions aren't supported yet",
            "package": "crossbeam-utils-0.8.23"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/crossbeam-epoch-0.9.21/build.log"
      }
    },
    {
      "crate": "crossbeam-utils",
      "version": "0.8.23",
      "import": {
        "status": "ok",
        "seconds": 0.9,
        "packages": 1,
        "resolved_packages": [
          {
            "name": "crossbeam-utils",
            "version": "0.8.23"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [
          "build.rs is not executed by Rattle"
        ],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 29.9,
        "categories": [
          "union-unsupported"
        ],
        "packages": [
          "crossbeam-utils-0.8.23"
        ],
        "root_blocked": true,
        "diagnostics": [
          {
            "category": "union-unsupported",
            "file": "crates/crossbeam-utils-0.8.23/src/atomic/atomic_cell.rs",
            "line": 102,
            "message": "unions aren't supported yet",
            "package": "crossbeam-utils-0.8.23"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/crossbeam-utils-0.8.23/build.log"
      }
    },
    {
      "crate": "crypto-common",
      "version": "0.2.2",
      "import": {
        "status": "ok",
        "seconds": 1.1,
        "packages": 3,
        "resolved_packages": [
          {
            "name": "crypto-common",
            "version": "0.2.2"
          },
          {
            "name": "hybrid-array",
            "version": "0.4.16"
          },
          {
            "name": "typenum",
            "version": "1.20.1"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 32.9,
        "categories": [
          "dependent-error",
          "generic-const"
        ],
        "packages": [
          "typenum-1.20.1"
        ],
        "root_blocked": false,
        "diagnostics": [
          {
            "category": "generic-const",
            "file": "crates/typenum-1.20.1/src/int.rs",
            "line": 163,
            "message": "a constant can't depend on a generic parameter, except to forward a bound's constant, or its impl's const parameter (a `usize` in a trait's impl)",
            "package": "typenum-1.20.1"
          },
          {
            "category": "generic-const",
            "file": "crates/typenum-1.20.1/src/int.rs",
            "line": 164,
            "message": "a constant can't depend on a generic parameter, except to forward a bound's constant, or its impl's const parameter (a `usize` in a trait's impl)",
            "package": "typenum-1.20.1"
          },
          {
            "category": "generic-const",
            "file": "crates/typenum-1.20.1/src/int.rs",
            "line": 165,
            "message": "a constant can't depend on a generic parameter, except to forward a bound's constant, or its impl's const parameter (a `usize` in a trait's impl)",
            "package": "typenum-1.20.1"
          },
          {
            "category": "generic-const",
            "file": "crates/typenum-1.20.1/src/int.rs",
            "line": 166,
            "message": "a constant can't depend on a generic parameter, except to forward a bound's constant, or its impl's const parameter (a `usize` in a trait's impl)",
            "package": "typenum-1.20.1"
          },
          {
            "category": "generic-const",
            "file": "crates/typenum-1.20.1/src/int.rs",
            "line": 169,
            "message": "a constant can't depend on a generic parameter, except to forward a bound's constant, or its impl's const parameter (a `usize` in a trait's impl)",
            "package": "typenum-1.20.1"
          },
          {
            "category": "dependent-error",
            "file": "crates/typenum-1.20.1/src/int.rs",
            "line": 1265,
            "message": "this depends on itself, or on an item that has an error",
            "package": "typenum-1.20.1"
          },
          {
            "category": "dependent-error",
            "file": "crates/typenum-1.20.1/src/int.rs",
            "line": 1276,
            "message": "this depends on itself, or on an item that has an error",
            "package": "typenum-1.20.1"
          },
          {
            "category": "dependent-error",
            "file": "crates/typenum-1.20.1/src/int.rs",
            "line": 1287,
            "message": "this depends on itself, or on an item that has an error",
            "package": "typenum-1.20.1"
          },
          {
            "category": "dependent-error",
            "file": "crates/typenum-1.20.1/src/int.rs",
            "line": 1298,
            "message": "this depends on itself, or on an item that has an error",
            "package": "typenum-1.20.1"
          },
          {
            "category": "dependent-error",
            "file": "crates/typenum-1.20.1/src/int.rs",
            "line": 1309,
            "message": "this depends on itself, or on an item that has an error",
            "package": "typenum-1.20.1"
          },
          {
            "category": "generic-const",
            "file": "crates/typenum-1.20.1/src/uint.rs",
            "line": 164,
            "message": "a constant can't depend on a generic parameter, except to forward a bound's constant, or its impl's const parameter (a `usize` in a trait's impl)",
            "package": "typenum-1.20.1"
          },
          {
            "category": "generic-const",
            "file": "crates/typenum-1.20.1/src/uint.rs",
            "line": 165,
            "message": "a constant can't depend on a generic parameter, except to forward a bound's constant, or its impl's const parameter (a `usize` in a trait's impl)",
            "package": "typenum-1.20.1"
          },
          {
            "category": "generic-const",
            "file": "crates/typenum-1.20.1/src/uint.rs",
            "line": 166,
            "message": "a constant can't depend on a generic parameter, except to forward a bound's constant, or its impl's const parameter (a `usize` in a trait's impl)",
            "package": "typenum-1.20.1"
          },
          {
            "category": "generic-const",
            "file": "crates/typenum-1.20.1/src/uint.rs",
            "line": 167,
            "message": "a constant can't depend on a generic parameter, except to forward a bound's constant, or its impl's const parameter (a `usize` in a trait's impl)",
            "package": "typenum-1.20.1"
          },
          {
            "category": "generic-const",
            "file": "crates/typenum-1.20.1/src/uint.rs",
            "line": 170,
            "message": "a constant can't depend on a generic parameter, except to forward a bound's constant, or its impl's const parameter (a `usize` in a trait's impl)",
            "package": "typenum-1.20.1"
          },
          {
            "category": "generic-const",
            "file": "crates/typenum-1.20.1/src/uint.rs",
            "line": 172,
            "message": "a constant can't depend on a generic parameter, except to forward a bound's constant, or its impl's const parameter (a `usize` in a trait's impl)",
            "package": "typenum-1.20.1"
          },
          {
            "category": "generic-const",
            "file": "crates/typenum-1.20.1/src/uint.rs",
            "line": 173,
            "message": "a constant can't depend on a generic parameter, except to forward a bound's constant, or its impl's const parameter (a `usize` in a trait's impl)",
            "package": "typenum-1.20.1"
          },
          {
            "category": "generic-const",
            "file": "crates/typenum-1.20.1/src/uint.rs",
            "line": 174,
            "message": "a constant can't depend on a generic parameter, except to forward a bound's constant, or its impl's const parameter (a `usize` in a trait's impl)",
            "package": "typenum-1.20.1"
          },
          {
            "category": "generic-const",
            "file": "crates/typenum-1.20.1/src/uint.rs",
            "line": 175,
            "message": "a constant can't depend on a generic parameter, except to forward a bound's constant, or its impl's const parameter (a `usize` in a trait's impl)",
            "package": "typenum-1.20.1"
          },
          {
            "category": "generic-const",
            "file": "crates/typenum-1.20.1/src/uint.rs",
            "line": 178,
            "message": "a constant can't depend on a generic parameter, except to forward a bound's constant, or its impl's const parameter (a `usize` in a trait's impl)",
            "package": "typenum-1.20.1"
          },
          {
            "category": "dependent-error",
            "file": "crates/typenum-1.20.1/src/uint.rs",
            "line": 2533,
            "message": "this depends on itself, or on an item that has an error",
            "package": "typenum-1.20.1"
          },
          {
            "category": "dependent-error",
            "file": "crates/typenum-1.20.1/src/uint.rs",
            "line": 2545,
            "message": "this depends on itself, or on an item that has an error",
            "package": "typenum-1.20.1"
          },
          {
            "category": "dependent-error",
            "file": "crates/typenum-1.20.1/src/uint.rs",
            "line": 2557,
            "message": "this depends on itself, or on an item that has an error",
            "package": "typenum-1.20.1"
          },
          {
            "category": "dependent-error",
            "file": "crates/typenum-1.20.1/src/uint.rs",
            "line": 2569,
            "message": "this depends on itself, or on an item that has an error",
            "package": "typenum-1.20.1"
          },
          {
            "category": "dependent-error",
            "file": "crates/typenum-1.20.1/src/uint.rs",
            "line": 2581,
            "message": "this depends on itself, or on an item that has an error",
            "package": "typenum-1.20.1"
          },
          {
            "category": "dependent-error",
            "file": "crates/typenum-1.20.1/src/uint.rs",
            "line": 2606,
            "message": "this depends on itself, or on an item that has an error",
            "package": "typenum-1.20.1"
          },
          {
            "category": "dependent-error",
            "file": "crates/typenum-1.20.1/src/uint.rs",
            "line": 2618,
            "message": "this depends on itself, or on an item that has an error",
            "package": "typenum-1.20.1"
          },
          {
            "category": "dependent-error",
            "file": "crates/typenum-1.20.1/src/uint.rs",
            "line": 2630,
            "message": "this depends on itself, or on an item that has an error",
            "package": "typenum-1.20.1"
          },
          {
            "category": "dependent-error",
            "file": "crates/typenum-1.20.1/src/uint.rs",
            "line": 2642,
            "message": "this depends on itself, or on an item that has an error",
            "package": "typenum-1.20.1"
          },
          {
            "category": "dependent-error",
            "file": "crates/typenum-1.20.1/src/uint.rs",
            "line": 2654,
            "message": "this depends on itself, or on an item that has an error",
            "package": "typenum-1.20.1"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/crypto-common-0.2.2/build.log"
      }
    },
    {
      "crate": "darling",
      "version": "0.24.1",
      "import": {
        "status": "ok",
        "seconds": 2.4,
        "packages": 9,
        "resolved_packages": [
          {
            "name": "darling",
            "version": "0.24.1"
          },
          {
            "name": "darling_core",
            "version": "0.24.1"
          },
          {
            "name": "darling_macro",
            "version": "0.24.1"
          },
          {
            "name": "ident_case",
            "version": "1.0.1"
          },
          {
            "name": "proc-macro2",
            "version": "1.0.113"
          },
          {
            "name": "quote",
            "version": "1.0.47"
          },
          {
            "name": "strsim",
            "version": "0.11.1"
          },
          {
            "name": "syn",
            "version": "3.0.14"
          },
          {
            "name": "unicode-ident",
            "version": "1.0.27"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {
          "darling_macro": [
            "proc-macro crate is not supported by Rattle"
          ]
        }
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 16.2,
        "categories": [
          "importer-blocked-dependency"
        ],
        "packages": [
          "darling_macro-0.24.1"
        ],
        "root_blocked": false,
        "diagnostics": [
          {
            "category": "importer-blocked-dependency",
            "file": "crates/darling_macro-0.24.1/BUILD.bazel",
            "line": 0,
            "message": "missing imported package crates/darling_macro-0.24.1 (blocked dependency)",
            "package": "darling_macro-0.24.1"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/darling-0.24.1/build.log"
      }
    },
    {
      "crate": "darling_core",
      "version": "0.24.1",
      "import": {
        "status": "ok",
        "seconds": 1.3,
        "packages": 6,
        "resolved_packages": [
          {
            "name": "darling_core",
            "version": "0.24.1"
          },
          {
            "name": "ident_case",
            "version": "1.0.1"
          },
          {
            "name": "proc-macro2",
            "version": "1.0.113"
          },
          {
            "name": "quote",
            "version": "1.0.47"
          },
          {
            "name": "syn",
            "version": "3.0.14"
          },
          {
            "name": "unicode-ident",
            "version": "1.0.27"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 39.3,
        "categories": [
          "unresolved-name"
        ],
        "packages": [
          "ident_case-1.0.1",
          "proc-macro2-1.0.113"
        ],
        "root_blocked": false,
        "diagnostics": [
          {
            "category": "unresolved-name",
            "file": "crates/ident_case-1.0.1/src/lib.rs",
            "line": 25,
            "message": "nothing named `AsciiExt` is in scope",
            "package": "ident_case-1.0.1"
          },
          {
            "category": "unresolved-name",
            "file": "crates/proc-macro2-1.0.113/src/lib.rs",
            "line": 143,
            "message": "nothing named `proc_macro` is in scope",
            "package": "proc-macro2-1.0.113"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/darling_core-0.24.1/build.log"
      }
    },
    {
      "crate": "darling_macro",
      "version": "0.24.1",
      "import": {
        "status": "ok",
        "seconds": 1.8,
        "packages": 7,
        "resolved_packages": [
          {
            "name": "darling_core",
            "version": "0.24.1"
          },
          {
            "name": "darling_macro",
            "version": "0.24.1"
          },
          {
            "name": "ident_case",
            "version": "1.0.1"
          },
          {
            "name": "proc-macro2",
            "version": "1.0.113"
          },
          {
            "name": "quote",
            "version": "1.0.47"
          },
          {
            "name": "syn",
            "version": "3.0.14"
          },
          {
            "name": "unicode-ident",
            "version": "1.0.27"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [
          "proc-macro crate is not supported by Rattle"
        ],
        "root_warnings": [],
        "package_blockers": {
          "darling_macro": [
            "proc-macro crate is not supported by Rattle"
          ]
        }
      },
      "unproved": {
        "status": "blocked",
        "categories": [
          "importer_blocker"
        ]
      }
    },
    {
      "crate": "data-encoding",
      "version": "2.11.1",
      "import": {
        "status": "ok",
        "seconds": 1.7,
        "packages": 1,
        "resolved_packages": [
          {
            "name": "data-encoding",
            "version": "2.11.1"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "accepted",
        "exit_code": 0,
        "seconds": 26.3,
        "categories": [],
        "packages": [],
        "root_blocked": false,
        "diagnostics": [],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/data-encoding-2.11.1/build.log"
      },
      "proved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 44.0,
        "categories": [
          "proof-failure"
        ],
        "packages": [
          "data-encoding-2.11.1"
        ],
        "root_blocked": true,
        "diagnostics": [
          {
            "category": "proof-failure",
            "file": "crates/data-encoding-2.11.1/src/lib.rs",
            "line": 250,
            "message": "`chunk_mut_unchecked` has goals that proofs/ doesn't answer",
            "package": "data-encoding-2.11.1"
          },
          {
            "category": "proof-failure",
            "file": "crates/data-encoding-2.11.1/src/lib.rs",
            "line": 244,
            "message": "`chunk_unchecked` has goals that proofs/ doesn't answer",
            "package": "data-encoding-2.11.1"
          },
          {
            "category": "proof-failure",
            "file": "crates/data-encoding-2.11.1/src/lib.rs",
            "line": 1403,
            "message": "`impl-Encoding-encode_mut_str` has goals that proofs/ doesn't answer",
            "package": "data-encoding-2.11.1"
          },
          {
            "category": "proof-failure",
            "file": "crates/data-encoding-2.11.1/src/lib.rs",
            "line": 1463,
            "message": "`impl-Encoding-encode_write_buffer` has goals that proofs/ doesn't answer",
            "package": "data-encoding-2.11.1"
          },
          {
            "category": "proof-failure",
            "file": "crates/data-encoding-2.11.1/src/lib.rs",
            "line": 1504,
            "message": "`impl-Encoding-encode` has goals that proofs/ doesn't answer",
            "package": "data-encoding-2.11.1"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/data-encoding-2.11.1-proved/build.log"
      }
    },
    {
      "crate": "der",
      "version": "0.8.3",
      "import": {
        "status": "ok",
        "seconds": 1.7,
        "packages": 1,
        "resolved_packages": [
          {
            "name": "der",
            "version": "0.8.3"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 28.1,
        "categories": [
          "syntax-unsupported"
        ],
        "packages": [
          "der-0.8.3"
        ],
        "root_blocked": true,
        "diagnostics": [
          {
            "category": "syntax-unsupported",
            "file": "crates/der-0.8.3/src/referenced.rs",
            "line": 29,
            "message": "not supported yet: `where` on an associated type with no parameters",
            "package": "der-0.8.3"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/der-0.8.3/build.log"
      }
    },
    {
      "crate": "deranged",
      "version": "0.5.9",
      "import": {
        "status": "ok",
        "seconds": 0.8,
        "packages": 1,
        "resolved_packages": [
          {
            "name": "deranged",
            "version": "0.5.9"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 30.8,
        "categories": [
          "syntax-unsupported"
        ],
        "packages": [
          "deranged-0.5.9"
        ],
        "root_blocked": true,
        "diagnostics": [
          {
            "category": "syntax-unsupported",
            "file": "crates/deranged-0.5.9/src/lib.rs",
            "line": 1844,
            "message": "not supported yet: const parameters other than `bool`, `char` and integers of up to 64 bits",
            "package": "deranged-0.5.9"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/deranged-0.5.9/src/lib.rs",
            "line": 1850,
            "message": "not supported yet: const parameters other than `bool`, `char` and integers of up to 64 bits",
            "package": "deranged-0.5.9"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/deranged-0.5.9/src/lib.rs",
            "line": 1866,
            "message": "not supported yet: const parameters other than `bool`, `char` and integers of up to 64 bits",
            "package": "deranged-0.5.9"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/deranged-0.5.9/src/lib.rs",
            "line": 1872,
            "message": "not supported yet: const parameters other than `bool`, `char` and integers of up to 64 bits",
            "package": "deranged-0.5.9"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/deranged-0.5.9/src/lib.rs",
            "line": 1888,
            "message": "not supported yet: const parameters other than `bool`, `char` and integers of up to 64 bits",
            "package": "deranged-0.5.9"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/deranged-0.5.9/src/lib.rs",
            "line": 1894,
            "message": "not supported yet: const parameters other than `bool`, `char` and integers of up to 64 bits",
            "package": "deranged-0.5.9"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/deranged-0.5.9/src/lib.rs",
            "line": 1910,
            "message": "not supported yet: const parameters other than `bool`, `char` and integers of up to 64 bits",
            "package": "deranged-0.5.9"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/deranged-0.5.9/src/lib.rs",
            "line": 1916,
            "message": "not supported yet: const parameters other than `bool`, `char` and integers of up to 64 bits",
            "package": "deranged-0.5.9"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/deranged-0.5.9/src/lib.rs",
            "line": 1923,
            "message": "not supported yet: const parameters other than `bool`, `char` and integers of up to 64 bits",
            "package": "deranged-0.5.9"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/deranged-0.5.9/src/lib.rs",
            "line": 1938,
            "message": "not supported yet: const parameters other than `bool`, `char` and integers of up to 64 bits",
            "package": "deranged-0.5.9"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/deranged-0.5.9/src/lib.rs",
            "line": 1955,
            "message": "not supported yet: const parameters other than `bool`, `char` and integers of up to 64 bits",
            "package": "deranged-0.5.9"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/deranged-0.5.9/src/lib.rs",
            "line": 1960,
            "message": "not supported yet: const parameters other than `bool`, `char` and integers of up to 64 bits",
            "package": "deranged-0.5.9"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/deranged-0.5.9/src/lib.rs",
            "line": 1978,
            "message": "not supported yet: const parameters other than `bool`, `char` and integers of up to 64 bits",
            "package": "deranged-0.5.9"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/deranged-0.5.9/src/lib.rs",
            "line": 1983,
            "message": "not supported yet: const parameters other than `bool`, `char` and integers of up to 64 bits",
            "package": "deranged-0.5.9"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/deranged-0.5.9/src/lib.rs",
            "line": 2000,
            "message": "not supported yet: const parameters other than `bool`, `char` and integers of up to 64 bits",
            "package": "deranged-0.5.9"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/deranged-0.5.9/src/lib.rs",
            "line": 2005,
            "message": "not supported yet: const parameters other than `bool`, `char` and integers of up to 64 bits",
            "package": "deranged-0.5.9"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/deranged-0.5.9/src/lib.rs",
            "line": 2022,
            "message": "not supported yet: const parameters other than `bool`, `char` and integers of up to 64 bits",
            "package": "deranged-0.5.9"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/deranged-0.5.9/src/lib.rs",
            "line": 2027,
            "message": "not supported yet: const parameters other than `bool`, `char` and integers of up to 64 bits",
            "package": "deranged-0.5.9"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/deranged-0.5.9/src/lib.rs",
            "line": 2044,
            "message": "not supported yet: const parameters other than `bool`, `char` and integers of up to 64 bits",
            "package": "deranged-0.5.9"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/deranged-0.5.9/src/lib.rs",
            "line": 2049,
            "message": "not supported yet: const parameters other than `bool`, `char` and integers of up to 64 bits",
            "package": "deranged-0.5.9"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/deranged-0.5.9/src/lib.rs",
            "line": 2056,
            "message": "not supported yet: const parameters other than `bool`, `char` and integers of up to 64 bits",
            "package": "deranged-0.5.9"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/deranged-0.5.9/src/lib.rs",
            "line": 2066,
            "message": "not supported yet: const parameters other than `bool`, `char` and integers of up to 64 bits",
            "package": "deranged-0.5.9"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/deranged-0.5.9/src/lib.rs",
            "line": 2088,
            "message": "not supported yet: const parameters other than `bool`, `char` and integers of up to 64 bits",
            "package": "deranged-0.5.9"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/deranged-0.5.9/src/lib.rs",
            "line": 2094,
            "message": "not supported yet: const parameters other than `bool`, `char` and integers of up to 64 bits",
            "package": "deranged-0.5.9"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/deranged-0.5.9/build.log"
      }
    },
    {
      "crate": "derive_more",
      "version": "2.1.1",
      "import": {
        "status": "ok",
        "seconds": 1.4,
        "packages": 6,
        "resolved_packages": [
          {
            "name": "derive_more",
            "version": "2.1.1"
          },
          {
            "name": "derive_more-impl",
            "version": "2.1.1"
          },
          {
            "name": "proc-macro2",
            "version": "1.0.113"
          },
          {
            "name": "quote",
            "version": "1.0.47"
          },
          {
            "name": "syn",
            "version": "2.0.119"
          },
          {
            "name": "unicode-ident",
            "version": "1.0.27"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {
          "derive_more-impl": [
            "proc-macro crate is not supported by Rattle"
          ]
        }
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 16.1,
        "categories": [
          "importer-blocked-dependency"
        ],
        "packages": [
          "derive_more-impl-2.1.1"
        ],
        "root_blocked": false,
        "diagnostics": [
          {
            "category": "importer-blocked-dependency",
            "file": "crates/derive_more-impl-2.1.1/BUILD.bazel",
            "line": 0,
            "message": "missing imported package crates/derive_more-impl-2.1.1 (blocked dependency)",
            "package": "derive_more-impl-2.1.1"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/derive_more-2.1.1/build.log"
      }
    },
    {
      "crate": "digest",
      "version": "0.11.3",
      "import": {
        "status": "ok",
        "seconds": 1.5,
        "packages": 5,
        "resolved_packages": [
          {
            "name": "block-buffer",
            "version": "0.12.3"
          },
          {
            "name": "crypto-common",
            "version": "0.2.2"
          },
          {
            "name": "digest",
            "version": "0.11.3"
          },
          {
            "name": "hybrid-array",
            "version": "0.4.16"
          },
          {
            "name": "typenum",
            "version": "1.20.1"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [
          "dependency alias common differs from crate target crypto_common"
        ],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 31.1,
        "categories": [
          "dependent-error",
          "generic-const"
        ],
        "packages": [
          "typenum-1.20.1"
        ],
        "root_blocked": false,
        "diagnostics": [
          {
            "category": "generic-const",
            "file": "crates/typenum-1.20.1/src/int.rs",
            "line": 163,
            "message": "a constant can't depend on a generic parameter, except to forward a bound's constant, or its impl's const parameter (a `usize` in a trait's impl)",
            "package": "typenum-1.20.1"
          },
          {
            "category": "generic-const",
            "file": "crates/typenum-1.20.1/src/int.rs",
            "line": 164,
            "message": "a constant can't depend on a generic parameter, except to forward a bound's constant, or its impl's const parameter (a `usize` in a trait's impl)",
            "package": "typenum-1.20.1"
          },
          {
            "category": "generic-const",
            "file": "crates/typenum-1.20.1/src/int.rs",
            "line": 165,
            "message": "a constant can't depend on a generic parameter, except to forward a bound's constant, or its impl's const parameter (a `usize` in a trait's impl)",
            "package": "typenum-1.20.1"
          },
          {
            "category": "generic-const",
            "file": "crates/typenum-1.20.1/src/int.rs",
            "line": 166,
            "message": "a constant can't depend on a generic parameter, except to forward a bound's constant, or its impl's const parameter (a `usize` in a trait's impl)",
            "package": "typenum-1.20.1"
          },
          {
            "category": "generic-const",
            "file": "crates/typenum-1.20.1/src/int.rs",
            "line": 169,
            "message": "a constant can't depend on a generic parameter, except to forward a bound's constant, or its impl's const parameter (a `usize` in a trait's impl)",
            "package": "typenum-1.20.1"
          },
          {
            "category": "dependent-error",
            "file": "crates/typenum-1.20.1/src/int.rs",
            "line": 1265,
            "message": "this depends on itself, or on an item that has an error",
            "package": "typenum-1.20.1"
          },
          {
            "category": "dependent-error",
            "file": "crates/typenum-1.20.1/src/int.rs",
            "line": 1276,
            "message": "this depends on itself, or on an item that has an error",
            "package": "typenum-1.20.1"
          },
          {
            "category": "dependent-error",
            "file": "crates/typenum-1.20.1/src/int.rs",
            "line": 1287,
            "message": "this depends on itself, or on an item that has an error",
            "package": "typenum-1.20.1"
          },
          {
            "category": "dependent-error",
            "file": "crates/typenum-1.20.1/src/int.rs",
            "line": 1298,
            "message": "this depends on itself, or on an item that has an error",
            "package": "typenum-1.20.1"
          },
          {
            "category": "dependent-error",
            "file": "crates/typenum-1.20.1/src/int.rs",
            "line": 1309,
            "message": "this depends on itself, or on an item that has an error",
            "package": "typenum-1.20.1"
          },
          {
            "category": "generic-const",
            "file": "crates/typenum-1.20.1/src/uint.rs",
            "line": 164,
            "message": "a constant can't depend on a generic parameter, except to forward a bound's constant, or its impl's const parameter (a `usize` in a trait's impl)",
            "package": "typenum-1.20.1"
          },
          {
            "category": "generic-const",
            "file": "crates/typenum-1.20.1/src/uint.rs",
            "line": 165,
            "message": "a constant can't depend on a generic parameter, except to forward a bound's constant, or its impl's const parameter (a `usize` in a trait's impl)",
            "package": "typenum-1.20.1"
          },
          {
            "category": "generic-const",
            "file": "crates/typenum-1.20.1/src/uint.rs",
            "line": 166,
            "message": "a constant can't depend on a generic parameter, except to forward a bound's constant, or its impl's const parameter (a `usize` in a trait's impl)",
            "package": "typenum-1.20.1"
          },
          {
            "category": "generic-const",
            "file": "crates/typenum-1.20.1/src/uint.rs",
            "line": 167,
            "message": "a constant can't depend on a generic parameter, except to forward a bound's constant, or its impl's const parameter (a `usize` in a trait's impl)",
            "package": "typenum-1.20.1"
          },
          {
            "category": "generic-const",
            "file": "crates/typenum-1.20.1/src/uint.rs",
            "line": 170,
            "message": "a constant can't depend on a generic parameter, except to forward a bound's constant, or its impl's const parameter (a `usize` in a trait's impl)",
            "package": "typenum-1.20.1"
          },
          {
            "category": "generic-const",
            "file": "crates/typenum-1.20.1/src/uint.rs",
            "line": 172,
            "message": "a constant can't depend on a generic parameter, except to forward a bound's constant, or its impl's const parameter (a `usize` in a trait's impl)",
            "package": "typenum-1.20.1"
          },
          {
            "category": "generic-const",
            "file": "crates/typenum-1.20.1/src/uint.rs",
            "line": 173,
            "message": "a constant can't depend on a generic parameter, except to forward a bound's constant, or its impl's const parameter (a `usize` in a trait's impl)",
            "package": "typenum-1.20.1"
          },
          {
            "category": "generic-const",
            "file": "crates/typenum-1.20.1/src/uint.rs",
            "line": 174,
            "message": "a constant can't depend on a generic parameter, except to forward a bound's constant, or its impl's const parameter (a `usize` in a trait's impl)",
            "package": "typenum-1.20.1"
          },
          {
            "category": "generic-const",
            "file": "crates/typenum-1.20.1/src/uint.rs",
            "line": 175,
            "message": "a constant can't depend on a generic parameter, except to forward a bound's constant, or its impl's const parameter (a `usize` in a trait's impl)",
            "package": "typenum-1.20.1"
          },
          {
            "category": "generic-const",
            "file": "crates/typenum-1.20.1/src/uint.rs",
            "line": 178,
            "message": "a constant can't depend on a generic parameter, except to forward a bound's constant, or its impl's const parameter (a `usize` in a trait's impl)",
            "package": "typenum-1.20.1"
          },
          {
            "category": "dependent-error",
            "file": "crates/typenum-1.20.1/src/uint.rs",
            "line": 2533,
            "message": "this depends on itself, or on an item that has an error",
            "package": "typenum-1.20.1"
          },
          {
            "category": "dependent-error",
            "file": "crates/typenum-1.20.1/src/uint.rs",
            "line": 2545,
            "message": "this depends on itself, or on an item that has an error",
            "package": "typenum-1.20.1"
          },
          {
            "category": "dependent-error",
            "file": "crates/typenum-1.20.1/src/uint.rs",
            "line": 2557,
            "message": "this depends on itself, or on an item that has an error",
            "package": "typenum-1.20.1"
          },
          {
            "category": "dependent-error",
            "file": "crates/typenum-1.20.1/src/uint.rs",
            "line": 2569,
            "message": "this depends on itself, or on an item that has an error",
            "package": "typenum-1.20.1"
          },
          {
            "category": "dependent-error",
            "file": "crates/typenum-1.20.1/src/uint.rs",
            "line": 2581,
            "message": "this depends on itself, or on an item that has an error",
            "package": "typenum-1.20.1"
          },
          {
            "category": "dependent-error",
            "file": "crates/typenum-1.20.1/src/uint.rs",
            "line": 2606,
            "message": "this depends on itself, or on an item that has an error",
            "package": "typenum-1.20.1"
          },
          {
            "category": "dependent-error",
            "file": "crates/typenum-1.20.1/src/uint.rs",
            "line": 2618,
            "message": "this depends on itself, or on an item that has an error",
            "package": "typenum-1.20.1"
          },
          {
            "category": "dependent-error",
            "file": "crates/typenum-1.20.1/src/uint.rs",
            "line": 2630,
            "message": "this depends on itself, or on an item that has an error",
            "package": "typenum-1.20.1"
          },
          {
            "category": "dependent-error",
            "file": "crates/typenum-1.20.1/src/uint.rs",
            "line": 2642,
            "message": "this depends on itself, or on an item that has an error",
            "package": "typenum-1.20.1"
          },
          {
            "category": "dependent-error",
            "file": "crates/typenum-1.20.1/src/uint.rs",
            "line": 2654,
            "message": "this depends on itself, or on an item that has an error",
            "package": "typenum-1.20.1"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/digest-0.11.3/build.log"
      }
    },
    {
      "crate": "displaydoc",
      "version": "0.2.7",
      "import": {
        "status": "ok",
        "seconds": 1.8,
        "packages": 5,
        "resolved_packages": [
          {
            "name": "displaydoc",
            "version": "0.2.7"
          },
          {
            "name": "proc-macro2",
            "version": "1.0.113"
          },
          {
            "name": "quote",
            "version": "1.0.47"
          },
          {
            "name": "syn",
            "version": "3.0.14"
          },
          {
            "name": "unicode-ident",
            "version": "1.0.27"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [
          "proc-macro crate is not supported by Rattle"
        ],
        "root_warnings": [],
        "package_blockers": {
          "displaydoc": [
            "proc-macro crate is not supported by Rattle"
          ]
        }
      },
      "unproved": {
        "status": "blocked",
        "categories": [
          "importer_blocker"
        ]
      }
    },
    {
      "crate": "either",
      "version": "1.19.0",
      "import": {
        "status": "ok",
        "seconds": 0.7,
        "packages": 1,
        "resolved_packages": [
          {
            "name": "either",
            "version": "1.19.0"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 29.5,
        "categories": [
          "unsized-type"
        ],
        "packages": [
          "either-1.19.0"
        ],
        "root_blocked": true,
        "diagnostics": [
          {
            "category": "unsized-type",
            "file": "crates/either-1.19.0/src/lib.rs",
            "line": 1594,
            "message": "this has no size, so it has to be behind a reference, or in a type such as `Box`",
            "package": "either-1.19.0"
          },
          {
            "category": "unsized-type",
            "file": "crates/either-1.19.0/src/lib.rs",
            "line": 1596,
            "message": "this has no size, so it has to be behind a reference, or in a type such as `Box`",
            "package": "either-1.19.0"
          },
          {
            "category": "unsized-type",
            "file": "crates/either-1.19.0/src/lib.rs",
            "line": 1601,
            "message": "this has no size, so it has to be behind a reference, or in a type such as `Box`",
            "package": "either-1.19.0"
          },
          {
            "category": "unsized-type",
            "file": "crates/either-1.19.0/src/lib.rs",
            "line": 1606,
            "message": "this has no size, so it has to be behind a reference, or in a type such as `Box`",
            "package": "either-1.19.0"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/either-1.19.0/build.log"
      }
    },
    {
      "crate": "encoding_rs",
      "version": "0.8.44",
      "import": {
        "status": "ok",
        "seconds": 1.0,
        "packages": 6,
        "resolved_packages": [
          {
            "name": "cfg-if",
            "version": "1.0.5"
          },
          {
            "name": "core_detect",
            "version": "1.0.0"
          },
          {
            "name": "encoding_rs",
            "version": "0.8.44"
          },
          {
            "name": "multiversion_no_op",
            "version": "1.0.0"
          },
          {
            "name": "scopeguard",
            "version": "1.2.0"
          },
          {
            "name": "simdutf8",
            "version": "0.1.5"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [
          "build.rs is not executed by Rattle"
        ],
        "package_blockers": {
          "multiversion_no_op": [
            "proc-macro crate is not supported by Rattle"
          ]
        }
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 15.6,
        "categories": [
          "importer-blocked-dependency"
        ],
        "packages": [
          "multiversion_no_op-1.0.0"
        ],
        "root_blocked": false,
        "diagnostics": [
          {
            "category": "importer-blocked-dependency",
            "file": "crates/multiversion_no_op-1.0.0/BUILD.bazel",
            "line": 0,
            "message": "missing imported package crates/multiversion_no_op-1.0.0 (blocked dependency)",
            "package": "multiversion_no_op-1.0.0"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/encoding_rs-0.8.44/build.log"
      }
    },
    {
      "crate": "env_logger",
      "version": "0.11.13",
      "import": {
        "status": "ok",
        "seconds": 2.2,
        "packages": 17,
        "resolved_packages": [
          {
            "name": "aho-corasick",
            "version": "1.1.5"
          },
          {
            "name": "anstream",
            "version": "1.0.1"
          },
          {
            "name": "anstyle",
            "version": "1.0.15"
          },
          {
            "name": "anstyle-parse",
            "version": "1.0.1"
          },
          {
            "name": "anstyle-query",
            "version": "1.1.6"
          },
          {
            "name": "colorchoice",
            "version": "1.0.6"
          },
          {
            "name": "env_filter",
            "version": "2.1.0"
          },
          {
            "name": "env_logger",
            "version": "0.11.13"
          },
          {
            "name": "is_terminal_polyfill",
            "version": "1.70.2"
          },
          {
            "name": "jiff",
            "version": "1.1.1"
          },
          {
            "name": "jiff-core",
            "version": "1.1.1"
          },
          {
            "name": "log",
            "version": "0.4.35"
          },
          {
            "name": "memchr",
            "version": "2.8.4"
          },
          {
            "name": "regex",
            "version": "1.13.2"
          },
          {
            "name": "regex-automata",
            "version": "0.4.19"
          },
          {
            "name": "regex-syntax",
            "version": "0.8.12"
          },
          {
            "name": "utf8parse",
            "version": "0.2.2"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 29.7,
        "categories": [
          "syntax-unsupported",
          "unsized-pointer-cast",
          "unsized-type"
        ],
        "packages": [
          "anstream-1.0.1",
          "anstyle-parse-1.0.1",
          "log-0.4.35"
        ],
        "root_blocked": false,
        "diagnostics": [
          {
            "category": "syntax-unsupported",
            "file": "crates/log-0.4.35/src/lib.rs",
            "line": 455,
            "message": "not supported yet: `static mut`",
            "package": "log-0.4.35"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/anstream-1.0.1/src/stream.rs",
            "line": 25,
            "message": "not supported yet: an impl of a trait for a `dyn`; write it for a pointer, such as `&dyn A` or `Box<dyn A>`",
            "package": "anstream-1.0.1"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/anstream-1.0.1/src/stream.rs",
            "line": 26,
            "message": "not supported yet: an impl of a trait for a `dyn`; write it for a pointer, such as `&dyn A` or `Box<dyn A>`",
            "package": "anstream-1.0.1"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/anstream-1.0.1/src/stream.rs",
            "line": 27,
            "message": "not supported yet: an impl of a trait for a `dyn`; write it for a pointer, such as `&dyn A` or `Box<dyn A>`",
            "package": "anstream-1.0.1"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/anstream-1.0.1/src/stream.rs",
            "line": 91,
            "message": "not supported yet: an impl of a trait for a `dyn`; write it for a pointer, such as `&dyn A` or `Box<dyn A>`",
            "package": "anstream-1.0.1"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/anstream-1.0.1/src/stream.rs",
            "line": 98,
            "message": "not supported yet: an impl of a trait for a `dyn`; write it for a pointer, such as `&dyn A` or `Box<dyn A>`",
            "package": "anstream-1.0.1"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/anstream-1.0.1/src/stream.rs",
            "line": 105,
            "message": "not supported yet: an impl of a trait for a `dyn`; write it for a pointer, such as `&dyn A` or `Box<dyn A>`",
            "package": "anstream-1.0.1"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/anstream-1.0.1/src/stream.rs",
            "line": 205,
            "message": "not supported yet: an impl of a trait for a `dyn`; write it for a pointer, such as `&dyn A` or `Box<dyn A>`",
            "package": "anstream-1.0.1"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/anstream-1.0.1/src/stream.rs",
            "line": 214,
            "message": "not supported yet: an impl of a trait for a `dyn`; write it for a pointer, such as `&dyn A` or `Box<dyn A>`",
            "package": "anstream-1.0.1"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/anstream-1.0.1/src/stream.rs",
            "line": 223,
            "message": "not supported yet: an impl of a trait for a `dyn`; write it for a pointer, such as `&dyn A` or `Box<dyn A>`",
            "package": "anstream-1.0.1"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/anstream-1.0.1/src/stream.rs",
            "line": 276,
            "message": "not supported yet: an impl of a trait for a `dyn`; write it for a pointer, such as `&dyn A` or `Box<dyn A>`",
            "package": "anstream-1.0.1"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/anstream-1.0.1/src/stream.rs",
            "line": 277,
            "message": "not supported yet: an impl of a trait for a `dyn`; write it for a pointer, such as `&dyn A` or `Box<dyn A>`",
            "package": "anstream-1.0.1"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/anstream-1.0.1/src/stream.rs",
            "line": 278,
            "message": "not supported yet: an impl of a trait for a `dyn`; write it for a pointer, such as `&dyn A` or `Box<dyn A>`",
            "package": "anstream-1.0.1"
          },
          {
            "category": "unsized-type",
            "file": "crates/anstyle-parse-1.0.1/src/lib.rs",
            "line": 185,
            "message": "this has no size, so it has to be behind a reference, or in a type such as `Box`",
            "package": "anstyle-parse-1.0.1"
          },
          {
            "category": "unsized-pointer-cast",
            "file": "crates/anstyle-parse-1.0.1/src/lib.rs",
            "line": 186,
            "message": "expected `&[&[u8]]`, found `&_`",
            "package": "anstyle-parse-1.0.1"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/env_logger-0.11.13/build.log"
      }
    },
    {
      "crate": "equivalent",
      "version": "1.0.3",
      "import": {
        "status": "ok",
        "seconds": 1.5,
        "packages": 1,
        "resolved_packages": [
          {
            "name": "equivalent",
            "version": "1.0.3"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "accepted",
        "exit_code": 0,
        "seconds": 27.3,
        "categories": [],
        "packages": [],
        "root_blocked": false,
        "diagnostics": [],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/equivalent-1.0.3/build.log"
      },
      "proved": {
        "status": "accepted",
        "exit_code": 0,
        "seconds": 30.5,
        "categories": [],
        "packages": [],
        "root_blocked": false,
        "diagnostics": [],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/equivalent-1.0.3-proved/build.log"
      }
    },
    {
      "crate": "errno",
      "version": "0.3.15",
      "import": {
        "status": "ok",
        "seconds": 1.9,
        "packages": 2,
        "resolved_packages": [
          {
            "name": "errno",
            "version": "0.3.15"
          },
          {
            "name": "libc",
            "version": "0.2.192"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 32.3,
        "categories": [
          "unsafe-required",
          "unsupported-attribute"
        ],
        "packages": [
          "libc-0.2.192"
        ],
        "root_blocked": false,
        "diagnostics": [
          {
            "category": "unsupported-attribute",
            "file": "crates/libc-0.2.192/src/lib.rs",
            "line": 192,
            "message": "unknown attribute",
            "package": "libc-0.2.192"
          },
          {
            "category": "unsupported-attribute",
            "file": "crates/libc-0.2.192/src/lib.rs",
            "line": 193,
            "message": "unknown attribute",
            "package": "libc-0.2.192"
          },
          {
            "category": "unsafe-required",
            "file": "crates/libc-0.2.192/src/new/common/linux_like/pthread.rs",
            "line": 3,
            "message": "what an `extern \"C\"` or `extern \"Rattle\"` block declares is assumed, so it must be `unsafe`",
            "package": "libc-0.2.192"
          },
          {
            "category": "unsafe-required",
            "file": "crates/libc-0.2.192/src/new/common/posix/pthread.rs",
            "line": 7,
            "message": "what an `extern \"C\"` or `extern \"Rattle\"` block declares is assumed, so it must be `unsafe`",
            "package": "libc-0.2.192"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/errno-0.3.15/build.log"
      }
    },
    {
      "crate": "event-listener",
      "version": "5.4.2",
      "import": {
        "status": "ok",
        "seconds": 1.1,
        "packages": 3,
        "resolved_packages": [
          {
            "name": "event-listener",
            "version": "5.4.2"
          },
          {
            "name": "parking",
            "version": "2.2.1"
          },
          {
            "name": "pin-project-lite",
            "version": "0.2.19"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 29.1,
        "categories": [
          "drop-bound-unsupported"
        ],
        "packages": [
          "pin-project-lite-0.2.19"
        ],
        "root_blocked": false,
        "diagnostics": [
          {
            "category": "drop-bound-unsupported",
            "file": "crates/pin-project-lite-0.2.19/src/lib.rs",
            "line": 1768,
            "message": "in this dialect every type is `Drop`, so an impl can't have this bound",
            "package": "pin-project-lite-0.2.19"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/event-listener-5.4.2/build.log"
      }
    },
    {
      "crate": "fastrand",
      "version": "2.5.0",
      "import": {
        "status": "ok",
        "seconds": 0.9,
        "packages": 1,
        "resolved_packages": [
          {
            "name": "fastrand",
            "version": "2.5.0"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "accepted",
        "exit_code": 0,
        "seconds": 28.6,
        "categories": [],
        "packages": [],
        "root_blocked": false,
        "diagnostics": [],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/fastrand-2.5.0/build.log"
      },
      "proved": {
        "status": "accepted",
        "exit_code": 0,
        "seconds": 33.8,
        "categories": [],
        "packages": [],
        "root_blocked": false,
        "diagnostics": [],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/fastrand-2.5.0-proved/build.log"
      }
    },
    {
      "crate": "find-msvc-tools",
      "version": "0.1.18",
      "import": {
        "status": "ok",
        "seconds": 0.8,
        "packages": 1,
        "resolved_packages": [
          {
            "name": "find-msvc-tools",
            "version": "0.1.18"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 32.6,
        "categories": [
          "unresolved-name"
        ],
        "packages": [
          "find-msvc-tools-0.1.18"
        ],
        "root_blocked": true,
        "diagnostics": [
          {
            "category": "unresolved-name",
            "file": "crates/find-msvc-tools-0.1.18/src/find_tools.rs",
            "line": 23,
            "message": "nothing named `Command` is in scope",
            "package": "find-msvc-tools-0.1.18"
          },
          {
            "category": "unresolved-name",
            "file": "crates/find-msvc-tools-0.1.18/src/tool.rs",
            "line": 4,
            "message": "nothing named `Command` is in scope",
            "package": "find-msvc-tools-0.1.18"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/find-msvc-tools-0.1.18/build.log"
      }
    },
    {
      "crate": "fixedbitset",
      "version": "0.5.9",
      "import": {
        "status": "ok",
        "seconds": 0.9,
        "packages": 1,
        "resolved_packages": [
          {
            "name": "fixedbitset",
            "version": "0.5.9"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 26.9,
        "categories": [
          "final-trait-method-override"
        ],
        "packages": [
          "fixedbitset-0.5.9"
        ],
        "root_blocked": true,
        "diagnostics": [
          {
            "category": "final-trait-method-override",
            "file": "crates/fixedbitset-0.5.9/src/lib.rs",
            "line": 1460,
            "message": "delete this override: the trait's method is `final`, as is any provided one that is `async` or returns `impl Trait`. If another method of the impl calls it, as a `clone` may call `clone_from`, move its body into a function of its own",
            "package": "fixedbitset-0.5.9"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/fixedbitset-0.5.9/build.log"
      }
    },
    {
      "crate": "flate2",
      "version": "1.1.11",
      "import": {
        "status": "ok",
        "seconds": 1.8,
        "packages": 6,
        "resolved_packages": [
          {
            "name": "adler2",
            "version": "2.0.1"
          },
          {
            "name": "cfg-if",
            "version": "1.0.5"
          },
          {
            "name": "crc32fast",
            "version": "1.5.6"
          },
          {
            "name": "flate2",
            "version": "1.1.11"
          },
          {
            "name": "miniz_oxide",
            "version": "0.9.1"
          },
          {
            "name": "simd-adler32",
            "version": "0.3.10"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 29.3,
        "categories": [
          "missing-method",
          "other",
          "trait-resolution",
          "unsized-type"
        ],
        "packages": [
          "flate2-1.1.11",
          "miniz_oxide-0.9.1"
        ],
        "root_blocked": true,
        "diagnostics": [
          {
            "category": "other",
            "file": "crates/flate2-1.1.11/src/ffi/mod.rs",
            "line": 11,
            "message": "expected `&mut [u8]`, found `&mut _`",
            "package": "flate2-1.1.11"
          },
          {
            "category": "unsized-type",
            "file": "crates/flate2-1.1.11/src/ffi/mod.rs",
            "line": 11,
            "message": "this has no size, so it has to be behind a reference, or in a type such as `Box`",
            "package": "flate2-1.1.11"
          },
          {
            "category": "trait-resolution",
            "file": "crates/miniz_oxide-0.9.1/src/deflate/buffer.rs",
            "line": 49,
            "message": "`Box<[u8; 33026], Global>` doesn't implement `TryFrom<BoxSlice<i32>>`",
            "package": "miniz_oxide-0.9.1"
          },
          {
            "category": "trait-resolution",
            "file": "crates/miniz_oxide-0.9.1/src/deflate/buffer.rs",
            "line": 51,
            "message": "`Box<[u16; 32768], Global>` doesn't implement `TryFrom<BoxSlice<i32>>`",
            "package": "miniz_oxide-0.9.1"
          },
          {
            "category": "trait-resolution",
            "file": "crates/miniz_oxide-0.9.1/src/deflate/buffer.rs",
            "line": 52,
            "message": "`Box<[u16; 32768], Global>` doesn't implement `TryFrom<BoxSlice<i32>>`",
            "package": "miniz_oxide-0.9.1"
          },
          {
            "category": "unsized-type",
            "file": "crates/miniz_oxide-0.9.1/src/inflate/core.rs",
            "line": 1166,
            "message": "a type parameter can't be `str`, a slice or a `dyn`, even with `?Sized`, so write that type in its place, or make the pointer the parameter",
            "package": "miniz_oxide-0.9.1"
          },
          {
            "category": "missing-method",
            "file": "crates/miniz_oxide-0.9.1/src/inflate/core.rs",
            "line": 1166,
            "message": "`&Cell<_>` has no method `as_slice_of_cells` in scope",
            "package": "miniz_oxide-0.9.1"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/flate2-1.1.11/build.log"
      }
    },
    {
      "crate": "fnv",
      "version": "1.0.7",
      "import": {
        "status": "ok",
        "seconds": 0.8,
        "packages": 1,
        "resolved_packages": [
          {
            "name": "fnv",
            "version": "1.0.7"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "accepted",
        "exit_code": 0,
        "seconds": 28.4,
        "categories": [],
        "packages": [],
        "root_blocked": false,
        "diagnostics": [],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/fnv-1.0.7/build.log"
      },
      "proved": {
        "status": "accepted",
        "exit_code": 0,
        "seconds": 31.7,
        "categories": [],
        "packages": [],
        "root_blocked": false,
        "diagnostics": [],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/fnv-1.0.7-proved/build.log"
      }
    },
    {
      "crate": "foldhash",
      "version": "0.2.0",
      "import": {
        "status": "ok",
        "seconds": 4.0,
        "packages": 1,
        "resolved_packages": [
          {
            "name": "foldhash",
            "version": "0.2.0"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 26.8,
        "categories": [
          "unresolved-name"
        ],
        "packages": [
          "foldhash-0.2.0"
        ],
        "root_blocked": true,
        "diagnostics": [
          {
            "category": "unresolved-name",
            "file": "crates/foldhash-0.2.0/src/seed.rs",
            "line": 37,
            "message": "nothing named `Cell` is in scope",
            "package": "foldhash-0.2.0"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/foldhash-0.2.0/build.log"
      }
    },
    {
      "crate": "form_urlencoded",
      "version": "1.2.3",
      "import": {
        "status": "ok",
        "seconds": 0.8,
        "packages": 2,
        "resolved_packages": [
          {
            "name": "form_urlencoded",
            "version": "1.2.3"
          },
          {
            "name": "percent-encoding",
            "version": "2.3.2"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 29.0,
        "categories": [
          "pointer-type-mismatch",
          "unsized-type"
        ],
        "packages": [
          "form_urlencoded-1.2.3",
          "percent-encoding-2.3.2"
        ],
        "root_blocked": true,
        "diagnostics": [
          {
            "category": "unsized-type",
            "file": "crates/percent-encoding-2.3.2/src/lib.rs",
            "line": 353,
            "message": "this has no size, so it has to be behind a reference, or in a type such as `Box`",
            "package": "percent-encoding-2.3.2"
          },
          {
            "category": "pointer-type-mismatch",
            "file": "crates/percent-encoding-2.3.2/src/lib.rs",
            "line": 354,
            "message": "expected `*const _`, found `&[u8]`",
            "package": "percent-encoding-2.3.2"
          },
          {
            "category": "unsized-type",
            "file": "crates/form_urlencoded-1.2.3/src/lib.rs",
            "line": 411,
            "message": "this has no size, so it has to be behind a reference, or in a type such as `Box`",
            "package": "form_urlencoded-1.2.3"
          },
          {
            "category": "pointer-type-mismatch",
            "file": "crates/form_urlencoded-1.2.3/src/lib.rs",
            "line": 412,
            "message": "expected `*const _`, found `&[u8]`",
            "package": "form_urlencoded-1.2.3"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/form_urlencoded-1.2.3/build.log"
      }
    },
    {
      "crate": "futures",
      "version": "0.3.34",
      "import": {
        "status": "ok",
        "seconds": 1.5,
        "packages": 16,
        "resolved_packages": [
          {
            "name": "futures",
            "version": "0.3.34"
          },
          {
            "name": "futures-channel",
            "version": "0.3.34"
          },
          {
            "name": "futures-core",
            "version": "0.3.34"
          },
          {
            "name": "futures-executor",
            "version": "0.3.34"
          },
          {
            "name": "futures-io",
            "version": "0.3.34"
          },
          {
            "name": "futures-macro",
            "version": "0.3.34"
          },
          {
            "name": "futures-sink",
            "version": "0.3.34"
          },
          {
            "name": "futures-task",
            "version": "0.3.34"
          },
          {
            "name": "futures-util",
            "version": "0.3.34"
          },
          {
            "name": "memchr",
            "version": "2.8.4"
          },
          {
            "name": "pin-project-lite",
            "version": "0.2.19"
          },
          {
            "name": "proc-macro2",
            "version": "1.0.113"
          },
          {
            "name": "quote",
            "version": "1.0.47"
          },
          {
            "name": "slab",
            "version": "0.4.12"
          },
          {
            "name": "syn",
            "version": "3.0.14"
          },
          {
            "name": "unicode-ident",
            "version": "1.0.27"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {
          "futures-macro": [
            "proc-macro crate is not supported by Rattle"
          ]
        }
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 14.3,
        "categories": [
          "importer-blocked-dependency"
        ],
        "packages": [
          "futures-macro-0.3.34"
        ],
        "root_blocked": false,
        "diagnostics": [
          {
            "category": "importer-blocked-dependency",
            "file": "crates/futures-macro-0.3.34/BUILD.bazel",
            "line": 0,
            "message": "missing imported package crates/futures-macro-0.3.34 (blocked dependency)",
            "package": "futures-macro-0.3.34"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/futures-0.3.34/build.log"
      }
    },
    {
      "crate": "futures-channel",
      "version": "0.3.34",
      "import": {
        "status": "ok",
        "seconds": 1.1,
        "packages": 2,
        "resolved_packages": [
          {
            "name": "futures-channel",
            "version": "0.3.34"
          },
          {
            "name": "futures-core",
            "version": "0.3.34"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 30.0,
        "categories": [
          "trait-resolution"
        ],
        "packages": [
          "futures-core-0.3.34"
        ],
        "root_blocked": false,
        "diagnostics": [
          {
            "category": "trait-resolution",
            "file": "crates/futures-core-0.3.34/src/future.rs",
            "line": 48,
            "message": "no bound in scope and no impl shows what this type needs",
            "package": "futures-core-0.3.34"
          },
          {
            "category": "trait-resolution",
            "file": "crates/futures-core-0.3.34/src/stream.rs",
            "line": 122,
            "message": "no bound in scope and no impl shows what this type needs",
            "package": "futures-core-0.3.34"
          },
          {
            "category": "trait-resolution",
            "file": "crates/futures-core-0.3.34/src/stream.rs",
            "line": 157,
            "message": "no bound in scope and no impl shows what this type needs",
            "package": "futures-core-0.3.34"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/futures-channel-0.3.34/build.log"
      }
    },
    {
      "crate": "futures-core",
      "version": "0.3.34",
      "import": {
        "status": "ok",
        "seconds": 1.6,
        "packages": 1,
        "resolved_packages": [
          {
            "name": "futures-core",
            "version": "0.3.34"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 29.5,
        "categories": [
          "trait-resolution"
        ],
        "packages": [
          "futures-core-0.3.34"
        ],
        "root_blocked": true,
        "diagnostics": [
          {
            "category": "trait-resolution",
            "file": "crates/futures-core-0.3.34/src/future.rs",
            "line": 48,
            "message": "no bound in scope and no impl shows what this type needs",
            "package": "futures-core-0.3.34"
          },
          {
            "category": "trait-resolution",
            "file": "crates/futures-core-0.3.34/src/stream.rs",
            "line": 122,
            "message": "no bound in scope and no impl shows what this type needs",
            "package": "futures-core-0.3.34"
          },
          {
            "category": "trait-resolution",
            "file": "crates/futures-core-0.3.34/src/stream.rs",
            "line": 157,
            "message": "no bound in scope and no impl shows what this type needs",
            "package": "futures-core-0.3.34"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/futures-core-0.3.34/build.log"
      }
    },
    {
      "crate": "futures-executor",
      "version": "0.3.34",
      "import": {
        "status": "ok",
        "seconds": 1.3,
        "packages": 6,
        "resolved_packages": [
          {
            "name": "futures-core",
            "version": "0.3.34"
          },
          {
            "name": "futures-executor",
            "version": "0.3.34"
          },
          {
            "name": "futures-task",
            "version": "0.3.34"
          },
          {
            "name": "futures-util",
            "version": "0.3.34"
          },
          {
            "name": "pin-project-lite",
            "version": "0.2.19"
          },
          {
            "name": "slab",
            "version": "0.4.12"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 30.2,
        "categories": [
          "drop-bound-unsupported",
          "final-trait-method-override",
          "trait-resolution",
          "unsized-type"
        ],
        "packages": [
          "futures-core-0.3.34",
          "futures-task-0.3.34",
          "pin-project-lite-0.2.19",
          "slab-0.4.12"
        ],
        "root_blocked": false,
        "diagnostics": [
          {
            "category": "unsized-type",
            "file": "crates/futures-task-0.3.34/src/future_obj.rs",
            "line": 17,
            "message": "this has no size, so it has to be behind a reference, or in a type such as `Box`",
            "package": "futures-task-0.3.34"
          },
          {
            "category": "drop-bound-unsupported",
            "file": "crates/pin-project-lite-0.2.19/src/lib.rs",
            "line": 1768,
            "message": "in this dialect every type is `Drop`, so an impl can't have this bound",
            "package": "pin-project-lite-0.2.19"
          },
          {
            "category": "final-trait-method-override",
            "file": "crates/slab-0.4.12/src/lib.rs",
            "line": 167,
            "message": "delete this override: the trait's method is `final`, as is any provided one that is `async` or returns `impl Trait`. If another method of the impl calls it, as a `clone` may call `clone_from`, move its body into a function of its own",
            "package": "slab-0.4.12"
          },
          {
            "category": "trait-resolution",
            "file": "crates/futures-core-0.3.34/src/future.rs",
            "line": 48,
            "message": "no bound in scope and no impl shows what this type needs",
            "package": "futures-core-0.3.34"
          },
          {
            "category": "trait-resolution",
            "file": "crates/futures-core-0.3.34/src/stream.rs",
            "line": 122,
            "message": "no bound in scope and no impl shows what this type needs",
            "package": "futures-core-0.3.34"
          },
          {
            "category": "trait-resolution",
            "file": "crates/futures-core-0.3.34/src/stream.rs",
            "line": 157,
            "message": "no bound in scope and no impl shows what this type needs",
            "package": "futures-core-0.3.34"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/futures-executor-0.3.34/build.log"
      }
    },
    {
      "crate": "futures-io",
      "version": "0.3.34",
      "import": {
        "status": "ok",
        "seconds": 1.2,
        "packages": 1,
        "resolved_packages": [
          {
            "name": "futures-io",
            "version": "0.3.34"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 34.9,
        "categories": [
          "trait-resolution"
        ],
        "packages": [
          "futures-io-0.3.34"
        ],
        "root_blocked": true,
        "diagnostics": [
          {
            "category": "trait-resolution",
            "file": "crates/futures-io-0.3.34/src/lib.rs",
            "line": 331,
            "message": "no bound in scope and no impl shows what this type needs",
            "package": "futures-io-0.3.34"
          },
          {
            "category": "trait-resolution",
            "file": "crates/futures-io-0.3.34/src/lib.rs",
            "line": 413,
            "message": "no bound in scope and no impl shows what this type needs",
            "package": "futures-io-0.3.34"
          },
          {
            "category": "trait-resolution",
            "file": "crates/futures-io-0.3.34/src/lib.rs",
            "line": 495,
            "message": "no bound in scope and no impl shows what this type needs",
            "package": "futures-io-0.3.34"
          },
          {
            "category": "trait-resolution",
            "file": "crates/futures-io-0.3.34/src/lib.rs",
            "line": 529,
            "message": "no bound in scope and no impl shows what this type needs",
            "package": "futures-io-0.3.34"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/futures-io-0.3.34/build.log"
      }
    },
    {
      "crate": "futures-macro",
      "version": "0.3.34",
      "import": {
        "status": "ok",
        "seconds": 1.5,
        "packages": 5,
        "resolved_packages": [
          {
            "name": "futures-macro",
            "version": "0.3.34"
          },
          {
            "name": "proc-macro2",
            "version": "1.0.113"
          },
          {
            "name": "quote",
            "version": "1.0.47"
          },
          {
            "name": "syn",
            "version": "3.0.14"
          },
          {
            "name": "unicode-ident",
            "version": "1.0.27"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [
          "proc-macro crate is not supported by Rattle"
        ],
        "root_warnings": [],
        "package_blockers": {
          "futures-macro": [
            "proc-macro crate is not supported by Rattle"
          ]
        }
      },
      "unproved": {
        "status": "blocked",
        "categories": [
          "importer_blocker"
        ]
      }
    },
    {
      "crate": "futures-sink",
      "version": "0.3.34",
      "import": {
        "status": "ok",
        "seconds": 0.9,
        "packages": 1,
        "resolved_packages": [
          {
            "name": "futures-sink",
            "version": "0.3.34"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 26.5,
        "categories": [
          "trait-resolution"
        ],
        "packages": [
          "futures-sink-0.3.34"
        ],
        "root_blocked": true,
        "diagnostics": [
          {
            "category": "trait-resolution",
            "file": "crates/futures-sink-0.3.34/src/lib.rs",
            "line": 139,
            "message": "no bound in scope and no impl shows what this type needs",
            "package": "futures-sink-0.3.34"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/futures-sink-0.3.34/build.log"
      }
    },
    {
      "crate": "futures-task",
      "version": "0.3.34",
      "import": {
        "status": "ok",
        "seconds": 1.4,
        "packages": 1,
        "resolved_packages": [
          {
            "name": "futures-task",
            "version": "0.3.34"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 34.9,
        "categories": [
          "unsized-type"
        ],
        "packages": [
          "futures-task-0.3.34"
        ],
        "root_blocked": true,
        "diagnostics": [
          {
            "category": "unsized-type",
            "file": "crates/futures-task-0.3.34/src/future_obj.rs",
            "line": 17,
            "message": "this has no size, so it has to be behind a reference, or in a type such as `Box`",
            "package": "futures-task-0.3.34"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/futures-task-0.3.34/build.log"
      }
    },
    {
      "crate": "futures-util",
      "version": "0.3.34",
      "import": {
        "status": "ok",
        "seconds": 1.1,
        "packages": 10,
        "resolved_packages": [
          {
            "name": "futures-core",
            "version": "0.3.34"
          },
          {
            "name": "futures-macro",
            "version": "0.3.34"
          },
          {
            "name": "futures-task",
            "version": "0.3.34"
          },
          {
            "name": "futures-util",
            "version": "0.3.34"
          },
          {
            "name": "pin-project-lite",
            "version": "0.2.19"
          },
          {
            "name": "proc-macro2",
            "version": "1.0.113"
          },
          {
            "name": "quote",
            "version": "1.0.47"
          },
          {
            "name": "slab",
            "version": "0.4.12"
          },
          {
            "name": "syn",
            "version": "3.0.14"
          },
          {
            "name": "unicode-ident",
            "version": "1.0.27"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {
          "futures-macro": [
            "proc-macro crate is not supported by Rattle"
          ]
        }
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 16.4,
        "categories": [
          "importer-blocked-dependency"
        ],
        "packages": [
          "futures-macro-0.3.34"
        ],
        "root_blocked": false,
        "diagnostics": [
          {
            "category": "importer-blocked-dependency",
            "file": "crates/futures-macro-0.3.34/BUILD.bazel",
            "line": 0,
            "message": "missing imported package crates/futures-macro-0.3.34 (blocked dependency)",
            "package": "futures-macro-0.3.34"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/futures-util-0.3.34/build.log"
      }
    },
    {
      "crate": "generic-array",
      "version": "1.4.5",
      "import": {
        "status": "ok",
        "seconds": 1.2,
        "packages": 3,
        "resolved_packages": [
          {
            "name": "generic-array",
            "version": "1.4.5"
          },
          {
            "name": "rustversion",
            "version": "1.0.23"
          },
          {
            "name": "typenum",
            "version": "1.20.1"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {
          "rustversion": [
            "proc-macro crate is not supported by Rattle"
          ]
        }
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 15.3,
        "categories": [
          "importer-blocked-dependency"
        ],
        "packages": [
          "rustversion-1.0.23"
        ],
        "root_blocked": false,
        "diagnostics": [
          {
            "category": "importer-blocked-dependency",
            "file": "crates/rustversion-1.0.23/BUILD.bazel",
            "line": 0,
            "message": "missing imported package crates/rustversion-1.0.23 (blocked dependency)",
            "package": "rustversion-1.0.23"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/generic-array-1.4.5/build.log"
      }
    },
    {
      "crate": "getrandom",
      "version": "0.4.4",
      "import": {
        "status": "ok",
        "seconds": 3.3,
        "packages": 3,
        "resolved_packages": [
          {
            "name": "cfg-if",
            "version": "1.0.5"
          },
          {
            "name": "getrandom",
            "version": "0.4.4"
          },
          {
            "name": "libc",
            "version": "0.2.192"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [
          "build.rs is not executed by Rattle"
        ],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 46.9,
        "categories": [
          "unsafe-required",
          "unsupported-attribute"
        ],
        "packages": [
          "libc-0.2.192"
        ],
        "root_blocked": false,
        "diagnostics": [
          {
            "category": "unsupported-attribute",
            "file": "crates/libc-0.2.192/src/lib.rs",
            "line": 192,
            "message": "unknown attribute",
            "package": "libc-0.2.192"
          },
          {
            "category": "unsupported-attribute",
            "file": "crates/libc-0.2.192/src/lib.rs",
            "line": 193,
            "message": "unknown attribute",
            "package": "libc-0.2.192"
          },
          {
            "category": "unsafe-required",
            "file": "crates/libc-0.2.192/src/new/common/linux_like/pthread.rs",
            "line": 3,
            "message": "what an `extern \"C\"` or `extern \"Rattle\"` block declares is assumed, so it must be `unsafe`",
            "package": "libc-0.2.192"
          },
          {
            "category": "unsafe-required",
            "file": "crates/libc-0.2.192/src/new/common/posix/pthread.rs",
            "line": 7,
            "message": "what an `extern \"C\"` or `extern \"Rattle\"` block declares is assumed, so it must be `unsafe`",
            "package": "libc-0.2.192"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/getrandom-0.4.4/build.log"
      }
    },
    {
      "crate": "gimli",
      "version": "0.34.1",
      "import": {
        "status": "ok",
        "seconds": 1.5,
        "packages": 6,
        "resolved_packages": [
          {
            "name": "equivalent",
            "version": "1.0.3"
          },
          {
            "name": "fnv",
            "version": "1.0.7"
          },
          {
            "name": "gimli",
            "version": "0.34.1"
          },
          {
            "name": "hashbrown",
            "version": "0.17.2"
          },
          {
            "name": "indexmap",
            "version": "2.15.0"
          },
          {
            "name": "stable_deref_trait",
            "version": "1.2.1"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 30.0,
        "categories": [
          "other"
        ],
        "packages": [
          "stable_deref_trait-1.2.1"
        ],
        "root_blocked": false,
        "diagnostics": [
          {
            "category": "other",
            "file": "crates/stable_deref_trait-1.2.1/src/lib.rs",
            "line": 161,
            "message": "a supertrait, or the bound of an associated type, needs an impl of `Deref`",
            "package": "stable_deref_trait-1.2.1"
          },
          {
            "category": "other",
            "file": "crates/stable_deref_trait-1.2.1/src/lib.rs",
            "line": 163,
            "message": "a supertrait, or the bound of an associated type, needs an impl of `Deref`",
            "package": "stable_deref_trait-1.2.1"
          },
          {
            "category": "other",
            "file": "crates/stable_deref_trait-1.2.1/src/lib.rs",
            "line": 165,
            "message": "a supertrait, or the bound of an associated type, needs an impl of `Deref`",
            "package": "stable_deref_trait-1.2.1"
          },
          {
            "category": "other",
            "file": "crates/stable_deref_trait-1.2.1/src/lib.rs",
            "line": 167,
            "message": "a supertrait, or the bound of an associated type, needs an impl of `Deref`",
            "package": "stable_deref_trait-1.2.1"
          },
          {
            "category": "other",
            "file": "crates/stable_deref_trait-1.2.1/src/lib.rs",
            "line": 169,
            "message": "a supertrait, or the bound of an associated type, needs an impl of `Deref`",
            "package": "stable_deref_trait-1.2.1"
          },
          {
            "category": "other",
            "file": "crates/stable_deref_trait-1.2.1/src/lib.rs",
            "line": 172,
            "message": "a supertrait, or the bound of an associated type, needs an impl of `Deref`",
            "package": "stable_deref_trait-1.2.1"
          },
          {
            "category": "other",
            "file": "crates/stable_deref_trait-1.2.1/src/lib.rs",
            "line": 174,
            "message": "a supertrait, or the bound of an associated type, needs an impl of `Deref`",
            "package": "stable_deref_trait-1.2.1"
          },
          {
            "category": "other",
            "file": "crates/stable_deref_trait-1.2.1/src/lib.rs",
            "line": 176,
            "message": "a supertrait, or the bound of an associated type, needs an impl of `Deref`",
            "package": "stable_deref_trait-1.2.1"
          },
          {
            "category": "other",
            "file": "crates/stable_deref_trait-1.2.1/src/lib.rs",
            "line": 178,
            "message": "a supertrait, or the bound of an associated type, needs an impl of `Deref`",
            "package": "stable_deref_trait-1.2.1"
          },
          {
            "category": "other",
            "file": "crates/stable_deref_trait-1.2.1/src/lib.rs",
            "line": 180,
            "message": "a supertrait, or the bound of an associated type, needs an impl of `Deref`",
            "package": "stable_deref_trait-1.2.1"
          },
          {
            "category": "other",
            "file": "crates/stable_deref_trait-1.2.1/src/lib.rs",
            "line": 200,
            "message": "a supertrait, or the bound of an associated type, needs an impl of `Deref`",
            "package": "stable_deref_trait-1.2.1"
          },
          {
            "category": "other",
            "file": "crates/stable_deref_trait-1.2.1/src/lib.rs",
            "line": 202,
            "message": "a supertrait, or the bound of an associated type, needs an impl of `Deref`",
            "package": "stable_deref_trait-1.2.1"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/gimli-0.34.1/build.log"
      }
    },
    {
      "crate": "glob",
      "version": "0.3.4",
      "import": {
        "status": "ok",
        "seconds": 1.0,
        "packages": 1,
        "resolved_packages": [
          {
            "name": "glob",
            "version": "0.3.4"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 29.3,
        "categories": [
          "unsized-type"
        ],
        "packages": [
          "glob-0.3.4"
        ],
        "root_blocked": true,
        "diagnostics": [
          {
            "category": "unsized-type",
            "file": "crates/glob-0.3.4/src/lib.rs",
            "line": 369,
            "message": "this has no size, so it has to be behind a reference, or in a type such as `Box`",
            "package": "glob-0.3.4"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/glob-0.3.4/build.log"
      }
    },
    {
      "crate": "h2",
      "version": "0.4.21",
      "import": {
        "status": "ok",
        "seconds": 1.6,
        "packages": 18,
        "resolved_packages": [
          {
            "name": "atomic-waker",
            "version": "1.1.2"
          },
          {
            "name": "bytes",
            "version": "1.12.2"
          },
          {
            "name": "equivalent",
            "version": "1.0.3"
          },
          {
            "name": "fnv",
            "version": "1.0.7"
          },
          {
            "name": "futures-core",
            "version": "0.3.34"
          },
          {
            "name": "futures-sink",
            "version": "0.3.34"
          },
          {
            "name": "h2",
            "version": "0.4.21"
          },
          {
            "name": "hashbrown",
            "version": "0.17.2"
          },
          {
            "name": "http",
            "version": "1.6.0"
          },
          {
            "name": "indexmap",
            "version": "2.15.0"
          },
          {
            "name": "itoa",
            "version": "1.0.19"
          },
          {
            "name": "libc",
            "version": "0.2.192"
          },
          {
            "name": "pin-project-lite",
            "version": "0.2.19"
          },
          {
            "name": "slab",
            "version": "0.4.12"
          },
          {
            "name": "tokio",
            "version": "1.55.1"
          },
          {
            "name": "tokio-util",
            "version": "0.7.20"
          },
          {
            "name": "tracing",
            "version": "0.1.45"
          },
          {
            "name": "tracing-core",
            "version": "0.1.37"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 30.9,
        "categories": [
          "drop-bound-unsupported",
          "final-trait-method-override",
          "trait-resolution"
        ],
        "packages": [
          "futures-core-0.3.34",
          "futures-sink-0.3.34",
          "pin-project-lite-0.2.19",
          "slab-0.4.12"
        ],
        "root_blocked": false,
        "diagnostics": [
          {
            "category": "drop-bound-unsupported",
            "file": "crates/pin-project-lite-0.2.19/src/lib.rs",
            "line": 1768,
            "message": "in this dialect every type is `Drop`, so an impl can't have this bound",
            "package": "pin-project-lite-0.2.19"
          },
          {
            "category": "trait-resolution",
            "file": "crates/futures-core-0.3.34/src/future.rs",
            "line": 48,
            "message": "no bound in scope and no impl shows what this type needs",
            "package": "futures-core-0.3.34"
          },
          {
            "category": "trait-resolution",
            "file": "crates/futures-core-0.3.34/src/stream.rs",
            "line": 122,
            "message": "no bound in scope and no impl shows what this type needs",
            "package": "futures-core-0.3.34"
          },
          {
            "category": "trait-resolution",
            "file": "crates/futures-core-0.3.34/src/stream.rs",
            "line": 157,
            "message": "no bound in scope and no impl shows what this type needs",
            "package": "futures-core-0.3.34"
          },
          {
            "category": "trait-resolution",
            "file": "crates/futures-sink-0.3.34/src/lib.rs",
            "line": 139,
            "message": "no bound in scope and no impl shows what this type needs",
            "package": "futures-sink-0.3.34"
          },
          {
            "category": "final-trait-method-override",
            "file": "crates/slab-0.4.12/src/lib.rs",
            "line": 167,
            "message": "delete this override: the trait's method is `final`, as is any provided one that is `async` or returns `impl Trait`. If another method of the impl calls it, as a `clone` may call `clone_from`, move its body into a function of its own",
            "package": "slab-0.4.12"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/h2-0.4.21/build.log"
      }
    },
    {
      "crate": "half",
      "version": "2.7.1",
      "import": {
        "status": "ok",
        "seconds": 1.9,
        "packages": 8,
        "resolved_packages": [
          {
            "name": "cfg-if",
            "version": "1.0.5"
          },
          {
            "name": "half",
            "version": "2.7.1"
          },
          {
            "name": "proc-macro2",
            "version": "1.0.113"
          },
          {
            "name": "quote",
            "version": "1.0.47"
          },
          {
            "name": "syn",
            "version": "2.0.119"
          },
          {
            "name": "unicode-ident",
            "version": "1.0.27"
          },
          {
            "name": "zerocopy",
            "version": "0.8.66"
          },
          {
            "name": "zerocopy-derive",
            "version": "0.8.66"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {
          "zerocopy-derive": [
            "proc-macro crate is not supported by Rattle"
          ]
        }
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 17.1,
        "categories": [
          "importer-blocked-dependency"
        ],
        "packages": [
          "zerocopy-derive-0.8.66"
        ],
        "root_blocked": false,
        "diagnostics": [
          {
            "category": "importer-blocked-dependency",
            "file": "crates/zerocopy-derive-0.8.66/BUILD.bazel",
            "line": 0,
            "message": "missing imported package crates/zerocopy-derive-0.8.66 (blocked dependency)",
            "package": "zerocopy-derive-0.8.66"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/half-2.7.1/build.log"
      }
    },
    {
      "crate": "hashbrown",
      "version": "0.17.2",
      "import": {
        "status": "ok",
        "seconds": 3.0,
        "packages": 4,
        "resolved_packages": [
          {
            "name": "allocator-api2",
            "version": "0.2.22"
          },
          {
            "name": "equivalent",
            "version": "1.0.3"
          },
          {
            "name": "foldhash",
            "version": "0.2.0"
          },
          {
            "name": "hashbrown",
            "version": "0.17.2"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 46.1,
        "categories": [
          "closure-type",
          "unresolved-name"
        ],
        "packages": [
          "allocator-api2-0.2.22",
          "foldhash-0.2.0"
        ],
        "root_blocked": false,
        "diagnostics": [
          {
            "category": "closure-type",
            "file": "crates/foldhash-0.2.0/src/seed.rs",
            "line": 152,
            "message": "expected `usize`, found `{closure}`",
            "package": "foldhash-0.2.0"
          },
          {
            "category": "unresolved-name",
            "file": "crates/allocator-api2-0.2.22/src/stable/alloc/mod.rs",
            "line": 14,
            "message": "nothing named `GlobalAlloc` is in scope",
            "package": "allocator-api2-0.2.22"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/hashbrown-0.17.2/build.log"
      }
    },
    {
      "crate": "heck",
      "version": "0.5.0",
      "import": {
        "status": "ok",
        "seconds": 1.1,
        "packages": 1,
        "resolved_packages": [
          {
            "name": "heck",
            "version": "0.5.0"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 40.8,
        "categories": [
          "unsized-type"
        ],
        "packages": [
          "heck-0.5.0"
        ],
        "root_blocked": true,
        "diagnostics": [
          {
            "category": "unsized-type",
            "file": "crates/heck-0.5.0/src/kebab.rs",
            "line": 25,
            "message": "this has no size, so it has to be behind a reference, or in a type such as `Box`",
            "package": "heck-0.5.0"
          },
          {
            "category": "unsized-type",
            "file": "crates/heck-0.5.0/src/shouty_kebab.rs",
            "line": 26,
            "message": "this has no size, so it has to be behind a reference, or in a type such as `Box`",
            "package": "heck-0.5.0"
          },
          {
            "category": "unsized-type",
            "file": "crates/heck-0.5.0/src/shouty_snake.rs",
            "line": 40,
            "message": "this has no size, so it has to be behind a reference, or in a type such as `Box`",
            "package": "heck-0.5.0"
          },
          {
            "category": "unsized-type",
            "file": "crates/heck-0.5.0/src/train.rs",
            "line": 26,
            "message": "this has no size, so it has to be behind a reference, or in a type such as `Box`",
            "package": "heck-0.5.0"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/heck-0.5.0/build.log"
      }
    },
    {
      "crate": "hermit-abi",
      "version": "0.6.0",
      "import": {
        "status": "ok",
        "seconds": 0.7,
        "packages": 1,
        "resolved_packages": [
          {
            "name": "hermit-abi",
            "version": "0.6.0"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 23.1,
        "categories": [
          "unsafe-required"
        ],
        "packages": [
          "hermit-abi-0.6.0"
        ],
        "root_blocked": true,
        "diagnostics": [
          {
            "category": "unsafe-required",
            "file": "crates/hermit-abi-0.6.0/src/lib.rs",
            "line": 394,
            "message": "what an `extern \"C\"` or `extern \"Rattle\"` block declares is assumed, so it must be `unsafe`",
            "package": "hermit-abi-0.6.0"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/hermit-abi-0.6.0/build.log"
      }
    },
    {
      "crate": "hex",
      "version": "0.4.3",
      "import": {
        "status": "ok",
        "seconds": 1.0,
        "packages": 1,
        "resolved_packages": [
          {
            "name": "hex",
            "version": "0.4.3"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "accepted",
        "exit_code": 0,
        "seconds": 30.2,
        "categories": [],
        "packages": [],
        "root_blocked": false,
        "diagnostics": [],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/hex-0.4.3/build.log"
      },
      "proved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 36.9,
        "categories": [
          "unresolved-name"
        ],
        "packages": [
          "hex-0.4.3"
        ],
        "root_blocked": true,
        "diagnostics": [
          {
            "category": "unresolved-name",
            "file": "crates/hex-0.4.3/src/lib.rs",
            "line": 390,
            "message": "nothing named `pretty_assertions` is in scope",
            "package": "hex-0.4.3"
          },
          {
            "category": "unresolved-name",
            "file": "crates/hex-0.4.3/src/error.rs",
            "line": 43,
            "message": "nothing named `pretty_assertions` is in scope",
            "package": "hex-0.4.3"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/hex-0.4.3-proved/build.log"
      }
    },
    {
      "crate": "hmac",
      "version": "0.13.0",
      "import": {
        "status": "ok",
        "seconds": 2.2,
        "packages": 8,
        "resolved_packages": [
          {
            "name": "block-buffer",
            "version": "0.12.3"
          },
          {
            "name": "cmov",
            "version": "0.5.4"
          },
          {
            "name": "crypto-common",
            "version": "0.2.2"
          },
          {
            "name": "ctutils",
            "version": "0.4.9"
          },
          {
            "name": "digest",
            "version": "0.11.3"
          },
          {
            "name": "hmac",
            "version": "0.13.0"
          },
          {
            "name": "hybrid-array",
            "version": "0.4.16"
          },
          {
            "name": "typenum",
            "version": "1.20.1"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 27.5,
        "categories": [
          "unresolved-name"
        ],
        "packages": [
          "cmov-0.5.4"
        ],
        "root_blocked": false,
        "diagnostics": [
          {
            "category": "unresolved-name",
            "file": "crates/cmov-0.5.4/src/backends/x86.rs",
            "line": 11,
            "message": "nothing named `arch` is in scope",
            "package": "cmov-0.5.4"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/hmac-0.13.0/build.log"
      }
    },
    {
      "crate": "http",
      "version": "1.6.0",
      "import": {
        "status": "ok",
        "seconds": 1.2,
        "packages": 3,
        "resolved_packages": [
          {
            "name": "bytes",
            "version": "1.12.2"
          },
          {
            "name": "http",
            "version": "1.6.0"
          },
          {
            "name": "itoa",
            "version": "1.0.19"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 27.7,
        "categories": [
          "syntax-unsupported",
          "unsized-pointer-cast",
          "unsized-type"
        ],
        "packages": [
          "bytes-1.12.2",
          "itoa-1.0.19"
        ],
        "root_blocked": false,
        "diagnostics": [
          {
            "category": "unsized-pointer-cast",
            "file": "crates/itoa-1.0.19/src/lib.rs",
            "line": 252,
            "message": "expected `&[u8]`, found `&_`",
            "package": "itoa-1.0.19"
          },
          {
            "category": "unsized-type",
            "file": "crates/itoa-1.0.19/src/lib.rs",
            "line": 252,
            "message": "this has no size, so it has to be behind a reference, or in a type such as `Box`",
            "package": "itoa-1.0.19"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/bytes-1.12.2/src/bytes.rs",
            "line": 793,
            "message": "not supported yet: `str`, a slice or a `dyn` as an argument of this trait",
            "package": "bytes-1.12.2"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/bytes-1.12.2/src/bytes.rs",
            "line": 799,
            "message": "not supported yet: `str`, a slice or a `dyn` as an argument of this trait",
            "package": "bytes-1.12.2"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/bytes-1.12.2/src/bytes.rs",
            "line": 805,
            "message": "not supported yet: an impl for `str` or a slice, of another crate's trait or with an associated type",
            "package": "bytes-1.12.2"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/bytes-1.12.2/src/bytes.rs",
            "line": 811,
            "message": "not supported yet: an impl for `str` or a slice, of another crate's trait or with an associated type",
            "package": "bytes-1.12.2"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/bytes-1.12.2/src/bytes.rs",
            "line": 817,
            "message": "not supported yet: `str`, a slice or a `dyn` as an argument of this trait",
            "package": "bytes-1.12.2"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/bytes-1.12.2/src/bytes.rs",
            "line": 823,
            "message": "not supported yet: `str`, a slice or a `dyn` as an argument of this trait",
            "package": "bytes-1.12.2"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/bytes-1.12.2/src/bytes.rs",
            "line": 829,
            "message": "not supported yet: an impl for `str` or a slice, of another crate's trait or with an associated type",
            "package": "bytes-1.12.2"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/bytes-1.12.2/src/bytes.rs",
            "line": 835,
            "message": "not supported yet: an impl for `str` or a slice, of another crate's trait or with an associated type",
            "package": "bytes-1.12.2"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/bytes-1.12.2/src/bytes_mut.rs",
            "line": 1733,
            "message": "not supported yet: `str`, a slice or a `dyn` as an argument of this trait",
            "package": "bytes-1.12.2"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/bytes-1.12.2/src/bytes_mut.rs",
            "line": 1739,
            "message": "not supported yet: `str`, a slice or a `dyn` as an argument of this trait",
            "package": "bytes-1.12.2"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/bytes-1.12.2/src/bytes_mut.rs",
            "line": 1745,
            "message": "not supported yet: an impl for `str` or a slice, of another crate's trait or with an associated type",
            "package": "bytes-1.12.2"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/bytes-1.12.2/src/bytes_mut.rs",
            "line": 1751,
            "message": "not supported yet: an impl for `str` or a slice, of another crate's trait or with an associated type",
            "package": "bytes-1.12.2"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/bytes-1.12.2/src/bytes_mut.rs",
            "line": 1757,
            "message": "not supported yet: `str`, a slice or a `dyn` as an argument of this trait",
            "package": "bytes-1.12.2"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/bytes-1.12.2/src/bytes_mut.rs",
            "line": 1763,
            "message": "not supported yet: `str`, a slice or a `dyn` as an argument of this trait",
            "package": "bytes-1.12.2"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/bytes-1.12.2/src/bytes_mut.rs",
            "line": 1769,
            "message": "not supported yet: an impl for `str` or a slice, of another crate's trait or with an associated type",
            "package": "bytes-1.12.2"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/bytes-1.12.2/src/bytes_mut.rs",
            "line": 1775,
            "message": "not supported yet: an impl for `str` or a slice, of another crate's trait or with an associated type",
            "package": "bytes-1.12.2"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/http-1.6.0/build.log"
      }
    },
    {
      "crate": "http-body",
      "version": "1.1.0",
      "import": {
        "status": "ok",
        "seconds": 1.0,
        "packages": 4,
        "resolved_packages": [
          {
            "name": "bytes",
            "version": "1.12.2"
          },
          {
            "name": "http",
            "version": "1.6.0"
          },
          {
            "name": "http-body",
            "version": "1.1.0"
          },
          {
            "name": "itoa",
            "version": "1.0.19"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 27.1,
        "categories": [
          "syntax-unsupported",
          "unsized-pointer-cast",
          "unsized-type"
        ],
        "packages": [
          "bytes-1.12.2",
          "itoa-1.0.19"
        ],
        "root_blocked": false,
        "diagnostics": [
          {
            "category": "unsized-pointer-cast",
            "file": "crates/itoa-1.0.19/src/lib.rs",
            "line": 252,
            "message": "expected `&[u8]`, found `&_`",
            "package": "itoa-1.0.19"
          },
          {
            "category": "unsized-type",
            "file": "crates/itoa-1.0.19/src/lib.rs",
            "line": 252,
            "message": "this has no size, so it has to be behind a reference, or in a type such as `Box`",
            "package": "itoa-1.0.19"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/bytes-1.12.2/src/bytes.rs",
            "line": 793,
            "message": "not supported yet: `str`, a slice or a `dyn` as an argument of this trait",
            "package": "bytes-1.12.2"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/bytes-1.12.2/src/bytes.rs",
            "line": 799,
            "message": "not supported yet: `str`, a slice or a `dyn` as an argument of this trait",
            "package": "bytes-1.12.2"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/bytes-1.12.2/src/bytes.rs",
            "line": 805,
            "message": "not supported yet: an impl for `str` or a slice, of another crate's trait or with an associated type",
            "package": "bytes-1.12.2"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/bytes-1.12.2/src/bytes.rs",
            "line": 811,
            "message": "not supported yet: an impl for `str` or a slice, of another crate's trait or with an associated type",
            "package": "bytes-1.12.2"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/bytes-1.12.2/src/bytes.rs",
            "line": 817,
            "message": "not supported yet: `str`, a slice or a `dyn` as an argument of this trait",
            "package": "bytes-1.12.2"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/bytes-1.12.2/src/bytes.rs",
            "line": 823,
            "message": "not supported yet: `str`, a slice or a `dyn` as an argument of this trait",
            "package": "bytes-1.12.2"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/bytes-1.12.2/src/bytes.rs",
            "line": 829,
            "message": "not supported yet: an impl for `str` or a slice, of another crate's trait or with an associated type",
            "package": "bytes-1.12.2"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/bytes-1.12.2/src/bytes.rs",
            "line": 835,
            "message": "not supported yet: an impl for `str` or a slice, of another crate's trait or with an associated type",
            "package": "bytes-1.12.2"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/bytes-1.12.2/src/bytes_mut.rs",
            "line": 1733,
            "message": "not supported yet: `str`, a slice or a `dyn` as an argument of this trait",
            "package": "bytes-1.12.2"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/bytes-1.12.2/src/bytes_mut.rs",
            "line": 1739,
            "message": "not supported yet: `str`, a slice or a `dyn` as an argument of this trait",
            "package": "bytes-1.12.2"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/bytes-1.12.2/src/bytes_mut.rs",
            "line": 1745,
            "message": "not supported yet: an impl for `str` or a slice, of another crate's trait or with an associated type",
            "package": "bytes-1.12.2"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/bytes-1.12.2/src/bytes_mut.rs",
            "line": 1751,
            "message": "not supported yet: an impl for `str` or a slice, of another crate's trait or with an associated type",
            "package": "bytes-1.12.2"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/bytes-1.12.2/src/bytes_mut.rs",
            "line": 1757,
            "message": "not supported yet: `str`, a slice or a `dyn` as an argument of this trait",
            "package": "bytes-1.12.2"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/bytes-1.12.2/src/bytes_mut.rs",
            "line": 1763,
            "message": "not supported yet: `str`, a slice or a `dyn` as an argument of this trait",
            "package": "bytes-1.12.2"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/bytes-1.12.2/src/bytes_mut.rs",
            "line": 1769,
            "message": "not supported yet: an impl for `str` or a slice, of another crate's trait or with an associated type",
            "package": "bytes-1.12.2"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/bytes-1.12.2/src/bytes_mut.rs",
            "line": 1775,
            "message": "not supported yet: an impl for `str` or a slice, of another crate's trait or with an associated type",
            "package": "bytes-1.12.2"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/http-body-1.1.0/build.log"
      }
    },
    {
      "crate": "http-body-util",
      "version": "0.1.5",
      "import": {
        "status": "ok",
        "seconds": 1.5,
        "packages": 7,
        "resolved_packages": [
          {
            "name": "bytes",
            "version": "1.12.2"
          },
          {
            "name": "futures-core",
            "version": "0.3.34"
          },
          {
            "name": "http",
            "version": "1.6.0"
          },
          {
            "name": "http-body",
            "version": "1.1.0"
          },
          {
            "name": "http-body-util",
            "version": "0.1.5"
          },
          {
            "name": "itoa",
            "version": "1.0.19"
          },
          {
            "name": "pin-project-lite",
            "version": "0.2.19"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 29.9,
        "categories": [
          "drop-bound-unsupported",
          "trait-resolution",
          "unsized-pointer-cast",
          "unsized-type"
        ],
        "packages": [
          "futures-core-0.3.34",
          "itoa-1.0.19",
          "pin-project-lite-0.2.19"
        ],
        "root_blocked": false,
        "diagnostics": [
          {
            "category": "unsized-pointer-cast",
            "file": "crates/itoa-1.0.19/src/lib.rs",
            "line": 252,
            "message": "expected `&[u8]`, found `&_`",
            "package": "itoa-1.0.19"
          },
          {
            "category": "unsized-type",
            "file": "crates/itoa-1.0.19/src/lib.rs",
            "line": 252,
            "message": "this has no size, so it has to be behind a reference, or in a type such as `Box`",
            "package": "itoa-1.0.19"
          },
          {
            "category": "trait-resolution",
            "file": "crates/futures-core-0.3.34/src/future.rs",
            "line": 48,
            "message": "no bound in scope and no impl shows what this type needs",
            "package": "futures-core-0.3.34"
          },
          {
            "category": "trait-resolution",
            "file": "crates/futures-core-0.3.34/src/stream.rs",
            "line": 122,
            "message": "no bound in scope and no impl shows what this type needs",
            "package": "futures-core-0.3.34"
          },
          {
            "category": "trait-resolution",
            "file": "crates/futures-core-0.3.34/src/stream.rs",
            "line": 157,
            "message": "no bound in scope and no impl shows what this type needs",
            "package": "futures-core-0.3.34"
          },
          {
            "category": "drop-bound-unsupported",
            "file": "crates/pin-project-lite-0.2.19/src/lib.rs",
            "line": 1768,
            "message": "in this dialect every type is `Drop`, so an impl can't have this bound",
            "package": "pin-project-lite-0.2.19"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/http-body-util-0.1.5/build.log"
      }
    },
    {
      "crate": "httparse",
      "version": "1.10.1",
      "import": {
        "status": "ok",
        "seconds": 1.0,
        "packages": 1,
        "resolved_packages": [
          {
            "name": "httparse",
            "version": "1.10.1"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [
          "build.rs is not executed by Rattle"
        ],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 30.6,
        "categories": [
          "other",
          "unsized-type"
        ],
        "packages": [
          "httparse-1.10.1"
        ],
        "root_blocked": true,
        "diagnostics": [
          {
            "category": "unsized-type",
            "file": "crates/httparse-1.10.1/src/lib.rs",
            "line": 536,
            "message": "this has no size, so it has to be behind a reference, or in a type such as `Box`",
            "package": "httparse-1.10.1"
          },
          {
            "category": "unsized-type",
            "file": "crates/httparse-1.10.1/src/lib.rs",
            "line": 537,
            "message": "this has no size, so it has to be behind a reference, or in a type such as `Box`",
            "package": "httparse-1.10.1"
          },
          {
            "category": "other",
            "file": "crates/httparse-1.10.1/src/lib.rs",
            "line": 538,
            "message": "expected `&mut [MaybeUninit<Header>]`, found `&mut _`",
            "package": "httparse-1.10.1"
          },
          {
            "category": "other",
            "file": "crates/httparse-1.10.1/src/lib.rs",
            "line": 542,
            "message": "expected `&mut [Header]`, found `&mut _`",
            "package": "httparse-1.10.1"
          },
          {
            "category": "unsized-type",
            "file": "crates/httparse-1.10.1/src/lib.rs",
            "line": 542,
            "message": "this has no size, so it has to be behind a reference, or in a type such as `Box`",
            "package": "httparse-1.10.1"
          },
          {
            "category": "unsized-type",
            "file": "crates/httparse-1.10.1/src/lib.rs",
            "line": 640,
            "message": "this has no size, so it has to be behind a reference, or in a type such as `Box`",
            "package": "httparse-1.10.1"
          },
          {
            "category": "unsized-type",
            "file": "crates/httparse-1.10.1/src/lib.rs",
            "line": 641,
            "message": "this has no size, so it has to be behind a reference, or in a type such as `Box`",
            "package": "httparse-1.10.1"
          },
          {
            "category": "other",
            "file": "crates/httparse-1.10.1/src/lib.rs",
            "line": 642,
            "message": "expected `&mut [MaybeUninit<Header>]`, found `&mut _`",
            "package": "httparse-1.10.1"
          },
          {
            "category": "other",
            "file": "crates/httparse-1.10.1/src/lib.rs",
            "line": 646,
            "message": "expected `&mut [Header]`, found `&mut _`",
            "package": "httparse-1.10.1"
          },
          {
            "category": "unsized-type",
            "file": "crates/httparse-1.10.1/src/lib.rs",
            "line": 646,
            "message": "this has no size, so it has to be behind a reference, or in a type such as `Box`",
            "package": "httparse-1.10.1"
          },
          {
            "category": "unsized-type",
            "file": "crates/httparse-1.10.1/src/lib.rs",
            "line": 990,
            "message": "this has no size, so it has to be behind a reference, or in a type such as `Box`",
            "package": "httparse-1.10.1"
          },
          {
            "category": "unsized-type",
            "file": "crates/httparse-1.10.1/src/lib.rs",
            "line": 991,
            "message": "this has no size, so it has to be behind a reference, or in a type such as `Box`",
            "package": "httparse-1.10.1"
          },
          {
            "category": "other",
            "file": "crates/httparse-1.10.1/src/lib.rs",
            "line": 992,
            "message": "expected `&mut [T]`, found `&mut _`",
            "package": "httparse-1.10.1"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/httparse-1.10.1/build.log"
      }
    },
    {
      "crate": "httpdate",
      "version": "1.0.4",
      "import": {
        "status": "ok",
        "seconds": 0.8,
        "packages": 1,
        "resolved_packages": [
          {
            "name": "httpdate",
            "version": "1.0.4"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "accepted",
        "exit_code": 0,
        "seconds": 26.4,
        "categories": [],
        "packages": [],
        "root_blocked": false,
        "diagnostics": [],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/httpdate-1.0.4/build.log"
      },
      "proved": {
        "status": "accepted",
        "exit_code": 0,
        "seconds": 27.4,
        "categories": [],
        "packages": [],
        "root_blocked": false,
        "diagnostics": [],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/httpdate-1.0.4-proved/build.log"
      }
    },
    {
      "crate": "hyper",
      "version": "1.13.1",
      "import": {
        "status": "ok",
        "seconds": 1.5,
        "packages": 7,
        "resolved_packages": [
          {
            "name": "bytes",
            "version": "1.12.2"
          },
          {
            "name": "http",
            "version": "1.6.0"
          },
          {
            "name": "http-body",
            "version": "1.1.0"
          },
          {
            "name": "hyper",
            "version": "1.13.1"
          },
          {
            "name": "itoa",
            "version": "1.0.19"
          },
          {
            "name": "pin-project-lite",
            "version": "0.2.19"
          },
          {
            "name": "tokio",
            "version": "1.55.1"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 29.1,
        "categories": [
          "drop-bound-unsupported",
          "syntax-unsupported",
          "unsized-pointer-cast",
          "unsized-type"
        ],
        "packages": [
          "bytes-1.12.2",
          "itoa-1.0.19",
          "pin-project-lite-0.2.19"
        ],
        "root_blocked": false,
        "diagnostics": [
          {
            "category": "drop-bound-unsupported",
            "file": "crates/pin-project-lite-0.2.19/src/lib.rs",
            "line": 1768,
            "message": "in this dialect every type is `Drop`, so an impl can't have this bound",
            "package": "pin-project-lite-0.2.19"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/bytes-1.12.2/src/bytes.rs",
            "line": 793,
            "message": "not supported yet: `str`, a slice or a `dyn` as an argument of this trait",
            "package": "bytes-1.12.2"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/bytes-1.12.2/src/bytes.rs",
            "line": 799,
            "message": "not supported yet: `str`, a slice or a `dyn` as an argument of this trait",
            "package": "bytes-1.12.2"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/bytes-1.12.2/src/bytes.rs",
            "line": 805,
            "message": "not supported yet: an impl for `str` or a slice, of another crate's trait or with an associated type",
            "package": "bytes-1.12.2"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/bytes-1.12.2/src/bytes.rs",
            "line": 811,
            "message": "not supported yet: an impl for `str` or a slice, of another crate's trait or with an associated type",
            "package": "bytes-1.12.2"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/bytes-1.12.2/src/bytes.rs",
            "line": 817,
            "message": "not supported yet: `str`, a slice or a `dyn` as an argument of this trait",
            "package": "bytes-1.12.2"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/bytes-1.12.2/src/bytes.rs",
            "line": 823,
            "message": "not supported yet: `str`, a slice or a `dyn` as an argument of this trait",
            "package": "bytes-1.12.2"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/bytes-1.12.2/src/bytes.rs",
            "line": 829,
            "message": "not supported yet: an impl for `str` or a slice, of another crate's trait or with an associated type",
            "package": "bytes-1.12.2"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/bytes-1.12.2/src/bytes.rs",
            "line": 835,
            "message": "not supported yet: an impl for `str` or a slice, of another crate's trait or with an associated type",
            "package": "bytes-1.12.2"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/bytes-1.12.2/src/bytes_mut.rs",
            "line": 1733,
            "message": "not supported yet: `str`, a slice or a `dyn` as an argument of this trait",
            "package": "bytes-1.12.2"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/bytes-1.12.2/src/bytes_mut.rs",
            "line": 1739,
            "message": "not supported yet: `str`, a slice or a `dyn` as an argument of this trait",
            "package": "bytes-1.12.2"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/bytes-1.12.2/src/bytes_mut.rs",
            "line": 1745,
            "message": "not supported yet: an impl for `str` or a slice, of another crate's trait or with an associated type",
            "package": "bytes-1.12.2"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/bytes-1.12.2/src/bytes_mut.rs",
            "line": 1751,
            "message": "not supported yet: an impl for `str` or a slice, of another crate's trait or with an associated type",
            "package": "bytes-1.12.2"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/bytes-1.12.2/src/bytes_mut.rs",
            "line": 1757,
            "message": "not supported yet: `str`, a slice or a `dyn` as an argument of this trait",
            "package": "bytes-1.12.2"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/bytes-1.12.2/src/bytes_mut.rs",
            "line": 1763,
            "message": "not supported yet: `str`, a slice or a `dyn` as an argument of this trait",
            "package": "bytes-1.12.2"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/bytes-1.12.2/src/bytes_mut.rs",
            "line": 1769,
            "message": "not supported yet: an impl for `str` or a slice, of another crate's trait or with an associated type",
            "package": "bytes-1.12.2"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/bytes-1.12.2/src/bytes_mut.rs",
            "line": 1775,
            "message": "not supported yet: an impl for `str` or a slice, of another crate's trait or with an associated type",
            "package": "bytes-1.12.2"
          },
          {
            "category": "unsized-pointer-cast",
            "file": "crates/itoa-1.0.19/src/lib.rs",
            "line": 252,
            "message": "expected `&[u8]`, found `&_`",
            "package": "itoa-1.0.19"
          },
          {
            "category": "unsized-type",
            "file": "crates/itoa-1.0.19/src/lib.rs",
            "line": 252,
            "message": "this has no size, so it has to be behind a reference, or in a type such as `Box`",
            "package": "itoa-1.0.19"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/hyper-1.13.1/build.log"
      }
    },
    {
      "crate": "hyper-rustls",
      "version": "0.27.11",
      "import": {
        "status": "ok",
        "seconds": 3.4,
        "packages": 39,
        "resolved_packages": [
          {
            "name": "atomic-waker",
            "version": "1.1.2"
          },
          {
            "name": "aws-lc-rs",
            "version": "1.20.0"
          },
          {
            "name": "aws-lc-sys",
            "version": "0.48.0"
          },
          {
            "name": "bytes",
            "version": "1.12.2"
          },
          {
            "name": "futures-channel",
            "version": "0.3.34"
          },
          {
            "name": "futures-core",
            "version": "0.3.34"
          },
          {
            "name": "futures-task",
            "version": "0.3.34"
          },
          {
            "name": "futures-util",
            "version": "0.3.34"
          },
          {
            "name": "http",
            "version": "1.6.0"
          },
          {
            "name": "http-body",
            "version": "1.1.0"
          },
          {
            "name": "httparse",
            "version": "1.10.1"
          },
          {
            "name": "hyper",
            "version": "1.13.1"
          },
          {
            "name": "hyper-rustls",
            "version": "0.27.11"
          },
          {
            "name": "hyper-util",
            "version": "0.1.23"
          },
          {
            "name": "itoa",
            "version": "1.0.19"
          },
          {
            "name": "libc",
            "version": "0.2.192"
          },
          {
            "name": "log",
            "version": "0.4.35"
          },
          {
            "name": "mio",
            "version": "1.2.6"
          },
          {
            "name": "once_cell",
            "version": "1.21.4"
          },
          {
            "name": "openssl-probe",
            "version": "0.2.2"
          },
          {
            "name": "pin-project-lite",
            "version": "0.2.19"
          },
          {
            "name": "rustls",
            "version": "0.23.49"
          },
          {
            "name": "rustls-native-certs",
            "version": "0.8.5"
          },
          {
            "name": "rustls-pki-types",
            "version": "1.16.0"
          },
          {
            "name": "rustls-webpki",
            "version": "0.103.17"
          },
          {
            "name": "slab",
            "version": "0.4.12"
          },
          {
            "name": "smallvec",
            "version": "1.16.7"
          },
          {
            "name": "socket2",
            "version": "0.6.7"
          },
          {
            "name": "subtle",
            "version": "2.6.1"
          },
          {
            "name": "sync_wrapper",
            "version": "1.0.3"
          },
          {
            "name": "tokio",
            "version": "1.55.1"
          },
          {
            "name": "tokio-rustls",
            "version": "0.26.6"
          },
          {
            "name": "tower-service",
            "version": "0.3.3"
          },
          {
            "name": "tracing",
            "version": "0.1.45"
          },
          {
            "name": "tracing-core",
            "version": "0.1.37"
          },
          {
            "name": "try-lock",
            "version": "0.2.5"
          },
          {
            "name": "untrusted",
            "version": "0.9.0"
          },
          {
            "name": "want",
            "version": "0.3.2"
          },
          {
            "name": "zeroize",
            "version": "1.9.2"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 32.3,
        "categories": [
          "drop-bound-unsupported",
          "other",
          "syntax-unsupported",
          "trait-resolution",
          "union-unsupported",
          "unsized-pointer-cast",
          "unsized-type"
        ],
        "packages": [
          "futures-core-0.3.34",
          "httparse-1.10.1",
          "itoa-1.0.19",
          "log-0.4.35",
          "pin-project-lite-0.2.19",
          "smallvec-1.16.7"
        ],
        "root_blocked": false,
        "diagnostics": [
          {
            "category": "union-unsupported",
            "file": "crates/smallvec-1.16.7/src/lib.rs",
            "line": 704,
            "message": "unions aren't supported yet",
            "package": "smallvec-1.16.7"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/smallvec-1.16.7/src/specialization.rs",
            "line": 19,
            "message": "expected an item",
            "package": "smallvec-1.16.7"
          },
          {
            "category": "trait-resolution",
            "file": "crates/futures-core-0.3.34/src/future.rs",
            "line": 48,
            "message": "no bound in scope and no impl shows what this type needs",
            "package": "futures-core-0.3.34"
          },
          {
            "category": "trait-resolution",
            "file": "crates/futures-core-0.3.34/src/stream.rs",
            "line": 122,
            "message": "no bound in scope and no impl shows what this type needs",
            "package": "futures-core-0.3.34"
          },
          {
            "category": "trait-resolution",
            "file": "crates/futures-core-0.3.34/src/stream.rs",
            "line": 157,
            "message": "no bound in scope and no impl shows what this type needs",
            "package": "futures-core-0.3.34"
          },
          {
            "category": "unsized-type",
            "file": "crates/httparse-1.10.1/src/lib.rs",
            "line": 536,
            "message": "this has no size, so it has to be behind a reference, or in a type such as `Box`",
            "package": "httparse-1.10.1"
          },
          {
            "category": "unsized-type",
            "file": "crates/httparse-1.10.1/src/lib.rs",
            "line": 537,
            "message": "this has no size, so it has to be behind a reference, or in a type such as `Box`",
            "package": "httparse-1.10.1"
          },
          {
            "category": "other",
            "file": "crates/httparse-1.10.1/src/lib.rs",
            "line": 538,
            "message": "expected `&mut [MaybeUninit<Header>]`, found `&mut _`",
            "package": "httparse-1.10.1"
          },
          {
            "category": "other",
            "file": "crates/httparse-1.10.1/src/lib.rs",
            "line": 542,
            "message": "expected `&mut [Header]`, found `&mut _`",
            "package": "httparse-1.10.1"
          },
          {
            "category": "unsized-type",
            "file": "crates/httparse-1.10.1/src/lib.rs",
            "line": 542,
            "message": "this has no size, so it has to be behind a reference, or in a type such as `Box`",
            "package": "httparse-1.10.1"
          },
          {
            "category": "unsized-type",
            "file": "crates/httparse-1.10.1/src/lib.rs",
            "line": 640,
            "message": "this has no size, so it has to be behind a reference, or in a type such as `Box`",
            "package": "httparse-1.10.1"
          },
          {
            "category": "unsized-type",
            "file": "crates/httparse-1.10.1/src/lib.rs",
            "line": 641,
            "message": "this has no size, so it has to be behind a reference, or in a type such as `Box`",
            "package": "httparse-1.10.1"
          },
          {
            "category": "other",
            "file": "crates/httparse-1.10.1/src/lib.rs",
            "line": 642,
            "message": "expected `&mut [MaybeUninit<Header>]`, found `&mut _`",
            "package": "httparse-1.10.1"
          },
          {
            "category": "other",
            "file": "crates/httparse-1.10.1/src/lib.rs",
            "line": 646,
            "message": "expected `&mut [Header]`, found `&mut _`",
            "package": "httparse-1.10.1"
          },
          {
            "category": "unsized-type",
            "file": "crates/httparse-1.10.1/src/lib.rs",
            "line": 646,
            "message": "this has no size, so it has to be behind a reference, or in a type such as `Box`",
            "package": "httparse-1.10.1"
          },
          {
            "category": "unsized-type",
            "file": "crates/httparse-1.10.1/src/lib.rs",
            "line": 990,
            "message": "this has no size, so it has to be behind a reference, or in a type such as `Box`",
            "package": "httparse-1.10.1"
          },
          {
            "category": "unsized-type",
            "file": "crates/httparse-1.10.1/src/lib.rs",
            "line": 991,
            "message": "this has no size, so it has to be behind a reference, or in a type such as `Box`",
            "package": "httparse-1.10.1"
          },
          {
            "category": "other",
            "file": "crates/httparse-1.10.1/src/lib.rs",
            "line": 992,
            "message": "expected `&mut [T]`, found `&mut _`",
            "package": "httparse-1.10.1"
          },
          {
            "category": "drop-bound-unsupported",
            "file": "crates/pin-project-lite-0.2.19/src/lib.rs",
            "line": 1768,
            "message": "in this dialect every type is `Drop`, so an impl can't have this bound",
            "package": "pin-project-lite-0.2.19"
          },
          {
            "category": "unsized-pointer-cast",
            "file": "crates/itoa-1.0.19/src/lib.rs",
            "line": 252,
            "message": "expected `&[u8]`, found `&_`",
            "package": "itoa-1.0.19"
          },
          {
            "category": "unsized-type",
            "file": "crates/itoa-1.0.19/src/lib.rs",
            "line": 252,
            "message": "this has no size, so it has to be behind a reference, or in a type such as `Box`",
            "package": "itoa-1.0.19"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/log-0.4.35/src/lib.rs",
            "line": 455,
            "message": "not supported yet: `static mut`",
            "package": "log-0.4.35"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/hyper-rustls-0.27.11/build.log"
      }
    },
    {
      "crate": "hyper-util",
      "version": "0.1.22",
      "import": {
        "status": "ok",
        "seconds": 1.7,
        "packages": 8,
        "resolved_packages": [
          {
            "name": "bytes",
            "version": "1.12.2"
          },
          {
            "name": "http",
            "version": "1.6.0"
          },
          {
            "name": "http-body",
            "version": "1.1.0"
          },
          {
            "name": "hyper",
            "version": "1.13.1"
          },
          {
            "name": "hyper-util",
            "version": "0.1.22"
          },
          {
            "name": "itoa",
            "version": "1.0.19"
          },
          {
            "name": "pin-project-lite",
            "version": "0.2.19"
          },
          {
            "name": "tokio",
            "version": "1.55.1"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 29.9,
        "categories": [
          "drop-bound-unsupported",
          "syntax-unsupported",
          "unsized-pointer-cast",
          "unsized-type"
        ],
        "packages": [
          "bytes-1.12.2",
          "itoa-1.0.19",
          "pin-project-lite-0.2.19"
        ],
        "root_blocked": false,
        "diagnostics": [
          {
            "category": "unsized-pointer-cast",
            "file": "crates/itoa-1.0.19/src/lib.rs",
            "line": 252,
            "message": "expected `&[u8]`, found `&_`",
            "package": "itoa-1.0.19"
          },
          {
            "category": "unsized-type",
            "file": "crates/itoa-1.0.19/src/lib.rs",
            "line": 252,
            "message": "this has no size, so it has to be behind a reference, or in a type such as `Box`",
            "package": "itoa-1.0.19"
          },
          {
            "category": "drop-bound-unsupported",
            "file": "crates/pin-project-lite-0.2.19/src/lib.rs",
            "line": 1768,
            "message": "in this dialect every type is `Drop`, so an impl can't have this bound",
            "package": "pin-project-lite-0.2.19"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/bytes-1.12.2/src/bytes.rs",
            "line": 793,
            "message": "not supported yet: `str`, a slice or a `dyn` as an argument of this trait",
            "package": "bytes-1.12.2"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/bytes-1.12.2/src/bytes.rs",
            "line": 799,
            "message": "not supported yet: `str`, a slice or a `dyn` as an argument of this trait",
            "package": "bytes-1.12.2"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/bytes-1.12.2/src/bytes.rs",
            "line": 805,
            "message": "not supported yet: an impl for `str` or a slice, of another crate's trait or with an associated type",
            "package": "bytes-1.12.2"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/bytes-1.12.2/src/bytes.rs",
            "line": 811,
            "message": "not supported yet: an impl for `str` or a slice, of another crate's trait or with an associated type",
            "package": "bytes-1.12.2"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/bytes-1.12.2/src/bytes.rs",
            "line": 817,
            "message": "not supported yet: `str`, a slice or a `dyn` as an argument of this trait",
            "package": "bytes-1.12.2"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/bytes-1.12.2/src/bytes.rs",
            "line": 823,
            "message": "not supported yet: `str`, a slice or a `dyn` as an argument of this trait",
            "package": "bytes-1.12.2"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/bytes-1.12.2/src/bytes.rs",
            "line": 829,
            "message": "not supported yet: an impl for `str` or a slice, of another crate's trait or with an associated type",
            "package": "bytes-1.12.2"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/bytes-1.12.2/src/bytes.rs",
            "line": 835,
            "message": "not supported yet: an impl for `str` or a slice, of another crate's trait or with an associated type",
            "package": "bytes-1.12.2"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/bytes-1.12.2/src/bytes_mut.rs",
            "line": 1733,
            "message": "not supported yet: `str`, a slice or a `dyn` as an argument of this trait",
            "package": "bytes-1.12.2"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/bytes-1.12.2/src/bytes_mut.rs",
            "line": 1739,
            "message": "not supported yet: `str`, a slice or a `dyn` as an argument of this trait",
            "package": "bytes-1.12.2"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/bytes-1.12.2/src/bytes_mut.rs",
            "line": 1745,
            "message": "not supported yet: an impl for `str` or a slice, of another crate's trait or with an associated type",
            "package": "bytes-1.12.2"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/bytes-1.12.2/src/bytes_mut.rs",
            "line": 1751,
            "message": "not supported yet: an impl for `str` or a slice, of another crate's trait or with an associated type",
            "package": "bytes-1.12.2"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/bytes-1.12.2/src/bytes_mut.rs",
            "line": 1757,
            "message": "not supported yet: `str`, a slice or a `dyn` as an argument of this trait",
            "package": "bytes-1.12.2"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/bytes-1.12.2/src/bytes_mut.rs",
            "line": 1763,
            "message": "not supported yet: `str`, a slice or a `dyn` as an argument of this trait",
            "package": "bytes-1.12.2"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/bytes-1.12.2/src/bytes_mut.rs",
            "line": 1769,
            "message": "not supported yet: an impl for `str` or a slice, of another crate's trait or with an associated type",
            "package": "bytes-1.12.2"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/bytes-1.12.2/src/bytes_mut.rs",
            "line": 1775,
            "message": "not supported yet: an impl for `str` or a slice, of another crate's trait or with an associated type",
            "package": "bytes-1.12.2"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/hyper-util-0.1.22/build.log"
      }
    },
    {
      "crate": "iana-time-zone",
      "version": "0.1.65",
      "import": {
        "status": "ok",
        "seconds": 1.6,
        "packages": 1,
        "resolved_packages": [
          {
            "name": "iana-time-zone",
            "version": "0.1.65"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "accepted",
        "exit_code": 0,
        "seconds": 29.9,
        "categories": [],
        "packages": [],
        "root_blocked": false,
        "diagnostics": [],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/iana-time-zone-0.1.65/build.log"
      },
      "proved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 43.7,
        "categories": [
          "proof-failure"
        ],
        "packages": [
          "iana-time-zone-0.1.65"
        ],
        "root_blocked": true,
        "diagnostics": [
          {
            "category": "proof-failure",
            "file": "crates/iana-time-zone-0.1.65/src/ffi_utils.rs",
            "line": 37,
            "message": "`ffi_utils-android_timezone_property_name` has goals that proofs/ doesn't answer",
            "package": "iana-time-zone-0.1.65"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/iana-time-zone-0.1.65-proved/build.log"
      }
    },
    {
      "crate": "icu_collections",
      "version": "2.4.0",
      "import": {
        "status": "ok",
        "seconds": 1.3,
        "packages": 17,
        "resolved_packages": [
          {
            "name": "displaydoc",
            "version": "0.2.7"
          },
          {
            "name": "icu_collections",
            "version": "2.4.0"
          },
          {
            "name": "potential_utf",
            "version": "0.1.6"
          },
          {
            "name": "proc-macro2",
            "version": "1.0.113"
          },
          {
            "name": "quote",
            "version": "1.0.47"
          },
          {
            "name": "stable_deref_trait",
            "version": "1.2.1"
          },
          {
            "name": "syn",
            "version": "3.0.14"
          },
          {
            "name": "synstructure",
            "version": "0.14.0"
          },
          {
            "name": "unicode-ident",
            "version": "1.0.27"
          },
          {
            "name": "utf8_iter",
            "version": "1.1.0"
          },
          {
            "name": "utf_types",
            "version": "1.0.0"
          },
          {
            "name": "yoke",
            "version": "0.8.4"
          },
          {
            "name": "yoke-derive",
            "version": "0.8.4"
          },
          {
            "name": "zerofrom",
            "version": "0.1.8"
          },
          {
            "name": "zerofrom-derive",
            "version": "0.1.8"
          },
          {
            "name": "zerovec",
            "version": "0.11.9"
          },
          {
            "name": "zerovec-derive",
            "version": "0.11.7"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {
          "displaydoc": [
            "proc-macro crate is not supported by Rattle"
          ],
          "yoke-derive": [
            "proc-macro crate is not supported by Rattle"
          ],
          "zerofrom-derive": [
            "proc-macro crate is not supported by Rattle"
          ],
          "zerovec-derive": [
            "proc-macro crate is not supported by Rattle"
          ]
        }
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 17.1,
        "categories": [
          "importer-blocked-dependency"
        ],
        "packages": [
          "displaydoc-0.2.7"
        ],
        "root_blocked": false,
        "diagnostics": [
          {
            "category": "importer-blocked-dependency",
            "file": "crates/displaydoc-0.2.7/BUILD.bazel",
            "line": 0,
            "message": "missing imported package crates/displaydoc-0.2.7 (blocked dependency)",
            "package": "displaydoc-0.2.7"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/icu_collections-2.4.0/build.log"
      }
    },
    {
      "crate": "icu_locale_core",
      "version": "2.4.0",
      "import": {
        "status": "ok",
        "seconds": 1.3,
        "packages": 9,
        "resolved_packages": [
          {
            "name": "displaydoc",
            "version": "0.2.7"
          },
          {
            "name": "icu_locale_core",
            "version": "2.4.0"
          },
          {
            "name": "litemap",
            "version": "0.8.3"
          },
          {
            "name": "proc-macro2",
            "version": "1.0.113"
          },
          {
            "name": "quote",
            "version": "1.0.47"
          },
          {
            "name": "syn",
            "version": "3.0.14"
          },
          {
            "name": "tinystr",
            "version": "0.8.5"
          },
          {
            "name": "unicode-ident",
            "version": "1.0.27"
          },
          {
            "name": "writeable",
            "version": "0.6.4"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {
          "displaydoc": [
            "proc-macro crate is not supported by Rattle"
          ]
        }
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 14.9,
        "categories": [
          "importer-blocked-dependency"
        ],
        "packages": [
          "displaydoc-0.2.7"
        ],
        "root_blocked": false,
        "diagnostics": [
          {
            "category": "importer-blocked-dependency",
            "file": "crates/displaydoc-0.2.7/BUILD.bazel",
            "line": 0,
            "message": "missing imported package crates/displaydoc-0.2.7 (blocked dependency)",
            "package": "displaydoc-0.2.7"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/icu_locale_core-2.4.0/build.log"
      }
    },
    {
      "crate": "icu_normalizer",
      "version": "2.4.0",
      "import": {
        "status": "ok",
        "seconds": 2.2,
        "packages": 28,
        "resolved_packages": [
          {
            "name": "displaydoc",
            "version": "0.2.7"
          },
          {
            "name": "icu_collections",
            "version": "2.4.0"
          },
          {
            "name": "icu_locale_core",
            "version": "2.4.0"
          },
          {
            "name": "icu_normalizer",
            "version": "2.4.0"
          },
          {
            "name": "icu_normalizer_data",
            "version": "2.4.0"
          },
          {
            "name": "icu_provider",
            "version": "2.4.0"
          },
          {
            "name": "litemap",
            "version": "0.8.3"
          },
          {
            "name": "potential_utf",
            "version": "0.1.6"
          },
          {
            "name": "proc-macro2",
            "version": "1.0.113"
          },
          {
            "name": "quote",
            "version": "1.0.47"
          },
          {
            "name": "smallvec",
            "version": "1.16.7"
          },
          {
            "name": "stable_deref_trait",
            "version": "1.2.1"
          },
          {
            "name": "syn",
            "version": "3.0.14"
          },
          {
            "name": "synstructure",
            "version": "0.14.0"
          },
          {
            "name": "tinystr",
            "version": "0.8.5"
          },
          {
            "name": "unicode-ident",
            "version": "1.0.27"
          },
          {
            "name": "utf16_iter",
            "version": "1.1.0"
          },
          {
            "name": "utf8_iter",
            "version": "1.1.0"
          },
          {
            "name": "utf_types",
            "version": "1.0.0"
          },
          {
            "name": "write16",
            "version": "1.0.0"
          },
          {
            "name": "writeable",
            "version": "0.6.4"
          },
          {
            "name": "yoke",
            "version": "0.8.4"
          },
          {
            "name": "yoke-derive",
            "version": "0.8.4"
          },
          {
            "name": "zerofrom",
            "version": "0.1.8"
          },
          {
            "name": "zerofrom-derive",
            "version": "0.1.8"
          },
          {
            "name": "zerotrie",
            "version": "0.2.5"
          },
          {
            "name": "zerovec",
            "version": "0.11.9"
          },
          {
            "name": "zerovec-derive",
            "version": "0.11.7"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {
          "displaydoc": [
            "proc-macro crate is not supported by Rattle"
          ],
          "yoke-derive": [
            "proc-macro crate is not supported by Rattle"
          ],
          "zerofrom-derive": [
            "proc-macro crate is not supported by Rattle"
          ],
          "zerovec-derive": [
            "proc-macro crate is not supported by Rattle"
          ]
        }
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 18.0,
        "categories": [
          "importer-blocked-dependency"
        ],
        "packages": [
          "displaydoc-0.2.7"
        ],
        "root_blocked": false,
        "diagnostics": [
          {
            "category": "importer-blocked-dependency",
            "file": "crates/displaydoc-0.2.7/BUILD.bazel",
            "line": 0,
            "message": "missing imported package crates/displaydoc-0.2.7 (blocked dependency)",
            "package": "displaydoc-0.2.7"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/icu_normalizer-2.4.0/build.log"
      }
    },
    {
      "crate": "icu_normalizer_data",
      "version": "2.4.0",
      "import": {
        "status": "ok",
        "seconds": 1.4,
        "packages": 1,
        "resolved_packages": [
          {
            "name": "icu_normalizer_data",
            "version": "2.4.0"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [
          "build.rs is not executed by Rattle"
        ],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 31.6,
        "categories": [
          "unsupported-macro"
        ],
        "packages": [
          "icu_normalizer_data-2.4.0"
        ],
        "root_blocked": true,
        "diagnostics": [
          {
            "category": "unsupported-macro",
            "file": "crates/icu_normalizer_data-2.4.0/src/lib.rs",
            "line": 17,
            "message": "no macro named `include` is in scope",
            "package": "icu_normalizer_data-2.4.0"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/icu_normalizer_data-2.4.0/build.log"
      }
    },
    {
      "crate": "icu_properties",
      "version": "2.4.0",
      "import": {
        "status": "ok",
        "seconds": 1.7,
        "packages": 25,
        "resolved_packages": [
          {
            "name": "displaydoc",
            "version": "0.2.7"
          },
          {
            "name": "icu_collections",
            "version": "2.4.0"
          },
          {
            "name": "icu_locale_core",
            "version": "2.4.0"
          },
          {
            "name": "icu_properties",
            "version": "2.4.0"
          },
          {
            "name": "icu_properties_data",
            "version": "2.4.0"
          },
          {
            "name": "icu_provider",
            "version": "2.4.0"
          },
          {
            "name": "litemap",
            "version": "0.8.3"
          },
          {
            "name": "potential_utf",
            "version": "0.1.6"
          },
          {
            "name": "proc-macro2",
            "version": "1.0.113"
          },
          {
            "name": "quote",
            "version": "1.0.47"
          },
          {
            "name": "stable_deref_trait",
            "version": "1.2.1"
          },
          {
            "name": "syn",
            "version": "3.0.14"
          },
          {
            "name": "synstructure",
            "version": "0.14.0"
          },
          {
            "name": "tinystr",
            "version": "0.8.5"
          },
          {
            "name": "unicode-ident",
            "version": "1.0.27"
          },
          {
            "name": "utf8_iter",
            "version": "1.1.0"
          },
          {
            "name": "utf_types",
            "version": "1.0.0"
          },
          {
            "name": "writeable",
            "version": "0.6.4"
          },
          {
            "name": "yoke",
            "version": "0.8.4"
          },
          {
            "name": "yoke-derive",
            "version": "0.8.4"
          },
          {
            "name": "zerofrom",
            "version": "0.1.8"
          },
          {
            "name": "zerofrom-derive",
            "version": "0.1.8"
          },
          {
            "name": "zerotrie",
            "version": "0.2.5"
          },
          {
            "name": "zerovec",
            "version": "0.11.9"
          },
          {
            "name": "zerovec-derive",
            "version": "0.11.7"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {
          "displaydoc": [
            "proc-macro crate is not supported by Rattle"
          ],
          "yoke-derive": [
            "proc-macro crate is not supported by Rattle"
          ],
          "zerofrom-derive": [
            "proc-macro crate is not supported by Rattle"
          ],
          "zerovec-derive": [
            "proc-macro crate is not supported by Rattle"
          ]
        }
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 16.0,
        "categories": [
          "importer-blocked-dependency"
        ],
        "packages": [
          "displaydoc-0.2.7"
        ],
        "root_blocked": false,
        "diagnostics": [
          {
            "category": "importer-blocked-dependency",
            "file": "crates/displaydoc-0.2.7/BUILD.bazel",
            "line": 0,
            "message": "missing imported package crates/displaydoc-0.2.7 (blocked dependency)",
            "package": "displaydoc-0.2.7"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/icu_properties-2.4.0/build.log"
      }
    },
    {
      "crate": "icu_properties_data",
      "version": "2.4.0",
      "import": {
        "status": "ok",
        "seconds": 1.0,
        "packages": 1,
        "resolved_packages": [
          {
            "name": "icu_properties_data",
            "version": "2.4.0"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [
          "build.rs is not executed by Rattle"
        ],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 28.3,
        "categories": [
          "unsupported-macro"
        ],
        "packages": [
          "icu_properties_data-2.4.0"
        ],
        "root_blocked": true,
        "diagnostics": [
          {
            "category": "unsupported-macro",
            "file": "crates/icu_properties_data-2.4.0/src/lib.rs",
            "line": 17,
            "message": "no macro named `include` is in scope",
            "package": "icu_properties_data-2.4.0"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/icu_properties_data-2.4.0/build.log"
      }
    },
    {
      "crate": "icu_provider",
      "version": "2.4.0",
      "import": {
        "status": "ok",
        "seconds": 1.2,
        "packages": 18,
        "resolved_packages": [
          {
            "name": "displaydoc",
            "version": "0.2.7"
          },
          {
            "name": "icu_locale_core",
            "version": "2.4.0"
          },
          {
            "name": "icu_provider",
            "version": "2.4.0"
          },
          {
            "name": "litemap",
            "version": "0.8.3"
          },
          {
            "name": "proc-macro2",
            "version": "1.0.113"
          },
          {
            "name": "quote",
            "version": "1.0.47"
          },
          {
            "name": "stable_deref_trait",
            "version": "1.2.1"
          },
          {
            "name": "syn",
            "version": "3.0.14"
          },
          {
            "name": "synstructure",
            "version": "0.14.0"
          },
          {
            "name": "tinystr",
            "version": "0.8.5"
          },
          {
            "name": "unicode-ident",
            "version": "1.0.27"
          },
          {
            "name": "writeable",
            "version": "0.6.4"
          },
          {
            "name": "yoke",
            "version": "0.8.4"
          },
          {
            "name": "yoke-derive",
            "version": "0.8.4"
          },
          {
            "name": "zerofrom",
            "version": "0.1.8"
          },
          {
            "name": "zerofrom-derive",
            "version": "0.1.8"
          },
          {
            "name": "zerovec",
            "version": "0.11.9"
          },
          {
            "name": "zerovec-derive",
            "version": "0.11.7"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {
          "displaydoc": [
            "proc-macro crate is not supported by Rattle"
          ],
          "yoke-derive": [
            "proc-macro crate is not supported by Rattle"
          ],
          "zerofrom-derive": [
            "proc-macro crate is not supported by Rattle"
          ],
          "zerovec-derive": [
            "proc-macro crate is not supported by Rattle"
          ]
        }
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 18.6,
        "categories": [
          "importer-blocked-dependency"
        ],
        "packages": [
          "displaydoc-0.2.7"
        ],
        "root_blocked": false,
        "diagnostics": [
          {
            "category": "importer-blocked-dependency",
            "file": "crates/displaydoc-0.2.7/BUILD.bazel",
            "line": 0,
            "message": "missing imported package crates/displaydoc-0.2.7 (blocked dependency)",
            "package": "displaydoc-0.2.7"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/icu_provider-2.4.0/build.log"
      }
    },
    {
      "crate": "ident_case",
      "version": "1.0.1",
      "import": {
        "status": "ok",
        "seconds": 0.8,
        "packages": 1,
        "resolved_packages": [
          {
            "name": "ident_case",
            "version": "1.0.1"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 29.5,
        "categories": [
          "unresolved-name"
        ],
        "packages": [
          "ident_case-1.0.1"
        ],
        "root_blocked": true,
        "diagnostics": [
          {
            "category": "unresolved-name",
            "file": "crates/ident_case-1.0.1/src/lib.rs",
            "line": 25,
            "message": "nothing named `AsciiExt` is in scope",
            "package": "ident_case-1.0.1"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/ident_case-1.0.1/build.log"
      }
    },
    {
      "crate": "idna",
      "version": "1.1.0",
      "import": {
        "status": "ok",
        "seconds": 2.5,
        "packages": 30,
        "resolved_packages": [
          {
            "name": "displaydoc",
            "version": "0.2.7"
          },
          {
            "name": "icu_collections",
            "version": "2.4.0"
          },
          {
            "name": "icu_locale_core",
            "version": "2.4.0"
          },
          {
            "name": "icu_normalizer",
            "version": "2.4.0"
          },
          {
            "name": "icu_normalizer_data",
            "version": "2.4.0"
          },
          {
            "name": "icu_properties",
            "version": "2.4.0"
          },
          {
            "name": "icu_properties_data",
            "version": "2.4.0"
          },
          {
            "name": "icu_provider",
            "version": "2.4.0"
          },
          {
            "name": "idna",
            "version": "1.1.0"
          },
          {
            "name": "idna_adapter",
            "version": "1.2.2"
          },
          {
            "name": "litemap",
            "version": "0.8.3"
          },
          {
            "name": "potential_utf",
            "version": "0.1.6"
          },
          {
            "name": "proc-macro2",
            "version": "1.0.113"
          },
          {
            "name": "quote",
            "version": "1.0.47"
          },
          {
            "name": "smallvec",
            "version": "1.16.7"
          },
          {
            "name": "stable_deref_trait",
            "version": "1.2.1"
          },
          {
            "name": "syn",
            "version": "3.0.14"
          },
          {
            "name": "synstructure",
            "version": "0.14.0"
          },
          {
            "name": "tinystr",
            "version": "0.8.5"
          },
          {
            "name": "unicode-ident",
            "version": "1.0.27"
          },
          {
            "name": "utf8_iter",
            "version": "1.1.0"
          },
          {
            "name": "utf_types",
            "version": "1.0.0"
          },
          {
            "name": "writeable",
            "version": "0.6.4"
          },
          {
            "name": "yoke",
            "version": "0.8.4"
          },
          {
            "name": "yoke-derive",
            "version": "0.8.4"
          },
          {
            "name": "zerofrom",
            "version": "0.1.8"
          },
          {
            "name": "zerofrom-derive",
            "version": "0.1.8"
          },
          {
            "name": "zerotrie",
            "version": "0.2.5"
          },
          {
            "name": "zerovec",
            "version": "0.11.9"
          },
          {
            "name": "zerovec-derive",
            "version": "0.11.7"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {
          "displaydoc": [
            "proc-macro crate is not supported by Rattle"
          ],
          "yoke-derive": [
            "proc-macro crate is not supported by Rattle"
          ],
          "zerofrom-derive": [
            "proc-macro crate is not supported by Rattle"
          ],
          "zerovec-derive": [
            "proc-macro crate is not supported by Rattle"
          ]
        }
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 15.4,
        "categories": [
          "importer-blocked-dependency"
        ],
        "packages": [
          "displaydoc-0.2.7"
        ],
        "root_blocked": false,
        "diagnostics": [
          {
            "category": "importer-blocked-dependency",
            "file": "crates/displaydoc-0.2.7/BUILD.bazel",
            "line": 0,
            "message": "missing imported package crates/displaydoc-0.2.7 (blocked dependency)",
            "package": "displaydoc-0.2.7"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/idna-1.1.0/build.log"
      }
    },
    {
      "crate": "idna_adapter",
      "version": "1.2.2",
      "import": {
        "status": "ok",
        "seconds": 1.7,
        "packages": 27,
        "resolved_packages": [
          {
            "name": "displaydoc",
            "version": "0.2.7"
          },
          {
            "name": "icu_collections",
            "version": "2.4.0"
          },
          {
            "name": "icu_locale_core",
            "version": "2.4.0"
          },
          {
            "name": "icu_normalizer",
            "version": "2.4.0"
          },
          {
            "name": "icu_properties",
            "version": "2.4.0"
          },
          {
            "name": "icu_provider",
            "version": "2.4.0"
          },
          {
            "name": "idna_adapter",
            "version": "1.2.2"
          },
          {
            "name": "litemap",
            "version": "0.8.3"
          },
          {
            "name": "potential_utf",
            "version": "0.1.6"
          },
          {
            "name": "proc-macro2",
            "version": "1.0.113"
          },
          {
            "name": "quote",
            "version": "1.0.47"
          },
          {
            "name": "smallvec",
            "version": "1.16.7"
          },
          {
            "name": "stable_deref_trait",
            "version": "1.2.1"
          },
          {
            "name": "syn",
            "version": "3.0.14"
          },
          {
            "name": "synstructure",
            "version": "0.14.0"
          },
          {
            "name": "tinystr",
            "version": "0.8.5"
          },
          {
            "name": "unicode-ident",
            "version": "1.0.27"
          },
          {
            "name": "utf8_iter",
            "version": "1.1.0"
          },
          {
            "name": "utf_types",
            "version": "1.0.0"
          },
          {
            "name": "writeable",
            "version": "0.6.4"
          },
          {
            "name": "yoke",
            "version": "0.8.4"
          },
          {
            "name": "yoke-derive",
            "version": "0.8.4"
          },
          {
            "name": "zerofrom",
            "version": "0.1.8"
          },
          {
            "name": "zerofrom-derive",
            "version": "0.1.8"
          },
          {
            "name": "zerotrie",
            "version": "0.2.5"
          },
          {
            "name": "zerovec",
            "version": "0.11.9"
          },
          {
            "name": "zerovec-derive",
            "version": "0.11.7"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {
          "displaydoc": [
            "proc-macro crate is not supported by Rattle"
          ],
          "yoke-derive": [
            "proc-macro crate is not supported by Rattle"
          ],
          "zerofrom-derive": [
            "proc-macro crate is not supported by Rattle"
          ],
          "zerovec-derive": [
            "proc-macro crate is not supported by Rattle"
          ]
        }
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 20.2,
        "categories": [
          "importer-blocked-dependency"
        ],
        "packages": [
          "displaydoc-0.2.7"
        ],
        "root_blocked": false,
        "diagnostics": [
          {
            "category": "importer-blocked-dependency",
            "file": "crates/displaydoc-0.2.7/BUILD.bazel",
            "line": 0,
            "message": "missing imported package crates/displaydoc-0.2.7 (blocked dependency)",
            "package": "displaydoc-0.2.7"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/idna_adapter-1.2.2/build.log"
      }
    },
    {
      "crate": "indexmap",
      "version": "2.15.0",
      "import": {
        "status": "ok",
        "seconds": 1.4,
        "packages": 3,
        "resolved_packages": [
          {
            "name": "equivalent",
            "version": "1.0.3"
          },
          {
            "name": "hashbrown",
            "version": "0.17.2"
          },
          {
            "name": "indexmap",
            "version": "2.15.0"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 40.6,
        "categories": [
          "unsized-type"
        ],
        "packages": [
          "hashbrown-0.17.2"
        ],
        "root_blocked": false,
        "diagnostics": [
          {
            "category": "unsized-type",
            "file": "crates/hashbrown-0.17.2/src/alloc.rs",
            "line": 63,
            "message": "this has no size, so it has to be behind a reference, or in a type such as `Box`",
            "package": "hashbrown-0.17.2"
          },
          {
            "category": "unsized-type",
            "file": "crates/hashbrown-0.17.2/src/alloc.rs",
            "line": 72,
            "message": "this has no size, so it has to be behind a reference, or in a type such as `Box`",
            "package": "hashbrown-0.17.2"
          },
          {
            "category": "unsized-type",
            "file": "crates/hashbrown-0.17.2/src/alloc.rs",
            "line": 101,
            "message": "this has no size, so it has to be behind a reference, or in a type such as `Box`",
            "package": "hashbrown-0.17.2"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/indexmap-2.15.0/build.log"
      }
    },
    {
      "crate": "ipnet",
      "version": "2.12.3",
      "import": {
        "status": "ok",
        "seconds": 0.7,
        "packages": 1,
        "resolved_packages": [
          {
            "name": "ipnet",
            "version": "2.12.3"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 30.9,
        "categories": [
          "final-trait-method-override"
        ],
        "packages": [
          "ipnet-2.12.3"
        ],
        "root_blocked": true,
        "diagnostics": [
          {
            "category": "final-trait-method-override",
            "file": "crates/ipnet-2.12.3/src/ipext.rs",
            "line": 447,
            "message": "delete this override: the trait's method is `final`, as is any provided one that is `async` or returns `impl Trait`. If another method of the impl calls it, as a `clone` may call `clone_from`, move its body into a function of its own",
            "package": "ipnet-2.12.3"
          },
          {
            "category": "final-trait-method-override",
            "file": "crates/ipnet-2.12.3/src/ipext.rs",
            "line": 525,
            "message": "delete this override: the trait's method is `final`, as is any provided one that is `async` or returns `impl Trait`. If another method of the impl calls it, as a `clone` may call `clone_from`, move its body into a function of its own",
            "package": "ipnet-2.12.3"
          },
          {
            "category": "final-trait-method-override",
            "file": "crates/ipnet-2.12.3/src/ipext.rs",
            "line": 601,
            "message": "delete this override: the trait's method is `final`, as is any provided one that is `async` or returns `impl Trait`. If another method of the impl calls it, as a `clone` may call `clone_from`, move its body into a function of its own",
            "package": "ipnet-2.12.3"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/ipnet-2.12.3/build.log"
      }
    },
    {
      "crate": "is_terminal_polyfill",
      "version": "1.48.2",
      "import": {
        "status": "ok",
        "seconds": 1.4,
        "packages": 3,
        "resolved_packages": [
          {
            "name": "is-terminal",
            "version": "0.4.17"
          },
          {
            "name": "is_terminal_polyfill",
            "version": "1.48.2"
          },
          {
            "name": "libc",
            "version": "0.2.192"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 29.9,
        "categories": [
          "unsafe-required",
          "unsupported-attribute"
        ],
        "packages": [
          "libc-0.2.192"
        ],
        "root_blocked": false,
        "diagnostics": [
          {
            "category": "unsupported-attribute",
            "file": "crates/libc-0.2.192/src/lib.rs",
            "line": 192,
            "message": "unknown attribute",
            "package": "libc-0.2.192"
          },
          {
            "category": "unsupported-attribute",
            "file": "crates/libc-0.2.192/src/lib.rs",
            "line": 193,
            "message": "unknown attribute",
            "package": "libc-0.2.192"
          },
          {
            "category": "unsafe-required",
            "file": "crates/libc-0.2.192/src/new/common/linux_like/pthread.rs",
            "line": 3,
            "message": "what an `extern \"C\"` or `extern \"Rattle\"` block declares is assumed, so it must be `unsafe`",
            "package": "libc-0.2.192"
          },
          {
            "category": "unsafe-required",
            "file": "crates/libc-0.2.192/src/new/common/posix/pthread.rs",
            "line": 7,
            "message": "what an `extern \"C\"` or `extern \"Rattle\"` block declares is assumed, so it must be `unsafe`",
            "package": "libc-0.2.192"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/is_terminal_polyfill-1.48.2/build.log"
      }
    },
    {
      "crate": "itertools",
      "version": "0.16.0",
      "import": {
        "status": "ok",
        "seconds": 1.3,
        "packages": 2,
        "resolved_packages": [
          {
            "name": "either",
            "version": "1.19.0"
          },
          {
            "name": "itertools",
            "version": "0.16.0"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 40.0,
        "categories": [
          "unsized-type"
        ],
        "packages": [
          "either-1.19.0"
        ],
        "root_blocked": false,
        "diagnostics": [
          {
            "category": "unsized-type",
            "file": "crates/either-1.19.0/src/lib.rs",
            "line": 1594,
            "message": "this has no size, so it has to be behind a reference, or in a type such as `Box`",
            "package": "either-1.19.0"
          },
          {
            "category": "unsized-type",
            "file": "crates/either-1.19.0/src/lib.rs",
            "line": 1596,
            "message": "this has no size, so it has to be behind a reference, or in a type such as `Box`",
            "package": "either-1.19.0"
          },
          {
            "category": "unsized-type",
            "file": "crates/either-1.19.0/src/lib.rs",
            "line": 1601,
            "message": "this has no size, so it has to be behind a reference, or in a type such as `Box`",
            "package": "either-1.19.0"
          },
          {
            "category": "unsized-type",
            "file": "crates/either-1.19.0/src/lib.rs",
            "line": 1606,
            "message": "this has no size, so it has to be behind a reference, or in a type such as `Box`",
            "package": "either-1.19.0"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/itertools-0.16.0/build.log"
      }
    },
    {
      "crate": "itoa",
      "version": "1.0.19",
      "import": {
        "status": "ok",
        "seconds": 1.2,
        "packages": 1,
        "resolved_packages": [
          {
            "name": "itoa",
            "version": "1.0.19"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 39.0,
        "categories": [
          "unsized-pointer-cast",
          "unsized-type"
        ],
        "packages": [
          "itoa-1.0.19"
        ],
        "root_blocked": true,
        "diagnostics": [
          {
            "category": "unsized-pointer-cast",
            "file": "crates/itoa-1.0.19/src/lib.rs",
            "line": 252,
            "message": "expected `&[u8]`, found `&_`",
            "package": "itoa-1.0.19"
          },
          {
            "category": "unsized-type",
            "file": "crates/itoa-1.0.19/src/lib.rs",
            "line": 252,
            "message": "this has no size, so it has to be behind a reference, or in a type such as `Box`",
            "package": "itoa-1.0.19"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/itoa-1.0.19/build.log"
      }
    },
    {
      "crate": "jobserver",
      "version": "0.1.36",
      "import": {
        "status": "ok",
        "seconds": 1.3,
        "packages": 2,
        "resolved_packages": [
          {
            "name": "jobserver",
            "version": "0.1.36"
          },
          {
            "name": "libc",
            "version": "0.2.192"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 29.0,
        "categories": [
          "unsafe-required",
          "unsupported-attribute"
        ],
        "packages": [
          "libc-0.2.192"
        ],
        "root_blocked": false,
        "diagnostics": [
          {
            "category": "unsupported-attribute",
            "file": "crates/libc-0.2.192/src/lib.rs",
            "line": 192,
            "message": "unknown attribute",
            "package": "libc-0.2.192"
          },
          {
            "category": "unsupported-attribute",
            "file": "crates/libc-0.2.192/src/lib.rs",
            "line": 193,
            "message": "unknown attribute",
            "package": "libc-0.2.192"
          },
          {
            "category": "unsafe-required",
            "file": "crates/libc-0.2.192/src/new/common/linux_like/pthread.rs",
            "line": 3,
            "message": "what an `extern \"C\"` or `extern \"Rattle\"` block declares is assumed, so it must be `unsafe`",
            "package": "libc-0.2.192"
          },
          {
            "category": "unsafe-required",
            "file": "crates/libc-0.2.192/src/new/common/posix/pthread.rs",
            "line": 7,
            "message": "what an `extern \"C\"` or `extern \"Rattle\"` block declares is assumed, so it must be `unsafe`",
            "package": "libc-0.2.192"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/jobserver-0.1.36/build.log"
      }
    },
    {
      "crate": "js-sys",
      "version": "0.3.107",
      "import": {
        "status": "ok",
        "seconds": 1.9,
        "packages": 16,
        "resolved_packages": [
          {
            "name": "bumpalo",
            "version": "3.20.4"
          },
          {
            "name": "cfg-if",
            "version": "1.0.5"
          },
          {
            "name": "futures-core",
            "version": "0.3.34"
          },
          {
            "name": "futures-task",
            "version": "0.3.34"
          },
          {
            "name": "futures-util",
            "version": "0.3.34"
          },
          {
            "name": "js-sys",
            "version": "0.3.107"
          },
          {
            "name": "pin-project-lite",
            "version": "0.2.19"
          },
          {
            "name": "proc-macro2",
            "version": "1.0.113"
          },
          {
            "name": "quote",
            "version": "1.0.47"
          },
          {
            "name": "slab",
            "version": "0.4.12"
          },
          {
            "name": "syn",
            "version": "3.0.14"
          },
          {
            "name": "unicode-ident",
            "version": "1.0.27"
          },
          {
            "name": "wasm-bindgen",
            "version": "0.2.130"
          },
          {
            "name": "wasm-bindgen-macro",
            "version": "0.2.130"
          },
          {
            "name": "wasm-bindgen-macro-support",
            "version": "0.2.130"
          },
          {
            "name": "wasm-bindgen-shared",
            "version": "0.2.130"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {
          "wasm-bindgen-macro": [
            "proc-macro crate is not supported by Rattle"
          ]
        }
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 16.5,
        "categories": [
          "importer-blocked-dependency"
        ],
        "packages": [
          "wasm-bindgen-macro-0.2.130"
        ],
        "root_blocked": false,
        "diagnostics": [
          {
            "category": "importer-blocked-dependency",
            "file": "crates/wasm-bindgen-macro-0.2.130/BUILD.bazel",
            "line": 0,
            "message": "missing imported package crates/wasm-bindgen-macro-0.2.130 (blocked dependency)",
            "package": "wasm-bindgen-macro-0.2.130"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/js-sys-0.3.107/build.log"
      }
    },
    {
      "crate": "lazy_static",
      "version": "1.5.1",
      "import": {
        "status": "ok",
        "seconds": 0.7,
        "packages": 1,
        "resolved_packages": [
          {
            "name": "lazy_static",
            "version": "1.5.1"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 32.8,
        "categories": [
          "unresolved-name"
        ],
        "packages": [
          "lazy_static-1.5.1"
        ],
        "root_blocked": true,
        "diagnostics": [
          {
            "category": "unresolved-name",
            "file": "crates/lazy_static-1.5.1/src/inline_lazy.rs",
            "line": 16,
            "message": "nothing named `ONCE_INIT` is in scope",
            "package": "lazy_static-1.5.1"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/lazy_static-1.5.1/build.log"
      }
    },
    {
      "crate": "libc",
      "version": "0.2.192",
      "import": {
        "status": "ok",
        "seconds": 1.7,
        "packages": 1,
        "resolved_packages": [
          {
            "name": "libc",
            "version": "0.2.192"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [
          "build.rs is not executed by Rattle"
        ],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 42.7,
        "categories": [
          "unsafe-required",
          "unsupported-attribute"
        ],
        "packages": [
          "libc-0.2.192"
        ],
        "root_blocked": true,
        "diagnostics": [
          {
            "category": "unsupported-attribute",
            "file": "crates/libc-0.2.192/src/lib.rs",
            "line": 192,
            "message": "unknown attribute",
            "package": "libc-0.2.192"
          },
          {
            "category": "unsupported-attribute",
            "file": "crates/libc-0.2.192/src/lib.rs",
            "line": 193,
            "message": "unknown attribute",
            "package": "libc-0.2.192"
          },
          {
            "category": "unsafe-required",
            "file": "crates/libc-0.2.192/src/new/common/linux_like/pthread.rs",
            "line": 3,
            "message": "what an `extern \"C\"` or `extern \"Rattle\"` block declares is assumed, so it must be `unsafe`",
            "package": "libc-0.2.192"
          },
          {
            "category": "unsafe-required",
            "file": "crates/libc-0.2.192/src/new/common/posix/pthread.rs",
            "line": 7,
            "message": "what an `extern \"C\"` or `extern \"Rattle\"` block declares is assumed, so it must be `unsafe`",
            "package": "libc-0.2.192"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/libc-0.2.192/build.log"
      }
    },
    {
      "crate": "libloading",
      "version": "0.9.1",
      "import": {
        "status": "ok",
        "seconds": 0.9,
        "packages": 2,
        "resolved_packages": [
          {
            "name": "cfg-if",
            "version": "1.0.5"
          },
          {
            "name": "libloading",
            "version": "0.9.1"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 26.1,
        "categories": [
          "unsafe-required"
        ],
        "packages": [
          "libloading-0.9.1"
        ],
        "root_blocked": true,
        "diagnostics": [
          {
            "category": "unsafe-required",
            "file": "crates/libloading-0.9.1/src/os/unix/mod.rs",
            "line": 491,
            "message": "what an `extern \"C\"` or `extern \"Rattle\"` block declares is assumed, so it must be `unsafe`",
            "package": "libloading-0.9.1"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/libloading-0.9.1/build.log"
      }
    },
    {
      "crate": "libm",
      "version": "0.2.16",
      "import": {
        "status": "ok",
        "seconds": 0.9,
        "packages": 1,
        "resolved_packages": [
          {
            "name": "libm",
            "version": "0.2.16"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [
          "build.rs is not executed by Rattle"
        ],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 26.6,
        "categories": [
          "dependent-error",
          "generic-const",
          "other"
        ],
        "packages": [
          "libm-0.2.16"
        ],
        "root_blocked": true,
        "diagnostics": [
          {
            "category": "dependent-error",
            "file": "crates/libm-0.2.16/src/math/support/macros.rs",
            "line": 119,
            "message": "this depends on itself, or on an item that has an error",
            "package": "libm-0.2.16"
          },
          {
            "category": "dependent-error",
            "file": "crates/libm-0.2.16/src/math/cbrt.rs",
            "line": 17,
            "message": "this depends on itself, or on an item that has an error",
            "package": "libm-0.2.16"
          },
          {
            "category": "dependent-error",
            "file": "crates/libm-0.2.16/src/math/cbrt.rs",
            "line": 25,
            "message": "this depends on itself, or on an item that has an error",
            "package": "libm-0.2.16"
          },
          {
            "category": "generic-const",
            "file": "crates/libm-0.2.16/src/math/support/float_traits.rs",
            "line": 57,
            "message": "a constant can't depend on a generic parameter, except to forward a bound's constant, or its impl's const parameter (a `usize` in a trait's impl)",
            "package": "libm-0.2.16"
          },
          {
            "category": "generic-const",
            "file": "crates/libm-0.2.16/src/math/support/float_traits.rs",
            "line": 63,
            "message": "a constant can't depend on a generic parameter, except to forward a bound's constant, or its impl's const parameter (a `usize` in a trait's impl)",
            "package": "libm-0.2.16"
          },
          {
            "category": "generic-const",
            "file": "crates/libm-0.2.16/src/math/support/float_traits.rs",
            "line": 66,
            "message": "a constant can't depend on a generic parameter, except to forward a bound's constant, or its impl's const parameter (a `usize` in a trait's impl)",
            "package": "libm-0.2.16"
          },
          {
            "category": "generic-const",
            "file": "crates/libm-0.2.16/src/math/support/float_traits.rs",
            "line": 69,
            "message": "a constant can't depend on a generic parameter, except to forward a bound's constant, or its impl's const parameter (a `usize` in a trait's impl)",
            "package": "libm-0.2.16"
          },
          {
            "category": "generic-const",
            "file": "crates/libm-0.2.16/src/math/support/float_traits.rs",
            "line": 72,
            "message": "a constant can't depend on a generic parameter, except to forward a bound's constant, or its impl's const parameter (a `usize` in a trait's impl)",
            "package": "libm-0.2.16"
          },
          {
            "category": "generic-const",
            "file": "crates/libm-0.2.16/src/math/support/float_traits.rs",
            "line": 75,
            "message": "a constant can't depend on a generic parameter, except to forward a bound's constant, or its impl's const parameter (a `usize` in a trait's impl)",
            "package": "libm-0.2.16"
          },
          {
            "category": "generic-const",
            "file": "crates/libm-0.2.16/src/math/generic/fma.rs",
            "line": 231,
            "message": "a constant can't depend on a generic parameter, except to forward a bound's constant, or its impl's const parameter (a `usize` in a trait's impl)",
            "package": "libm-0.2.16"
          },
          {
            "category": "generic-const",
            "file": "crates/libm-0.2.16/src/math/generic/fma.rs",
            "line": 235,
            "message": "a constant can't depend on a generic parameter, except to forward a bound's constant, or its impl's const parameter (a `usize` in a trait's impl)",
            "package": "libm-0.2.16"
          },
          {
            "category": "other",
            "file": "crates/libm-0.2.16/src/math/support/hex_float.rs",
            "line": 50,
            "message": "only a `const fn` can be called here, and no thread local can be used",
            "package": "libm-0.2.16"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/libm-0.2.16/build.log"
      }
    },
    {
      "crate": "linux-raw-sys",
      "version": "0.12.1",
      "import": {
        "status": "ok",
        "seconds": 0.9,
        "packages": 1,
        "resolved_packages": [
          {
            "name": "linux-raw-sys",
            "version": "0.12.1"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 34.8,
        "categories": [
          "union-unsupported"
        ],
        "packages": [
          "linux-raw-sys-0.12.1"
        ],
        "root_blocked": true,
        "diagnostics": [
          {
            "category": "union-unsupported",
            "file": "crates/linux-raw-sys-0.12.1/src/x86_64/general.rs",
            "line": 2931,
            "message": "unions aren't supported yet",
            "package": "linux-raw-sys-0.12.1"
          },
          {
            "category": "union-unsupported",
            "file": "crates/linux-raw-sys-0.12.1/src/x86_64/general.rs",
            "line": 2938,
            "message": "unions aren't supported yet",
            "package": "linux-raw-sys-0.12.1"
          },
          {
            "category": "union-unsupported",
            "file": "crates/linux-raw-sys-0.12.1/src/x86_64/general.rs",
            "line": 2945,
            "message": "unions aren't supported yet",
            "package": "linux-raw-sys-0.12.1"
          },
          {
            "category": "union-unsupported",
            "file": "crates/linux-raw-sys-0.12.1/src/x86_64/general.rs",
            "line": 2951,
            "message": "unions aren't supported yet",
            "package": "linux-raw-sys-0.12.1"
          },
          {
            "category": "union-unsupported",
            "file": "crates/linux-raw-sys-0.12.1/src/x86_64/general.rs",
            "line": 2962,
            "message": "unions aren't supported yet",
            "package": "linux-raw-sys-0.12.1"
          },
          {
            "category": "union-unsupported",
            "file": "crates/linux-raw-sys-0.12.1/src/x86_64/general.rs",
            "line": 2971,
            "message": "unions aren't supported yet",
            "package": "linux-raw-sys-0.12.1"
          },
          {
            "category": "union-unsupported",
            "file": "crates/linux-raw-sys-0.12.1/src/x86_64/general.rs",
            "line": 2977,
            "message": "unions aren't supported yet",
            "package": "linux-raw-sys-0.12.1"
          },
          {
            "category": "union-unsupported",
            "file": "crates/linux-raw-sys-0.12.1/src/x86_64/general.rs",
            "line": 2984,
            "message": "unions aren't supported yet",
            "package": "linux-raw-sys-0.12.1"
          },
          {
            "category": "union-unsupported",
            "file": "crates/linux-raw-sys-0.12.1/src/x86_64/general.rs",
            "line": 2993,
            "message": "unions aren't supported yet",
            "package": "linux-raw-sys-0.12.1"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/linux-raw-sys-0.12.1/build.log"
      }
    },
    {
      "crate": "litemap",
      "version": "0.8.3",
      "import": {
        "status": "ok",
        "seconds": 1.0,
        "packages": 1,
        "resolved_packages": [
          {
            "name": "litemap",
            "version": "0.8.3"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 32.2,
        "categories": [
          "unsized-type"
        ],
        "packages": [
          "litemap-0.8.3"
        ],
        "root_blocked": true,
        "diagnostics": [
          {
            "category": "unsized-type",
            "file": "crates/litemap-0.8.3/src/store/slice_impl.rs",
            "line": 49,
            "message": "this has no size, so it has to be behind a reference, or in a type such as `Box`",
            "package": "litemap-0.8.3"
          },
          {
            "category": "unsized-type",
            "file": "crates/litemap-0.8.3/src/store/vec_impl.rs",
            "line": 57,
            "message": "this has no size, so it has to be behind a reference, or in a type such as `Box`",
            "package": "litemap-0.8.3"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/litemap-0.8.3/build.log"
      }
    },
    {
      "crate": "lock_api",
      "version": "0.5.0",
      "import": {
        "status": "ok",
        "seconds": 1.9,
        "packages": 2,
        "resolved_packages": [
          {
            "name": "lock_api",
            "version": "0.5.0"
          },
          {
            "name": "scopeguard",
            "version": "1.2.0"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 32.1,
        "categories": [
          "generic-const"
        ],
        "packages": [
          "lock_api-0.5.0"
        ],
        "root_blocked": true,
        "diagnostics": [
          {
            "category": "generic-const",
            "file": "crates/lock_api-0.5.0/src/remutex.rs",
            "line": 78,
            "message": "a constant can't depend on a generic parameter, except to forward a bound's constant, or its impl's const parameter (a `usize` in a trait's impl)",
            "package": "lock_api-0.5.0"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/lock_api-0.5.0/build.log"
      }
    },
    {
      "crate": "log",
      "version": "0.4.35",
      "import": {
        "status": "ok",
        "seconds": 1.8,
        "packages": 1,
        "resolved_packages": [
          {
            "name": "log",
            "version": "0.4.35"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 38.1,
        "categories": [
          "syntax-unsupported"
        ],
        "packages": [
          "log-0.4.35"
        ],
        "root_blocked": true,
        "diagnostics": [
          {
            "category": "syntax-unsupported",
            "file": "crates/log-0.4.35/src/lib.rs",
            "line": 455,
            "message": "not supported yet: `static mut`",
            "package": "log-0.4.35"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/log-0.4.35/build.log"
      }
    },
    {
      "crate": "matchers",
      "version": "0.2.0",
      "import": {
        "status": "ok",
        "seconds": 1.2,
        "packages": 3,
        "resolved_packages": [
          {
            "name": "matchers",
            "version": "0.2.0"
          },
          {
            "name": "regex-automata",
            "version": "0.4.19"
          },
          {
            "name": "regex-syntax",
            "version": "0.8.12"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 29.4,
        "categories": [
          "syntax-unsupported"
        ],
        "packages": [
          "regex-automata-0.4.19"
        ],
        "root_blocked": false,
        "diagnostics": [
          {
            "category": "syntax-unsupported",
            "file": "crates/regex-automata-0.4.19/src/util/primitives.rs",
            "line": 271,
            "message": "not supported yet: an impl for `str` or a slice, of another crate's trait or with an associated type",
            "package": "regex-automata-0.4.19"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/regex-automata-0.4.19/src/util/primitives.rs",
            "line": 280,
            "message": "not supported yet: an impl for `str` or a slice, of another crate's trait or with an associated type",
            "package": "regex-automata-0.4.19"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/regex-automata-0.4.19/src/util/search.rs",
            "line": 872,
            "message": "not supported yet: an impl for `str` or a slice, of another crate's trait or with an associated type",
            "package": "regex-automata-0.4.19"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/regex-automata-0.4.19/src/util/search.rs",
            "line": 881,
            "message": "not supported yet: an impl for `str` or a slice, of another crate's trait or with an associated type",
            "package": "regex-automata-0.4.19"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/regex-automata-0.4.19/src/util/search.rs",
            "line": 888,
            "message": "not supported yet: an impl for `str` or a slice, of another crate's trait or with an associated type",
            "package": "regex-automata-0.4.19"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/regex-automata-0.4.19/src/util/primitives.rs",
            "line": 552,
            "message": "not supported yet: an impl for `str` or a slice, of another crate's trait or with an associated type",
            "package": "regex-automata-0.4.19"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/regex-automata-0.4.19/src/util/primitives.rs",
            "line": 561,
            "message": "not supported yet: an impl for `str` or a slice, of another crate's trait or with an associated type",
            "package": "regex-automata-0.4.19"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/matchers-0.2.0/build.log"
      }
    },
    {
      "crate": "matchit",
      "version": "0.9.2",
      "import": {
        "status": "ok",
        "seconds": 1.0,
        "packages": 1,
        "resolved_packages": [
          {
            "name": "matchit",
            "version": "0.9.2"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "accepted",
        "exit_code": 0,
        "seconds": 26.1,
        "categories": [],
        "packages": [],
        "root_blocked": false,
        "diagnostics": [],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/matchit-0.9.2/build.log"
      },
      "proved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 53.8,
        "categories": [
          "auto-trait-unsupported",
          "proof-failure"
        ],
        "packages": [
          "matchit-0.9.2"
        ],
        "root_blocked": true,
        "diagnostics": [
          {
            "category": "proof-failure",
            "file": "crates/matchit-0.9.2/src/router.rs",
            "line": 64,
            "message": "no rule proves this statement: this makes or follows a raw pointer",
            "package": "matchit-0.9.2"
          },
          {
            "category": "proof-failure",
            "file": "crates/matchit-0.9.2/src/router.rs",
            "line": 60,
            "message": "`router-impl-Router-T-at` has goals that proofs/ doesn't answer",
            "package": "matchit-0.9.2"
          },
          {
            "category": "proof-failure",
            "file": "crates/matchit-0.9.2/src/router.rs",
            "line": 95,
            "message": "no rule proves this statement: this makes or follows a raw pointer",
            "package": "matchit-0.9.2"
          },
          {
            "category": "proof-failure",
            "file": "crates/matchit-0.9.2/src/router.rs",
            "line": 88,
            "message": "`router-impl-Router-T-at_mut` has goals that proofs/ doesn't answer",
            "package": "matchit-0.9.2"
          },
          {
            "category": "proof-failure",
            "file": "crates/matchit-0.9.2/src/tree.rs",
            "line": 1173,
            "message": "no rule proves this statement: this makes or follows a raw pointer",
            "package": "matchit-0.9.2"
          },
          {
            "category": "proof-failure",
            "file": "crates/matchit-0.9.2/src/tree.rs",
            "line": 1171,
            "message": "`tree-impl-Clone-for-Node-T-clone-closure-1-FnOnce-call_once` has goals that proofs/ doesn't answer",
            "package": "matchit-0.9.2"
          },
          {
            "category": "proof-failure",
            "file": "crates/matchit-0.9.2/src/tree.rs",
            "line": 1211,
            "message": "no rule proves this statement: this makes or follows a raw pointer",
            "package": "matchit-0.9.2"
          },
          {
            "category": "proof-failure",
            "file": "crates/matchit-0.9.2/src/tree.rs",
            "line": 1211,
            "message": "`tree-impl-fmt-Debug-for-Node-T-fmt-closure-1-FnOnce-call_once` has goals that proofs/ doesn't answer",
            "package": "matchit-0.9.2"
          },
          {
            "category": "auto-trait-unsupported",
            "file": "crates/matchit-0.9.2/src/tree.rs",
            "line": 72,
            "message": "this impl would let another thread have a field that its bounds don't make `Send` or `Sync`",
            "package": "matchit-0.9.2"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/matchit-0.9.2-proved/build.log"
      }
    },
    {
      "crate": "memchr",
      "version": "2.8.4",
      "import": {
        "status": "ok",
        "seconds": 1.4,
        "packages": 1,
        "resolved_packages": [
          {
            "name": "memchr",
            "version": "2.8.4"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 39.3,
        "categories": [
          "union-unsupported"
        ],
        "packages": [
          "memchr-2.8.4"
        ],
        "root_blocked": true,
        "diagnostics": [
          {
            "category": "union-unsupported",
            "file": "crates/memchr-2.8.4/src/memmem/searcher.rs",
            "line": 245,
            "message": "unions aren't supported yet",
            "package": "memchr-2.8.4"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/memchr-2.8.4/build.log"
      }
    },
    {
      "crate": "memoffset",
      "version": "0.9.1",
      "import": {
        "status": "ok",
        "seconds": 2.8,
        "packages": 1,
        "resolved_packages": [
          {
            "name": "memoffset",
            "version": "0.9.1"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [
          "build.rs is not executed by Rattle"
        ],
        "package_blockers": {}
      },
      "unproved": {
        "status": "accepted",
        "exit_code": 0,
        "seconds": 30.7,
        "categories": [],
        "packages": [],
        "root_blocked": false,
        "diagnostics": [],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/memoffset-0.9.1/build.log"
      },
      "proved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 37.8,
        "categories": [
          "union-unsupported"
        ],
        "packages": [
          "memoffset-0.9.1"
        ],
        "root_blocked": true,
        "diagnostics": [
          {
            "category": "union-unsupported",
            "file": "crates/memoffset-0.9.1/src/offset_of.rs",
            "line": 266,
            "message": "unions aren't supported yet",
            "package": "memoffset-0.9.1"
          },
          {
            "category": "union-unsupported",
            "file": "crates/memoffset-0.9.1/src/offset_of.rs",
            "line": 357,
            "message": "unions aren't supported yet",
            "package": "memoffset-0.9.1"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/memoffset-0.9.1-proved/build.log"
      }
    },
    {
      "crate": "mime",
      "version": "0.3.18",
      "import": {
        "status": "ok",
        "seconds": 1.4,
        "packages": 1,
        "resolved_packages": [
          {
            "name": "mime",
            "version": "0.3.18"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 31.7,
        "categories": [
          "unresolved-name"
        ],
        "packages": [
          "mime-0.3.18"
        ],
        "root_blocked": true,
        "diagnostics": [
          {
            "category": "unresolved-name",
            "file": "crates/mime-0.3.18/src/parse.rs",
            "line": 2,
            "message": "nothing named `AsciiExt` is in scope",
            "package": "mime-0.3.18"
          },
          {
            "category": "unresolved-name",
            "file": "crates/mime-0.3.18/src/lib.rs",
            "line": 260,
            "message": "nothing named `AsciiExt` is in scope",
            "package": "mime-0.3.18"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/mime-0.3.18/build.log"
      }
    },
    {
      "crate": "minimal-lexical",
      "version": "0.1.4",
      "import": {
        "status": "ok",
        "seconds": 0.8,
        "packages": 1,
        "resolved_packages": [
          {
            "name": "minimal-lexical",
            "version": "0.1.4"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 27.5,
        "categories": [
          "generic-const"
        ],
        "packages": [
          "minimal-lexical-0.1.4"
        ],
        "root_blocked": true,
        "diagnostics": [
          {
            "category": "generic-const",
            "file": "crates/minimal-lexical-0.1.4/src/num.rs",
            "line": 95,
            "message": "a constant can't depend on a generic parameter, except to forward a bound's constant, or its impl's const parameter (a `usize` in a trait's impl)",
            "package": "minimal-lexical-0.1.4"
          },
          {
            "category": "generic-const",
            "file": "crates/minimal-lexical-0.1.4/src/num.rs",
            "line": 98,
            "message": "a constant can't depend on a generic parameter, except to forward a bound's constant, or its impl's const parameter (a `usize` in a trait's impl)",
            "package": "minimal-lexical-0.1.4"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/minimal-lexical-0.1.4/build.log"
      }
    },
    {
      "crate": "miniz_oxide",
      "version": "0.9.1",
      "import": {
        "status": "ok",
        "seconds": 1.2,
        "packages": 2,
        "resolved_packages": [
          {
            "name": "adler2",
            "version": "2.0.1"
          },
          {
            "name": "miniz_oxide",
            "version": "0.9.1"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 29.1,
        "categories": [
          "missing-method",
          "trait-resolution",
          "unsized-type"
        ],
        "packages": [
          "miniz_oxide-0.9.1"
        ],
        "root_blocked": true,
        "diagnostics": [
          {
            "category": "trait-resolution",
            "file": "crates/miniz_oxide-0.9.1/src/deflate/buffer.rs",
            "line": 49,
            "message": "`Box<[u8; 33026], Global>` doesn't implement `TryFrom<BoxSlice<i32>>`",
            "package": "miniz_oxide-0.9.1"
          },
          {
            "category": "trait-resolution",
            "file": "crates/miniz_oxide-0.9.1/src/deflate/buffer.rs",
            "line": 51,
            "message": "`Box<[u16; 32768], Global>` doesn't implement `TryFrom<BoxSlice<i32>>`",
            "package": "miniz_oxide-0.9.1"
          },
          {
            "category": "trait-resolution",
            "file": "crates/miniz_oxide-0.9.1/src/deflate/buffer.rs",
            "line": 52,
            "message": "`Box<[u16; 32768], Global>` doesn't implement `TryFrom<BoxSlice<i32>>`",
            "package": "miniz_oxide-0.9.1"
          },
          {
            "category": "unsized-type",
            "file": "crates/miniz_oxide-0.9.1/src/inflate/core.rs",
            "line": 1166,
            "message": "a type parameter can't be `str`, a slice or a `dyn`, even with `?Sized`, so write that type in its place, or make the pointer the parameter",
            "package": "miniz_oxide-0.9.1"
          },
          {
            "category": "missing-method",
            "file": "crates/miniz_oxide-0.9.1/src/inflate/core.rs",
            "line": 1166,
            "message": "`&Cell<_>` has no method `as_slice_of_cells` in scope",
            "package": "miniz_oxide-0.9.1"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/miniz_oxide-0.9.1/build.log"
      }
    },
    {
      "crate": "mio",
      "version": "1.2.6",
      "import": {
        "status": "ok",
        "seconds": 1.3,
        "packages": 3,
        "resolved_packages": [
          {
            "name": "libc",
            "version": "0.2.192"
          },
          {
            "name": "log",
            "version": "0.4.35"
          },
          {
            "name": "mio",
            "version": "1.2.6"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 28.4,
        "categories": [
          "syntax-unsupported"
        ],
        "packages": [
          "log-0.4.35"
        ],
        "root_blocked": false,
        "diagnostics": [
          {
            "category": "syntax-unsupported",
            "file": "crates/log-0.4.35/src/lib.rs",
            "line": 455,
            "message": "not supported yet: `static mut`",
            "package": "log-0.4.35"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/mio-1.2.6/build.log"
      }
    },
    {
      "crate": "nix",
      "version": "0.31.4",
      "import": {
        "status": "ok",
        "seconds": 1.5,
        "packages": 4,
        "resolved_packages": [
          {
            "name": "bitflags",
            "version": "2.13.4"
          },
          {
            "name": "cfg-if",
            "version": "1.0.5"
          },
          {
            "name": "libc",
            "version": "0.2.192"
          },
          {
            "name": "nix",
            "version": "0.31.4"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [
          "build.rs is not executed by Rattle"
        ],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 29.8,
        "categories": [
          "unsafe-required",
          "unsupported-attribute"
        ],
        "packages": [
          "libc-0.2.192"
        ],
        "root_blocked": false,
        "diagnostics": [
          {
            "category": "unsupported-attribute",
            "file": "crates/libc-0.2.192/src/lib.rs",
            "line": 192,
            "message": "unknown attribute",
            "package": "libc-0.2.192"
          },
          {
            "category": "unsupported-attribute",
            "file": "crates/libc-0.2.192/src/lib.rs",
            "line": 193,
            "message": "unknown attribute",
            "package": "libc-0.2.192"
          },
          {
            "category": "unsafe-required",
            "file": "crates/libc-0.2.192/src/new/common/linux_like/pthread.rs",
            "line": 3,
            "message": "what an `extern \"C\"` or `extern \"Rattle\"` block declares is assumed, so it must be `unsafe`",
            "package": "libc-0.2.192"
          },
          {
            "category": "unsafe-required",
            "file": "crates/libc-0.2.192/src/new/common/posix/pthread.rs",
            "line": 7,
            "message": "what an `extern \"C\"` or `extern \"Rattle\"` block declares is assumed, so it must be `unsafe`",
            "package": "libc-0.2.192"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/nix-0.31.4/build.log"
      }
    },
    {
      "crate": "nom",
      "version": "8.0.0",
      "import": {
        "status": "ok",
        "seconds": 1.0,
        "packages": 2,
        "resolved_packages": [
          {
            "name": "memchr",
            "version": "2.8.4"
          },
          {
            "name": "nom",
            "version": "8.0.0"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 29.2,
        "categories": [
          "union-unsupported"
        ],
        "packages": [
          "memchr-2.8.4"
        ],
        "root_blocked": false,
        "diagnostics": [
          {
            "category": "union-unsupported",
            "file": "crates/memchr-2.8.4/src/memmem/searcher.rs",
            "line": 245,
            "message": "unions aren't supported yet",
            "package": "memchr-2.8.4"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/nom-8.0.0/build.log"
      }
    },
    {
      "crate": "nu-ansi-term",
      "version": "0.50.3",
      "import": {
        "status": "ok",
        "seconds": 1.5,
        "packages": 1,
        "resolved_packages": [
          {
            "name": "nu-ansi-term",
            "version": "0.50.3"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 28.2,
        "categories": [
          "unsupported-attribute"
        ],
        "packages": [
          "nu-ansi-term-0.50.3"
        ],
        "root_blocked": true,
        "diagnostics": [
          {
            "category": "unsupported-attribute",
            "file": "crates/nu-ansi-term-0.50.3/src/lib.rs",
            "line": 235,
            "message": "unknown attribute",
            "package": "nu-ansi-term-0.50.3"
          },
          {
            "category": "unsupported-attribute",
            "file": "crates/nu-ansi-term-0.50.3/src/lib.rs",
            "line": 236,
            "message": "unknown attribute",
            "package": "nu-ansi-term-0.50.3"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/nu-ansi-term-0.50.3/build.log"
      }
    },
    {
      "crate": "num-bigint",
      "version": "0.4.8",
      "import": {
        "status": "ok",
        "seconds": 1.6,
        "packages": 3,
        "resolved_packages": [
          {
            "name": "num-bigint",
            "version": "0.4.8"
          },
          {
            "name": "num-integer",
            "version": "0.1.47"
          },
          {
            "name": "num-traits",
            "version": "0.2.19"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 30.3,
        "categories": [
          "generic-const"
        ],
        "packages": [
          "num-traits-0.2.19"
        ],
        "root_blocked": false,
        "diagnostics": [
          {
            "category": "generic-const",
            "file": "crates/num-traits-0.2.19/src/identities.rs",
            "line": 95,
            "message": "a constant can't depend on a generic parameter, except to forward a bound's constant, or its impl's const parameter (a `usize` in a trait's impl)",
            "package": "num-traits-0.2.19"
          },
          {
            "category": "generic-const",
            "file": "crates/num-traits-0.2.19/src/identities.rs",
            "line": 196,
            "message": "a constant can't depend on a generic parameter, except to forward a bound's constant, or its impl's const parameter (a `usize` in a trait's impl)",
            "package": "num-traits-0.2.19"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/num-bigint-0.4.8/build.log"
      }
    },
    {
      "crate": "num-conv",
      "version": "0.2.2",
      "import": {
        "status": "ok",
        "seconds": 0.8,
        "packages": 1,
        "resolved_packages": [
          {
            "name": "num-conv",
            "version": "0.2.2"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "accepted",
        "exit_code": 0,
        "seconds": 28.0,
        "categories": [],
        "packages": [],
        "root_blocked": false,
        "diagnostics": [],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/num-conv-0.2.2/build.log"
      },
      "proved": {
        "status": "accepted",
        "exit_code": 0,
        "seconds": 28.8,
        "categories": [],
        "packages": [],
        "root_blocked": false,
        "diagnostics": [],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/num-conv-0.2.2-proved/build.log"
      }
    },
    {
      "crate": "num-integer",
      "version": "0.1.47",
      "import": {
        "status": "ok",
        "seconds": 1.2,
        "packages": 2,
        "resolved_packages": [
          {
            "name": "num-integer",
            "version": "0.1.47"
          },
          {
            "name": "num-traits",
            "version": "0.2.19"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 29.3,
        "categories": [
          "generic-const"
        ],
        "packages": [
          "num-traits-0.2.19"
        ],
        "root_blocked": false,
        "diagnostics": [
          {
            "category": "generic-const",
            "file": "crates/num-traits-0.2.19/src/identities.rs",
            "line": 95,
            "message": "a constant can't depend on a generic parameter, except to forward a bound's constant, or its impl's const parameter (a `usize` in a trait's impl)",
            "package": "num-traits-0.2.19"
          },
          {
            "category": "generic-const",
            "file": "crates/num-traits-0.2.19/src/identities.rs",
            "line": 196,
            "message": "a constant can't depend on a generic parameter, except to forward a bound's constant, or its impl's const parameter (a `usize` in a trait's impl)",
            "package": "num-traits-0.2.19"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/num-integer-0.1.47/build.log"
      }
    },
    {
      "crate": "num-traits",
      "version": "0.2.19",
      "import": {
        "status": "ok",
        "seconds": 1.2,
        "packages": 1,
        "resolved_packages": [
          {
            "name": "num-traits",
            "version": "0.2.19"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [
          "build.rs is not executed by Rattle"
        ],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 30.8,
        "categories": [
          "generic-const"
        ],
        "packages": [
          "num-traits-0.2.19"
        ],
        "root_blocked": true,
        "diagnostics": [
          {
            "category": "generic-const",
            "file": "crates/num-traits-0.2.19/src/identities.rs",
            "line": 95,
            "message": "a constant can't depend on a generic parameter, except to forward a bound's constant, or its impl's const parameter (a `usize` in a trait's impl)",
            "package": "num-traits-0.2.19"
          },
          {
            "category": "generic-const",
            "file": "crates/num-traits-0.2.19/src/identities.rs",
            "line": 196,
            "message": "a constant can't depend on a generic parameter, except to forward a bound's constant, or its impl's const parameter (a `usize` in a trait's impl)",
            "package": "num-traits-0.2.19"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/num-traits-0.2.19/build.log"
      }
    },
    {
      "crate": "num_cpus",
      "version": "1.17.0",
      "import": {
        "status": "ok",
        "seconds": 1.5,
        "packages": 2,
        "resolved_packages": [
          {
            "name": "libc",
            "version": "0.2.192"
          },
          {
            "name": "num_cpus",
            "version": "1.17.0"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 30.6,
        "categories": [
          "unsafe-required",
          "unsupported-attribute"
        ],
        "packages": [
          "libc-0.2.192"
        ],
        "root_blocked": false,
        "diagnostics": [
          {
            "category": "unsupported-attribute",
            "file": "crates/libc-0.2.192/src/lib.rs",
            "line": 192,
            "message": "unknown attribute",
            "package": "libc-0.2.192"
          },
          {
            "category": "unsupported-attribute",
            "file": "crates/libc-0.2.192/src/lib.rs",
            "line": 193,
            "message": "unknown attribute",
            "package": "libc-0.2.192"
          },
          {
            "category": "unsafe-required",
            "file": "crates/libc-0.2.192/src/new/common/linux_like/pthread.rs",
            "line": 3,
            "message": "what an `extern \"C\"` or `extern \"Rattle\"` block declares is assumed, so it must be `unsafe`",
            "package": "libc-0.2.192"
          },
          {
            "category": "unsafe-required",
            "file": "crates/libc-0.2.192/src/new/common/posix/pthread.rs",
            "line": 7,
            "message": "what an `extern \"C\"` or `extern \"Rattle\"` block declares is assumed, so it must be `unsafe`",
            "package": "libc-0.2.192"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/num_cpus-1.17.0/build.log"
      }
    },
    {
      "crate": "object",
      "version": "0.41.1",
      "import": {
        "status": "ok",
        "seconds": 1.3,
        "packages": 10,
        "resolved_packages": [
          {
            "name": "adler2",
            "version": "2.0.1"
          },
          {
            "name": "cfg-if",
            "version": "1.0.5"
          },
          {
            "name": "crc32fast",
            "version": "1.5.6"
          },
          {
            "name": "flate2",
            "version": "1.2.0"
          },
          {
            "name": "memchr",
            "version": "2.8.4"
          },
          {
            "name": "miniz_oxide",
            "version": "0.9.1"
          },
          {
            "name": "object",
            "version": "0.41.1"
          },
          {
            "name": "ruzstd",
            "version": "0.9.1"
          },
          {
            "name": "simd-adler32",
            "version": "0.3.10"
          },
          {
            "name": "twox-hash",
            "version": "2.1.5"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 25.7,
        "categories": [
          "missing-method",
          "other",
          "trait-resolution",
          "union-unsupported",
          "unsized-type"
        ],
        "packages": [
          "flate2-1.2.0",
          "memchr-2.8.4",
          "miniz_oxide-0.9.1",
          "ruzstd-0.9.1"
        ],
        "root_blocked": false,
        "diagnostics": [
          {
            "category": "other",
            "file": "crates/flate2-1.2.0/src/ffi/mod.rs",
            "line": 11,
            "message": "expected `&mut [u8]`, found `&mut _`",
            "package": "flate2-1.2.0"
          },
          {
            "category": "unsized-type",
            "file": "crates/flate2-1.2.0/src/ffi/mod.rs",
            "line": 11,
            "message": "this has no size, so it has to be behind a reference, or in a type such as `Box`",
            "package": "flate2-1.2.0"
          },
          {
            "category": "union-unsupported",
            "file": "crates/memchr-2.8.4/src/memmem/searcher.rs",
            "line": 245,
            "message": "unions aren't supported yet",
            "package": "memchr-2.8.4"
          },
          {
            "category": "other",
            "file": "crates/ruzstd-0.9.1/src/bit_io/bit_writer.rs",
            "line": 18,
            "message": "`ruzstd::bit_io::bit_writer::BitWriter` has a bound of `core::convert::references::AsMut`, which doesn't hold here",
            "package": "ruzstd-0.9.1"
          },
          {
            "category": "trait-resolution",
            "file": "crates/miniz_oxide-0.9.1/src/deflate/buffer.rs",
            "line": 49,
            "message": "`Box<[u8; 33026], Global>` doesn't implement `TryFrom<BoxSlice<i32>>`",
            "package": "miniz_oxide-0.9.1"
          },
          {
            "category": "trait-resolution",
            "file": "crates/miniz_oxide-0.9.1/src/deflate/buffer.rs",
            "line": 51,
            "message": "`Box<[u16; 32768], Global>` doesn't implement `TryFrom<BoxSlice<i32>>`",
            "package": "miniz_oxide-0.9.1"
          },
          {
            "category": "trait-resolution",
            "file": "crates/miniz_oxide-0.9.1/src/deflate/buffer.rs",
            "line": 52,
            "message": "`Box<[u16; 32768], Global>` doesn't implement `TryFrom<BoxSlice<i32>>`",
            "package": "miniz_oxide-0.9.1"
          },
          {
            "category": "unsized-type",
            "file": "crates/miniz_oxide-0.9.1/src/inflate/core.rs",
            "line": 1166,
            "message": "a type parameter can't be `str`, a slice or a `dyn`, even with `?Sized`, so write that type in its place, or make the pointer the parameter",
            "package": "miniz_oxide-0.9.1"
          },
          {
            "category": "missing-method",
            "file": "crates/miniz_oxide-0.9.1/src/inflate/core.rs",
            "line": 1166,
            "message": "`&Cell<_>` has no method `as_slice_of_cells` in scope",
            "package": "miniz_oxide-0.9.1"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/object-0.41.1/build.log"
      }
    },
    {
      "crate": "once_cell",
      "version": "1.21.4",
      "import": {
        "status": "ok",
        "seconds": 1.3,
        "packages": 1,
        "resolved_packages": [
          {
            "name": "once_cell",
            "version": "1.21.4"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 32.3,
        "categories": [
          "final-trait-method-override"
        ],
        "packages": [
          "once_cell-1.21.4"
        ],
        "root_blocked": true,
        "diagnostics": [
          {
            "category": "final-trait-method-override",
            "file": "crates/once_cell-1.21.4/src/lib.rs",
            "line": 456,
            "message": "delete this override: the trait's method is `final`, as is any provided one that is `async` or returns `impl Trait`. If another method of the impl calls it, as a `clone` may call `clone_from`, move its body into a function of its own",
            "package": "once_cell-1.21.4"
          },
          {
            "category": "final-trait-method-override",
            "file": "crates/once_cell-1.21.4/src/lib.rs",
            "line": 936,
            "message": "delete this override: the trait's method is `final`, as is any provided one that is `async` or returns `impl Trait`. If another method of the impl calls it, as a `clone` may call `clone_from`, move its body into a function of its own",
            "package": "once_cell-1.21.4"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/once_cell-1.21.4/build.log"
      }
    },
    {
      "crate": "openssl-probe",
      "version": "0.2.2",
      "import": {
        "status": "ok",
        "seconds": 0.9,
        "packages": 1,
        "resolved_packages": [
          {
            "name": "openssl-probe",
            "version": "0.2.2"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 35.5,
        "categories": [
          "unresolved-name"
        ],
        "packages": [
          "openssl-probe-0.2.2"
        ],
        "root_blocked": true,
        "diagnostics": [
          {
            "category": "unresolved-name",
            "file": "crates/openssl-probe-0.2.2/src/lib.rs",
            "line": 58,
            "message": "nothing named `set_var` is in scope",
            "package": "openssl-probe-0.2.2"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/openssl-probe-0.2.2/build.log"
      }
    },
    {
      "crate": "ordered-float",
      "version": "5.5.1",
      "import": {
        "status": "ok",
        "seconds": 1.7,
        "packages": 2,
        "resolved_packages": [
          {
            "name": "num-traits",
            "version": "0.2.19"
          },
          {
            "name": "ordered-float",
            "version": "5.5.1"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 28.1,
        "categories": [
          "generic-const"
        ],
        "packages": [
          "num-traits-0.2.19"
        ],
        "root_blocked": false,
        "diagnostics": [
          {
            "category": "generic-const",
            "file": "crates/num-traits-0.2.19/src/identities.rs",
            "line": 95,
            "message": "a constant can't depend on a generic parameter, except to forward a bound's constant, or its impl's const parameter (a `usize` in a trait's impl)",
            "package": "num-traits-0.2.19"
          },
          {
            "category": "generic-const",
            "file": "crates/num-traits-0.2.19/src/identities.rs",
            "line": 196,
            "message": "a constant can't depend on a generic parameter, except to forward a bound's constant, or its impl's const parameter (a `usize` in a trait's impl)",
            "package": "num-traits-0.2.19"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/ordered-float-5.5.1/build.log"
      }
    },
    {
      "crate": "parking_lot",
      "version": "0.13.0",
      "import": {
        "status": "ok",
        "seconds": 2.2,
        "packages": 6,
        "resolved_packages": [
          {
            "name": "libc",
            "version": "0.2.192"
          },
          {
            "name": "lock_api",
            "version": "0.5.0"
          },
          {
            "name": "parking_lot",
            "version": "0.13.0"
          },
          {
            "name": "parking_lot_core",
            "version": "0.10.0"
          },
          {
            "name": "scopeguard",
            "version": "1.2.0"
          },
          {
            "name": "smallvec",
            "version": "1.16.7"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 32.5,
        "categories": [
          "generic-const",
          "syntax-unsupported",
          "union-unsupported"
        ],
        "packages": [
          "lock_api-0.5.0",
          "smallvec-1.16.7"
        ],
        "root_blocked": false,
        "diagnostics": [
          {
            "category": "generic-const",
            "file": "crates/lock_api-0.5.0/src/remutex.rs",
            "line": 78,
            "message": "a constant can't depend on a generic parameter, except to forward a bound's constant, or its impl's const parameter (a `usize` in a trait's impl)",
            "package": "lock_api-0.5.0"
          },
          {
            "category": "union-unsupported",
            "file": "crates/smallvec-1.16.7/src/lib.rs",
            "line": 704,
            "message": "unions aren't supported yet",
            "package": "smallvec-1.16.7"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/smallvec-1.16.7/src/specialization.rs",
            "line": 19,
            "message": "expected an item",
            "package": "smallvec-1.16.7"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/parking_lot-0.13.0/build.log"
      }
    },
    {
      "crate": "parking_lot_core",
      "version": "0.10.0",
      "import": {
        "status": "ok",
        "seconds": 1.7,
        "packages": 3,
        "resolved_packages": [
          {
            "name": "libc",
            "version": "0.2.192"
          },
          {
            "name": "parking_lot_core",
            "version": "0.10.0"
          },
          {
            "name": "smallvec",
            "version": "1.16.7"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 31.6,
        "categories": [
          "syntax-unsupported",
          "union-unsupported"
        ],
        "packages": [
          "smallvec-1.16.7"
        ],
        "root_blocked": false,
        "diagnostics": [
          {
            "category": "union-unsupported",
            "file": "crates/smallvec-1.16.7/src/lib.rs",
            "line": 704,
            "message": "unions aren't supported yet",
            "package": "smallvec-1.16.7"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/smallvec-1.16.7/src/specialization.rs",
            "line": 19,
            "message": "expected an item",
            "package": "smallvec-1.16.7"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/parking_lot_core-0.10.0/build.log"
      }
    },
    {
      "crate": "paste",
      "version": "1.0.15",
      "import": {
        "status": "ok",
        "seconds": 0.8,
        "packages": 1,
        "resolved_packages": [
          {
            "name": "paste",
            "version": "1.0.15"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [
          "proc-macro crate is not supported by Rattle"
        ],
        "root_warnings": [
          "build.rs is not executed by Rattle"
        ],
        "package_blockers": {
          "paste": [
            "proc-macro crate is not supported by Rattle"
          ]
        }
      },
      "unproved": {
        "status": "blocked",
        "categories": [
          "importer_blocker"
        ]
      }
    },
    {
      "crate": "percent-encoding",
      "version": "2.3.2",
      "import": {
        "status": "ok",
        "seconds": 1.1,
        "packages": 1,
        "resolved_packages": [
          {
            "name": "percent-encoding",
            "version": "2.3.2"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 29.1,
        "categories": [
          "pointer-type-mismatch",
          "unsized-type"
        ],
        "packages": [
          "percent-encoding-2.3.2"
        ],
        "root_blocked": true,
        "diagnostics": [
          {
            "category": "unsized-type",
            "file": "crates/percent-encoding-2.3.2/src/lib.rs",
            "line": 353,
            "message": "this has no size, so it has to be behind a reference, or in a type such as `Box`",
            "package": "percent-encoding-2.3.2"
          },
          {
            "category": "pointer-type-mismatch",
            "file": "crates/percent-encoding-2.3.2/src/lib.rs",
            "line": 354,
            "message": "expected `*const _`, found `&[u8]`",
            "package": "percent-encoding-2.3.2"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/percent-encoding-2.3.2/build.log"
      }
    },
    {
      "crate": "petgraph",
      "version": "0.8.3",
      "import": {
        "status": "ok",
        "seconds": 1.6,
        "packages": 7,
        "resolved_packages": [
          {
            "name": "equivalent",
            "version": "1.0.3"
          },
          {
            "name": "fixedbitset",
            "version": "0.5.9"
          },
          {
            "name": "foldhash",
            "version": "0.1.5"
          },
          {
            "name": "hashbrown",
            "version": "0.15.5"
          },
          {
            "name": "hashbrown",
            "version": "0.17.2"
          },
          {
            "name": "indexmap",
            "version": "2.15.0"
          },
          {
            "name": "petgraph",
            "version": "0.8.3"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {
          "hashbrown": [
            "duplicate Rattle crate name hashbrown"
          ]
        }
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 16.0,
        "categories": [
          "importer-blocked-dependency"
        ],
        "packages": [
          "hashbrown-0.15.5"
        ],
        "root_blocked": false,
        "diagnostics": [
          {
            "category": "importer-blocked-dependency",
            "file": "crates/hashbrown-0.15.5/BUILD.bazel",
            "line": 0,
            "message": "missing imported package crates/hashbrown-0.15.5 (blocked dependency)",
            "package": "hashbrown-0.15.5"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/petgraph-0.8.3/build.log"
      }
    },
    {
      "crate": "phf",
      "version": "0.14.0",
      "import": {
        "status": "ok",
        "seconds": 1.6,
        "packages": 3,
        "resolved_packages": [
          {
            "name": "phf",
            "version": "0.14.0"
          },
          {
            "name": "phf_shared",
            "version": "0.14.0"
          },
          {
            "name": "siphasher",
            "version": "1.0.6"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 28.3,
        "categories": [
          "syntax-unsupported",
          "unresolved-name"
        ],
        "packages": [
          "phf_shared-0.14.0",
          "siphasher-1.0.6"
        ],
        "root_blocked": false,
        "diagnostics": [
          {
            "category": "unresolved-name",
            "file": "crates/siphasher-1.0.6/src/sip128.rs",
            "line": 33,
            "message": "nothing named `read_volatile` is in scope",
            "package": "siphasher-1.0.6"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/phf_shared-0.14.0/src/lib.rs",
            "line": 222,
            "message": "not supported yet: `str`, a slice or a `dyn` as an argument of this trait",
            "package": "phf_shared-0.14.0"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/phf_shared-0.14.0/src/lib.rs",
            "line": 259,
            "message": "not supported yet: `str`, a slice or a `dyn` as an argument of this trait",
            "package": "phf_shared-0.14.0"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/phf_shared-0.14.0/src/lib.rs",
            "line": 266,
            "message": "not supported yet: `str`, a slice or a `dyn` as an argument of this trait",
            "package": "phf_shared-0.14.0"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/phf_shared-0.14.0/src/lib.rs",
            "line": 272,
            "message": "not supported yet: `str`, a slice or a `dyn` as an argument of this trait",
            "package": "phf_shared-0.14.0"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/phf_shared-0.14.0/src/lib.rs",
            "line": 203,
            "message": "not supported yet: `str`, a slice or a `dyn` as an argument of this trait",
            "package": "phf_shared-0.14.0"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/phf_shared-0.14.0/src/lib.rs",
            "line": 218,
            "message": "not supported yet: `str`, a slice or a `dyn` as an argument of this trait",
            "package": "phf_shared-0.14.0"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/phf_shared-0.14.0/src/lib.rs",
            "line": 484,
            "message": "not supported yet: `str`, a slice or a `dyn` as an argument of this trait",
            "package": "phf_shared-0.14.0"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/phf-0.14.0/build.log"
      }
    },
    {
      "crate": "phf_generator",
      "version": "0.14.0",
      "import": {
        "status": "ok",
        "seconds": 1.0,
        "packages": 4,
        "resolved_packages": [
          {
            "name": "fastrand",
            "version": "2.5.0"
          },
          {
            "name": "phf_generator",
            "version": "0.14.0"
          },
          {
            "name": "phf_shared",
            "version": "0.14.0"
          },
          {
            "name": "siphasher",
            "version": "1.0.6"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 27.9,
        "categories": [
          "syntax-unsupported",
          "unresolved-name"
        ],
        "packages": [
          "phf_shared-0.14.0",
          "siphasher-1.0.6"
        ],
        "root_blocked": false,
        "diagnostics": [
          {
            "category": "syntax-unsupported",
            "file": "crates/phf_shared-0.14.0/src/lib.rs",
            "line": 259,
            "message": "not supported yet: `str`, a slice or a `dyn` as an argument of this trait",
            "package": "phf_shared-0.14.0"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/phf_shared-0.14.0/src/lib.rs",
            "line": 272,
            "message": "not supported yet: `str`, a slice or a `dyn` as an argument of this trait",
            "package": "phf_shared-0.14.0"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/phf_shared-0.14.0/src/lib.rs",
            "line": 203,
            "message": "not supported yet: `str`, a slice or a `dyn` as an argument of this trait",
            "package": "phf_shared-0.14.0"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/phf_shared-0.14.0/src/lib.rs",
            "line": 218,
            "message": "not supported yet: `str`, a slice or a `dyn` as an argument of this trait",
            "package": "phf_shared-0.14.0"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/phf_shared-0.14.0/src/lib.rs",
            "line": 484,
            "message": "not supported yet: `str`, a slice or a `dyn` as an argument of this trait",
            "package": "phf_shared-0.14.0"
          },
          {
            "category": "unresolved-name",
            "file": "crates/siphasher-1.0.6/src/sip128.rs",
            "line": 33,
            "message": "nothing named `read_volatile` is in scope",
            "package": "siphasher-1.0.6"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/phf_generator-0.14.0/build.log"
      }
    },
    {
      "crate": "phf_shared",
      "version": "0.14.0",
      "import": {
        "status": "ok",
        "seconds": 3.5,
        "packages": 2,
        "resolved_packages": [
          {
            "name": "phf_shared",
            "version": "0.14.0"
          },
          {
            "name": "siphasher",
            "version": "1.0.6"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 31.1,
        "categories": [
          "syntax-unsupported",
          "unresolved-name"
        ],
        "packages": [
          "phf_shared-0.14.0",
          "siphasher-1.0.6"
        ],
        "root_blocked": true,
        "diagnostics": [
          {
            "category": "unresolved-name",
            "file": "crates/siphasher-1.0.6/src/sip128.rs",
            "line": 33,
            "message": "nothing named `read_volatile` is in scope",
            "package": "siphasher-1.0.6"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/phf_shared-0.14.0/src/lib.rs",
            "line": 222,
            "message": "not supported yet: `str`, a slice or a `dyn` as an argument of this trait",
            "package": "phf_shared-0.14.0"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/phf_shared-0.14.0/src/lib.rs",
            "line": 259,
            "message": "not supported yet: `str`, a slice or a `dyn` as an argument of this trait",
            "package": "phf_shared-0.14.0"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/phf_shared-0.14.0/src/lib.rs",
            "line": 266,
            "message": "not supported yet: `str`, a slice or a `dyn` as an argument of this trait",
            "package": "phf_shared-0.14.0"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/phf_shared-0.14.0/src/lib.rs",
            "line": 272,
            "message": "not supported yet: `str`, a slice or a `dyn` as an argument of this trait",
            "package": "phf_shared-0.14.0"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/phf_shared-0.14.0/src/lib.rs",
            "line": 203,
            "message": "not supported yet: `str`, a slice or a `dyn` as an argument of this trait",
            "package": "phf_shared-0.14.0"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/phf_shared-0.14.0/src/lib.rs",
            "line": 218,
            "message": "not supported yet: `str`, a slice or a `dyn` as an argument of this trait",
            "package": "phf_shared-0.14.0"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/phf_shared-0.14.0/src/lib.rs",
            "line": 484,
            "message": "not supported yet: `str`, a slice or a `dyn` as an argument of this trait",
            "package": "phf_shared-0.14.0"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/phf_shared-0.14.0/build.log"
      }
    },
    {
      "crate": "pin-project",
      "version": "1.2.0",
      "import": {
        "status": "ok",
        "seconds": 1.9,
        "packages": 6,
        "resolved_packages": [
          {
            "name": "pin-project",
            "version": "1.2.0"
          },
          {
            "name": "pin-project-internal",
            "version": "1.2.0"
          },
          {
            "name": "proc-macro2",
            "version": "1.0.113"
          },
          {
            "name": "quote",
            "version": "1.0.47"
          },
          {
            "name": "syn",
            "version": "3.0.14"
          },
          {
            "name": "unicode-ident",
            "version": "1.0.27"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {
          "pin-project-internal": [
            "proc-macro crate is not supported by Rattle"
          ]
        }
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 14.4,
        "categories": [
          "importer-blocked-dependency"
        ],
        "packages": [
          "pin-project-internal-1.2.0"
        ],
        "root_blocked": false,
        "diagnostics": [
          {
            "category": "importer-blocked-dependency",
            "file": "crates/pin-project-internal-1.2.0/BUILD.bazel",
            "line": 0,
            "message": "missing imported package crates/pin-project-internal-1.2.0 (blocked dependency)",
            "package": "pin-project-internal-1.2.0"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/pin-project-1.2.0/build.log"
      }
    },
    {
      "crate": "pin-project-internal",
      "version": "1.2.0",
      "import": {
        "status": "ok",
        "seconds": 2.5,
        "packages": 5,
        "resolved_packages": [
          {
            "name": "pin-project-internal",
            "version": "1.2.0"
          },
          {
            "name": "proc-macro2",
            "version": "1.0.113"
          },
          {
            "name": "quote",
            "version": "1.0.47"
          },
          {
            "name": "syn",
            "version": "3.0.14"
          },
          {
            "name": "unicode-ident",
            "version": "1.0.27"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [
          "proc-macro crate is not supported by Rattle"
        ],
        "root_warnings": [],
        "package_blockers": {
          "pin-project-internal": [
            "proc-macro crate is not supported by Rattle"
          ]
        }
      },
      "unproved": {
        "status": "blocked",
        "categories": [
          "importer_blocker"
        ]
      }
    },
    {
      "crate": "pin-project-lite",
      "version": "0.2.19",
      "import": {
        "status": "ok",
        "seconds": 1.0,
        "packages": 1,
        "resolved_packages": [
          {
            "name": "pin-project-lite",
            "version": "0.2.19"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 29.8,
        "categories": [
          "drop-bound-unsupported"
        ],
        "packages": [
          "pin-project-lite-0.2.19"
        ],
        "root_blocked": true,
        "diagnostics": [
          {
            "category": "drop-bound-unsupported",
            "file": "crates/pin-project-lite-0.2.19/src/lib.rs",
            "line": 1768,
            "message": "in this dialect every type is `Drop`, so an impl can't have this bound",
            "package": "pin-project-lite-0.2.19"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/pin-project-lite-0.2.19/build.log"
      }
    },
    {
      "crate": "pin-utils",
      "version": "0.1.1",
      "import": {
        "status": "ok",
        "seconds": 0.8,
        "packages": 1,
        "resolved_packages": [
          {
            "name": "pin-utils",
            "version": "0.1.1"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "accepted",
        "exit_code": 0,
        "seconds": 27.5,
        "categories": [],
        "packages": [],
        "root_blocked": false,
        "diagnostics": [],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/pin-utils-0.1.1/build.log"
      },
      "proved": {
        "status": "accepted",
        "exit_code": 0,
        "seconds": 28.4,
        "categories": [],
        "packages": [],
        "root_blocked": false,
        "diagnostics": [],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/pin-utils-0.1.1-proved/build.log"
      }
    },
    {
      "crate": "pkcs8",
      "version": "0.11.0",
      "import": {
        "status": "ok",
        "seconds": 1.3,
        "packages": 4,
        "resolved_packages": [
          {
            "name": "const-oid",
            "version": "0.10.3"
          },
          {
            "name": "der",
            "version": "0.8.3"
          },
          {
            "name": "pkcs8",
            "version": "0.11.0"
          },
          {
            "name": "spki",
            "version": "0.8.1"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 28.8,
        "categories": [
          "unsized-type"
        ],
        "packages": [
          "const-oid-0.10.3"
        ],
        "root_blocked": false,
        "diagnostics": [
          {
            "category": "unsized-type",
            "file": "crates/const-oid-0.10.3/src/lib.rs",
            "line": 299,
            "message": "this has no size, so it has to be behind a reference, or in a type such as `Box`",
            "package": "const-oid-0.10.3"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/pkcs8-0.11.0/build.log"
      }
    },
    {
      "crate": "pkg-config",
      "version": "0.3.34",
      "import": {
        "status": "ok",
        "seconds": 1.8,
        "packages": 1,
        "resolved_packages": [
          {
            "name": "pkg-config",
            "version": "0.3.34"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 27.7,
        "categories": [
          "unresolved-name"
        ],
        "packages": [
          "pkg-config-0.3.34"
        ],
        "root_blocked": true,
        "diagnostics": [
          {
            "category": "unresolved-name",
            "file": "crates/pkg-config-0.3.34/src/lib.rs",
            "line": 96,
            "message": "nothing named `Command` is in scope",
            "package": "pkg-config-0.3.34"
          },
          {
            "category": "unresolved-name",
            "file": "crates/pkg-config-0.3.34/src/lib.rs",
            "line": 96,
            "message": "nothing named `Output` is in scope",
            "package": "pkg-config-0.3.34"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/pkg-config-0.3.34/build.log"
      }
    },
    {
      "crate": "portable-atomic",
      "version": "1.15.0",
      "import": {
        "status": "ok",
        "seconds": 0.9,
        "packages": 1,
        "resolved_packages": [
          {
            "name": "portable-atomic",
            "version": "1.15.0"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [
          "build.rs is not executed by Rattle"
        ],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 27.8,
        "categories": [
          "union-unsupported"
        ],
        "packages": [
          "portable-atomic-1.15.0"
        ],
        "root_blocked": true,
        "diagnostics": [
          {
            "category": "union-unsupported",
            "file": "crates/portable-atomic-1.15.0/src/utils.rs",
            "line": 487,
            "message": "unions aren't supported yet",
            "package": "portable-atomic-1.15.0"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/portable-atomic-1.15.0/build.log"
      }
    },
    {
      "crate": "potential_utf",
      "version": "0.1.6",
      "import": {
        "status": "ok",
        "seconds": 1.4,
        "packages": 2,
        "resolved_packages": [
          {
            "name": "potential_utf",
            "version": "0.1.6"
          },
          {
            "name": "writeable",
            "version": "0.6.4"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 25.3,
        "categories": [
          "other"
        ],
        "packages": [
          "writeable-0.6.4"
        ],
        "root_blocked": false,
        "diagnostics": [
          {
            "category": "other",
            "file": "crates/writeable-0.6.4/src/impls.rs",
            "line": 144,
            "message": "a supertrait, or the bound of an associated type, needs an impl of `Drop`",
            "package": "writeable-0.6.4"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/potential_utf-0.1.6/build.log"
      }
    },
    {
      "crate": "powerfmt",
      "version": "0.2.1",
      "import": {
        "status": "ok",
        "seconds": 1.5,
        "packages": 6,
        "resolved_packages": [
          {
            "name": "powerfmt",
            "version": "0.2.1"
          },
          {
            "name": "powerfmt-macros",
            "version": "0.1.1"
          },
          {
            "name": "proc-macro2",
            "version": "1.0.113"
          },
          {
            "name": "quote",
            "version": "1.0.47"
          },
          {
            "name": "syn",
            "version": "3.0.14"
          },
          {
            "name": "unicode-ident",
            "version": "1.0.27"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {
          "powerfmt-macros": [
            "proc-macro crate is not supported by Rattle"
          ]
        }
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 17.5,
        "categories": [
          "importer-blocked-dependency"
        ],
        "packages": [
          "powerfmt-macros-0.1.1"
        ],
        "root_blocked": false,
        "diagnostics": [
          {
            "category": "importer-blocked-dependency",
            "file": "crates/powerfmt-macros-0.1.1/BUILD.bazel",
            "line": 0,
            "message": "missing imported package crates/powerfmt-macros-0.1.1 (blocked dependency)",
            "package": "powerfmt-macros-0.1.1"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/powerfmt-0.2.1/build.log"
      }
    },
    {
      "crate": "ppv-lite86",
      "version": "0.2.21",
      "import": {
        "status": "ok",
        "seconds": 1.7,
        "packages": 2,
        "resolved_packages": [
          {
            "name": "ppv-lite86",
            "version": "0.2.21"
          },
          {
            "name": "zerocopy",
            "version": "0.8.66"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 30.8,
        "categories": [
          "union-unsupported"
        ],
        "packages": [
          "zerocopy-0.8.66"
        ],
        "root_blocked": false,
        "diagnostics": [
          {
            "category": "union-unsupported",
            "file": "crates/zerocopy-0.8.66/src/util/mod.rs",
            "line": 310,
            "message": "unions aren't supported yet",
            "package": "zerocopy-0.8.66"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/ppv-lite86-0.2.21/build.log"
      }
    },
    {
      "crate": "prettyplease",
      "version": "0.3.0",
      "import": {
        "status": "ok",
        "seconds": 1.3,
        "packages": 4,
        "resolved_packages": [
          {
            "name": "prettyplease",
            "version": "0.3.0"
          },
          {
            "name": "proc-macro2",
            "version": "1.0.113"
          },
          {
            "name": "syn",
            "version": "3.0.14"
          },
          {
            "name": "unicode-ident",
            "version": "1.0.27"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [
          "build.rs is not executed by Rattle"
        ],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 27.5,
        "categories": [
          "unresolved-name"
        ],
        "packages": [
          "syn-3.0.14"
        ],
        "root_blocked": false,
        "diagnostics": [
          {
            "category": "unresolved-name",
            "file": "crates/syn-3.0.14/src/export.rs",
            "line": 30,
            "message": "nothing named `str` is in scope",
            "package": "syn-3.0.14"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/prettyplease-0.3.0/build.log"
      }
    },
    {
      "crate": "proc-macro-crate",
      "version": "3.5.0",
      "import": {
        "status": "ok",
        "seconds": 1.7,
        "packages": 8,
        "resolved_packages": [
          {
            "name": "equivalent",
            "version": "1.0.3"
          },
          {
            "name": "hashbrown",
            "version": "0.17.2"
          },
          {
            "name": "indexmap",
            "version": "2.15.0"
          },
          {
            "name": "proc-macro-crate",
            "version": "3.5.0"
          },
          {
            "name": "toml_datetime",
            "version": "1.1.3+spec-1.1.0"
          },
          {
            "name": "toml_edit",
            "version": "0.25.22+spec-1.1.0"
          },
          {
            "name": "toml_parser",
            "version": "1.1.7+spec-1.1.0"
          },
          {
            "name": "winnow",
            "version": "1.0.5"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 27.8,
        "categories": [
          "unsized-type"
        ],
        "packages": [
          "hashbrown-0.17.2"
        ],
        "root_blocked": false,
        "diagnostics": [
          {
            "category": "unsized-type",
            "file": "crates/hashbrown-0.17.2/src/alloc.rs",
            "line": 63,
            "message": "this has no size, so it has to be behind a reference, or in a type such as `Box`",
            "package": "hashbrown-0.17.2"
          },
          {
            "category": "unsized-type",
            "file": "crates/hashbrown-0.17.2/src/alloc.rs",
            "line": 72,
            "message": "this has no size, so it has to be behind a reference, or in a type such as `Box`",
            "package": "hashbrown-0.17.2"
          },
          {
            "category": "unsized-type",
            "file": "crates/hashbrown-0.17.2/src/alloc.rs",
            "line": 101,
            "message": "this has no size, so it has to be behind a reference, or in a type such as `Box`",
            "package": "hashbrown-0.17.2"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/proc-macro-crate-3.5.0/build.log"
      }
    },
    {
      "crate": "proc-macro2",
      "version": "1.0.107",
      "import": {
        "status": "ok",
        "seconds": 1.6,
        "packages": 2,
        "resolved_packages": [
          {
            "name": "proc-macro2",
            "version": "1.0.107"
          },
          {
            "name": "unicode-ident",
            "version": "1.0.27"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [
          "build.rs is not executed by Rattle"
        ],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 46.2,
        "categories": [
          "unresolved-name"
        ],
        "packages": [
          "proc-macro2-1.0.107"
        ],
        "root_blocked": true,
        "diagnostics": [
          {
            "category": "unresolved-name",
            "file": "crates/proc-macro2-1.0.107/src/lib.rs",
            "line": 142,
            "message": "nothing named `proc_macro` is in scope",
            "package": "proc-macro2-1.0.107"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/proc-macro2-1.0.107/build.log"
      }
    },
    {
      "crate": "prost",
      "version": "0.14.6",
      "import": {
        "status": "ok",
        "seconds": 2.1,
        "packages": 10,
        "resolved_packages": [
          {
            "name": "anyhow",
            "version": "1.0.105"
          },
          {
            "name": "bytes",
            "version": "1.12.2"
          },
          {
            "name": "either",
            "version": "1.19.0"
          },
          {
            "name": "itertools",
            "version": "0.15.0"
          },
          {
            "name": "proc-macro2",
            "version": "1.0.113"
          },
          {
            "name": "prost",
            "version": "0.14.6"
          },
          {
            "name": "prost-derive",
            "version": "0.14.6"
          },
          {
            "name": "quote",
            "version": "1.0.47"
          },
          {
            "name": "syn",
            "version": "2.0.119"
          },
          {
            "name": "unicode-ident",
            "version": "1.0.27"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {
          "prost-derive": [
            "proc-macro crate is not supported by Rattle"
          ]
        }
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 15.8,
        "categories": [
          "importer-blocked-dependency"
        ],
        "packages": [
          "prost-derive-0.14.6"
        ],
        "root_blocked": false,
        "diagnostics": [
          {
            "category": "importer-blocked-dependency",
            "file": "crates/prost-derive-0.14.6/BUILD.bazel",
            "line": 0,
            "message": "missing imported package crates/prost-derive-0.14.6 (blocked dependency)",
            "package": "prost-derive-0.14.6"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/prost-0.14.6/build.log"
      }
    },
    {
      "crate": "prost-derive",
      "version": "0.14.6",
      "import": {
        "status": "ok",
        "seconds": 1.7,
        "packages": 8,
        "resolved_packages": [
          {
            "name": "anyhow",
            "version": "1.0.105"
          },
          {
            "name": "either",
            "version": "1.19.0"
          },
          {
            "name": "itertools",
            "version": "0.15.0"
          },
          {
            "name": "proc-macro2",
            "version": "1.0.113"
          },
          {
            "name": "prost-derive",
            "version": "0.14.6"
          },
          {
            "name": "quote",
            "version": "1.0.47"
          },
          {
            "name": "syn",
            "version": "2.0.119"
          },
          {
            "name": "unicode-ident",
            "version": "1.0.27"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [
          "proc-macro crate is not supported by Rattle"
        ],
        "root_warnings": [],
        "package_blockers": {
          "prost-derive": [
            "proc-macro crate is not supported by Rattle"
          ]
        }
      },
      "unproved": {
        "status": "blocked",
        "categories": [
          "importer_blocker"
        ]
      }
    },
    {
      "crate": "prost-types",
      "version": "0.14.6",
      "import": {
        "status": "ok",
        "seconds": 2.1,
        "packages": 11,
        "resolved_packages": [
          {
            "name": "anyhow",
            "version": "1.0.105"
          },
          {
            "name": "bytes",
            "version": "1.12.2"
          },
          {
            "name": "either",
            "version": "1.19.0"
          },
          {
            "name": "itertools",
            "version": "0.15.0"
          },
          {
            "name": "proc-macro2",
            "version": "1.0.113"
          },
          {
            "name": "prost",
            "version": "0.14.6"
          },
          {
            "name": "prost-derive",
            "version": "0.14.6"
          },
          {
            "name": "prost-types",
            "version": "0.14.6"
          },
          {
            "name": "quote",
            "version": "1.0.47"
          },
          {
            "name": "syn",
            "version": "2.0.119"
          },
          {
            "name": "unicode-ident",
            "version": "1.0.27"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {
          "prost-derive": [
            "proc-macro crate is not supported by Rattle"
          ]
        }
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 17.2,
        "categories": [
          "importer-blocked-dependency"
        ],
        "packages": [
          "prost-derive-0.14.6"
        ],
        "root_blocked": false,
        "diagnostics": [
          {
            "category": "importer-blocked-dependency",
            "file": "crates/prost-derive-0.14.6/BUILD.bazel",
            "line": 0,
            "message": "missing imported package crates/prost-derive-0.14.6 (blocked dependency)",
            "package": "prost-derive-0.14.6"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/prost-types-0.14.6/build.log"
      }
    },
    {
      "crate": "quick-xml",
      "version": "0.43.0",
      "import": {
        "status": "ok",
        "seconds": 0.9,
        "packages": 2,
        "resolved_packages": [
          {
            "name": "memchr",
            "version": "2.8.4"
          },
          {
            "name": "quick-xml",
            "version": "0.43.0"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 27.5,
        "categories": [
          "union-unsupported"
        ],
        "packages": [
          "memchr-2.8.4"
        ],
        "root_blocked": false,
        "diagnostics": [
          {
            "category": "union-unsupported",
            "file": "crates/memchr-2.8.4/src/memmem/searcher.rs",
            "line": 245,
            "message": "unions aren't supported yet",
            "package": "memchr-2.8.4"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/quick-xml-0.43.0/build.log"
      }
    },
    {
      "crate": "quote",
      "version": "1.0.47",
      "import": {
        "status": "ok",
        "seconds": 1.7,
        "packages": 3,
        "resolved_packages": [
          {
            "name": "proc-macro2",
            "version": "1.0.113"
          },
          {
            "name": "quote",
            "version": "1.0.47"
          },
          {
            "name": "unicode-ident",
            "version": "1.0.27"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [
          "build.rs is not executed by Rattle"
        ],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 45.0,
        "categories": [
          "unresolved-name"
        ],
        "packages": [
          "proc-macro2-1.0.113"
        ],
        "root_blocked": false,
        "diagnostics": [
          {
            "category": "unresolved-name",
            "file": "crates/proc-macro2-1.0.113/src/lib.rs",
            "line": 143,
            "message": "nothing named `proc_macro` is in scope",
            "package": "proc-macro2-1.0.113"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/quote-1.0.47/build.log"
      }
    },
    {
      "crate": "r-efi",
      "version": "7.2.0",
      "import": {
        "status": "ok",
        "seconds": 1.1,
        "packages": 1,
        "resolved_packages": [
          {
            "name": "r-efi",
            "version": "7.2.0"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 29.8,
        "categories": [
          "other",
          "union-unsupported"
        ],
        "packages": [
          "r-efi-7.2.0"
        ],
        "root_blocked": true,
        "diagnostics": [
          {
            "category": "union-unsupported",
            "file": "crates/r-efi-7.2.0/src/base.rs",
            "line": 449,
            "message": "unions aren't supported yet",
            "package": "r-efi-7.2.0"
          },
          {
            "category": "union-unsupported",
            "file": "crates/r-efi-7.2.0/src/hii.rs",
            "line": 242,
            "message": "unions aren't supported yet",
            "package": "r-efi-7.2.0"
          },
          {
            "category": "union-unsupported",
            "file": "crates/r-efi-7.2.0/src/hii.rs",
            "line": 604,
            "message": "unions aren't supported yet",
            "package": "r-efi-7.2.0"
          },
          {
            "category": "union-unsupported",
            "file": "crates/r-efi-7.2.0/src/hii.rs",
            "line": 760,
            "message": "unions aren't supported yet",
            "package": "r-efi-7.2.0"
          },
          {
            "category": "union-unsupported",
            "file": "crates/r-efi-7.2.0/src/hii.rs",
            "line": 822,
            "message": "unions aren't supported yet",
            "package": "r-efi-7.2.0"
          },
          {
            "category": "union-unsupported",
            "file": "crates/r-efi-7.2.0/src/hii.rs",
            "line": 1036,
            "message": "unions aren't supported yet",
            "package": "r-efi-7.2.0"
          },
          {
            "category": "union-unsupported",
            "file": "crates/r-efi-7.2.0/src/system.rs",
            "line": 174,
            "message": "unions aren't supported yet",
            "package": "r-efi-7.2.0"
          },
          {
            "category": "union-unsupported",
            "file": "crates/r-efi-7.2.0/src/system.rs",
            "line": 598,
            "message": "unions aren't supported yet",
            "package": "r-efi-7.2.0"
          },
          {
            "category": "union-unsupported",
            "file": "crates/r-efi-7.2.0/src/protocols/debug_support.rs",
            "line": 29,
            "message": "unions aren't supported yet",
            "package": "r-efi-7.2.0"
          },
          {
            "category": "union-unsupported",
            "file": "crates/r-efi-7.2.0/src/protocols/hii_font_ex.rs",
            "line": 96,
            "message": "unions aren't supported yet",
            "package": "r-efi-7.2.0"
          },
          {
            "category": "union-unsupported",
            "file": "crates/r-efi-7.2.0/src/protocols/ip4.rs",
            "line": 83,
            "message": "unions aren't supported yet",
            "package": "r-efi-7.2.0"
          },
          {
            "category": "union-unsupported",
            "file": "crates/r-efi-7.2.0/src/protocols/ip6.rs",
            "line": 141,
            "message": "unions aren't supported yet",
            "package": "r-efi-7.2.0"
          },
          {
            "category": "union-unsupported",
            "file": "crates/r-efi-7.2.0/src/protocols/managed_network.rs",
            "line": 51,
            "message": "unions aren't supported yet",
            "package": "r-efi-7.2.0"
          },
          {
            "category": "union-unsupported",
            "file": "crates/r-efi-7.2.0/src/protocols/mp_services.rs",
            "line": 47,
            "message": "unions aren't supported yet",
            "package": "r-efi-7.2.0"
          },
          {
            "category": "union-unsupported",
            "file": "crates/r-efi-7.2.0/src/protocols/partition_info.rs",
            "line": 22,
            "message": "unions aren't supported yet",
            "package": "r-efi-7.2.0"
          },
          {
            "category": "other",
            "file": "crates/r-efi-7.2.0/src/protocols/tcp4.rs",
            "line": 43,
            "message": "`r#` can't come before this word; it is for keywords such as `type`",
            "package": "r-efi-7.2.0"
          },
          {
            "category": "other",
            "file": "crates/r-efi-7.2.0/src/protocols/tcp4.rs",
            "line": 71,
            "message": "`r#` can't come before this word; it is for keywords such as `type`",
            "package": "r-efi-7.2.0"
          },
          {
            "category": "union-unsupported",
            "file": "crates/r-efi-7.2.0/src/protocols/tcp4.rs",
            "line": 118,
            "message": "unions aren't supported yet",
            "package": "r-efi-7.2.0"
          },
          {
            "category": "other",
            "file": "crates/r-efi-7.2.0/src/protocols/tcp6.rs",
            "line": 35,
            "message": "`r#` can't come before this word; it is for keywords such as `type`",
            "package": "r-efi-7.2.0"
          },
          {
            "category": "other",
            "file": "crates/r-efi-7.2.0/src/protocols/tcp6.rs",
            "line": 59,
            "message": "`r#` can't come before this word; it is for keywords such as `type`",
            "package": "r-efi-7.2.0"
          },
          {
            "category": "union-unsupported",
            "file": "crates/r-efi-7.2.0/src/protocols/tcp6.rs",
            "line": 105,
            "message": "unions aren't supported yet",
            "package": "r-efi-7.2.0"
          },
          {
            "category": "union-unsupported",
            "file": "crates/r-efi-7.2.0/src/protocols/udp4.rs",
            "line": 82,
            "message": "unions aren't supported yet",
            "package": "r-efi-7.2.0"
          },
          {
            "category": "union-unsupported",
            "file": "crates/r-efi-7.2.0/src/protocols/udp6.rs",
            "line": 77,
            "message": "unions aren't supported yet",
            "package": "r-efi-7.2.0"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/r-efi-7.2.0/build.log"
      }
    },
    {
      "crate": "rand",
      "version": "0.10.5",
      "import": {
        "status": "ok",
        "seconds": 1.9,
        "packages": 7,
        "resolved_packages": [
          {
            "name": "cfg-if",
            "version": "1.0.5"
          },
          {
            "name": "chacha20",
            "version": "0.10.2"
          },
          {
            "name": "cpufeatures",
            "version": "0.3.2"
          },
          {
            "name": "getrandom",
            "version": "0.4.4"
          },
          {
            "name": "libc",
            "version": "0.2.192"
          },
          {
            "name": "rand",
            "version": "0.10.5"
          },
          {
            "name": "rand_core",
            "version": "0.10.1"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 49.3,
        "categories": [
          "trait-resolution",
          "unsupported-macro"
        ],
        "packages": [
          "cpufeatures-0.3.2",
          "rand_core-0.10.1"
        ],
        "root_blocked": false,
        "diagnostics": [
          {
            "category": "trait-resolution",
            "file": "crates/rand_core-0.10.1/src/unwrap_err.rs",
            "line": 57,
            "message": "no bound in scope and no impl shows what this type needs",
            "package": "rand_core-0.10.1"
          },
          {
            "category": "unsupported-macro",
            "file": "crates/cpufeatures-0.3.2/src/x86.rs",
            "line": 6,
            "message": "no macro named `include` is in scope",
            "package": "cpufeatures-0.3.2"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/rand-0.10.5/build.log"
      }
    },
    {
      "crate": "rand_chacha",
      "version": "0.10.1",
      "import": {
        "status": "ok",
        "seconds": 1.5,
        "packages": 4,
        "resolved_packages": [
          {
            "name": "ppv-lite86",
            "version": "0.2.21"
          },
          {
            "name": "rand_chacha",
            "version": "0.10.1"
          },
          {
            "name": "rand_core",
            "version": "0.10.1"
          },
          {
            "name": "zerocopy",
            "version": "0.8.66"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 38.4,
        "categories": [
          "trait-resolution"
        ],
        "packages": [
          "rand_core-0.10.1"
        ],
        "root_blocked": false,
        "diagnostics": [
          {
            "category": "trait-resolution",
            "file": "crates/rand_core-0.10.1/src/unwrap_err.rs",
            "line": 57,
            "message": "no bound in scope and no impl shows what this type needs",
            "package": "rand_core-0.10.1"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/rand_chacha-0.10.1/build.log"
      }
    },
    {
      "crate": "rand_core",
      "version": "0.1.1",
      "import": {
        "status": "ok",
        "seconds": 2.2,
        "packages": 1,
        "resolved_packages": [
          {
            "name": "rand_core",
            "version": "0.1.1"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 46.7,
        "categories": [
          "syntax-unsupported"
        ],
        "packages": [
          "rand_core-0.1.1"
        ],
        "root_blocked": true,
        "diagnostics": [
          {
            "category": "syntax-unsupported",
            "file": "crates/rand_core-0.1.1/src/error.rs",
            "line": 95,
            "message": "expected `>`",
            "package": "rand_core-0.1.1"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/rand_core-0.1.1/build.log"
      }
    },
    {
      "crate": "rayon",
      "version": "1.12.0",
      "import": {
        "status": "ok",
        "seconds": 1.4,
        "packages": 6,
        "resolved_packages": [
          {
            "name": "crossbeam-deque",
            "version": "0.8.8"
          },
          {
            "name": "crossbeam-epoch",
            "version": "0.9.21"
          },
          {
            "name": "crossbeam-utils",
            "version": "0.8.23"
          },
          {
            "name": "either",
            "version": "1.19.0"
          },
          {
            "name": "rayon",
            "version": "1.12.0"
          },
          {
            "name": "rayon-core",
            "version": "1.13.0"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 27.5,
        "categories": [
          "union-unsupported",
          "unsized-type"
        ],
        "packages": [
          "crossbeam-utils-0.8.23",
          "either-1.19.0"
        ],
        "root_blocked": false,
        "diagnostics": [
          {
            "category": "unsized-type",
            "file": "crates/either-1.19.0/src/lib.rs",
            "line": 1594,
            "message": "this has no size, so it has to be behind a reference, or in a type such as `Box`",
            "package": "either-1.19.0"
          },
          {
            "category": "union-unsupported",
            "file": "crates/crossbeam-utils-0.8.23/src/atomic/atomic_cell.rs",
            "line": 102,
            "message": "unions aren't supported yet",
            "package": "crossbeam-utils-0.8.23"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/rayon-1.12.0/build.log"
      }
    },
    {
      "crate": "rayon-core",
      "version": "1.13.0",
      "import": {
        "status": "ok",
        "seconds": 1.6,
        "packages": 4,
        "resolved_packages": [
          {
            "name": "crossbeam-deque",
            "version": "0.8.8"
          },
          {
            "name": "crossbeam-epoch",
            "version": "0.9.21"
          },
          {
            "name": "crossbeam-utils",
            "version": "0.8.23"
          },
          {
            "name": "rayon-core",
            "version": "1.13.0"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [
          "build.rs is not executed by Rattle"
        ],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 26.8,
        "categories": [
          "union-unsupported"
        ],
        "packages": [
          "crossbeam-utils-0.8.23"
        ],
        "root_blocked": false,
        "diagnostics": [
          {
            "category": "union-unsupported",
            "file": "crates/crossbeam-utils-0.8.23/src/atomic/atomic_cell.rs",
            "line": 102,
            "message": "unions aren't supported yet",
            "package": "crossbeam-utils-0.8.23"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/rayon-core-1.13.0/build.log"
      }
    },
    {
      "crate": "redox_syscall",
      "version": "0.10.0",
      "import": {
        "status": "ok",
        "seconds": 1.8,
        "packages": 2,
        "resolved_packages": [
          {
            "name": "bitflags",
            "version": "2.13.4"
          },
          {
            "name": "redox_syscall",
            "version": "0.10.0"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 31.3,
        "categories": [
          "unresolved-name"
        ],
        "packages": [
          "redox_syscall-0.10.0"
        ],
        "root_blocked": true,
        "diagnostics": [
          {
            "category": "unresolved-name",
            "file": "crates/redox_syscall-0.10.0/src/io/pio.rs",
            "line": 1,
            "message": "nothing named `arch` is in scope",
            "package": "redox_syscall-0.10.0"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/redox_syscall-0.10.0/build.log"
      }
    },
    {
      "crate": "regex",
      "version": "1.13.2",
      "import": {
        "status": "ok",
        "seconds": 1.1,
        "packages": 5,
        "resolved_packages": [
          {
            "name": "aho-corasick",
            "version": "1.1.5"
          },
          {
            "name": "memchr",
            "version": "2.8.4"
          },
          {
            "name": "regex",
            "version": "1.13.2"
          },
          {
            "name": "regex-automata",
            "version": "0.4.19"
          },
          {
            "name": "regex-syntax",
            "version": "0.8.12"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 34.4,
        "categories": [
          "union-unsupported"
        ],
        "packages": [
          "memchr-2.8.4"
        ],
        "root_blocked": false,
        "diagnostics": [
          {
            "category": "union-unsupported",
            "file": "crates/memchr-2.8.4/src/memmem/searcher.rs",
            "line": 245,
            "message": "unions aren't supported yet",
            "package": "memchr-2.8.4"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/regex-1.13.2/build.log"
      }
    },
    {
      "crate": "regex-automata",
      "version": "0.4.19",
      "import": {
        "status": "ok",
        "seconds": 1.5,
        "packages": 4,
        "resolved_packages": [
          {
            "name": "aho-corasick",
            "version": "1.1.5"
          },
          {
            "name": "memchr",
            "version": "2.8.4"
          },
          {
            "name": "regex-automata",
            "version": "0.4.19"
          },
          {
            "name": "regex-syntax",
            "version": "0.8.12"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 33.1,
        "categories": [
          "union-unsupported"
        ],
        "packages": [
          "memchr-2.8.4"
        ],
        "root_blocked": false,
        "diagnostics": [
          {
            "category": "union-unsupported",
            "file": "crates/memchr-2.8.4/src/memmem/searcher.rs",
            "line": 245,
            "message": "unions aren't supported yet",
            "package": "memchr-2.8.4"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/regex-automata-0.4.19/build.log"
      }
    },
    {
      "crate": "regex-syntax",
      "version": "0.8.12",
      "import": {
        "status": "ok",
        "seconds": 1.0,
        "packages": 1,
        "resolved_packages": [
          {
            "name": "regex-syntax",
            "version": "0.8.12"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 40.9,
        "categories": [
          "trait-resolution"
        ],
        "packages": [
          "regex-syntax-0.8.12"
        ],
        "root_blocked": true,
        "diagnostics": [
          {
            "category": "trait-resolution",
            "file": "crates/regex-syntax-0.8.12/src/hir/print.rs",
            "line": 318,
            "message": "`char` doesn't implement `TryFrom<u8>`",
            "package": "regex-syntax-0.8.12"
          },
          {
            "category": "trait-resolution",
            "file": "crates/regex-syntax-0.8.12/src/hir/print.rs",
            "line": 326,
            "message": "`char` doesn't implement `TryFrom<u8>`",
            "package": "regex-syntax-0.8.12"
          },
          {
            "category": "trait-resolution",
            "file": "crates/regex-syntax-0.8.12/src/hir/translate.rs",
            "line": 833,
            "message": "`char` doesn't implement `TryFrom<u8>`",
            "package": "regex-syntax-0.8.12"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/regex-syntax-0.8.12/build.log"
      }
    },
    {
      "crate": "reqwest",
      "version": "0.13.5",
      "import": {
        "status": "ok",
        "seconds": 7.4,
        "packages": 94,
        "resolved_packages": [
          {
            "name": "atomic-waker",
            "version": "1.1.2"
          },
          {
            "name": "aws-lc-rs",
            "version": "1.20.0"
          },
          {
            "name": "aws-lc-sys",
            "version": "0.48.0"
          },
          {
            "name": "base64",
            "version": "0.23.1"
          },
          {
            "name": "bitflags",
            "version": "2.13.4"
          },
          {
            "name": "bytes",
            "version": "1.12.2"
          },
          {
            "name": "cfg-if",
            "version": "1.0.5"
          },
          {
            "name": "core_detect",
            "version": "1.0.0"
          },
          {
            "name": "displaydoc",
            "version": "0.2.7"
          },
          {
            "name": "encoding_rs",
            "version": "0.8.44"
          },
          {
            "name": "equivalent",
            "version": "1.0.3"
          },
          {
            "name": "fnv",
            "version": "1.0.7"
          },
          {
            "name": "form_urlencoded",
            "version": "1.2.3"
          },
          {
            "name": "futures-channel",
            "version": "0.3.34"
          },
          {
            "name": "futures-core",
            "version": "0.3.34"
          },
          {
            "name": "futures-sink",
            "version": "0.3.34"
          },
          {
            "name": "futures-task",
            "version": "0.3.34"
          },
          {
            "name": "futures-util",
            "version": "0.3.34"
          },
          {
            "name": "h2",
            "version": "0.4.21"
          },
          {
            "name": "hashbrown",
            "version": "0.17.2"
          },
          {
            "name": "http",
            "version": "1.6.0"
          },
          {
            "name": "http-body",
            "version": "1.1.0"
          },
          {
            "name": "http-body-util",
            "version": "0.1.5"
          },
          {
            "name": "httparse",
            "version": "1.10.1"
          },
          {
            "name": "hyper",
            "version": "1.13.1"
          },
          {
            "name": "hyper-rustls",
            "version": "0.27.11"
          },
          {
            "name": "hyper-util",
            "version": "0.1.23"
          },
          {
            "name": "icu_collections",
            "version": "2.4.0"
          },
          {
            "name": "icu_locale_core",
            "version": "2.4.0"
          },
          {
            "name": "icu_normalizer",
            "version": "2.4.0"
          },
          {
            "name": "icu_normalizer_data",
            "version": "2.4.0"
          },
          {
            "name": "icu_properties",
            "version": "2.4.0"
          },
          {
            "name": "icu_properties_data",
            "version": "2.4.0"
          },
          {
            "name": "icu_provider",
            "version": "2.4.0"
          },
          {
            "name": "idna",
            "version": "1.1.0"
          },
          {
            "name": "idna_adapter",
            "version": "1.2.2"
          },
          {
            "name": "indexmap",
            "version": "2.15.0"
          },
          {
            "name": "ipnet",
            "version": "2.12.3"
          },
          {
            "name": "itoa",
            "version": "1.0.19"
          },
          {
            "name": "libc",
            "version": "0.2.192"
          },
          {
            "name": "litemap",
            "version": "0.8.3"
          },
          {
            "name": "log",
            "version": "0.4.35"
          },
          {
            "name": "mime",
            "version": "0.3.18"
          },
          {
            "name": "mio",
            "version": "1.2.6"
          },
          {
            "name": "multiversion_no_op",
            "version": "1.0.0"
          },
          {
            "name": "once_cell",
            "version": "1.21.4"
          },
          {
            "name": "openssl-probe",
            "version": "0.2.2"
          },
          {
            "name": "percent-encoding",
            "version": "2.3.2"
          },
          {
            "name": "pin-project-lite",
            "version": "0.2.19"
          },
          {
            "name": "potential_utf",
            "version": "0.1.6"
          },
          {
            "name": "proc-macro2",
            "version": "1.0.113"
          },
          {
            "name": "quote",
            "version": "1.0.47"
          },
          {
            "name": "reqwest",
            "version": "0.13.5"
          },
          {
            "name": "rustls",
            "version": "0.23.49"
          },
          {
            "name": "rustls-native-certs",
            "version": "0.8.5"
          },
          {
            "name": "rustls-pki-types",
            "version": "1.16.0"
          },
          {
            "name": "rustls-platform-verifier",
            "version": "0.7.1"
          },
          {
            "name": "rustls-webpki",
            "version": "0.103.17"
          },
          {
            "name": "scopeguard",
            "version": "1.2.0"
          },
          {
            "name": "simdutf8",
            "version": "0.1.5"
          },
          {
            "name": "slab",
            "version": "0.4.12"
          },
          {
            "name": "smallvec",
            "version": "1.16.7"
          },
          {
            "name": "socket2",
            "version": "0.6.7"
          },
          {
            "name": "stable_deref_trait",
            "version": "1.2.1"
          },
          {
            "name": "subtle",
            "version": "2.6.1"
          },
          {
            "name": "syn",
            "version": "3.0.14"
          },
          {
            "name": "sync_wrapper",
            "version": "1.0.3"
          },
          {
            "name": "synstructure",
            "version": "0.14.0"
          },
          {
            "name": "tinystr",
            "version": "0.8.5"
          },
          {
            "name": "tokio",
            "version": "1.55.1"
          },
          {
            "name": "tokio-rustls",
            "version": "0.26.6"
          },
          {
            "name": "tokio-util",
            "version": "0.7.20"
          },
          {
            "name": "tower",
            "version": "0.5.3"
          },
          {
            "name": "tower-http",
            "version": "0.6.11"
          },
          {
            "name": "tower-layer",
            "version": "0.3.3"
          },
          {
            "name": "tower-service",
            "version": "0.3.3"
          },
          {
            "name": "tracing",
            "version": "0.1.45"
          },
          {
            "name": "tracing-core",
            "version": "0.1.37"
          },
          {
            "name": "try-lock",
            "version": "0.2.5"
          },
          {
            "name": "unicode-ident",
            "version": "1.0.27"
          },
          {
            "name": "untrusted",
            "version": "0.9.0"
          },
          {
            "name": "url",
            "version": "2.5.9"
          },
          {
            "name": "utf8_iter",
            "version": "1.1.0"
          },
          {
            "name": "utf_types",
            "version": "1.0.0"
          },
          {
            "name": "want",
            "version": "0.3.2"
          },
          {
            "name": "writeable",
            "version": "0.6.4"
          },
          {
            "name": "yoke",
            "version": "0.8.4"
          },
          {
            "name": "yoke-derive",
            "version": "0.8.4"
          },
          {
            "name": "zerofrom",
            "version": "0.1.8"
          },
          {
            "name": "zerofrom-derive",
            "version": "0.1.8"
          },
          {
            "name": "zeroize",
            "version": "1.9.2"
          },
          {
            "name": "zerotrie",
            "version": "0.2.5"
          },
          {
            "name": "zerovec",
            "version": "0.11.9"
          },
          {
            "name": "zerovec-derive",
            "version": "0.11.7"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {
          "displaydoc": [
            "proc-macro crate is not supported by Rattle"
          ],
          "multiversion_no_op": [
            "proc-macro crate is not supported by Rattle"
          ],
          "yoke-derive": [
            "proc-macro crate is not supported by Rattle"
          ],
          "zerofrom-derive": [
            "proc-macro crate is not supported by Rattle"
          ],
          "zerovec-derive": [
            "proc-macro crate is not supported by Rattle"
          ]
        }
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 17.0,
        "categories": [
          "importer-blocked-dependency"
        ],
        "packages": [
          "multiversion_no_op-1.0.0"
        ],
        "root_blocked": false,
        "diagnostics": [
          {
            "category": "importer-blocked-dependency",
            "file": "crates/multiversion_no_op-1.0.0/BUILD.bazel",
            "line": 0,
            "message": "missing imported package crates/multiversion_no_op-1.0.0 (blocked dependency)",
            "package": "multiversion_no_op-1.0.0"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/reqwest-0.13.5/build.log"
      }
    },
    {
      "crate": "ring",
      "version": "0.17.14",
      "import": {
        "status": "ok",
        "seconds": 2.0,
        "packages": 5,
        "resolved_packages": [
          {
            "name": "cfg-if",
            "version": "1.0.5"
          },
          {
            "name": "getrandom",
            "version": "0.2.17"
          },
          {
            "name": "libc",
            "version": "0.2.192"
          },
          {
            "name": "ring",
            "version": "0.17.14"
          },
          {
            "name": "untrusted",
            "version": "0.9.0"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [
          "build.rs is not executed by Rattle"
        ],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 30.5,
        "categories": [
          "unsafe-required",
          "unsupported-attribute"
        ],
        "packages": [
          "libc-0.2.192"
        ],
        "root_blocked": false,
        "diagnostics": [
          {
            "category": "unsupported-attribute",
            "file": "crates/libc-0.2.192/src/lib.rs",
            "line": 192,
            "message": "unknown attribute",
            "package": "libc-0.2.192"
          },
          {
            "category": "unsupported-attribute",
            "file": "crates/libc-0.2.192/src/lib.rs",
            "line": 193,
            "message": "unknown attribute",
            "package": "libc-0.2.192"
          },
          {
            "category": "unsafe-required",
            "file": "crates/libc-0.2.192/src/new/common/linux_like/pthread.rs",
            "line": 3,
            "message": "what an `extern \"C\"` or `extern \"Rattle\"` block declares is assumed, so it must be `unsafe`",
            "package": "libc-0.2.192"
          },
          {
            "category": "unsafe-required",
            "file": "crates/libc-0.2.192/src/new/common/posix/pthread.rs",
            "line": 7,
            "message": "what an `extern \"C\"` or `extern \"Rattle\"` block declares is assumed, so it must be `unsafe`",
            "package": "libc-0.2.192"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/ring-0.17.14/build.log"
      }
    },
    {
      "crate": "rustc-demangle",
      "version": "0.1.28",
      "import": {
        "status": "ok",
        "seconds": 1.0,
        "packages": 1,
        "resolved_packages": [
          {
            "name": "rustc-demangle",
            "version": "0.1.28"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "accepted",
        "exit_code": 0,
        "seconds": 30.6,
        "categories": [],
        "packages": [],
        "root_blocked": false,
        "diagnostics": [],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/rustc-demangle-0.1.28/build.log"
      },
      "proved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 33.5,
        "categories": [
          "unresolved-name"
        ],
        "packages": [
          "rustc-demangle-0.1.28"
        ],
        "root_blocked": true,
        "diagnostics": [
          {
            "category": "unresolved-name",
            "file": "crates/rustc-demangle-0.1.28/src/legacy.rs",
            "line": 216,
            "message": "nothing named `try_demangle` is in scope",
            "package": "rustc-demangle-0.1.28"
          },
          {
            "category": "unresolved-name",
            "file": "crates/rustc-demangle-0.1.28/src/legacy.rs",
            "line": 233,
            "message": "nothing named `try_demangle` is in scope",
            "package": "rustc-demangle-0.1.28"
          },
          {
            "category": "unresolved-name",
            "file": "crates/rustc-demangle-0.1.28/src/legacy.rs",
            "line": 238,
            "message": "nothing named `demangle` is in scope",
            "package": "rustc-demangle-0.1.28"
          },
          {
            "category": "unresolved-name",
            "file": "crates/rustc-demangle-0.1.28/src/legacy.rs",
            "line": 211,
            "message": "nothing named `demangle` is in scope",
            "package": "rustc-demangle-0.1.28"
          },
          {
            "category": "unresolved-name",
            "file": "crates/rustc-demangle-0.1.28/src/legacy.rs",
            "line": 346,
            "message": "nothing named `demangle` is in scope",
            "package": "rustc-demangle-0.1.28"
          },
          {
            "category": "unresolved-name",
            "file": "crates/rustc-demangle-0.1.28/src/legacy.rs",
            "line": 347,
            "message": "nothing named `demangle` is in scope",
            "package": "rustc-demangle-0.1.28"
          },
          {
            "category": "unresolved-name",
            "file": "crates/rustc-demangle-0.1.28/src/legacy.rs",
            "line": 348,
            "message": "nothing named `demangle` is in scope",
            "package": "rustc-demangle-0.1.28"
          },
          {
            "category": "unresolved-name",
            "file": "crates/rustc-demangle-0.1.28/src/legacy.rs",
            "line": 349,
            "message": "nothing named `demangle` is in scope",
            "package": "rustc-demangle-0.1.28"
          },
          {
            "category": "unresolved-name",
            "file": "crates/rustc-demangle-0.1.28/src/v0.rs",
            "line": 1300,
            "message": "nothing named `demangle` is in scope",
            "package": "rustc-demangle-0.1.28"
          },
          {
            "category": "unresolved-name",
            "file": "crates/rustc-demangle-0.1.28/src/v0.rs",
            "line": 1295,
            "message": "nothing named `demangle` is in scope",
            "package": "rustc-demangle-0.1.28"
          },
          {
            "category": "unresolved-name",
            "file": "crates/rustc-demangle-0.1.28/src/v0.rs",
            "line": 1374,
            "message": "nothing named `v0` is in scope",
            "package": "rustc-demangle-0.1.28"
          },
          {
            "category": "unresolved-name",
            "file": "crates/rustc-demangle-0.1.28/src/v0.rs",
            "line": 1560,
            "message": "nothing named `demangle` is in scope",
            "package": "rustc-demangle-0.1.28"
          },
          {
            "category": "unresolved-name",
            "file": "crates/rustc-demangle-0.1.28/src/v0.rs",
            "line": 1617,
            "message": "nothing named `demangle` is in scope",
            "package": "rustc-demangle-0.1.28"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/rustc-demangle-0.1.28-proved/build.log"
      }
    },
    {
      "crate": "rustc-hash",
      "version": "2.1.5",
      "import": {
        "status": "ok",
        "seconds": 1.3,
        "packages": 1,
        "resolved_packages": [
          {
            "name": "rustc-hash",
            "version": "2.1.5"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "accepted",
        "exit_code": 0,
        "seconds": 28.4,
        "categories": [],
        "packages": [],
        "root_blocked": false,
        "diagnostics": [],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/rustc-hash-2.1.5/build.log"
      },
      "proved": {
        "status": "accepted",
        "exit_code": 0,
        "seconds": 32.4,
        "categories": [],
        "packages": [],
        "root_blocked": false,
        "diagnostics": [],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/rustc-hash-2.1.5-proved/build.log"
      }
    },
    {
      "crate": "rustc_version",
      "version": "0.4.1",
      "import": {
        "status": "ok",
        "seconds": 1.8,
        "packages": 2,
        "resolved_packages": [
          {
            "name": "rustc_version",
            "version": "0.4.1"
          },
          {
            "name": "semver",
            "version": "1.0.28"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 30.3,
        "categories": [
          "unresolved-name"
        ],
        "packages": [
          "rustc_version-0.4.1"
        ],
        "root_blocked": true,
        "diagnostics": [
          {
            "category": "unresolved-name",
            "file": "crates/rustc_version-0.4.1/src/lib.rs",
            "line": 60,
            "message": "nothing named `Command` is in scope",
            "package": "rustc_version-0.4.1"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/rustc_version-0.4.1/build.log"
      }
    },
    {
      "crate": "rustix",
      "version": "1.1.7",
      "import": {
        "status": "ok",
        "seconds": 2.0,
        "packages": 3,
        "resolved_packages": [
          {
            "name": "bitflags",
            "version": "2.13.4"
          },
          {
            "name": "linux-raw-sys",
            "version": "0.12.1"
          },
          {
            "name": "rustix",
            "version": "1.1.7"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [
          "build.rs is not executed by Rattle"
        ],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 29.9,
        "categories": [
          "union-unsupported"
        ],
        "packages": [
          "linux-raw-sys-0.12.1"
        ],
        "root_blocked": false,
        "diagnostics": [
          {
            "category": "union-unsupported",
            "file": "crates/linux-raw-sys-0.12.1/src/elf.rs",
            "line": 200,
            "message": "unions aren't supported yet",
            "package": "linux-raw-sys-0.12.1"
          },
          {
            "category": "union-unsupported",
            "file": "crates/linux-raw-sys-0.12.1/src/x86_64/general.rs",
            "line": 2931,
            "message": "unions aren't supported yet",
            "package": "linux-raw-sys-0.12.1"
          },
          {
            "category": "union-unsupported",
            "file": "crates/linux-raw-sys-0.12.1/src/x86_64/general.rs",
            "line": 2938,
            "message": "unions aren't supported yet",
            "package": "linux-raw-sys-0.12.1"
          },
          {
            "category": "union-unsupported",
            "file": "crates/linux-raw-sys-0.12.1/src/x86_64/general.rs",
            "line": 2945,
            "message": "unions aren't supported yet",
            "package": "linux-raw-sys-0.12.1"
          },
          {
            "category": "union-unsupported",
            "file": "crates/linux-raw-sys-0.12.1/src/x86_64/general.rs",
            "line": 2951,
            "message": "unions aren't supported yet",
            "package": "linux-raw-sys-0.12.1"
          },
          {
            "category": "union-unsupported",
            "file": "crates/linux-raw-sys-0.12.1/src/x86_64/general.rs",
            "line": 2962,
            "message": "unions aren't supported yet",
            "package": "linux-raw-sys-0.12.1"
          },
          {
            "category": "union-unsupported",
            "file": "crates/linux-raw-sys-0.12.1/src/x86_64/general.rs",
            "line": 2971,
            "message": "unions aren't supported yet",
            "package": "linux-raw-sys-0.12.1"
          },
          {
            "category": "union-unsupported",
            "file": "crates/linux-raw-sys-0.12.1/src/x86_64/general.rs",
            "line": 2977,
            "message": "unions aren't supported yet",
            "package": "linux-raw-sys-0.12.1"
          },
          {
            "category": "union-unsupported",
            "file": "crates/linux-raw-sys-0.12.1/src/x86_64/general.rs",
            "line": 2984,
            "message": "unions aren't supported yet",
            "package": "linux-raw-sys-0.12.1"
          },
          {
            "category": "union-unsupported",
            "file": "crates/linux-raw-sys-0.12.1/src/x86_64/general.rs",
            "line": 2993,
            "message": "unions aren't supported yet",
            "package": "linux-raw-sys-0.12.1"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/rustix-1.1.7/build.log"
      }
    },
    {
      "crate": "rustls",
      "version": "0.24.0-dev.4",
      "import": {
        "status": "ok",
        "seconds": 1.4,
        "packages": 9,
        "resolved_packages": [
          {
            "name": "pin-project-lite",
            "version": "0.2.19"
          },
          {
            "name": "rustls",
            "version": "0.24.0-dev.4"
          },
          {
            "name": "rustls-pki-types",
            "version": "1.16.0"
          },
          {
            "name": "rustls-webpki",
            "version": "0.104.0-alpha.9"
          },
          {
            "name": "subtle",
            "version": "2.6.1"
          },
          {
            "name": "tracing",
            "version": "0.1.45"
          },
          {
            "name": "tracing-core",
            "version": "0.1.37"
          },
          {
            "name": "untrusted",
            "version": "0.9.0"
          },
          {
            "name": "zeroize",
            "version": "1.9.2"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [
          "dependency alias pki_types differs from crate target rustls_pki_types"
        ],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 30.2,
        "categories": [
          "drop-bound-unsupported",
          "syntax-unsupported",
          "unresolved-name"
        ],
        "packages": [
          "pin-project-lite-0.2.19",
          "subtle-2.6.1",
          "tracing-core-0.1.37",
          "zeroize-1.9.2"
        ],
        "root_blocked": false,
        "diagnostics": [
          {
            "category": "unresolved-name",
            "file": "crates/zeroize-1.9.2/src/x86.rs",
            "line": 8,
            "message": "nothing named `arch` is in scope",
            "package": "zeroize-1.9.2"
          },
          {
            "category": "drop-bound-unsupported",
            "file": "crates/pin-project-lite-0.2.19/src/lib.rs",
            "line": 1768,
            "message": "in this dialect every type is `Drop`, so an impl can't have this bound",
            "package": "pin-project-lite-0.2.19"
          },
          {
            "category": "unresolved-name",
            "file": "crates/subtle-2.6.1/src/lib.rs",
            "line": 232,
            "message": "nothing named `read_volatile` is in scope",
            "package": "subtle-2.6.1"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/tracing-core-0.1.37/src/dispatcher.rs",
            "line": 202,
            "message": "not supported yet: `static mut`",
            "package": "tracing-core-0.1.37"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/tracing-core-0.1.37/src/field.rs",
            "line": 680,
            "message": "not supported yet: an impl of a trait for a `dyn`; write it for a pointer, such as `&dyn A` or `Box<dyn A>`",
            "package": "tracing-core-0.1.37"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/tracing-core-0.1.37/src/field.rs",
            "line": 709,
            "message": "not supported yet: an impl of a trait for a `dyn`; write it for a pointer, such as `&dyn A` or `Box<dyn A>`",
            "package": "tracing-core-0.1.37"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/rustls-0.24.0-dev.4/build.log"
      }
    },
    {
      "crate": "rustls-native-certs",
      "version": "0.8.5",
      "import": {
        "status": "ok",
        "seconds": 1.8,
        "packages": 4,
        "resolved_packages": [
          {
            "name": "openssl-probe",
            "version": "0.2.2"
          },
          {
            "name": "rustls-native-certs",
            "version": "0.8.5"
          },
          {
            "name": "rustls-pki-types",
            "version": "1.16.0"
          },
          {
            "name": "zeroize",
            "version": "1.9.2"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [
          "dependency alias pki_types differs from crate target rustls_pki_types"
        ],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 29.8,
        "categories": [
          "unresolved-name"
        ],
        "packages": [
          "openssl-probe-0.2.2",
          "zeroize-1.9.2"
        ],
        "root_blocked": false,
        "diagnostics": [
          {
            "category": "unresolved-name",
            "file": "crates/openssl-probe-0.2.2/src/lib.rs",
            "line": 58,
            "message": "nothing named `set_var` is in scope",
            "package": "openssl-probe-0.2.2"
          },
          {
            "category": "unresolved-name",
            "file": "crates/zeroize-1.9.2/src/x86.rs",
            "line": 8,
            "message": "nothing named `arch` is in scope",
            "package": "zeroize-1.9.2"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/rustls-native-certs-0.8.5/build.log"
      }
    },
    {
      "crate": "rustls-pemfile",
      "version": "2.2.0",
      "import": {
        "status": "ok",
        "seconds": 1.2,
        "packages": 3,
        "resolved_packages": [
          {
            "name": "rustls-pemfile",
            "version": "2.2.0"
          },
          {
            "name": "rustls-pki-types",
            "version": "1.16.0"
          },
          {
            "name": "zeroize",
            "version": "1.9.2"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [
          "dependency alias pki_types differs from crate target rustls_pki_types"
        ],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 29.8,
        "categories": [
          "unresolved-name"
        ],
        "packages": [
          "zeroize-1.9.2"
        ],
        "root_blocked": false,
        "diagnostics": [
          {
            "category": "unresolved-name",
            "file": "crates/zeroize-1.9.2/src/x86.rs",
            "line": 8,
            "message": "nothing named `arch` is in scope",
            "package": "zeroize-1.9.2"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/rustls-pemfile-2.2.0/build.log"
      }
    },
    {
      "crate": "rustls-pki-types",
      "version": "1.16.0",
      "import": {
        "status": "ok",
        "seconds": 1.0,
        "packages": 2,
        "resolved_packages": [
          {
            "name": "rustls-pki-types",
            "version": "1.16.0"
          },
          {
            "name": "zeroize",
            "version": "1.9.2"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 27.8,
        "categories": [
          "unresolved-name"
        ],
        "packages": [
          "zeroize-1.9.2"
        ],
        "root_blocked": false,
        "diagnostics": [
          {
            "category": "unresolved-name",
            "file": "crates/zeroize-1.9.2/src/x86.rs",
            "line": 8,
            "message": "nothing named `arch` is in scope",
            "package": "zeroize-1.9.2"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/rustls-pki-types-1.16.0/build.log"
      }
    },
    {
      "crate": "rustls-webpki",
      "version": "0.104.0-alpha.9",
      "import": {
        "status": "ok",
        "seconds": 1.8,
        "packages": 4,
        "resolved_packages": [
          {
            "name": "rustls-pki-types",
            "version": "1.16.0"
          },
          {
            "name": "rustls-webpki",
            "version": "0.104.0-alpha.9"
          },
          {
            "name": "untrusted",
            "version": "0.9.0"
          },
          {
            "name": "zeroize",
            "version": "1.9.2"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [
          "dependency alias pki_types differs from crate target rustls_pki_types"
        ],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 29.7,
        "categories": [
          "unresolved-name"
        ],
        "packages": [
          "zeroize-1.9.2"
        ],
        "root_blocked": false,
        "diagnostics": [
          {
            "category": "unresolved-name",
            "file": "crates/zeroize-1.9.2/src/x86.rs",
            "line": 8,
            "message": "nothing named `arch` is in scope",
            "package": "zeroize-1.9.2"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/rustls-webpki-0.104.0-alpha.9/build.log"
      }
    },
    {
      "crate": "rustversion",
      "version": "1.0.23",
      "import": {
        "status": "ok",
        "seconds": 0.7,
        "packages": 1,
        "resolved_packages": [
          {
            "name": "rustversion",
            "version": "1.0.23"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [
          "proc-macro crate is not supported by Rattle"
        ],
        "root_warnings": [
          "build.rs is not executed by Rattle"
        ],
        "package_blockers": {
          "rustversion": [
            "proc-macro crate is not supported by Rattle"
          ]
        }
      },
      "unproved": {
        "status": "blocked",
        "categories": [
          "importer_blocker"
        ]
      }
    },
    {
      "crate": "ryu",
      "version": "1.0.23",
      "import": {
        "status": "ok",
        "seconds": 0.9,
        "packages": 1,
        "resolved_packages": [
          {
            "name": "ryu",
            "version": "1.0.23"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "accepted",
        "exit_code": 0,
        "seconds": 33.5,
        "categories": [],
        "packages": [],
        "root_blocked": false,
        "diagnostics": [],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/ryu-1.0.23/build.log"
      },
      "proved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 44.3,
        "categories": [
          "proof-failure"
        ],
        "packages": [
          "ryu-1.0.23"
        ],
        "root_blocked": true,
        "diagnostics": [
          {
            "category": "proof-failure",
            "file": "crates/ryu-1.0.23/src/pretty/mantissa.rs",
            "line": 48,
            "message": "no rule proves this statement: this makes or follows a raw pointer",
            "package": "ryu-1.0.23"
          },
          {
            "category": "proof-failure",
            "file": "crates/ryu-1.0.23/src/pretty/mantissa.rs",
            "line": 28,
            "message": "`pretty-mantissa-write_mantissa` has goals that proofs/ doesn't answer",
            "package": "ryu-1.0.23"
          },
          {
            "category": "proof-failure",
            "file": "crates/ryu-1.0.23/src/pretty/mod.rs",
            "line": 61,
            "message": "no rule proves this statement: this makes or follows a raw pointer",
            "package": "ryu-1.0.23"
          },
          {
            "category": "proof-failure",
            "file": "crates/ryu-1.0.23/src/pretty/mod.rs",
            "line": 81,
            "message": "no rule proves this statement: this makes or follows a raw pointer",
            "package": "ryu-1.0.23"
          },
          {
            "category": "proof-failure",
            "file": "crates/ryu-1.0.23/src/pretty/mod.rs",
            "line": 83,
            "message": "no rule proves this statement: this makes or follows a raw pointer",
            "package": "ryu-1.0.23"
          },
          {
            "category": "proof-failure",
            "file": "crates/ryu-1.0.23/src/pretty/mod.rs",
            "line": 84,
            "message": "no rule proves this statement: this makes or follows a raw pointer",
            "package": "ryu-1.0.23"
          },
          {
            "category": "proof-failure",
            "file": "crates/ryu-1.0.23/src/pretty/mod.rs",
            "line": 90,
            "message": "no rule proves this statement: this makes or follows a raw pointer",
            "package": "ryu-1.0.23"
          },
          {
            "category": "proof-failure",
            "file": "crates/ryu-1.0.23/src/pretty/mod.rs",
            "line": 94,
            "message": "no rule proves this statement: this makes or follows a raw pointer",
            "package": "ryu-1.0.23"
          },
          {
            "category": "proof-failure",
            "file": "crates/ryu-1.0.23/src/pretty/mod.rs",
            "line": 95,
            "message": "no rule proves this statement: this makes or follows a raw pointer",
            "package": "ryu-1.0.23"
          },
          {
            "category": "proof-failure",
            "file": "crates/ryu-1.0.23/src/pretty/mod.rs",
            "line": 98,
            "message": "no rule proves this statement: this makes or follows a raw pointer",
            "package": "ryu-1.0.23"
          },
          {
            "category": "proof-failure",
            "file": "crates/ryu-1.0.23/src/pretty/mod.rs",
            "line": 104,
            "message": "no rule proves this statement: this makes or follows a raw pointer",
            "package": "ryu-1.0.23"
          },
          {
            "category": "proof-failure",
            "file": "crates/ryu-1.0.23/src/pretty/mod.rs",
            "line": 105,
            "message": "no rule proves this statement: this makes or follows a raw pointer",
            "package": "ryu-1.0.23"
          },
          {
            "category": "proof-failure",
            "file": "crates/ryu-1.0.23/src/pretty/mod.rs",
            "line": 110,
            "message": "no rule proves this statement: this makes or follows a raw pointer",
            "package": "ryu-1.0.23"
          },
          {
            "category": "proof-failure",
            "file": "crates/ryu-1.0.23/src/pretty/mod.rs",
            "line": 111,
            "message": "no rule proves this statement: this makes or follows a raw pointer",
            "package": "ryu-1.0.23"
          },
          {
            "category": "proof-failure",
            "file": "crates/ryu-1.0.23/src/pretty/mod.rs",
            "line": 112,
            "message": "no rule proves this statement: this makes or follows a raw pointer",
            "package": "ryu-1.0.23"
          },
          {
            "category": "proof-failure",
            "file": "crates/ryu-1.0.23/src/pretty/mod.rs",
            "line": 52,
            "message": "`pretty-format64` has goals that proofs/ doesn't answer",
            "package": "ryu-1.0.23"
          },
          {
            "category": "proof-failure",
            "file": "crates/ryu-1.0.23/src/buffer/mod.rs",
            "line": 72,
            "message": "`buffer-impl-Buffer-format_finite` has goals that proofs/ doesn't answer",
            "package": "ryu-1.0.23"
          },
          {
            "category": "proof-failure",
            "file": "crates/ryu-1.0.23/src/pretty/mod.rs",
            "line": 167,
            "message": "no rule proves this statement: this makes or follows a raw pointer",
            "package": "ryu-1.0.23"
          },
          {
            "category": "proof-failure",
            "file": "crates/ryu-1.0.23/src/pretty/mod.rs",
            "line": 187,
            "message": "no rule proves this statement: this makes or follows a raw pointer",
            "package": "ryu-1.0.23"
          },
          {
            "category": "proof-failure",
            "file": "crates/ryu-1.0.23/src/pretty/mod.rs",
            "line": 189,
            "message": "no rule proves this statement: this makes or follows a raw pointer",
            "package": "ryu-1.0.23"
          },
          {
            "category": "proof-failure",
            "file": "crates/ryu-1.0.23/src/pretty/mod.rs",
            "line": 190,
            "message": "no rule proves this statement: this makes or follows a raw pointer",
            "package": "ryu-1.0.23"
          },
          {
            "category": "proof-failure",
            "file": "crates/ryu-1.0.23/src/pretty/mod.rs",
            "line": 196,
            "message": "no rule proves this statement: this makes or follows a raw pointer",
            "package": "ryu-1.0.23"
          },
          {
            "category": "proof-failure",
            "file": "crates/ryu-1.0.23/src/pretty/mod.rs",
            "line": 200,
            "message": "no rule proves this statement: this makes or follows a raw pointer",
            "package": "ryu-1.0.23"
          },
          {
            "category": "proof-failure",
            "file": "crates/ryu-1.0.23/src/pretty/mod.rs",
            "line": 201,
            "message": "no rule proves this statement: this makes or follows a raw pointer",
            "package": "ryu-1.0.23"
          },
          {
            "category": "proof-failure",
            "file": "crates/ryu-1.0.23/src/pretty/mod.rs",
            "line": 204,
            "message": "no rule proves this statement: this makes or follows a raw pointer",
            "package": "ryu-1.0.23"
          },
          {
            "category": "proof-failure",
            "file": "crates/ryu-1.0.23/src/pretty/mod.rs",
            "line": 210,
            "message": "no rule proves this statement: this makes or follows a raw pointer",
            "package": "ryu-1.0.23"
          },
          {
            "category": "proof-failure",
            "file": "crates/ryu-1.0.23/src/pretty/mod.rs",
            "line": 211,
            "message": "no rule proves this statement: this makes or follows a raw pointer",
            "package": "ryu-1.0.23"
          },
          {
            "category": "proof-failure",
            "file": "crates/ryu-1.0.23/src/pretty/mod.rs",
            "line": 216,
            "message": "no rule proves this statement: this makes or follows a raw pointer",
            "package": "ryu-1.0.23"
          },
          {
            "category": "proof-failure",
            "file": "crates/ryu-1.0.23/src/pretty/mod.rs",
            "line": 217,
            "message": "no rule proves this statement: this makes or follows a raw pointer",
            "package": "ryu-1.0.23"
          },
          {
            "category": "proof-failure",
            "file": "crates/ryu-1.0.23/src/pretty/mod.rs",
            "line": 218,
            "message": "no rule proves this statement: this makes or follows a raw pointer",
            "package": "ryu-1.0.23"
          },
          {
            "category": "proof-failure",
            "file": "crates/ryu-1.0.23/src/pretty/mod.rs",
            "line": 159,
            "message": "`pretty-format32` has goals that proofs/ doesn't answer",
            "package": "ryu-1.0.23"
          },
          {
            "category": "proof-failure",
            "file": "crates/ryu-1.0.23/src/pretty/exponent.rs",
            "line": 8,
            "message": "no rule proves this statement: this makes or follows a raw pointer",
            "package": "ryu-1.0.23"
          },
          {
            "category": "proof-failure",
            "file": "crates/ryu-1.0.23/src/pretty/exponent.rs",
            "line": 15,
            "message": "no rule proves this statement: this makes or follows a raw pointer",
            "package": "ryu-1.0.23"
          },
          {
            "category": "proof-failure",
            "file": "crates/ryu-1.0.23/src/pretty/exponent.rs",
            "line": 25,
            "message": "no rule proves this statement: this makes or follows a raw pointer",
            "package": "ryu-1.0.23"
          },
          {
            "category": "proof-failure",
            "file": "crates/ryu-1.0.23/src/pretty/exponent.rs",
            "line": 5,
            "message": "`pretty-exponent-write_exponent3` has goals that proofs/ doesn't answer",
            "package": "ryu-1.0.23"
          },
          {
            "category": "proof-failure",
            "file": "crates/ryu-1.0.23/src/pretty/exponent.rs",
            "line": 34,
            "message": "no rule proves this statement: this makes or follows a raw pointer",
            "package": "ryu-1.0.23"
          },
          {
            "category": "proof-failure",
            "file": "crates/ryu-1.0.23/src/pretty/exponent.rs",
            "line": 45,
            "message": "no rule proves this statement: this makes or follows a raw pointer",
            "package": "ryu-1.0.23"
          },
          {
            "category": "proof-failure",
            "file": "crates/ryu-1.0.23/src/pretty/exponent.rs",
            "line": 31,
            "message": "`pretty-exponent-write_exponent2` has goals that proofs/ doesn't answer",
            "package": "ryu-1.0.23"
          },
          {
            "category": "proof-failure",
            "file": "crates/ryu-1.0.23/src/d2s_intrinsics.rs",
            "line": 78,
            "message": "`d2s_intrinsics-mul_shift_all_64` has goals that proofs/ doesn't answer",
            "package": "ryu-1.0.23"
          },
          {
            "category": "proof-failure",
            "file": "crates/ryu-1.0.23/src/pretty/mantissa.rs",
            "line": 5,
            "message": "`pretty-mantissa-write_mantissa_long` has goals that proofs/ doesn't answer",
            "package": "ryu-1.0.23"
          },
          {
            "category": "proof-failure",
            "file": "crates/ryu-1.0.23/src/d2s.rs",
            "line": 91,
            "message": "`d2s-d2d` has goals that proofs/ doesn't answer",
            "package": "ryu-1.0.23"
          },
          {
            "category": "proof-failure",
            "file": "crates/ryu-1.0.23/src/f2s_intrinsics.rs",
            "line": 75,
            "message": "`f2s_intrinsics-mul_pow5_inv_div_pow2` has goals that proofs/ doesn't answer",
            "package": "ryu-1.0.23"
          },
          {
            "category": "proof-failure",
            "file": "crates/ryu-1.0.23/src/f2s_intrinsics.rs",
            "line": 101,
            "message": "`f2s_intrinsics-mul_pow5_div_pow2` has goals that proofs/ doesn't answer",
            "package": "ryu-1.0.23"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/ryu-1.0.23-proved/build.log"
      }
    },
    {
      "crate": "same-file",
      "version": "1.0.6",
      "import": {
        "status": "ok",
        "seconds": 1.3,
        "packages": 1,
        "resolved_packages": [
          {
            "name": "same-file",
            "version": "1.0.6"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 30.5,
        "categories": [
          "syntax-unsupported"
        ],
        "packages": [
          "same-file-1.0.6"
        ],
        "root_blocked": true,
        "diagnostics": [
          {
            "category": "syntax-unsupported",
            "file": "crates/same-file-1.0.6/src/lib.rs",
            "line": 389,
            "message": "expected `>`",
            "package": "same-file-1.0.6"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/same-file-1.0.6/build.log"
      }
    },
    {
      "crate": "schemars",
      "version": "1.2.3",
      "import": {
        "status": "ok",
        "seconds": 1.3,
        "packages": 16,
        "resolved_packages": [
          {
            "name": "dyn-clone",
            "version": "1.0.20"
          },
          {
            "name": "itoa",
            "version": "1.0.19"
          },
          {
            "name": "memchr",
            "version": "2.8.4"
          },
          {
            "name": "proc-macro2",
            "version": "1.0.113"
          },
          {
            "name": "quote",
            "version": "1.0.47"
          },
          {
            "name": "ref-cast",
            "version": "1.0.27"
          },
          {
            "name": "ref-cast-impl",
            "version": "1.0.27"
          },
          {
            "name": "schemars",
            "version": "1.2.3"
          },
          {
            "name": "schemars_derive",
            "version": "1.2.3"
          },
          {
            "name": "serde",
            "version": "1.0.230"
          },
          {
            "name": "serde_core",
            "version": "1.0.230"
          },
          {
            "name": "serde_derive_internals",
            "version": "0.30.0"
          },
          {
            "name": "serde_json",
            "version": "1.0.158"
          },
          {
            "name": "syn",
            "version": "3.0.14"
          },
          {
            "name": "unicode-ident",
            "version": "1.0.27"
          },
          {
            "name": "zmij",
            "version": "1.0.23"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {
          "ref-cast-impl": [
            "proc-macro crate is not supported by Rattle"
          ],
          "schemars_derive": [
            "proc-macro crate is not supported by Rattle"
          ]
        }
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 15.7,
        "categories": [
          "importer-blocked-dependency"
        ],
        "packages": [
          "schemars_derive-1.2.3"
        ],
        "root_blocked": false,
        "diagnostics": [
          {
            "category": "importer-blocked-dependency",
            "file": "crates/schemars_derive-1.2.3/BUILD.bazel",
            "line": 0,
            "message": "missing imported package crates/schemars_derive-1.2.3 (blocked dependency)",
            "package": "schemars_derive-1.2.3"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/schemars-1.2.3/build.log"
      }
    },
    {
      "crate": "scopeguard",
      "version": "1.2.0",
      "import": {
        "status": "ok",
        "seconds": 0.7,
        "packages": 1,
        "resolved_packages": [
          {
            "name": "scopeguard",
            "version": "1.2.0"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "accepted",
        "exit_code": 0,
        "seconds": 28.1,
        "categories": [],
        "packages": [],
        "root_blocked": false,
        "diagnostics": [],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/scopeguard-1.2.0/build.log"
      },
      "proved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 46.2,
        "categories": [
          "auto-trait-unsupported",
          "proof-failure"
        ],
        "packages": [
          "scopeguard-1.2.0"
        ],
        "root_blocked": true,
        "diagnostics": [
          {
            "category": "proof-failure",
            "file": "crates/scopeguard-1.2.0/src/lib.rs",
            "line": 357,
            "message": "`impl-ScopeGuard-T-F-S-into_inner` has goals that proofs/ doesn't answer",
            "package": "scopeguard-1.2.0"
          },
          {
            "category": "proof-failure",
            "file": "crates/scopeguard-1.2.0/src/lib.rs",
            "line": 470,
            "message": "`impl-Drop-for-ScopeGuard-T-F-S-drop` has goals that proofs/ doesn't answer",
            "package": "scopeguard-1.2.0"
          },
          {
            "category": "auto-trait-unsupported",
            "file": "crates/scopeguard-1.2.0/src/lib.rs",
            "line": 435,
            "message": "this impl would let another thread have a field that its bounds don't make `Send` or `Sync`",
            "package": "scopeguard-1.2.0"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/scopeguard-1.2.0-proved/build.log"
      }
    },
    {
      "crate": "semver",
      "version": "1.0.28",
      "import": {
        "status": "ok",
        "seconds": 1.0,
        "packages": 1,
        "resolved_packages": [
          {
            "name": "semver",
            "version": "1.0.28"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "accepted",
        "exit_code": 0,
        "seconds": 32.2,
        "categories": [],
        "packages": [],
        "root_blocked": false,
        "diagnostics": [],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/semver-1.0.28/build.log"
      },
      "proved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 44.6,
        "categories": [
          "proof-failure"
        ],
        "packages": [
          "semver-1.0.28"
        ],
        "root_blocked": true,
        "diagnostics": [
          {
            "category": "proof-failure",
            "file": "crates/semver-1.0.28/src/identifier.rs",
            "line": 356,
            "message": "`identifier-decode_len` has goals that proofs/ doesn't answer",
            "package": "semver-1.0.28"
          },
          {
            "category": "proof-failure",
            "file": "crates/semver-1.0.28/src/identifier.rs",
            "line": 380,
            "message": "no rule proves this statement: this makes or follows a raw pointer",
            "package": "semver-1.0.28"
          },
          {
            "category": "proof-failure",
            "file": "crates/semver-1.0.28/src/identifier.rs",
            "line": 373,
            "message": "`identifier-decode_len-block-1-decode_len_cold` has goals that proofs/ doesn't answer",
            "package": "semver-1.0.28"
          },
          {
            "category": "proof-failure",
            "file": "crates/semver-1.0.28/src/identifier.rs",
            "line": 206,
            "message": "`identifier-impl-Clone-for-Identifier-clone` has goals that proofs/ doesn't answer",
            "package": "semver-1.0.28"
          },
          {
            "category": "proof-failure",
            "file": "crates/semver-1.0.28/src/identifier.rs",
            "line": 397,
            "message": "`identifier-ptr_as_str` has goals that proofs/ doesn't answer",
            "package": "semver-1.0.28"
          },
          {
            "category": "proof-failure",
            "file": "crates/semver-1.0.28/src/identifier.rs",
            "line": 337,
            "message": "`identifier-inline_as_str` has goals that proofs/ doesn't answer",
            "package": "semver-1.0.28"
          },
          {
            "category": "proof-failure",
            "file": "crates/semver-1.0.28/src/identifier.rs",
            "line": 104,
            "message": "`identifier-impl-Identifier-new_unchecked` has goals that proofs/ doesn't answer",
            "package": "semver-1.0.28"
          },
          {
            "category": "proof-failure",
            "file": "crates/semver-1.0.28/src/identifier.rs",
            "line": 317,
            "message": "`identifier-inline_len` has goals that proofs/ doesn't answer",
            "package": "semver-1.0.28"
          },
          {
            "category": "proof-failure",
            "file": "crates/semver-1.0.28/src/identifier.rs",
            "line": 241,
            "message": "`identifier-impl-Drop-for-Identifier-drop` has goals that proofs/ doesn't answer",
            "package": "semver-1.0.28"
          },
          {
            "category": "proof-failure",
            "file": "crates/semver-1.0.28/src/parse.rs",
            "line": 366,
            "message": "`parse-version_req` has goals that proofs/ doesn't answer",
            "package": "semver-1.0.28"
          },
          {
            "category": "proof-failure",
            "file": "crates/semver-1.0.28/src/identifier.rs",
            "line": 281,
            "message": "`identifier-ptr_to_repr` has goals that proofs/ doesn't answer",
            "package": "semver-1.0.28"
          },
          {
            "category": "proof-failure",
            "file": "crates/semver-1.0.28/src/parse.rs",
            "line": 87,
            "message": "`parse-impl-FromStr-for-VersionReq-from_str` has goals that proofs/ doesn't answer",
            "package": "semver-1.0.28"
          },
          {
            "category": "proof-failure",
            "file": "crates/semver-1.0.28/src/identifier.rs",
            "line": 94,
            "message": "no proof can be generated yet for a cast from a number to a pointer, or of a function pointer",
            "package": "semver-1.0.28"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/semver-1.0.28-proved/build.log"
      }
    },
    {
      "crate": "serde",
      "version": "1.0.230",
      "import": {
        "status": "ok",
        "seconds": 1.6,
        "packages": 2,
        "resolved_packages": [
          {
            "name": "serde",
            "version": "1.0.230"
          },
          {
            "name": "serde_core",
            "version": "1.0.230"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [
          "build.rs is not executed by Rattle"
        ],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 39.7,
        "categories": [
          "macro-module"
        ],
        "packages": [
          "serde_core-1.0.230"
        ],
        "root_blocked": false,
        "diagnostics": [
          {
            "category": "macro-module",
            "file": "crates/serde_core-1.0.230/src/crate_root.rs",
            "line": 124,
            "message": "no file was read for this module; if a macro leads to it, see docs/MACROS.md",
            "package": "serde_core-1.0.230"
          },
          {
            "category": "macro-module",
            "file": "crates/serde_core-1.0.230/src/crate_root.rs",
            "line": 126,
            "message": "no file was read for this module; if a macro leads to it, see docs/MACROS.md",
            "package": "serde_core-1.0.230"
          },
          {
            "category": "macro-module",
            "file": "crates/serde_core-1.0.230/src/crate_root.rs",
            "line": 129,
            "message": "no file was read for this module; if a macro leads to it, see docs/MACROS.md",
            "package": "serde_core-1.0.230"
          },
          {
            "category": "macro-module",
            "file": "crates/serde_core-1.0.230/src/crate_root.rs",
            "line": 142,
            "message": "no file was read for this module; if a macro leads to it, see docs/MACROS.md",
            "package": "serde_core-1.0.230"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/serde-1.0.230/build.log"
      }
    },
    {
      "crate": "serde_core",
      "version": "1.0.230",
      "import": {
        "status": "ok",
        "seconds": 2.3,
        "packages": 1,
        "resolved_packages": [
          {
            "name": "serde_core",
            "version": "1.0.230"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [
          "build.rs is not executed by Rattle"
        ],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 28.7,
        "categories": [
          "macro-module"
        ],
        "packages": [
          "serde_core-1.0.230"
        ],
        "root_blocked": true,
        "diagnostics": [
          {
            "category": "macro-module",
            "file": "crates/serde_core-1.0.230/src/crate_root.rs",
            "line": 124,
            "message": "no file was read for this module; if a macro leads to it, see docs/MACROS.md",
            "package": "serde_core-1.0.230"
          },
          {
            "category": "macro-module",
            "file": "crates/serde_core-1.0.230/src/crate_root.rs",
            "line": 126,
            "message": "no file was read for this module; if a macro leads to it, see docs/MACROS.md",
            "package": "serde_core-1.0.230"
          },
          {
            "category": "macro-module",
            "file": "crates/serde_core-1.0.230/src/crate_root.rs",
            "line": 129,
            "message": "no file was read for this module; if a macro leads to it, see docs/MACROS.md",
            "package": "serde_core-1.0.230"
          },
          {
            "category": "macro-module",
            "file": "crates/serde_core-1.0.230/src/crate_root.rs",
            "line": 142,
            "message": "no file was read for this module; if a macro leads to it, see docs/MACROS.md",
            "package": "serde_core-1.0.230"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/serde_core-1.0.230/build.log"
      }
    },
    {
      "crate": "serde_derive",
      "version": "1.0.230",
      "import": {
        "status": "ok",
        "seconds": 1.5,
        "packages": 5,
        "resolved_packages": [
          {
            "name": "proc-macro2",
            "version": "1.0.113"
          },
          {
            "name": "quote",
            "version": "1.0.47"
          },
          {
            "name": "serde_derive",
            "version": "1.0.230"
          },
          {
            "name": "syn",
            "version": "3.0.14"
          },
          {
            "name": "unicode-ident",
            "version": "1.0.27"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [
          "proc-macro crate is not supported by Rattle"
        ],
        "root_warnings": [],
        "package_blockers": {
          "serde_derive": [
            "proc-macro crate is not supported by Rattle"
          ]
        }
      },
      "unproved": {
        "status": "blocked",
        "categories": [
          "importer_blocker"
        ]
      }
    },
    {
      "crate": "serde_json",
      "version": "1.0.157",
      "import": {
        "status": "ok",
        "seconds": 1.8,
        "packages": 5,
        "resolved_packages": [
          {
            "name": "itoa",
            "version": "1.0.19"
          },
          {
            "name": "memchr",
            "version": "2.8.4"
          },
          {
            "name": "serde_core",
            "version": "1.0.230"
          },
          {
            "name": "serde_json",
            "version": "1.0.157"
          },
          {
            "name": "zmij",
            "version": "1.0.23"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [
          "build.rs is not executed by Rattle"
        ],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 45.6,
        "categories": [
          "macro-module",
          "unresolved-name",
          "unsized-pointer-cast",
          "unsized-type"
        ],
        "packages": [
          "itoa-1.0.19",
          "serde_core-1.0.230",
          "zmij-1.0.23"
        ],
        "root_blocked": false,
        "diagnostics": [
          {
            "category": "macro-module",
            "file": "crates/serde_core-1.0.230/src/crate_root.rs",
            "line": 124,
            "message": "no file was read for this module; if a macro leads to it, see docs/MACROS.md",
            "package": "serde_core-1.0.230"
          },
          {
            "category": "macro-module",
            "file": "crates/serde_core-1.0.230/src/crate_root.rs",
            "line": 126,
            "message": "no file was read for this module; if a macro leads to it, see docs/MACROS.md",
            "package": "serde_core-1.0.230"
          },
          {
            "category": "macro-module",
            "file": "crates/serde_core-1.0.230/src/crate_root.rs",
            "line": 129,
            "message": "no file was read for this module; if a macro leads to it, see docs/MACROS.md",
            "package": "serde_core-1.0.230"
          },
          {
            "category": "macro-module",
            "file": "crates/serde_core-1.0.230/src/crate_root.rs",
            "line": 142,
            "message": "no file was read for this module; if a macro leads to it, see docs/MACROS.md",
            "package": "serde_core-1.0.230"
          },
          {
            "category": "unresolved-name",
            "file": "crates/zmij-1.0.23/src/lib.rs",
            "line": 116,
            "message": "nothing named `arch` is in scope",
            "package": "zmij-1.0.23"
          },
          {
            "category": "unsized-pointer-cast",
            "file": "crates/itoa-1.0.19/src/lib.rs",
            "line": 252,
            "message": "expected `&[u8]`, found `&_`",
            "package": "itoa-1.0.19"
          },
          {
            "category": "unsized-type",
            "file": "crates/itoa-1.0.19/src/lib.rs",
            "line": 252,
            "message": "this has no size, so it has to be behind a reference, or in a type such as `Box`",
            "package": "itoa-1.0.19"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/serde_json-1.0.157/build.log"
      }
    },
    {
      "crate": "serde_spanned",
      "version": "1.1.3",
      "import": {
        "status": "ok",
        "seconds": 1.6,
        "packages": 2,
        "resolved_packages": [
          {
            "name": "serde_core",
            "version": "1.0.230"
          },
          {
            "name": "serde_spanned",
            "version": "1.1.3"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 33.8,
        "categories": [
          "macro-module"
        ],
        "packages": [
          "serde_core-1.0.230"
        ],
        "root_blocked": false,
        "diagnostics": [
          {
            "category": "macro-module",
            "file": "crates/serde_core-1.0.230/src/crate_root.rs",
            "line": 124,
            "message": "no file was read for this module; if a macro leads to it, see docs/MACROS.md",
            "package": "serde_core-1.0.230"
          },
          {
            "category": "macro-module",
            "file": "crates/serde_core-1.0.230/src/crate_root.rs",
            "line": 126,
            "message": "no file was read for this module; if a macro leads to it, see docs/MACROS.md",
            "package": "serde_core-1.0.230"
          },
          {
            "category": "macro-module",
            "file": "crates/serde_core-1.0.230/src/crate_root.rs",
            "line": 129,
            "message": "no file was read for this module; if a macro leads to it, see docs/MACROS.md",
            "package": "serde_core-1.0.230"
          },
          {
            "category": "macro-module",
            "file": "crates/serde_core-1.0.230/src/crate_root.rs",
            "line": 142,
            "message": "no file was read for this module; if a macro leads to it, see docs/MACROS.md",
            "package": "serde_core-1.0.230"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/serde_spanned-1.1.3/build.log"
      }
    },
    {
      "crate": "serde_urlencoded",
      "version": "0.7.1",
      "import": {
        "status": "ok",
        "seconds": 1.5,
        "packages": 7,
        "resolved_packages": [
          {
            "name": "form_urlencoded",
            "version": "1.2.3"
          },
          {
            "name": "itoa",
            "version": "1.0.19"
          },
          {
            "name": "percent-encoding",
            "version": "2.3.2"
          },
          {
            "name": "ryu",
            "version": "1.0.23"
          },
          {
            "name": "serde",
            "version": "1.0.230"
          },
          {
            "name": "serde_core",
            "version": "1.0.230"
          },
          {
            "name": "serde_urlencoded",
            "version": "0.7.1"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 27.4,
        "categories": [
          "macro-module",
          "pointer-type-mismatch",
          "unsized-pointer-cast",
          "unsized-type"
        ],
        "packages": [
          "form_urlencoded-1.2.3",
          "itoa-1.0.19",
          "percent-encoding-2.3.2",
          "serde_core-1.0.230"
        ],
        "root_blocked": false,
        "diagnostics": [
          {
            "category": "unsized-type",
            "file": "crates/percent-encoding-2.3.2/src/lib.rs",
            "line": 353,
            "message": "this has no size, so it has to be behind a reference, or in a type such as `Box`",
            "package": "percent-encoding-2.3.2"
          },
          {
            "category": "pointer-type-mismatch",
            "file": "crates/percent-encoding-2.3.2/src/lib.rs",
            "line": 354,
            "message": "expected `*const _`, found `&[u8]`",
            "package": "percent-encoding-2.3.2"
          },
          {
            "category": "unsized-pointer-cast",
            "file": "crates/itoa-1.0.19/src/lib.rs",
            "line": 252,
            "message": "expected `&[u8]`, found `&_`",
            "package": "itoa-1.0.19"
          },
          {
            "category": "unsized-type",
            "file": "crates/itoa-1.0.19/src/lib.rs",
            "line": 252,
            "message": "this has no size, so it has to be behind a reference, or in a type such as `Box`",
            "package": "itoa-1.0.19"
          },
          {
            "category": "unsized-type",
            "file": "crates/form_urlencoded-1.2.3/src/lib.rs",
            "line": 411,
            "message": "this has no size, so it has to be behind a reference, or in a type such as `Box`",
            "package": "form_urlencoded-1.2.3"
          },
          {
            "category": "pointer-type-mismatch",
            "file": "crates/form_urlencoded-1.2.3/src/lib.rs",
            "line": 412,
            "message": "expected `*const _`, found `&[u8]`",
            "package": "form_urlencoded-1.2.3"
          },
          {
            "category": "macro-module",
            "file": "crates/serde_core-1.0.230/src/crate_root.rs",
            "line": 124,
            "message": "no file was read for this module; if a macro leads to it, see docs/MACROS.md",
            "package": "serde_core-1.0.230"
          },
          {
            "category": "macro-module",
            "file": "crates/serde_core-1.0.230/src/crate_root.rs",
            "line": 126,
            "message": "no file was read for this module; if a macro leads to it, see docs/MACROS.md",
            "package": "serde_core-1.0.230"
          },
          {
            "category": "macro-module",
            "file": "crates/serde_core-1.0.230/src/crate_root.rs",
            "line": 129,
            "message": "no file was read for this module; if a macro leads to it, see docs/MACROS.md",
            "package": "serde_core-1.0.230"
          },
          {
            "category": "macro-module",
            "file": "crates/serde_core-1.0.230/src/crate_root.rs",
            "line": 142,
            "message": "no file was read for this module; if a macro leads to it, see docs/MACROS.md",
            "package": "serde_core-1.0.230"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/serde_urlencoded-0.7.1/build.log"
      }
    },
    {
      "crate": "sha1",
      "version": "0.10.7",
      "import": {
        "status": "ok",
        "seconds": 1.5,
        "packages": 8,
        "resolved_packages": [
          {
            "name": "block-buffer",
            "version": "0.10.4"
          },
          {
            "name": "cfg-if",
            "version": "1.0.5"
          },
          {
            "name": "cpufeatures",
            "version": "0.2.17"
          },
          {
            "name": "crypto-common",
            "version": "0.1.7"
          },
          {
            "name": "digest",
            "version": "0.10.7"
          },
          {
            "name": "generic-array",
            "version": "0.14.7"
          },
          {
            "name": "sha1",
            "version": "0.10.7"
          },
          {
            "name": "typenum",
            "version": "1.20.1"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 30.5,
        "categories": [
          "dependent-error",
          "generic-const"
        ],
        "packages": [
          "typenum-1.20.1"
        ],
        "root_blocked": false,
        "diagnostics": [
          {
            "category": "generic-const",
            "file": "crates/typenum-1.20.1/src/int.rs",
            "line": 163,
            "message": "a constant can't depend on a generic parameter, except to forward a bound's constant, or its impl's const parameter (a `usize` in a trait's impl)",
            "package": "typenum-1.20.1"
          },
          {
            "category": "generic-const",
            "file": "crates/typenum-1.20.1/src/int.rs",
            "line": 164,
            "message": "a constant can't depend on a generic parameter, except to forward a bound's constant, or its impl's const parameter (a `usize` in a trait's impl)",
            "package": "typenum-1.20.1"
          },
          {
            "category": "generic-const",
            "file": "crates/typenum-1.20.1/src/int.rs",
            "line": 165,
            "message": "a constant can't depend on a generic parameter, except to forward a bound's constant, or its impl's const parameter (a `usize` in a trait's impl)",
            "package": "typenum-1.20.1"
          },
          {
            "category": "generic-const",
            "file": "crates/typenum-1.20.1/src/int.rs",
            "line": 166,
            "message": "a constant can't depend on a generic parameter, except to forward a bound's constant, or its impl's const parameter (a `usize` in a trait's impl)",
            "package": "typenum-1.20.1"
          },
          {
            "category": "generic-const",
            "file": "crates/typenum-1.20.1/src/int.rs",
            "line": 169,
            "message": "a constant can't depend on a generic parameter, except to forward a bound's constant, or its impl's const parameter (a `usize` in a trait's impl)",
            "package": "typenum-1.20.1"
          },
          {
            "category": "dependent-error",
            "file": "crates/typenum-1.20.1/src/int.rs",
            "line": 1265,
            "message": "this depends on itself, or on an item that has an error",
            "package": "typenum-1.20.1"
          },
          {
            "category": "dependent-error",
            "file": "crates/typenum-1.20.1/src/int.rs",
            "line": 1276,
            "message": "this depends on itself, or on an item that has an error",
            "package": "typenum-1.20.1"
          },
          {
            "category": "dependent-error",
            "file": "crates/typenum-1.20.1/src/int.rs",
            "line": 1287,
            "message": "this depends on itself, or on an item that has an error",
            "package": "typenum-1.20.1"
          },
          {
            "category": "dependent-error",
            "file": "crates/typenum-1.20.1/src/int.rs",
            "line": 1298,
            "message": "this depends on itself, or on an item that has an error",
            "package": "typenum-1.20.1"
          },
          {
            "category": "dependent-error",
            "file": "crates/typenum-1.20.1/src/int.rs",
            "line": 1309,
            "message": "this depends on itself, or on an item that has an error",
            "package": "typenum-1.20.1"
          },
          {
            "category": "generic-const",
            "file": "crates/typenum-1.20.1/src/uint.rs",
            "line": 164,
            "message": "a constant can't depend on a generic parameter, except to forward a bound's constant, or its impl's const parameter (a `usize` in a trait's impl)",
            "package": "typenum-1.20.1"
          },
          {
            "category": "generic-const",
            "file": "crates/typenum-1.20.1/src/uint.rs",
            "line": 165,
            "message": "a constant can't depend on a generic parameter, except to forward a bound's constant, or its impl's const parameter (a `usize` in a trait's impl)",
            "package": "typenum-1.20.1"
          },
          {
            "category": "generic-const",
            "file": "crates/typenum-1.20.1/src/uint.rs",
            "line": 166,
            "message": "a constant can't depend on a generic parameter, except to forward a bound's constant, or its impl's const parameter (a `usize` in a trait's impl)",
            "package": "typenum-1.20.1"
          },
          {
            "category": "generic-const",
            "file": "crates/typenum-1.20.1/src/uint.rs",
            "line": 167,
            "message": "a constant can't depend on a generic parameter, except to forward a bound's constant, or its impl's const parameter (a `usize` in a trait's impl)",
            "package": "typenum-1.20.1"
          },
          {
            "category": "generic-const",
            "file": "crates/typenum-1.20.1/src/uint.rs",
            "line": 170,
            "message": "a constant can't depend on a generic parameter, except to forward a bound's constant, or its impl's const parameter (a `usize` in a trait's impl)",
            "package": "typenum-1.20.1"
          },
          {
            "category": "generic-const",
            "file": "crates/typenum-1.20.1/src/uint.rs",
            "line": 172,
            "message": "a constant can't depend on a generic parameter, except to forward a bound's constant, or its impl's const parameter (a `usize` in a trait's impl)",
            "package": "typenum-1.20.1"
          },
          {
            "category": "generic-const",
            "file": "crates/typenum-1.20.1/src/uint.rs",
            "line": 173,
            "message": "a constant can't depend on a generic parameter, except to forward a bound's constant, or its impl's const parameter (a `usize` in a trait's impl)",
            "package": "typenum-1.20.1"
          },
          {
            "category": "generic-const",
            "file": "crates/typenum-1.20.1/src/uint.rs",
            "line": 174,
            "message": "a constant can't depend on a generic parameter, except to forward a bound's constant, or its impl's const parameter (a `usize` in a trait's impl)",
            "package": "typenum-1.20.1"
          },
          {
            "category": "generic-const",
            "file": "crates/typenum-1.20.1/src/uint.rs",
            "line": 175,
            "message": "a constant can't depend on a generic parameter, except to forward a bound's constant, or its impl's const parameter (a `usize` in a trait's impl)",
            "package": "typenum-1.20.1"
          },
          {
            "category": "generic-const",
            "file": "crates/typenum-1.20.1/src/uint.rs",
            "line": 178,
            "message": "a constant can't depend on a generic parameter, except to forward a bound's constant, or its impl's const parameter (a `usize` in a trait's impl)",
            "package": "typenum-1.20.1"
          },
          {
            "category": "dependent-error",
            "file": "crates/typenum-1.20.1/src/uint.rs",
            "line": 2533,
            "message": "this depends on itself, or on an item that has an error",
            "package": "typenum-1.20.1"
          },
          {
            "category": "dependent-error",
            "file": "crates/typenum-1.20.1/src/uint.rs",
            "line": 2545,
            "message": "this depends on itself, or on an item that has an error",
            "package": "typenum-1.20.1"
          },
          {
            "category": "dependent-error",
            "file": "crates/typenum-1.20.1/src/uint.rs",
            "line": 2557,
            "message": "this depends on itself, or on an item that has an error",
            "package": "typenum-1.20.1"
          },
          {
            "category": "dependent-error",
            "file": "crates/typenum-1.20.1/src/uint.rs",
            "line": 2569,
            "message": "this depends on itself, or on an item that has an error",
            "package": "typenum-1.20.1"
          },
          {
            "category": "dependent-error",
            "file": "crates/typenum-1.20.1/src/uint.rs",
            "line": 2581,
            "message": "this depends on itself, or on an item that has an error",
            "package": "typenum-1.20.1"
          },
          {
            "category": "dependent-error",
            "file": "crates/typenum-1.20.1/src/uint.rs",
            "line": 2606,
            "message": "this depends on itself, or on an item that has an error",
            "package": "typenum-1.20.1"
          },
          {
            "category": "dependent-error",
            "file": "crates/typenum-1.20.1/src/uint.rs",
            "line": 2618,
            "message": "this depends on itself, or on an item that has an error",
            "package": "typenum-1.20.1"
          },
          {
            "category": "dependent-error",
            "file": "crates/typenum-1.20.1/src/uint.rs",
            "line": 2630,
            "message": "this depends on itself, or on an item that has an error",
            "package": "typenum-1.20.1"
          },
          {
            "category": "dependent-error",
            "file": "crates/typenum-1.20.1/src/uint.rs",
            "line": 2642,
            "message": "this depends on itself, or on an item that has an error",
            "package": "typenum-1.20.1"
          },
          {
            "category": "dependent-error",
            "file": "crates/typenum-1.20.1/src/uint.rs",
            "line": 2654,
            "message": "this depends on itself, or on an item that has an error",
            "package": "typenum-1.20.1"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/sha1-0.10.7/build.log"
      }
    },
    {
      "crate": "sha2",
      "version": "0.11.3",
      "import": {
        "status": "ok",
        "seconds": 1.4,
        "packages": 9,
        "resolved_packages": [
          {
            "name": "block-buffer",
            "version": "0.12.3"
          },
          {
            "name": "cfg-if",
            "version": "1.0.5"
          },
          {
            "name": "const-oid",
            "version": "0.10.3"
          },
          {
            "name": "cpufeatures",
            "version": "0.3.2"
          },
          {
            "name": "crypto-common",
            "version": "0.2.2"
          },
          {
            "name": "digest",
            "version": "0.11.3"
          },
          {
            "name": "hybrid-array",
            "version": "0.4.16"
          },
          {
            "name": "sha2",
            "version": "0.11.3"
          },
          {
            "name": "typenum",
            "version": "1.20.1"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 29.5,
        "categories": [
          "unsized-type",
          "unsupported-macro"
        ],
        "packages": [
          "const-oid-0.10.3",
          "cpufeatures-0.3.2"
        ],
        "root_blocked": false,
        "diagnostics": [
          {
            "category": "unsized-type",
            "file": "crates/const-oid-0.10.3/src/lib.rs",
            "line": 299,
            "message": "this has no size, so it has to be behind a reference, or in a type such as `Box`",
            "package": "const-oid-0.10.3"
          },
          {
            "category": "unsupported-macro",
            "file": "crates/cpufeatures-0.3.2/src/x86.rs",
            "line": 6,
            "message": "no macro named `include` is in scope",
            "package": "cpufeatures-0.3.2"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/sha2-0.11.3/build.log"
      }
    },
    {
      "crate": "sharded-slab",
      "version": "0.1.7",
      "import": {
        "status": "ok",
        "seconds": 0.9,
        "packages": 2,
        "resolved_packages": [
          {
            "name": "lazy_static",
            "version": "1.5.1"
          },
          {
            "name": "sharded-slab",
            "version": "0.1.7"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 28.7,
        "categories": [
          "unresolved-name"
        ],
        "packages": [
          "lazy_static-1.5.1"
        ],
        "root_blocked": false,
        "diagnostics": [
          {
            "category": "unresolved-name",
            "file": "crates/lazy_static-1.5.1/src/inline_lazy.rs",
            "line": 16,
            "message": "nothing named `ONCE_INIT` is in scope",
            "package": "lazy_static-1.5.1"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/sharded-slab-0.1.7/build.log"
      }
    },
    {
      "crate": "shlex",
      "version": "2.0.1",
      "import": {
        "status": "ok",
        "seconds": 0.8,
        "packages": 1,
        "resolved_packages": [
          {
            "name": "shlex",
            "version": "2.0.1"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 30.5,
        "categories": [
          "missing-method"
        ],
        "packages": [
          "shlex-2.0.1"
        ],
        "root_blocked": true,
        "diagnostics": [
          {
            "category": "missing-method",
            "file": "crates/shlex-2.0.1/src/bytes.rs",
            "line": 195,
            "message": "`Vec<Cow<&[u8], Vec<u8, Global>>, Global>` has no method `join` in scope",
            "package": "shlex-2.0.1"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/shlex-2.0.1/build.log"
      }
    },
    {
      "crate": "signal-hook-registry",
      "version": "1.4.9",
      "import": {
        "status": "ok",
        "seconds": 2.1,
        "packages": 3,
        "resolved_packages": [
          {
            "name": "errno",
            "version": "0.3.15"
          },
          {
            "name": "libc",
            "version": "0.2.192"
          },
          {
            "name": "signal-hook-registry",
            "version": "1.4.9"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 29.5,
        "categories": [
          "unsafe-required",
          "unsupported-attribute"
        ],
        "packages": [
          "libc-0.2.192"
        ],
        "root_blocked": false,
        "diagnostics": [
          {
            "category": "unsupported-attribute",
            "file": "crates/libc-0.2.192/src/lib.rs",
            "line": 192,
            "message": "unknown attribute",
            "package": "libc-0.2.192"
          },
          {
            "category": "unsupported-attribute",
            "file": "crates/libc-0.2.192/src/lib.rs",
            "line": 193,
            "message": "unknown attribute",
            "package": "libc-0.2.192"
          },
          {
            "category": "unsafe-required",
            "file": "crates/libc-0.2.192/src/new/common/linux_like/pthread.rs",
            "line": 3,
            "message": "what an `extern \"C\"` or `extern \"Rattle\"` block declares is assumed, so it must be `unsafe`",
            "package": "libc-0.2.192"
          },
          {
            "category": "unsafe-required",
            "file": "crates/libc-0.2.192/src/new/common/posix/pthread.rs",
            "line": 7,
            "message": "what an `extern \"C\"` or `extern \"Rattle\"` block declares is assumed, so it must be `unsafe`",
            "package": "libc-0.2.192"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/signal-hook-registry-1.4.9/build.log"
      }
    },
    {
      "crate": "signature",
      "version": "3.0.0",
      "import": {
        "status": "ok",
        "seconds": 0.9,
        "packages": 1,
        "resolved_packages": [
          {
            "name": "signature",
            "version": "3.0.0"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "accepted",
        "exit_code": 0,
        "seconds": 32.2,
        "categories": [],
        "packages": [],
        "root_blocked": false,
        "diagnostics": [],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/signature-3.0.0/build.log"
      },
      "proved": {
        "status": "accepted",
        "exit_code": 0,
        "seconds": 31.9,
        "categories": [],
        "packages": [],
        "root_blocked": false,
        "diagnostics": [],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/signature-3.0.0-proved/build.log"
      }
    },
    {
      "crate": "simd-adler32",
      "version": "0.3.10",
      "import": {
        "status": "ok",
        "seconds": 2.0,
        "packages": 1,
        "resolved_packages": [
          {
            "name": "simd-adler32",
            "version": "0.3.10"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 28.3,
        "categories": [
          "unsupported-attribute"
        ],
        "packages": [
          "simd-adler32-0.3.10"
        ],
        "root_blocked": true,
        "diagnostics": [
          {
            "category": "unsupported-attribute",
            "file": "crates/simd-adler32-0.3.10/src/imp/avx2.rs",
            "line": 56,
            "message": "unknown attribute",
            "package": "simd-adler32-0.3.10"
          },
          {
            "category": "unsupported-attribute",
            "file": "crates/simd-adler32-0.3.10/src/imp/sse2.rs",
            "line": 56,
            "message": "unknown attribute",
            "package": "simd-adler32-0.3.10"
          },
          {
            "category": "unsupported-attribute",
            "file": "crates/simd-adler32-0.3.10/src/imp/ssse3.rs",
            "line": 56,
            "message": "unknown attribute",
            "package": "simd-adler32-0.3.10"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/simd-adler32-0.3.10/build.log"
      }
    },
    {
      "crate": "siphasher",
      "version": "1.0.5",
      "import": {
        "status": "ok",
        "seconds": 0.8,
        "packages": 1,
        "resolved_packages": [
          {
            "name": "siphasher",
            "version": "1.0.5"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 29.1,
        "categories": [
          "unresolved-name"
        ],
        "packages": [
          "siphasher-1.0.5"
        ],
        "root_blocked": true,
        "diagnostics": [
          {
            "category": "unresolved-name",
            "file": "crates/siphasher-1.0.5/src/sip128.rs",
            "line": 33,
            "message": "nothing named `read_volatile` is in scope",
            "package": "siphasher-1.0.5"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/siphasher-1.0.5/build.log"
      }
    },
    {
      "crate": "slab",
      "version": "0.4.12",
      "import": {
        "status": "ok",
        "seconds": 0.8,
        "packages": 1,
        "resolved_packages": [
          {
            "name": "slab",
            "version": "0.4.12"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 30.7,
        "categories": [
          "final-trait-method-override"
        ],
        "packages": [
          "slab-0.4.12"
        ],
        "root_blocked": true,
        "diagnostics": [
          {
            "category": "final-trait-method-override",
            "file": "crates/slab-0.4.12/src/lib.rs",
            "line": 167,
            "message": "delete this override: the trait's method is `final`, as is any provided one that is `async` or returns `impl Trait`. If another method of the impl calls it, as a `clone` may call `clone_from`, move its body into a function of its own",
            "package": "slab-0.4.12"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/slab-0.4.12/build.log"
      }
    },
    {
      "crate": "smallvec",
      "version": "1.16.7",
      "import": {
        "status": "ok",
        "seconds": 0.9,
        "packages": 1,
        "resolved_packages": [
          {
            "name": "smallvec",
            "version": "1.16.7"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 28.9,
        "categories": [
          "syntax-unsupported",
          "union-unsupported"
        ],
        "packages": [
          "smallvec-1.16.7"
        ],
        "root_blocked": true,
        "diagnostics": [
          {
            "category": "union-unsupported",
            "file": "crates/smallvec-1.16.7/src/lib.rs",
            "line": 704,
            "message": "unions aren't supported yet",
            "package": "smallvec-1.16.7"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/smallvec-1.16.7/src/specialization.rs",
            "line": 19,
            "message": "expected an item",
            "package": "smallvec-1.16.7"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/smallvec-1.16.7/build.log"
      }
    },
    {
      "crate": "socket2",
      "version": "0.6.7",
      "import": {
        "status": "ok",
        "seconds": 1.2,
        "packages": 2,
        "resolved_packages": [
          {
            "name": "libc",
            "version": "0.2.192"
          },
          {
            "name": "socket2",
            "version": "0.6.7"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 30.1,
        "categories": [
          "unsafe-required",
          "unsupported-attribute"
        ],
        "packages": [
          "libc-0.2.192"
        ],
        "root_blocked": false,
        "diagnostics": [
          {
            "category": "unsupported-attribute",
            "file": "crates/libc-0.2.192/src/lib.rs",
            "line": 192,
            "message": "unknown attribute",
            "package": "libc-0.2.192"
          },
          {
            "category": "unsupported-attribute",
            "file": "crates/libc-0.2.192/src/lib.rs",
            "line": 193,
            "message": "unknown attribute",
            "package": "libc-0.2.192"
          },
          {
            "category": "unsafe-required",
            "file": "crates/libc-0.2.192/src/new/common/linux_like/pthread.rs",
            "line": 3,
            "message": "what an `extern \"C\"` or `extern \"Rattle\"` block declares is assumed, so it must be `unsafe`",
            "package": "libc-0.2.192"
          },
          {
            "category": "unsafe-required",
            "file": "crates/libc-0.2.192/src/new/common/posix/pthread.rs",
            "line": 7,
            "message": "what an `extern \"C\"` or `extern \"Rattle\"` block declares is assumed, so it must be `unsafe`",
            "package": "libc-0.2.192"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/socket2-0.6.7/build.log"
      }
    },
    {
      "crate": "spin",
      "version": "0.12.3",
      "import": {
        "status": "ok",
        "seconds": 1.1,
        "packages": 3,
        "resolved_packages": [
          {
            "name": "lock_api",
            "version": "0.4.14"
          },
          {
            "name": "scopeguard",
            "version": "1.2.0"
          },
          {
            "name": "spin",
            "version": "0.12.3"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [
          "dependency alias lock_api_crate differs from crate target lock_api"
        ],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 31.0,
        "categories": [
          "generic-const"
        ],
        "packages": [
          "lock_api-0.4.14"
        ],
        "root_blocked": false,
        "diagnostics": [
          {
            "category": "generic-const",
            "file": "crates/lock_api-0.4.14/src/remutex.rs",
            "line": 80,
            "message": "a constant can't depend on a generic parameter, except to forward a bound's constant, or its impl's const parameter (a `usize` in a trait's impl)",
            "package": "lock_api-0.4.14"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/spin-0.12.3/build.log"
      }
    },
    {
      "crate": "spki",
      "version": "0.8.1",
      "import": {
        "status": "ok",
        "seconds": 1.7,
        "packages": 3,
        "resolved_packages": [
          {
            "name": "const-oid",
            "version": "0.10.3"
          },
          {
            "name": "der",
            "version": "0.8.3"
          },
          {
            "name": "spki",
            "version": "0.8.1"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 27.6,
        "categories": [
          "unsized-type"
        ],
        "packages": [
          "const-oid-0.10.3"
        ],
        "root_blocked": false,
        "diagnostics": [
          {
            "category": "unsized-type",
            "file": "crates/const-oid-0.10.3/src/lib.rs",
            "line": 299,
            "message": "this has no size, so it has to be behind a reference, or in a type such as `Box`",
            "package": "const-oid-0.10.3"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/spki-0.8.1/build.log"
      }
    },
    {
      "crate": "stable_deref_trait",
      "version": "1.2.1",
      "import": {
        "status": "ok",
        "seconds": 0.9,
        "packages": 1,
        "resolved_packages": [
          {
            "name": "stable_deref_trait",
            "version": "1.2.1"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 31.0,
        "categories": [
          "other"
        ],
        "packages": [
          "stable_deref_trait-1.2.1"
        ],
        "root_blocked": true,
        "diagnostics": [
          {
            "category": "other",
            "file": "crates/stable_deref_trait-1.2.1/src/lib.rs",
            "line": 161,
            "message": "a supertrait, or the bound of an associated type, needs an impl of `Deref`",
            "package": "stable_deref_trait-1.2.1"
          },
          {
            "category": "other",
            "file": "crates/stable_deref_trait-1.2.1/src/lib.rs",
            "line": 163,
            "message": "a supertrait, or the bound of an associated type, needs an impl of `Deref`",
            "package": "stable_deref_trait-1.2.1"
          },
          {
            "category": "other",
            "file": "crates/stable_deref_trait-1.2.1/src/lib.rs",
            "line": 165,
            "message": "a supertrait, or the bound of an associated type, needs an impl of `Deref`",
            "package": "stable_deref_trait-1.2.1"
          },
          {
            "category": "other",
            "file": "crates/stable_deref_trait-1.2.1/src/lib.rs",
            "line": 167,
            "message": "a supertrait, or the bound of an associated type, needs an impl of `Deref`",
            "package": "stable_deref_trait-1.2.1"
          },
          {
            "category": "other",
            "file": "crates/stable_deref_trait-1.2.1/src/lib.rs",
            "line": 169,
            "message": "a supertrait, or the bound of an associated type, needs an impl of `Deref`",
            "package": "stable_deref_trait-1.2.1"
          },
          {
            "category": "other",
            "file": "crates/stable_deref_trait-1.2.1/src/lib.rs",
            "line": 172,
            "message": "a supertrait, or the bound of an associated type, needs an impl of `Deref`",
            "package": "stable_deref_trait-1.2.1"
          },
          {
            "category": "other",
            "file": "crates/stable_deref_trait-1.2.1/src/lib.rs",
            "line": 174,
            "message": "a supertrait, or the bound of an associated type, needs an impl of `Deref`",
            "package": "stable_deref_trait-1.2.1"
          },
          {
            "category": "other",
            "file": "crates/stable_deref_trait-1.2.1/src/lib.rs",
            "line": 176,
            "message": "a supertrait, or the bound of an associated type, needs an impl of `Deref`",
            "package": "stable_deref_trait-1.2.1"
          },
          {
            "category": "other",
            "file": "crates/stable_deref_trait-1.2.1/src/lib.rs",
            "line": 178,
            "message": "a supertrait, or the bound of an associated type, needs an impl of `Deref`",
            "package": "stable_deref_trait-1.2.1"
          },
          {
            "category": "other",
            "file": "crates/stable_deref_trait-1.2.1/src/lib.rs",
            "line": 180,
            "message": "a supertrait, or the bound of an associated type, needs an impl of `Deref`",
            "package": "stable_deref_trait-1.2.1"
          },
          {
            "category": "other",
            "file": "crates/stable_deref_trait-1.2.1/src/lib.rs",
            "line": 200,
            "message": "a supertrait, or the bound of an associated type, needs an impl of `Deref`",
            "package": "stable_deref_trait-1.2.1"
          },
          {
            "category": "other",
            "file": "crates/stable_deref_trait-1.2.1/src/lib.rs",
            "line": 202,
            "message": "a supertrait, or the bound of an associated type, needs an impl of `Deref`",
            "package": "stable_deref_trait-1.2.1"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/stable_deref_trait-1.2.1/build.log"
      }
    },
    {
      "crate": "static_assertions",
      "version": "1.1.0",
      "import": {
        "status": "ok",
        "seconds": 0.9,
        "packages": 1,
        "resolved_packages": [
          {
            "name": "static_assertions",
            "version": "1.1.0"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "accepted",
        "exit_code": 0,
        "seconds": 26.9,
        "categories": [],
        "packages": [],
        "root_blocked": false,
        "diagnostics": [],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/static_assertions-1.1.0/build.log"
      },
      "proved": {
        "status": "accepted",
        "exit_code": 0,
        "seconds": 30.4,
        "categories": [],
        "packages": [],
        "root_blocked": false,
        "diagnostics": [],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/static_assertions-1.1.0-proved/build.log"
      }
    },
    {
      "crate": "strsim",
      "version": "0.11.1",
      "import": {
        "status": "ok",
        "seconds": 1.3,
        "packages": 1,
        "resolved_packages": [
          {
            "name": "strsim",
            "version": "0.11.1"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "accepted",
        "exit_code": 0,
        "seconds": 31.1,
        "categories": [],
        "packages": [],
        "root_blocked": false,
        "diagnostics": [],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/strsim-0.11.1/build.log"
      },
      "proved": {
        "status": "accepted",
        "exit_code": 0,
        "seconds": 36.8,
        "categories": [],
        "packages": [],
        "root_blocked": false,
        "diagnostics": [],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/strsim-0.11.1-proved/build.log"
      }
    },
    {
      "crate": "strum",
      "version": "0.28.0",
      "import": {
        "status": "ok",
        "seconds": 0.9,
        "packages": 1,
        "resolved_packages": [
          {
            "name": "strum",
            "version": "0.28.0"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "accepted",
        "exit_code": 0,
        "seconds": 29.8,
        "categories": [],
        "packages": [],
        "root_blocked": false,
        "diagnostics": [],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/strum-0.28.0/build.log"
      },
      "proved": {
        "status": "accepted",
        "exit_code": 0,
        "seconds": 30.4,
        "categories": [],
        "packages": [],
        "root_blocked": false,
        "diagnostics": [],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/strum-0.28.0-proved/build.log"
      }
    },
    {
      "crate": "strum_macros",
      "version": "0.28.0",
      "import": {
        "status": "ok",
        "seconds": 1.1,
        "packages": 6,
        "resolved_packages": [
          {
            "name": "heck",
            "version": "0.5.0"
          },
          {
            "name": "proc-macro2",
            "version": "1.0.113"
          },
          {
            "name": "quote",
            "version": "1.0.47"
          },
          {
            "name": "strum_macros",
            "version": "0.28.0"
          },
          {
            "name": "syn",
            "version": "2.0.119"
          },
          {
            "name": "unicode-ident",
            "version": "1.0.27"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [
          "proc-macro crate is not supported by Rattle"
        ],
        "root_warnings": [],
        "package_blockers": {
          "strum_macros": [
            "proc-macro crate is not supported by Rattle"
          ]
        }
      },
      "unproved": {
        "status": "blocked",
        "categories": [
          "importer_blocker"
        ]
      }
    },
    {
      "crate": "subtle",
      "version": "2.6.1",
      "import": {
        "status": "ok",
        "seconds": 1.6,
        "packages": 1,
        "resolved_packages": [
          {
            "name": "subtle",
            "version": "2.6.1"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 32.7,
        "categories": [
          "unresolved-name"
        ],
        "packages": [
          "subtle-2.6.1"
        ],
        "root_blocked": true,
        "diagnostics": [
          {
            "category": "unresolved-name",
            "file": "crates/subtle-2.6.1/src/lib.rs",
            "line": 232,
            "message": "nothing named `read_volatile` is in scope",
            "package": "subtle-2.6.1"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/subtle-2.6.1/build.log"
      }
    },
    {
      "crate": "syn",
      "version": "3.0.10",
      "import": {
        "status": "ok",
        "seconds": 3.0,
        "packages": 4,
        "resolved_packages": [
          {
            "name": "proc-macro2",
            "version": "1.0.113"
          },
          {
            "name": "quote",
            "version": "1.0.47"
          },
          {
            "name": "syn",
            "version": "3.0.10"
          },
          {
            "name": "unicode-ident",
            "version": "1.0.27"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 45.7,
        "categories": [
          "unresolved-name"
        ],
        "packages": [
          "proc-macro2-1.0.113"
        ],
        "root_blocked": false,
        "diagnostics": [
          {
            "category": "unresolved-name",
            "file": "crates/proc-macro2-1.0.113/src/lib.rs",
            "line": 143,
            "message": "nothing named `proc_macro` is in scope",
            "package": "proc-macro2-1.0.113"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/syn-3.0.10/build.log"
      }
    },
    {
      "crate": "sync_wrapper",
      "version": "1.0.3",
      "import": {
        "status": "ok",
        "seconds": 1.2,
        "packages": 1,
        "resolved_packages": [
          {
            "name": "sync_wrapper",
            "version": "1.0.3"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 32.5,
        "categories": [
          "other"
        ],
        "packages": [
          "sync_wrapper-1.0.3"
        ],
        "root_blocked": true,
        "diagnostics": [
          {
            "category": "other",
            "file": "crates/sync_wrapper-1.0.3/src/lib.rs",
            "line": 139,
            "message": "this type or trait has no member `map_unchecked_mut`",
            "package": "sync_wrapper-1.0.3"
          },
          {
            "category": "other",
            "file": "crates/sync_wrapper-1.0.3/src/lib.rs",
            "line": 212,
            "message": "calls of this method on a pinned pointer aren't supported yet",
            "package": "sync_wrapper-1.0.3"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/sync_wrapper-1.0.3/build.log"
      }
    },
    {
      "crate": "synstructure",
      "version": "0.14.0",
      "import": {
        "status": "ok",
        "seconds": 1.2,
        "packages": 5,
        "resolved_packages": [
          {
            "name": "proc-macro2",
            "version": "1.0.113"
          },
          {
            "name": "quote",
            "version": "1.0.47"
          },
          {
            "name": "syn",
            "version": "3.0.14"
          },
          {
            "name": "synstructure",
            "version": "0.14.0"
          },
          {
            "name": "unicode-ident",
            "version": "1.0.27"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 30.0,
        "categories": [
          "unresolved-name"
        ],
        "packages": [
          "proc-macro2-1.0.113"
        ],
        "root_blocked": false,
        "diagnostics": [
          {
            "category": "unresolved-name",
            "file": "crates/proc-macro2-1.0.113/src/lib.rs",
            "line": 143,
            "message": "nothing named `proc_macro` is in scope",
            "package": "proc-macro2-1.0.113"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/synstructure-0.14.0/build.log"
      }
    },
    {
      "crate": "tempfile",
      "version": "3.27.0",
      "import": {
        "status": "ok",
        "seconds": 2.6,
        "packages": 9,
        "resolved_packages": [
          {
            "name": "bitflags",
            "version": "2.13.4"
          },
          {
            "name": "cfg-if",
            "version": "1.0.5"
          },
          {
            "name": "fastrand",
            "version": "2.5.0"
          },
          {
            "name": "getrandom",
            "version": "0.4.4"
          },
          {
            "name": "libc",
            "version": "0.2.192"
          },
          {
            "name": "linux-raw-sys",
            "version": "0.12.1"
          },
          {
            "name": "once_cell",
            "version": "1.21.4"
          },
          {
            "name": "rustix",
            "version": "1.1.7"
          },
          {
            "name": "tempfile",
            "version": "3.27.0"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 30.6,
        "categories": [
          "final-trait-method-override"
        ],
        "packages": [
          "once_cell-1.21.4"
        ],
        "root_blocked": false,
        "diagnostics": [
          {
            "category": "final-trait-method-override",
            "file": "crates/once_cell-1.21.4/src/lib.rs",
            "line": 456,
            "message": "delete this override: the trait's method is `final`, as is any provided one that is `async` or returns `impl Trait`. If another method of the impl calls it, as a `clone` may call `clone_from`, move its body into a function of its own",
            "package": "once_cell-1.21.4"
          },
          {
            "category": "final-trait-method-override",
            "file": "crates/once_cell-1.21.4/src/lib.rs",
            "line": 936,
            "message": "delete this override: the trait's method is `final`, as is any provided one that is `async` or returns `impl Trait`. If another method of the impl calls it, as a `clone` may call `clone_from`, move its body into a function of its own",
            "package": "once_cell-1.21.4"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/tempfile-3.27.0/build.log"
      }
    },
    {
      "crate": "termcolor",
      "version": "1.4.1",
      "import": {
        "status": "ok",
        "seconds": 2.2,
        "packages": 1,
        "resolved_packages": [
          {
            "name": "termcolor",
            "version": "1.4.1"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "accepted",
        "exit_code": 0,
        "seconds": 27.4,
        "categories": [],
        "packages": [],
        "root_blocked": false,
        "diagnostics": [],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/termcolor-1.4.1/build.log"
      },
      "proved": {
        "status": "accepted",
        "exit_code": 0,
        "seconds": 28.8,
        "categories": [],
        "packages": [],
        "root_blocked": false,
        "diagnostics": [],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/termcolor-1.4.1-proved/build.log"
      }
    },
    {
      "crate": "thiserror",
      "version": "2.0.21",
      "import": {
        "status": "ok",
        "seconds": 2.0,
        "packages": 6,
        "resolved_packages": [
          {
            "name": "proc-macro2",
            "version": "1.0.113"
          },
          {
            "name": "quote",
            "version": "1.0.47"
          },
          {
            "name": "syn",
            "version": "3.0.14"
          },
          {
            "name": "thiserror",
            "version": "2.0.21"
          },
          {
            "name": "thiserror-impl",
            "version": "2.0.21"
          },
          {
            "name": "unicode-ident",
            "version": "1.0.27"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [
          "build.rs is not executed by Rattle"
        ],
        "package_blockers": {
          "thiserror-impl": [
            "proc-macro crate is not supported by Rattle"
          ]
        }
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 19.0,
        "categories": [
          "importer-blocked-dependency"
        ],
        "packages": [
          "thiserror-impl-2.0.21"
        ],
        "root_blocked": false,
        "diagnostics": [
          {
            "category": "importer-blocked-dependency",
            "file": "crates/thiserror-impl-2.0.21/BUILD.bazel",
            "line": 0,
            "message": "missing imported package crates/thiserror-impl-2.0.21 (blocked dependency)",
            "package": "thiserror-impl-2.0.21"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/thiserror-2.0.21/build.log"
      }
    },
    {
      "crate": "thiserror-impl",
      "version": "2.0.21",
      "import": {
        "status": "ok",
        "seconds": 1.9,
        "packages": 5,
        "resolved_packages": [
          {
            "name": "proc-macro2",
            "version": "1.0.113"
          },
          {
            "name": "quote",
            "version": "1.0.47"
          },
          {
            "name": "syn",
            "version": "3.0.14"
          },
          {
            "name": "thiserror-impl",
            "version": "2.0.21"
          },
          {
            "name": "unicode-ident",
            "version": "1.0.27"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [
          "proc-macro crate is not supported by Rattle"
        ],
        "root_warnings": [],
        "package_blockers": {
          "thiserror-impl": [
            "proc-macro crate is not supported by Rattle"
          ]
        }
      },
      "unproved": {
        "status": "blocked",
        "categories": [
          "importer_blocker"
        ]
      }
    },
    {
      "crate": "thread_local",
      "version": "1.1.10",
      "import": {
        "status": "ok",
        "seconds": 1.2,
        "packages": 2,
        "resolved_packages": [
          {
            "name": "cfg-if",
            "version": "1.0.5"
          },
          {
            "name": "thread_local",
            "version": "1.1.10"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 28.4,
        "categories": [
          "generic-const"
        ],
        "packages": [
          "thread_local-1.1.10"
        ],
        "root_blocked": true,
        "diagnostics": [
          {
            "category": "generic-const",
            "file": "crates/thread_local-1.1.10/src/lib.rs",
            "line": 168,
            "message": "a constant can't depend on a generic parameter, except to forward a bound's constant, or its impl's const parameter (a `usize` in a trait's impl)",
            "package": "thread_local-1.1.10"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/thread_local-1.1.10/build.log"
      }
    },
    {
      "crate": "time",
      "version": "0.3.55",
      "import": {
        "status": "ok",
        "seconds": 2.7,
        "packages": 5,
        "resolved_packages": [
          {
            "name": "deranged",
            "version": "0.5.9"
          },
          {
            "name": "num-conv",
            "version": "0.2.2"
          },
          {
            "name": "powerfmt",
            "version": "0.2.1"
          },
          {
            "name": "time",
            "version": "0.3.55"
          },
          {
            "name": "time-core",
            "version": "0.1.9"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 28.6,
        "categories": [
          "syntax-unsupported"
        ],
        "packages": [
          "powerfmt-0.2.1",
          "time-core-0.1.9"
        ],
        "root_blocked": false,
        "diagnostics": [
          {
            "category": "syntax-unsupported",
            "file": "crates/time-core-0.1.9/src/unit.rs",
            "line": 292,
            "message": "not supported yet: const parameters other than `bool`, `char` and integers of up to 64 bits",
            "package": "time-core-0.1.9"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/time-core-0.1.9/src/unit.rs",
            "line": 26,
            "message": "not supported yet: const parameters other than `bool`, `char` and integers of up to 64 bits",
            "package": "time-core-0.1.9"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/time-core-0.1.9/src/unit.rs",
            "line": 113,
            "message": "not supported yet: const parameters other than `bool`, `char` and integers of up to 64 bits",
            "package": "time-core-0.1.9"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/time-core-0.1.9/src/unit.rs",
            "line": 120,
            "message": "not supported yet: const parameters other than `bool`, `char` and integers of up to 64 bits",
            "package": "time-core-0.1.9"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/time-core-0.1.9/src/unit.rs",
            "line": 97,
            "message": "not supported yet: const parameters other than `bool`, `char` and integers of up to 64 bits",
            "package": "time-core-0.1.9"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/time-core-0.1.9/src/unit.rs",
            "line": 104,
            "message": "not supported yet: const parameters other than `bool`, `char` and integers of up to 64 bits",
            "package": "time-core-0.1.9"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/powerfmt-0.2.1/src/smart_display_impls.rs",
            "line": 50,
            "message": "not supported yet: an impl for `str` or a slice, of another crate's trait or with an associated type",
            "package": "powerfmt-0.2.1"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/time-0.3.55/build.log"
      }
    },
    {
      "crate": "time-core",
      "version": "0.1.9",
      "import": {
        "status": "ok",
        "seconds": 0.7,
        "packages": 1,
        "resolved_packages": [
          {
            "name": "time-core",
            "version": "0.1.9"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 26.7,
        "categories": [
          "syntax-unsupported"
        ],
        "packages": [
          "time-core-0.1.9"
        ],
        "root_blocked": true,
        "diagnostics": [
          {
            "category": "syntax-unsupported",
            "file": "crates/time-core-0.1.9/src/unit.rs",
            "line": 292,
            "message": "not supported yet: const parameters other than `bool`, `char` and integers of up to 64 bits",
            "package": "time-core-0.1.9"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/time-core-0.1.9/src/unit.rs",
            "line": 26,
            "message": "not supported yet: const parameters other than `bool`, `char` and integers of up to 64 bits",
            "package": "time-core-0.1.9"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/time-core-0.1.9/src/unit.rs",
            "line": 113,
            "message": "not supported yet: const parameters other than `bool`, `char` and integers of up to 64 bits",
            "package": "time-core-0.1.9"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/time-core-0.1.9/src/unit.rs",
            "line": 120,
            "message": "not supported yet: const parameters other than `bool`, `char` and integers of up to 64 bits",
            "package": "time-core-0.1.9"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/time-core-0.1.9/src/unit.rs",
            "line": 97,
            "message": "not supported yet: const parameters other than `bool`, `char` and integers of up to 64 bits",
            "package": "time-core-0.1.9"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/time-core-0.1.9/src/unit.rs",
            "line": 104,
            "message": "not supported yet: const parameters other than `bool`, `char` and integers of up to 64 bits",
            "package": "time-core-0.1.9"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/time-core-0.1.9/build.log"
      }
    },
    {
      "crate": "time-macros",
      "version": "0.2.32",
      "import": {
        "status": "ok",
        "seconds": 1.0,
        "packages": 3,
        "resolved_packages": [
          {
            "name": "num-conv",
            "version": "0.2.2"
          },
          {
            "name": "time-core",
            "version": "0.1.9"
          },
          {
            "name": "time-macros",
            "version": "0.2.32"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [
          "proc-macro crate is not supported by Rattle"
        ],
        "root_warnings": [],
        "package_blockers": {
          "time-macros": [
            "proc-macro crate is not supported by Rattle"
          ]
        }
      },
      "unproved": {
        "status": "blocked",
        "categories": [
          "importer_blocker"
        ]
      }
    },
    {
      "crate": "tinystr",
      "version": "0.8.5",
      "import": {
        "status": "ok",
        "seconds": 1.3,
        "packages": 6,
        "resolved_packages": [
          {
            "name": "displaydoc",
            "version": "0.2.7"
          },
          {
            "name": "proc-macro2",
            "version": "1.0.113"
          },
          {
            "name": "quote",
            "version": "1.0.47"
          },
          {
            "name": "syn",
            "version": "3.0.14"
          },
          {
            "name": "tinystr",
            "version": "0.8.5"
          },
          {
            "name": "unicode-ident",
            "version": "1.0.27"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {
          "displaydoc": [
            "proc-macro crate is not supported by Rattle"
          ]
        }
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 16.2,
        "categories": [
          "importer-blocked-dependency"
        ],
        "packages": [
          "displaydoc-0.2.7"
        ],
        "root_blocked": false,
        "diagnostics": [
          {
            "category": "importer-blocked-dependency",
            "file": "crates/displaydoc-0.2.7/BUILD.bazel",
            "line": 0,
            "message": "missing imported package crates/displaydoc-0.2.7 (blocked dependency)",
            "package": "displaydoc-0.2.7"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/tinystr-0.8.5/build.log"
      }
    },
    {
      "crate": "tinyvec",
      "version": "1.13.3",
      "import": {
        "status": "ok",
        "seconds": 1.0,
        "packages": 1,
        "resolved_packages": [
          {
            "name": "tinyvec",
            "version": "1.13.3"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 32.3,
        "categories": [
          "unsized-type"
        ],
        "packages": [
          "tinyvec-1.13.3"
        ],
        "root_blocked": true,
        "diagnostics": [
          {
            "category": "unsized-type",
            "file": "crates/tinyvec-1.13.3/src/arrayvec.rs",
            "line": 170,
            "message": "this has no size, so it has to be behind a reference, or in a type such as `Box`",
            "package": "tinyvec-1.13.3"
          },
          {
            "category": "unsized-type",
            "file": "crates/tinyvec-1.13.3/src/arrayvec.rs",
            "line": 178,
            "message": "this has no size, so it has to be behind a reference, or in a type such as `Box`",
            "package": "tinyvec-1.13.3"
          },
          {
            "category": "unsized-type",
            "file": "crates/tinyvec-1.13.3/src/slicevec.rs",
            "line": 45,
            "message": "this has no size, so it has to be behind a reference, or in a type such as `Box`",
            "package": "tinyvec-1.13.3"
          },
          {
            "category": "unsized-type",
            "file": "crates/tinyvec-1.13.3/src/slicevec.rs",
            "line": 56,
            "message": "this has no size, so it has to be behind a reference, or in a type such as `Box`",
            "package": "tinyvec-1.13.3"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/tinyvec-1.13.3/build.log"
      }
    },
    {
      "crate": "tinyvec_macros",
      "version": "0.1.1",
      "import": {
        "status": "ok",
        "seconds": 1.0,
        "packages": 1,
        "resolved_packages": [
          {
            "name": "tinyvec_macros",
            "version": "0.1.1"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "accepted",
        "exit_code": 0,
        "seconds": 31.1,
        "categories": [],
        "packages": [],
        "root_blocked": false,
        "diagnostics": [],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/tinyvec_macros-0.1.1/build.log"
      },
      "proved": {
        "status": "accepted",
        "exit_code": 0,
        "seconds": 31.6,
        "categories": [],
        "packages": [],
        "root_blocked": false,
        "diagnostics": [],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/tinyvec_macros-0.1.1-proved/build.log"
      }
    },
    {
      "crate": "tokio",
      "version": "1.55.0",
      "import": {
        "status": "ok",
        "seconds": 1.5,
        "packages": 2,
        "resolved_packages": [
          {
            "name": "pin-project-lite",
            "version": "0.2.19"
          },
          {
            "name": "tokio",
            "version": "1.55.0"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 29.1,
        "categories": [
          "drop-bound-unsupported"
        ],
        "packages": [
          "pin-project-lite-0.2.19"
        ],
        "root_blocked": false,
        "diagnostics": [
          {
            "category": "drop-bound-unsupported",
            "file": "crates/pin-project-lite-0.2.19/src/lib.rs",
            "line": 1768,
            "message": "in this dialect every type is `Drop`, so an impl can't have this bound",
            "package": "pin-project-lite-0.2.19"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/tokio-1.55.0/build.log"
      }
    },
    {
      "crate": "tokio-macros",
      "version": "2.7.2",
      "import": {
        "status": "ok",
        "seconds": 1.3,
        "packages": 5,
        "resolved_packages": [
          {
            "name": "proc-macro2",
            "version": "1.0.113"
          },
          {
            "name": "quote",
            "version": "1.0.47"
          },
          {
            "name": "syn",
            "version": "3.0.14"
          },
          {
            "name": "tokio-macros",
            "version": "2.7.2"
          },
          {
            "name": "unicode-ident",
            "version": "1.0.27"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [
          "proc-macro crate is not supported by Rattle"
        ],
        "root_warnings": [],
        "package_blockers": {
          "tokio-macros": [
            "proc-macro crate is not supported by Rattle"
          ]
        }
      },
      "unproved": {
        "status": "blocked",
        "categories": [
          "importer_blocker"
        ]
      }
    },
    {
      "crate": "tokio-rustls",
      "version": "0.26.6",
      "import": {
        "status": "ok",
        "seconds": 2.7,
        "packages": 13,
        "resolved_packages": [
          {
            "name": "aws-lc-rs",
            "version": "1.20.0"
          },
          {
            "name": "aws-lc-sys",
            "version": "0.48.0"
          },
          {
            "name": "log",
            "version": "0.4.35"
          },
          {
            "name": "once_cell",
            "version": "1.21.4"
          },
          {
            "name": "pin-project-lite",
            "version": "0.2.19"
          },
          {
            "name": "rustls",
            "version": "0.23.49"
          },
          {
            "name": "rustls-pki-types",
            "version": "1.16.0"
          },
          {
            "name": "rustls-webpki",
            "version": "0.103.17"
          },
          {
            "name": "subtle",
            "version": "2.6.1"
          },
          {
            "name": "tokio",
            "version": "1.55.1"
          },
          {
            "name": "tokio-rustls",
            "version": "0.26.6"
          },
          {
            "name": "untrusted",
            "version": "0.9.0"
          },
          {
            "name": "zeroize",
            "version": "1.9.2"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 30.6,
        "categories": [
          "drop-bound-unsupported",
          "final-trait-method-override",
          "other",
          "syntax-unsupported",
          "unresolved-name"
        ],
        "packages": [
          "log-0.4.35",
          "once_cell-1.21.4",
          "pin-project-lite-0.2.19",
          "unknown",
          "zeroize-1.9.2"
        ],
        "root_blocked": false,
        "diagnostics": [
          {
            "category": "final-trait-method-override",
            "file": "crates/once_cell-1.21.4/src/lib.rs",
            "line": 456,
            "message": "delete this override: the trait's method is `final`, as is any provided one that is `async` or returns `impl Trait`. If another method of the impl calls it, as a `clone` may call `clone_from`, move its body into a function of its own",
            "package": "once_cell-1.21.4"
          },
          {
            "category": "final-trait-method-override",
            "file": "crates/once_cell-1.21.4/src/lib.rs",
            "line": 936,
            "message": "delete this override: the trait's method is `final`, as is any provided one that is `async` or returns `impl Trait`. If another method of the impl calls it, as a `clone` may call `clone_from`, move its body into a function of its own",
            "package": "once_cell-1.21.4"
          },
          {
            "category": "drop-bound-unsupported",
            "file": "crates/pin-project-lite-0.2.19/src/lib.rs",
            "line": 1768,
            "message": "in this dialect every type is `Drop`, so an impl can't have this bound",
            "package": "pin-project-lite-0.2.19"
          },
          {
            "category": "unresolved-name",
            "file": "crates/zeroize-1.9.2/src/x86.rs",
            "line": 8,
            "message": "nothing named `arch` is in scope",
            "package": "zeroize-1.9.2"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/log-0.4.35/src/lib.rs",
            "line": 455,
            "message": "not supported yet: `static mut`",
            "package": "log-0.4.35"
          },
          {
            "category": "other",
            "file": "",
            "line": 0,
            "message": "a `#[path]` in crates/aws-lc-sys-0.48.0/src/lib.rs isn't a plain string, or leaves the folder of the crate's root",
            "package": null
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/tokio-rustls-0.26.6/build.log"
      }
    },
    {
      "crate": "tokio-stream",
      "version": "0.1.19",
      "import": {
        "status": "ok",
        "seconds": 1.1,
        "packages": 4,
        "resolved_packages": [
          {
            "name": "futures-core",
            "version": "0.3.34"
          },
          {
            "name": "pin-project-lite",
            "version": "0.2.19"
          },
          {
            "name": "tokio",
            "version": "1.55.1"
          },
          {
            "name": "tokio-stream",
            "version": "0.1.19"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 31.3,
        "categories": [
          "drop-bound-unsupported",
          "trait-resolution"
        ],
        "packages": [
          "futures-core-0.3.34",
          "pin-project-lite-0.2.19"
        ],
        "root_blocked": false,
        "diagnostics": [
          {
            "category": "drop-bound-unsupported",
            "file": "crates/pin-project-lite-0.2.19/src/lib.rs",
            "line": 1768,
            "message": "in this dialect every type is `Drop`, so an impl can't have this bound",
            "package": "pin-project-lite-0.2.19"
          },
          {
            "category": "trait-resolution",
            "file": "crates/futures-core-0.3.34/src/future.rs",
            "line": 48,
            "message": "no bound in scope and no impl shows what this type needs",
            "package": "futures-core-0.3.34"
          },
          {
            "category": "trait-resolution",
            "file": "crates/futures-core-0.3.34/src/stream.rs",
            "line": 122,
            "message": "no bound in scope and no impl shows what this type needs",
            "package": "futures-core-0.3.34"
          },
          {
            "category": "trait-resolution",
            "file": "crates/futures-core-0.3.34/src/stream.rs",
            "line": 157,
            "message": "no bound in scope and no impl shows what this type needs",
            "package": "futures-core-0.3.34"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/tokio-stream-0.1.19/build.log"
      }
    },
    {
      "crate": "tokio-util",
      "version": "0.7.20",
      "import": {
        "status": "ok",
        "seconds": 1.2,
        "packages": 6,
        "resolved_packages": [
          {
            "name": "bytes",
            "version": "1.12.2"
          },
          {
            "name": "futures-core",
            "version": "0.3.34"
          },
          {
            "name": "futures-sink",
            "version": "0.3.34"
          },
          {
            "name": "pin-project-lite",
            "version": "0.2.19"
          },
          {
            "name": "tokio",
            "version": "1.55.1"
          },
          {
            "name": "tokio-util",
            "version": "0.7.20"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 32.0,
        "categories": [
          "drop-bound-unsupported",
          "trait-resolution"
        ],
        "packages": [
          "futures-core-0.3.34",
          "futures-sink-0.3.34",
          "pin-project-lite-0.2.19"
        ],
        "root_blocked": false,
        "diagnostics": [
          {
            "category": "trait-resolution",
            "file": "crates/futures-sink-0.3.34/src/lib.rs",
            "line": 139,
            "message": "no bound in scope and no impl shows what this type needs",
            "package": "futures-sink-0.3.34"
          },
          {
            "category": "drop-bound-unsupported",
            "file": "crates/pin-project-lite-0.2.19/src/lib.rs",
            "line": 1768,
            "message": "in this dialect every type is `Drop`, so an impl can't have this bound",
            "package": "pin-project-lite-0.2.19"
          },
          {
            "category": "trait-resolution",
            "file": "crates/futures-core-0.3.34/src/future.rs",
            "line": 48,
            "message": "no bound in scope and no impl shows what this type needs",
            "package": "futures-core-0.3.34"
          },
          {
            "category": "trait-resolution",
            "file": "crates/futures-core-0.3.34/src/stream.rs",
            "line": 122,
            "message": "no bound in scope and no impl shows what this type needs",
            "package": "futures-core-0.3.34"
          },
          {
            "category": "trait-resolution",
            "file": "crates/futures-core-0.3.34/src/stream.rs",
            "line": 157,
            "message": "no bound in scope and no impl shows what this type needs",
            "package": "futures-core-0.3.34"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/tokio-util-0.7.20/build.log"
      }
    },
    {
      "crate": "toml",
      "version": "1.2.3+spec-1.1.0",
      "import": {
        "status": "ok",
        "seconds": 2.1,
        "packages": 7,
        "resolved_packages": [
          {
            "name": "serde_core",
            "version": "1.0.230"
          },
          {
            "name": "serde_spanned",
            "version": "1.1.3"
          },
          {
            "name": "toml",
            "version": "1.2.3+spec-1.1.0"
          },
          {
            "name": "toml_datetime",
            "version": "1.1.3+spec-1.1.0"
          },
          {
            "name": "toml_parser",
            "version": "1.1.7+spec-1.1.0"
          },
          {
            "name": "toml_writer",
            "version": "1.2.0+spec-1.1.0"
          },
          {
            "name": "winnow",
            "version": "1.0.5"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 29.8,
        "categories": [
          "macro-module"
        ],
        "packages": [
          "serde_core-1.0.230"
        ],
        "root_blocked": false,
        "diagnostics": [
          {
            "category": "macro-module",
            "file": "crates/serde_core-1.0.230/src/crate_root.rs",
            "line": 124,
            "message": "no file was read for this module; if a macro leads to it, see docs/MACROS.md",
            "package": "serde_core-1.0.230"
          },
          {
            "category": "macro-module",
            "file": "crates/serde_core-1.0.230/src/crate_root.rs",
            "line": 126,
            "message": "no file was read for this module; if a macro leads to it, see docs/MACROS.md",
            "package": "serde_core-1.0.230"
          },
          {
            "category": "macro-module",
            "file": "crates/serde_core-1.0.230/src/crate_root.rs",
            "line": 129,
            "message": "no file was read for this module; if a macro leads to it, see docs/MACROS.md",
            "package": "serde_core-1.0.230"
          },
          {
            "category": "macro-module",
            "file": "crates/serde_core-1.0.230/src/crate_root.rs",
            "line": 142,
            "message": "no file was read for this module; if a macro leads to it, see docs/MACROS.md",
            "package": "serde_core-1.0.230"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/toml-1.2.3+spec-1.1.0/build.log"
      }
    },
    {
      "crate": "toml_datetime",
      "version": "1.1.3+spec-1.1.0",
      "import": {
        "status": "ok",
        "seconds": 1.4,
        "packages": 1,
        "resolved_packages": [
          {
            "name": "toml_datetime",
            "version": "1.1.3+spec-1.1.0"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "accepted",
        "exit_code": 0,
        "seconds": 27.6,
        "categories": [],
        "packages": [],
        "root_blocked": false,
        "diagnostics": [],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/toml_datetime-1.1.3+spec-1.1.0/build.log"
      },
      "proved": {
        "status": "accepted",
        "exit_code": 0,
        "seconds": 32.3,
        "categories": [],
        "packages": [],
        "root_blocked": false,
        "diagnostics": [],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/toml_datetime-1.1.3+spec-1.1.0-proved/build.log"
      }
    },
    {
      "crate": "toml_edit",
      "version": "0.25.22+spec-1.1.0",
      "import": {
        "status": "ok",
        "seconds": 1.8,
        "packages": 8,
        "resolved_packages": [
          {
            "name": "equivalent",
            "version": "1.0.3"
          },
          {
            "name": "hashbrown",
            "version": "0.17.2"
          },
          {
            "name": "indexmap",
            "version": "2.15.0"
          },
          {
            "name": "toml_datetime",
            "version": "1.1.3+spec-1.1.0"
          },
          {
            "name": "toml_edit",
            "version": "0.25.22+spec-1.1.0"
          },
          {
            "name": "toml_parser",
            "version": "1.1.7+spec-1.1.0"
          },
          {
            "name": "toml_writer",
            "version": "1.2.0+spec-1.1.0"
          },
          {
            "name": "winnow",
            "version": "1.0.5"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 28.7,
        "categories": [
          "unsized-type"
        ],
        "packages": [
          "hashbrown-0.17.2"
        ],
        "root_blocked": false,
        "diagnostics": [
          {
            "category": "unsized-type",
            "file": "crates/hashbrown-0.17.2/src/alloc.rs",
            "line": 63,
            "message": "this has no size, so it has to be behind a reference, or in a type such as `Box`",
            "package": "hashbrown-0.17.2"
          },
          {
            "category": "unsized-type",
            "file": "crates/hashbrown-0.17.2/src/alloc.rs",
            "line": 72,
            "message": "this has no size, so it has to be behind a reference, or in a type such as `Box`",
            "package": "hashbrown-0.17.2"
          },
          {
            "category": "unsized-type",
            "file": "crates/hashbrown-0.17.2/src/alloc.rs",
            "line": 101,
            "message": "this has no size, so it has to be behind a reference, or in a type such as `Box`",
            "package": "hashbrown-0.17.2"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/toml_edit-0.25.22+spec-1.1.0/build.log"
      }
    },
    {
      "crate": "tower",
      "version": "0.5.3",
      "import": {
        "status": "ok",
        "seconds": 0.9,
        "packages": 3,
        "resolved_packages": [
          {
            "name": "tower",
            "version": "0.5.3"
          },
          {
            "name": "tower-layer",
            "version": "0.3.3"
          },
          {
            "name": "tower-service",
            "version": "0.3.3"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 27.4,
        "categories": [
          "trait-resolution"
        ],
        "packages": [
          "tower-layer-0.3.3"
        ],
        "root_blocked": false,
        "diagnostics": [
          {
            "category": "trait-resolution",
            "file": "crates/tower-layer-0.3.3/src/layer_fn.rs",
            "line": 91,
            "message": "`F` doesn't implement `Any`, since `F` doesn't implement `Spelled`",
            "package": "tower-layer-0.3.3"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/tower-0.5.3/build.log"
      }
    },
    {
      "crate": "tower-http",
      "version": "0.7.1",
      "import": {
        "status": "ok",
        "seconds": 1.5,
        "packages": 9,
        "resolved_packages": [
          {
            "name": "bitflags",
            "version": "2.13.4"
          },
          {
            "name": "bytes",
            "version": "1.12.2"
          },
          {
            "name": "http",
            "version": "1.6.0"
          },
          {
            "name": "itoa",
            "version": "1.0.19"
          },
          {
            "name": "percent-encoding",
            "version": "2.3.2"
          },
          {
            "name": "pin-project-lite",
            "version": "0.2.19"
          },
          {
            "name": "tower-http",
            "version": "0.7.1"
          },
          {
            "name": "tower-layer",
            "version": "0.3.3"
          },
          {
            "name": "tower-service",
            "version": "0.3.3"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 27.1,
        "categories": [
          "drop-bound-unsupported",
          "pointer-type-mismatch",
          "syntax-unsupported",
          "trait-resolution",
          "unsized-pointer-cast",
          "unsized-type"
        ],
        "packages": [
          "bytes-1.12.2",
          "itoa-1.0.19",
          "percent-encoding-2.3.2",
          "pin-project-lite-0.2.19",
          "tower-layer-0.3.3"
        ],
        "root_blocked": false,
        "diagnostics": [
          {
            "category": "drop-bound-unsupported",
            "file": "crates/pin-project-lite-0.2.19/src/lib.rs",
            "line": 1768,
            "message": "in this dialect every type is `Drop`, so an impl can't have this bound",
            "package": "pin-project-lite-0.2.19"
          },
          {
            "category": "trait-resolution",
            "file": "crates/tower-layer-0.3.3/src/layer_fn.rs",
            "line": 91,
            "message": "`F` doesn't implement `Any`, since `F` doesn't implement `Spelled`",
            "package": "tower-layer-0.3.3"
          },
          {
            "category": "unsized-pointer-cast",
            "file": "crates/itoa-1.0.19/src/lib.rs",
            "line": 252,
            "message": "expected `&[u8]`, found `&_`",
            "package": "itoa-1.0.19"
          },
          {
            "category": "unsized-type",
            "file": "crates/itoa-1.0.19/src/lib.rs",
            "line": 252,
            "message": "this has no size, so it has to be behind a reference, or in a type such as `Box`",
            "package": "itoa-1.0.19"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/bytes-1.12.2/src/bytes.rs",
            "line": 793,
            "message": "not supported yet: `str`, a slice or a `dyn` as an argument of this trait",
            "package": "bytes-1.12.2"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/bytes-1.12.2/src/bytes.rs",
            "line": 799,
            "message": "not supported yet: `str`, a slice or a `dyn` as an argument of this trait",
            "package": "bytes-1.12.2"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/bytes-1.12.2/src/bytes.rs",
            "line": 805,
            "message": "not supported yet: an impl for `str` or a slice, of another crate's trait or with an associated type",
            "package": "bytes-1.12.2"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/bytes-1.12.2/src/bytes.rs",
            "line": 811,
            "message": "not supported yet: an impl for `str` or a slice, of another crate's trait or with an associated type",
            "package": "bytes-1.12.2"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/bytes-1.12.2/src/bytes.rs",
            "line": 817,
            "message": "not supported yet: `str`, a slice or a `dyn` as an argument of this trait",
            "package": "bytes-1.12.2"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/bytes-1.12.2/src/bytes.rs",
            "line": 823,
            "message": "not supported yet: `str`, a slice or a `dyn` as an argument of this trait",
            "package": "bytes-1.12.2"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/bytes-1.12.2/src/bytes.rs",
            "line": 829,
            "message": "not supported yet: an impl for `str` or a slice, of another crate's trait or with an associated type",
            "package": "bytes-1.12.2"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/bytes-1.12.2/src/bytes.rs",
            "line": 835,
            "message": "not supported yet: an impl for `str` or a slice, of another crate's trait or with an associated type",
            "package": "bytes-1.12.2"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/bytes-1.12.2/src/bytes_mut.rs",
            "line": 1733,
            "message": "not supported yet: `str`, a slice or a `dyn` as an argument of this trait",
            "package": "bytes-1.12.2"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/bytes-1.12.2/src/bytes_mut.rs",
            "line": 1739,
            "message": "not supported yet: `str`, a slice or a `dyn` as an argument of this trait",
            "package": "bytes-1.12.2"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/bytes-1.12.2/src/bytes_mut.rs",
            "line": 1745,
            "message": "not supported yet: an impl for `str` or a slice, of another crate's trait or with an associated type",
            "package": "bytes-1.12.2"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/bytes-1.12.2/src/bytes_mut.rs",
            "line": 1751,
            "message": "not supported yet: an impl for `str` or a slice, of another crate's trait or with an associated type",
            "package": "bytes-1.12.2"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/bytes-1.12.2/src/bytes_mut.rs",
            "line": 1757,
            "message": "not supported yet: `str`, a slice or a `dyn` as an argument of this trait",
            "package": "bytes-1.12.2"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/bytes-1.12.2/src/bytes_mut.rs",
            "line": 1763,
            "message": "not supported yet: `str`, a slice or a `dyn` as an argument of this trait",
            "package": "bytes-1.12.2"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/bytes-1.12.2/src/bytes_mut.rs",
            "line": 1769,
            "message": "not supported yet: an impl for `str` or a slice, of another crate's trait or with an associated type",
            "package": "bytes-1.12.2"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/bytes-1.12.2/src/bytes_mut.rs",
            "line": 1775,
            "message": "not supported yet: an impl for `str` or a slice, of another crate's trait or with an associated type",
            "package": "bytes-1.12.2"
          },
          {
            "category": "unsized-type",
            "file": "crates/percent-encoding-2.3.2/src/lib.rs",
            "line": 353,
            "message": "this has no size, so it has to be behind a reference, or in a type such as `Box`",
            "package": "percent-encoding-2.3.2"
          },
          {
            "category": "pointer-type-mismatch",
            "file": "crates/percent-encoding-2.3.2/src/lib.rs",
            "line": 354,
            "message": "expected `*const _`, found `&[u8]`",
            "package": "percent-encoding-2.3.2"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/tower-http-0.7.1/build.log"
      }
    },
    {
      "crate": "tower-layer",
      "version": "0.3.3",
      "import": {
        "status": "ok",
        "seconds": 0.7,
        "packages": 1,
        "resolved_packages": [
          {
            "name": "tower-layer",
            "version": "0.3.3"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 27.1,
        "categories": [
          "trait-resolution"
        ],
        "packages": [
          "tower-layer-0.3.3"
        ],
        "root_blocked": true,
        "diagnostics": [
          {
            "category": "trait-resolution",
            "file": "crates/tower-layer-0.3.3/src/layer_fn.rs",
            "line": 91,
            "message": "`F` doesn't implement `Any`, since `F` doesn't implement `Spelled`",
            "package": "tower-layer-0.3.3"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/tower-layer-0.3.3/build.log"
      }
    },
    {
      "crate": "tower-service",
      "version": "0.3.3",
      "import": {
        "status": "ok",
        "seconds": 0.9,
        "packages": 1,
        "resolved_packages": [
          {
            "name": "tower-service",
            "version": "0.3.3"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "accepted",
        "exit_code": 0,
        "seconds": 30.2,
        "categories": [],
        "packages": [],
        "root_blocked": false,
        "diagnostics": [],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/tower-service-0.3.3/build.log"
      },
      "proved": {
        "status": "accepted",
        "exit_code": 0,
        "seconds": 32.8,
        "categories": [],
        "packages": [],
        "root_blocked": false,
        "diagnostics": [],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/tower-service-0.3.3-proved/build.log"
      }
    },
    {
      "crate": "tracing",
      "version": "0.1.45",
      "import": {
        "status": "ok",
        "seconds": 1.8,
        "packages": 8,
        "resolved_packages": [
          {
            "name": "pin-project-lite",
            "version": "0.2.19"
          },
          {
            "name": "proc-macro2",
            "version": "1.0.113"
          },
          {
            "name": "quote",
            "version": "1.0.47"
          },
          {
            "name": "syn",
            "version": "3.0.14"
          },
          {
            "name": "tracing",
            "version": "0.1.45"
          },
          {
            "name": "tracing-attributes",
            "version": "0.1.32"
          },
          {
            "name": "tracing-core",
            "version": "0.1.37"
          },
          {
            "name": "unicode-ident",
            "version": "1.0.27"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {
          "tracing-attributes": [
            "proc-macro crate is not supported by Rattle"
          ]
        }
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 16.0,
        "categories": [
          "importer-blocked-dependency"
        ],
        "packages": [
          "tracing-attributes-0.1.32"
        ],
        "root_blocked": false,
        "diagnostics": [
          {
            "category": "importer-blocked-dependency",
            "file": "crates/tracing-attributes-0.1.32/BUILD.bazel",
            "line": 0,
            "message": "missing imported package crates/tracing-attributes-0.1.32 (blocked dependency)",
            "package": "tracing-attributes-0.1.32"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/tracing-0.1.45/build.log"
      }
    },
    {
      "crate": "tracing-attributes",
      "version": "0.1.32",
      "import": {
        "status": "ok",
        "seconds": 1.7,
        "packages": 5,
        "resolved_packages": [
          {
            "name": "proc-macro2",
            "version": "1.0.113"
          },
          {
            "name": "quote",
            "version": "1.0.47"
          },
          {
            "name": "syn",
            "version": "3.0.14"
          },
          {
            "name": "tracing-attributes",
            "version": "0.1.32"
          },
          {
            "name": "unicode-ident",
            "version": "1.0.27"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [
          "proc-macro crate is not supported by Rattle"
        ],
        "root_warnings": [],
        "package_blockers": {
          "tracing-attributes": [
            "proc-macro crate is not supported by Rattle"
          ]
        }
      },
      "unproved": {
        "status": "blocked",
        "categories": [
          "importer_blocker"
        ]
      }
    },
    {
      "crate": "tracing-core",
      "version": "0.1.37",
      "import": {
        "status": "ok",
        "seconds": 1.9,
        "packages": 1,
        "resolved_packages": [
          {
            "name": "tracing-core",
            "version": "0.1.37"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 25.2,
        "categories": [
          "syntax-unsupported"
        ],
        "packages": [
          "tracing-core-0.1.37"
        ],
        "root_blocked": true,
        "diagnostics": [
          {
            "category": "syntax-unsupported",
            "file": "crates/tracing-core-0.1.37/src/dispatcher.rs",
            "line": 202,
            "message": "not supported yet: `static mut`",
            "package": "tracing-core-0.1.37"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/tracing-core-0.1.37/src/field.rs",
            "line": 586,
            "message": "not supported yet: an impl of a trait for a `dyn`; write it for a pointer, such as `&dyn A` or `Box<dyn A>`",
            "package": "tracing-core-0.1.37"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/tracing-core-0.1.37/src/field.rs",
            "line": 590,
            "message": "not supported yet: an impl of a trait for a `dyn`; write it for a pointer, such as `&dyn A` or `Box<dyn A>`",
            "package": "tracing-core-0.1.37"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/tracing-core-0.1.37/src/field.rs",
            "line": 597,
            "message": "not supported yet: an impl of a trait for a `dyn`; write it for a pointer, such as `&dyn A` or `Box<dyn A>`",
            "package": "tracing-core-0.1.37"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/tracing-core-0.1.37/src/field.rs",
            "line": 601,
            "message": "not supported yet: an impl of a trait for a `dyn`; write it for a pointer, such as `&dyn A` or `Box<dyn A>`",
            "package": "tracing-core-0.1.37"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/tracing-core-0.1.37/src/field.rs",
            "line": 608,
            "message": "not supported yet: an impl of a trait for a `dyn`; write it for a pointer, such as `&dyn A` or `Box<dyn A>`",
            "package": "tracing-core-0.1.37"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/tracing-core-0.1.37/src/field.rs",
            "line": 612,
            "message": "not supported yet: an impl of a trait for a `dyn`; write it for a pointer, such as `&dyn A` or `Box<dyn A>`",
            "package": "tracing-core-0.1.37"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/tracing-core-0.1.37/src/field.rs",
            "line": 619,
            "message": "not supported yet: an impl of a trait for a `dyn`; write it for a pointer, such as `&dyn A` or `Box<dyn A>`",
            "package": "tracing-core-0.1.37"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/tracing-core-0.1.37/src/field.rs",
            "line": 623,
            "message": "not supported yet: an impl of a trait for a `dyn`; write it for a pointer, such as `&dyn A` or `Box<dyn A>`",
            "package": "tracing-core-0.1.37"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/tracing-core-0.1.37/src/field.rs",
            "line": 680,
            "message": "not supported yet: an impl of a trait for a `dyn`; write it for a pointer, such as `&dyn A` or `Box<dyn A>`",
            "package": "tracing-core-0.1.37"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/tracing-core-0.1.37/src/field.rs",
            "line": 709,
            "message": "not supported yet: an impl of a trait for a `dyn`; write it for a pointer, such as `&dyn A` or `Box<dyn A>`",
            "package": "tracing-core-0.1.37"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/tracing-core-0.1.37/build.log"
      }
    },
    {
      "crate": "tracing-log",
      "version": "0.2.0",
      "import": {
        "status": "ok",
        "seconds": 1.1,
        "packages": 4,
        "resolved_packages": [
          {
            "name": "log",
            "version": "0.4.35"
          },
          {
            "name": "once_cell",
            "version": "1.21.4"
          },
          {
            "name": "tracing-core",
            "version": "0.1.37"
          },
          {
            "name": "tracing-log",
            "version": "0.2.0"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 26.8,
        "categories": [
          "final-trait-method-override",
          "syntax-unsupported"
        ],
        "packages": [
          "log-0.4.35",
          "once_cell-1.21.4",
          "tracing-core-0.1.37"
        ],
        "root_blocked": false,
        "diagnostics": [
          {
            "category": "syntax-unsupported",
            "file": "crates/log-0.4.35/src/lib.rs",
            "line": 455,
            "message": "not supported yet: `static mut`",
            "package": "log-0.4.35"
          },
          {
            "category": "final-trait-method-override",
            "file": "crates/once_cell-1.21.4/src/lib.rs",
            "line": 456,
            "message": "delete this override: the trait's method is `final`, as is any provided one that is `async` or returns `impl Trait`. If another method of the impl calls it, as a `clone` may call `clone_from`, move its body into a function of its own",
            "package": "once_cell-1.21.4"
          },
          {
            "category": "final-trait-method-override",
            "file": "crates/once_cell-1.21.4/src/lib.rs",
            "line": 936,
            "message": "delete this override: the trait's method is `final`, as is any provided one that is `async` or returns `impl Trait`. If another method of the impl calls it, as a `clone` may call `clone_from`, move its body into a function of its own",
            "package": "once_cell-1.21.4"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/tracing-core-0.1.37/src/dispatcher.rs",
            "line": 202,
            "message": "not supported yet: `static mut`",
            "package": "tracing-core-0.1.37"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/tracing-core-0.1.37/src/field.rs",
            "line": 586,
            "message": "not supported yet: an impl of a trait for a `dyn`; write it for a pointer, such as `&dyn A` or `Box<dyn A>`",
            "package": "tracing-core-0.1.37"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/tracing-core-0.1.37/src/field.rs",
            "line": 590,
            "message": "not supported yet: an impl of a trait for a `dyn`; write it for a pointer, such as `&dyn A` or `Box<dyn A>`",
            "package": "tracing-core-0.1.37"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/tracing-core-0.1.37/src/field.rs",
            "line": 597,
            "message": "not supported yet: an impl of a trait for a `dyn`; write it for a pointer, such as `&dyn A` or `Box<dyn A>`",
            "package": "tracing-core-0.1.37"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/tracing-core-0.1.37/src/field.rs",
            "line": 601,
            "message": "not supported yet: an impl of a trait for a `dyn`; write it for a pointer, such as `&dyn A` or `Box<dyn A>`",
            "package": "tracing-core-0.1.37"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/tracing-core-0.1.37/src/field.rs",
            "line": 608,
            "message": "not supported yet: an impl of a trait for a `dyn`; write it for a pointer, such as `&dyn A` or `Box<dyn A>`",
            "package": "tracing-core-0.1.37"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/tracing-core-0.1.37/src/field.rs",
            "line": 612,
            "message": "not supported yet: an impl of a trait for a `dyn`; write it for a pointer, such as `&dyn A` or `Box<dyn A>`",
            "package": "tracing-core-0.1.37"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/tracing-core-0.1.37/src/field.rs",
            "line": 619,
            "message": "not supported yet: an impl of a trait for a `dyn`; write it for a pointer, such as `&dyn A` or `Box<dyn A>`",
            "package": "tracing-core-0.1.37"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/tracing-core-0.1.37/src/field.rs",
            "line": 623,
            "message": "not supported yet: an impl of a trait for a `dyn`; write it for a pointer, such as `&dyn A` or `Box<dyn A>`",
            "package": "tracing-core-0.1.37"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/tracing-core-0.1.37/src/field.rs",
            "line": 680,
            "message": "not supported yet: an impl of a trait for a `dyn`; write it for a pointer, such as `&dyn A` or `Box<dyn A>`",
            "package": "tracing-core-0.1.37"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/tracing-core-0.1.37/src/field.rs",
            "line": 709,
            "message": "not supported yet: an impl of a trait for a `dyn`; write it for a pointer, such as `&dyn A` or `Box<dyn A>`",
            "package": "tracing-core-0.1.37"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/tracing-log-0.2.0/build.log"
      }
    },
    {
      "crate": "tracing-subscriber",
      "version": "0.3.24",
      "import": {
        "status": "ok",
        "seconds": 2.6,
        "packages": 11,
        "resolved_packages": [
          {
            "name": "cfg-if",
            "version": "1.0.5"
          },
          {
            "name": "lazy_static",
            "version": "1.5.1"
          },
          {
            "name": "log",
            "version": "0.4.35"
          },
          {
            "name": "nu-ansi-term",
            "version": "0.50.3"
          },
          {
            "name": "once_cell",
            "version": "1.21.4"
          },
          {
            "name": "sharded-slab",
            "version": "0.1.7"
          },
          {
            "name": "smallvec",
            "version": "1.16.7"
          },
          {
            "name": "thread_local",
            "version": "1.1.10"
          },
          {
            "name": "tracing-core",
            "version": "0.1.37"
          },
          {
            "name": "tracing-log",
            "version": "0.2.0"
          },
          {
            "name": "tracing-subscriber",
            "version": "0.3.24"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 28.9,
        "categories": [
          "generic-const",
          "unresolved-name",
          "unsupported-attribute"
        ],
        "packages": [
          "lazy_static-1.5.1",
          "nu-ansi-term-0.50.3",
          "thread_local-1.1.10"
        ],
        "root_blocked": false,
        "diagnostics": [
          {
            "category": "generic-const",
            "file": "crates/thread_local-1.1.10/src/lib.rs",
            "line": 168,
            "message": "a constant can't depend on a generic parameter, except to forward a bound's constant, or its impl's const parameter (a `usize` in a trait's impl)",
            "package": "thread_local-1.1.10"
          },
          {
            "category": "unresolved-name",
            "file": "crates/lazy_static-1.5.1/src/inline_lazy.rs",
            "line": 16,
            "message": "nothing named `ONCE_INIT` is in scope",
            "package": "lazy_static-1.5.1"
          },
          {
            "category": "unsupported-attribute",
            "file": "crates/nu-ansi-term-0.50.3/src/lib.rs",
            "line": 235,
            "message": "unknown attribute",
            "package": "nu-ansi-term-0.50.3"
          },
          {
            "category": "unsupported-attribute",
            "file": "crates/nu-ansi-term-0.50.3/src/lib.rs",
            "line": 236,
            "message": "unknown attribute",
            "package": "nu-ansi-term-0.50.3"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/tracing-subscriber-0.3.24/build.log"
      }
    },
    {
      "crate": "try-lock",
      "version": "0.2.5",
      "import": {
        "status": "ok",
        "seconds": 0.7,
        "packages": 1,
        "resolved_packages": [
          {
            "name": "try-lock",
            "version": "0.2.5"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "accepted",
        "exit_code": 0,
        "seconds": 29.9,
        "categories": [],
        "packages": [],
        "root_blocked": false,
        "diagnostics": [],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/try-lock-0.2.5/build.log"
      },
      "proved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 38.6,
        "categories": [
          "proof-failure"
        ],
        "packages": [
          "try-lock-0.2.5"
        ],
        "root_blocked": true,
        "diagnostics": [
          {
            "category": "proof-failure",
            "file": "crates/try-lock-0.2.5/src/lib.rs",
            "line": 235,
            "message": "no rule proves this statement: this makes or follows a raw pointer",
            "package": "try-lock-0.2.5"
          },
          {
            "category": "proof-failure",
            "file": "crates/try-lock-0.2.5/src/lib.rs",
            "line": 234,
            "message": "`impl-DerefMut-for-Locked-a-T-deref_mut` has goals that proofs/ doesn't answer",
            "package": "try-lock-0.2.5"
          },
          {
            "category": "proof-failure",
            "file": "crates/try-lock-0.2.5/src/lib.rs",
            "line": 228,
            "message": "no rule proves this statement: this makes or follows a raw pointer",
            "package": "try-lock-0.2.5"
          },
          {
            "category": "proof-failure",
            "file": "crates/try-lock-0.2.5/src/lib.rs",
            "line": 227,
            "message": "`impl-Deref-for-Locked-a-T-deref` has goals that proofs/ doesn't answer",
            "package": "try-lock-0.2.5"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/try-lock-0.2.5-proved/build.log"
      }
    },
    {
      "crate": "typenum",
      "version": "1.20.1",
      "import": {
        "status": "ok",
        "seconds": 1.0,
        "packages": 1,
        "resolved_packages": [
          {
            "name": "typenum",
            "version": "1.20.1"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 29.3,
        "categories": [
          "dependent-error",
          "generic-const"
        ],
        "packages": [
          "typenum-1.20.1"
        ],
        "root_blocked": true,
        "diagnostics": [
          {
            "category": "generic-const",
            "file": "crates/typenum-1.20.1/src/int.rs",
            "line": 163,
            "message": "a constant can't depend on a generic parameter, except to forward a bound's constant, or its impl's const parameter (a `usize` in a trait's impl)",
            "package": "typenum-1.20.1"
          },
          {
            "category": "generic-const",
            "file": "crates/typenum-1.20.1/src/int.rs",
            "line": 164,
            "message": "a constant can't depend on a generic parameter, except to forward a bound's constant, or its impl's const parameter (a `usize` in a trait's impl)",
            "package": "typenum-1.20.1"
          },
          {
            "category": "generic-const",
            "file": "crates/typenum-1.20.1/src/int.rs",
            "line": 165,
            "message": "a constant can't depend on a generic parameter, except to forward a bound's constant, or its impl's const parameter (a `usize` in a trait's impl)",
            "package": "typenum-1.20.1"
          },
          {
            "category": "generic-const",
            "file": "crates/typenum-1.20.1/src/int.rs",
            "line": 166,
            "message": "a constant can't depend on a generic parameter, except to forward a bound's constant, or its impl's const parameter (a `usize` in a trait's impl)",
            "package": "typenum-1.20.1"
          },
          {
            "category": "generic-const",
            "file": "crates/typenum-1.20.1/src/int.rs",
            "line": 169,
            "message": "a constant can't depend on a generic parameter, except to forward a bound's constant, or its impl's const parameter (a `usize` in a trait's impl)",
            "package": "typenum-1.20.1"
          },
          {
            "category": "dependent-error",
            "file": "crates/typenum-1.20.1/src/int.rs",
            "line": 1265,
            "message": "this depends on itself, or on an item that has an error",
            "package": "typenum-1.20.1"
          },
          {
            "category": "dependent-error",
            "file": "crates/typenum-1.20.1/src/int.rs",
            "line": 1276,
            "message": "this depends on itself, or on an item that has an error",
            "package": "typenum-1.20.1"
          },
          {
            "category": "dependent-error",
            "file": "crates/typenum-1.20.1/src/int.rs",
            "line": 1287,
            "message": "this depends on itself, or on an item that has an error",
            "package": "typenum-1.20.1"
          },
          {
            "category": "dependent-error",
            "file": "crates/typenum-1.20.1/src/int.rs",
            "line": 1298,
            "message": "this depends on itself, or on an item that has an error",
            "package": "typenum-1.20.1"
          },
          {
            "category": "dependent-error",
            "file": "crates/typenum-1.20.1/src/int.rs",
            "line": 1309,
            "message": "this depends on itself, or on an item that has an error",
            "package": "typenum-1.20.1"
          },
          {
            "category": "generic-const",
            "file": "crates/typenum-1.20.1/src/uint.rs",
            "line": 164,
            "message": "a constant can't depend on a generic parameter, except to forward a bound's constant, or its impl's const parameter (a `usize` in a trait's impl)",
            "package": "typenum-1.20.1"
          },
          {
            "category": "generic-const",
            "file": "crates/typenum-1.20.1/src/uint.rs",
            "line": 165,
            "message": "a constant can't depend on a generic parameter, except to forward a bound's constant, or its impl's const parameter (a `usize` in a trait's impl)",
            "package": "typenum-1.20.1"
          },
          {
            "category": "generic-const",
            "file": "crates/typenum-1.20.1/src/uint.rs",
            "line": 166,
            "message": "a constant can't depend on a generic parameter, except to forward a bound's constant, or its impl's const parameter (a `usize` in a trait's impl)",
            "package": "typenum-1.20.1"
          },
          {
            "category": "generic-const",
            "file": "crates/typenum-1.20.1/src/uint.rs",
            "line": 167,
            "message": "a constant can't depend on a generic parameter, except to forward a bound's constant, or its impl's const parameter (a `usize` in a trait's impl)",
            "package": "typenum-1.20.1"
          },
          {
            "category": "generic-const",
            "file": "crates/typenum-1.20.1/src/uint.rs",
            "line": 170,
            "message": "a constant can't depend on a generic parameter, except to forward a bound's constant, or its impl's const parameter (a `usize` in a trait's impl)",
            "package": "typenum-1.20.1"
          },
          {
            "category": "generic-const",
            "file": "crates/typenum-1.20.1/src/uint.rs",
            "line": 172,
            "message": "a constant can't depend on a generic parameter, except to forward a bound's constant, or its impl's const parameter (a `usize` in a trait's impl)",
            "package": "typenum-1.20.1"
          },
          {
            "category": "generic-const",
            "file": "crates/typenum-1.20.1/src/uint.rs",
            "line": 173,
            "message": "a constant can't depend on a generic parameter, except to forward a bound's constant, or its impl's const parameter (a `usize` in a trait's impl)",
            "package": "typenum-1.20.1"
          },
          {
            "category": "generic-const",
            "file": "crates/typenum-1.20.1/src/uint.rs",
            "line": 174,
            "message": "a constant can't depend on a generic parameter, except to forward a bound's constant, or its impl's const parameter (a `usize` in a trait's impl)",
            "package": "typenum-1.20.1"
          },
          {
            "category": "generic-const",
            "file": "crates/typenum-1.20.1/src/uint.rs",
            "line": 175,
            "message": "a constant can't depend on a generic parameter, except to forward a bound's constant, or its impl's const parameter (a `usize` in a trait's impl)",
            "package": "typenum-1.20.1"
          },
          {
            "category": "generic-const",
            "file": "crates/typenum-1.20.1/src/uint.rs",
            "line": 178,
            "message": "a constant can't depend on a generic parameter, except to forward a bound's constant, or its impl's const parameter (a `usize` in a trait's impl)",
            "package": "typenum-1.20.1"
          },
          {
            "category": "dependent-error",
            "file": "crates/typenum-1.20.1/src/uint.rs",
            "line": 2533,
            "message": "this depends on itself, or on an item that has an error",
            "package": "typenum-1.20.1"
          },
          {
            "category": "dependent-error",
            "file": "crates/typenum-1.20.1/src/uint.rs",
            "line": 2545,
            "message": "this depends on itself, or on an item that has an error",
            "package": "typenum-1.20.1"
          },
          {
            "category": "dependent-error",
            "file": "crates/typenum-1.20.1/src/uint.rs",
            "line": 2557,
            "message": "this depends on itself, or on an item that has an error",
            "package": "typenum-1.20.1"
          },
          {
            "category": "dependent-error",
            "file": "crates/typenum-1.20.1/src/uint.rs",
            "line": 2569,
            "message": "this depends on itself, or on an item that has an error",
            "package": "typenum-1.20.1"
          },
          {
            "category": "dependent-error",
            "file": "crates/typenum-1.20.1/src/uint.rs",
            "line": 2581,
            "message": "this depends on itself, or on an item that has an error",
            "package": "typenum-1.20.1"
          },
          {
            "category": "dependent-error",
            "file": "crates/typenum-1.20.1/src/uint.rs",
            "line": 2606,
            "message": "this depends on itself, or on an item that has an error",
            "package": "typenum-1.20.1"
          },
          {
            "category": "dependent-error",
            "file": "crates/typenum-1.20.1/src/uint.rs",
            "line": 2618,
            "message": "this depends on itself, or on an item that has an error",
            "package": "typenum-1.20.1"
          },
          {
            "category": "dependent-error",
            "file": "crates/typenum-1.20.1/src/uint.rs",
            "line": 2630,
            "message": "this depends on itself, or on an item that has an error",
            "package": "typenum-1.20.1"
          },
          {
            "category": "dependent-error",
            "file": "crates/typenum-1.20.1/src/uint.rs",
            "line": 2642,
            "message": "this depends on itself, or on an item that has an error",
            "package": "typenum-1.20.1"
          },
          {
            "category": "dependent-error",
            "file": "crates/typenum-1.20.1/src/uint.rs",
            "line": 2654,
            "message": "this depends on itself, or on an item that has an error",
            "package": "typenum-1.20.1"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/typenum-1.20.1/build.log"
      }
    },
    {
      "crate": "unicode-bidi",
      "version": "0.3.18",
      "import": {
        "status": "ok",
        "seconds": 1.0,
        "packages": 1,
        "resolved_packages": [
          {
            "name": "unicode-bidi",
            "version": "0.3.18"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 32.7,
        "categories": [
          "syntax-unsupported"
        ],
        "packages": [
          "unicode-bidi-0.3.18"
        ],
        "root_blocked": true,
        "diagnostics": [
          {
            "category": "syntax-unsupported",
            "file": "crates/unicode-bidi-0.3.18/src/lib.rs",
            "line": 1353,
            "message": "not supported yet: an impl for `str` or a slice, of another crate's trait or with an associated type",
            "package": "unicode-bidi-0.3.18"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/unicode-bidi-0.3.18/src/utf16.rs",
            "line": 625,
            "message": "not supported yet: an impl for `str` or a slice, of another crate's trait or with an associated type",
            "package": "unicode-bidi-0.3.18"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/unicode-bidi-0.3.18/build.log"
      }
    },
    {
      "crate": "unicode-ident",
      "version": "1.0.27",
      "import": {
        "status": "ok",
        "seconds": 2.0,
        "packages": 1,
        "resolved_packages": [
          {
            "name": "unicode-ident",
            "version": "1.0.27"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "accepted",
        "exit_code": 0,
        "seconds": 37.5,
        "categories": [],
        "packages": [],
        "root_blocked": false,
        "diagnostics": [],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/unicode-ident-1.0.27/build.log"
      },
      "proved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 54.2,
        "categories": [
          "proof-failure"
        ],
        "packages": [
          "unicode-ident-1.0.27"
        ],
        "root_blocked": true,
        "diagnostics": [
          {
            "category": "proof-failure",
            "file": "crates/unicode-ident-1.0.27/src/lib.rs",
            "line": 269,
            "message": "`is_xid_start` has goals that proofs/ doesn't answer",
            "package": "unicode-ident-1.0.27"
          },
          {
            "category": "proof-failure",
            "file": "crates/unicode-ident-1.0.27/src/lib.rs",
            "line": 282,
            "message": "`is_xid_continue` has goals that proofs/ doesn't answer",
            "package": "unicode-ident-1.0.27"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/unicode-ident-1.0.27-proved/build.log"
      }
    },
    {
      "crate": "unicode-normalization",
      "version": "0.1.26",
      "import": {
        "status": "ok",
        "seconds": 2.3,
        "packages": 2,
        "resolved_packages": [
          {
            "name": "tinyvec",
            "version": "1.13.3"
          },
          {
            "name": "unicode-normalization",
            "version": "0.1.26"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 29.6,
        "categories": [
          "unsized-type"
        ],
        "packages": [
          "tinyvec-1.13.3"
        ],
        "root_blocked": false,
        "diagnostics": [
          {
            "category": "unsized-type",
            "file": "crates/tinyvec-1.13.3/src/arrayvec.rs",
            "line": 170,
            "message": "this has no size, so it has to be behind a reference, or in a type such as `Box`",
            "package": "tinyvec-1.13.3"
          },
          {
            "category": "unsized-type",
            "file": "crates/tinyvec-1.13.3/src/arrayvec.rs",
            "line": 178,
            "message": "this has no size, so it has to be behind a reference, or in a type such as `Box`",
            "package": "tinyvec-1.13.3"
          },
          {
            "category": "unsized-type",
            "file": "crates/tinyvec-1.13.3/src/slicevec.rs",
            "line": 45,
            "message": "this has no size, so it has to be behind a reference, or in a type such as `Box`",
            "package": "tinyvec-1.13.3"
          },
          {
            "category": "unsized-type",
            "file": "crates/tinyvec-1.13.3/src/slicevec.rs",
            "line": 56,
            "message": "this has no size, so it has to be behind a reference, or in a type such as `Box`",
            "package": "tinyvec-1.13.3"
          },
          {
            "category": "unsized-type",
            "file": "crates/tinyvec-1.13.3/src/tinyvec.rs",
            "line": 178,
            "message": "this has no size, so it has to be behind a reference, or in a type such as `Box`",
            "package": "tinyvec-1.13.3"
          },
          {
            "category": "unsized-type",
            "file": "crates/tinyvec-1.13.3/src/tinyvec.rs",
            "line": 186,
            "message": "this has no size, so it has to be behind a reference, or in a type such as `Box`",
            "package": "tinyvec-1.13.3"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/unicode-normalization-0.1.26/build.log"
      }
    },
    {
      "crate": "unicode-segmentation",
      "version": "1.14.0",
      "import": {
        "status": "ok",
        "seconds": 0.8,
        "packages": 1,
        "resolved_packages": [
          {
            "name": "unicode-segmentation",
            "version": "1.14.0"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 27.2,
        "categories": [
          "other"
        ],
        "packages": [
          "unicode-segmentation-1.14.0"
        ],
        "root_blocked": true,
        "diagnostics": [
          {
            "category": "other",
            "file": "crates/unicode-segmentation-1.14.0/src/tables.rs",
            "line": 34,
            "message": "this type or trait has no member `UNICODE_VERSION`",
            "package": "unicode-segmentation-1.14.0"
          },
          {
            "category": "other",
            "file": "crates/unicode-segmentation-1.14.0/src/tables.rs",
            "line": 47,
            "message": "this type or trait has no member `UNICODE_VERSION`",
            "package": "unicode-segmentation-1.14.0"
          },
          {
            "category": "other",
            "file": "crates/unicode-segmentation-1.14.0/src/word.rs",
            "line": 1057,
            "message": "this has to work for every lifetime, and doesn't",
            "package": "unicode-segmentation-1.14.0"
          },
          {
            "category": "other",
            "file": "crates/unicode-segmentation-1.14.0/src/word.rs",
            "line": 1058,
            "message": "this has to work for every lifetime, and doesn't",
            "package": "unicode-segmentation-1.14.0"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/unicode-segmentation-1.14.0/build.log"
      }
    },
    {
      "crate": "unicode-width",
      "version": "0.2.3",
      "import": {
        "status": "ok",
        "seconds": 1.0,
        "packages": 1,
        "resolved_packages": [
          {
            "name": "unicode-width",
            "version": "0.2.3"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "accepted",
        "exit_code": 0,
        "seconds": 27.8,
        "categories": [],
        "packages": [],
        "root_blocked": false,
        "diagnostics": [],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/unicode-width-0.2.3/build.log"
      },
      "proved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 97.1,
        "categories": [
          "unclassified"
        ],
        "packages": [],
        "root_blocked": false,
        "diagnostics": [],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/unicode-width-0.2.3-proved/build.log"
      }
    },
    {
      "crate": "unicode-xid",
      "version": "0.2.6",
      "import": {
        "status": "ok",
        "seconds": 1.0,
        "packages": 1,
        "resolved_packages": [
          {
            "name": "unicode-xid",
            "version": "0.2.6"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "accepted",
        "exit_code": 0,
        "seconds": 29.4,
        "categories": [],
        "packages": [],
        "root_blocked": false,
        "diagnostics": [],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/unicode-xid-0.2.6/build.log"
      },
      "proved": {
        "status": "accepted",
        "exit_code": 0,
        "seconds": 28.0,
        "categories": [],
        "packages": [],
        "root_blocked": false,
        "diagnostics": [],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/unicode-xid-0.2.6-proved/build.log"
      }
    },
    {
      "crate": "untrusted",
      "version": "0.9.0",
      "import": {
        "status": "ok",
        "seconds": 0.7,
        "packages": 1,
        "resolved_packages": [
          {
            "name": "untrusted",
            "version": "0.9.0"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "accepted",
        "exit_code": 0,
        "seconds": 28.1,
        "categories": [],
        "packages": [],
        "root_blocked": false,
        "diagnostics": [],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/untrusted-0.9.0/build.log"
      },
      "proved": {
        "status": "accepted",
        "exit_code": 0,
        "seconds": 30.4,
        "categories": [],
        "packages": [],
        "root_blocked": false,
        "diagnostics": [],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/untrusted-0.9.0-proved/build.log"
      }
    },
    {
      "crate": "url",
      "version": "2.5.9",
      "import": {
        "status": "ok",
        "seconds": 2.0,
        "packages": 33,
        "resolved_packages": [
          {
            "name": "displaydoc",
            "version": "0.2.7"
          },
          {
            "name": "form_urlencoded",
            "version": "1.2.3"
          },
          {
            "name": "icu_collections",
            "version": "2.4.0"
          },
          {
            "name": "icu_locale_core",
            "version": "2.4.0"
          },
          {
            "name": "icu_normalizer",
            "version": "2.4.0"
          },
          {
            "name": "icu_normalizer_data",
            "version": "2.4.0"
          },
          {
            "name": "icu_properties",
            "version": "2.4.0"
          },
          {
            "name": "icu_properties_data",
            "version": "2.4.0"
          },
          {
            "name": "icu_provider",
            "version": "2.4.0"
          },
          {
            "name": "idna",
            "version": "1.1.0"
          },
          {
            "name": "idna_adapter",
            "version": "1.2.2"
          },
          {
            "name": "litemap",
            "version": "0.8.3"
          },
          {
            "name": "percent-encoding",
            "version": "2.3.2"
          },
          {
            "name": "potential_utf",
            "version": "0.1.6"
          },
          {
            "name": "proc-macro2",
            "version": "1.0.113"
          },
          {
            "name": "quote",
            "version": "1.0.47"
          },
          {
            "name": "smallvec",
            "version": "1.16.7"
          },
          {
            "name": "stable_deref_trait",
            "version": "1.2.1"
          },
          {
            "name": "syn",
            "version": "3.0.14"
          },
          {
            "name": "synstructure",
            "version": "0.14.0"
          },
          {
            "name": "tinystr",
            "version": "0.8.5"
          },
          {
            "name": "unicode-ident",
            "version": "1.0.27"
          },
          {
            "name": "url",
            "version": "2.5.9"
          },
          {
            "name": "utf8_iter",
            "version": "1.1.0"
          },
          {
            "name": "utf_types",
            "version": "1.0.0"
          },
          {
            "name": "writeable",
            "version": "0.6.4"
          },
          {
            "name": "yoke",
            "version": "0.8.4"
          },
          {
            "name": "yoke-derive",
            "version": "0.8.4"
          },
          {
            "name": "zerofrom",
            "version": "0.1.8"
          },
          {
            "name": "zerofrom-derive",
            "version": "0.1.8"
          },
          {
            "name": "zerotrie",
            "version": "0.2.5"
          },
          {
            "name": "zerovec",
            "version": "0.11.9"
          },
          {
            "name": "zerovec-derive",
            "version": "0.11.7"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {
          "displaydoc": [
            "proc-macro crate is not supported by Rattle"
          ],
          "yoke-derive": [
            "proc-macro crate is not supported by Rattle"
          ],
          "zerofrom-derive": [
            "proc-macro crate is not supported by Rattle"
          ],
          "zerovec-derive": [
            "proc-macro crate is not supported by Rattle"
          ]
        }
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 15.7,
        "categories": [
          "importer-blocked-dependency"
        ],
        "packages": [
          "displaydoc-0.2.7"
        ],
        "root_blocked": false,
        "diagnostics": [
          {
            "category": "importer-blocked-dependency",
            "file": "crates/displaydoc-0.2.7/BUILD.bazel",
            "line": 0,
            "message": "missing imported package crates/displaydoc-0.2.7 (blocked dependency)",
            "package": "displaydoc-0.2.7"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/url-2.5.9/build.log"
      }
    },
    {
      "crate": "utf8_iter",
      "version": "1.1.0",
      "import": {
        "status": "ok",
        "seconds": 1.1,
        "packages": 2,
        "resolved_packages": [
          {
            "name": "utf8_iter",
            "version": "1.1.0"
          },
          {
            "name": "utf_types",
            "version": "1.0.0"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "accepted",
        "exit_code": 0,
        "seconds": 29.5,
        "categories": [],
        "packages": [],
        "root_blocked": false,
        "diagnostics": [],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/utf8_iter-1.1.0/build.log"
      },
      "proved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 43.4,
        "categories": [
          "proof-failure"
        ],
        "packages": [
          "utf8_iter-1.1.0"
        ],
        "root_blocked": true,
        "diagnostics": [
          {
            "category": "proof-failure",
            "file": "crates/utf8_iter-1.1.0/src/handler.rs",
            "line": 286,
            "message": "`handler-impl-Iterator-for-Utf8CharsWithHandler-a-H-last` has goals that proofs/ doesn't answer",
            "package": "utf8_iter-1.1.0"
          },
          {
            "category": "proof-failure",
            "file": "crates/utf8_iter-1.1.0/src/indices.rs",
            "line": 57,
            "message": "`indices-impl-Iterator-for-Utf8CharIndicesWithHandler-a-H-count` has goals that proofs/ doesn't answer",
            "package": "utf8_iter-1.1.0"
          },
          {
            "category": "proof-failure",
            "file": "crates/utf8_iter-1.1.0/src/indices.rs",
            "line": 67,
            "message": "`indices-impl-Iterator-for-Utf8CharIndicesWithHandler-a-H-last` has goals that proofs/ doesn't answer",
            "package": "utf8_iter-1.1.0"
          },
          {
            "category": "proof-failure",
            "file": "crates/utf8_iter-1.1.0/src/indices.rs",
            "line": 172,
            "message": "`indices-impl-Iterator-for-CharIndicesWithHandler-a-H-count` has goals that proofs/ doesn't answer",
            "package": "utf8_iter-1.1.0"
          },
          {
            "category": "proof-failure",
            "file": "crates/utf8_iter-1.1.0/src/indices.rs",
            "line": 182,
            "message": "`indices-impl-Iterator-for-CharIndicesWithHandler-a-H-last` has goals that proofs/ doesn't answer",
            "package": "utf8_iter-1.1.0"
          },
          {
            "category": "proof-failure",
            "file": "crates/utf8_iter-1.1.0/src/str.rs",
            "line": 69,
            "message": "`str-impl-CharsWithHandler-a-H-as_str` has goals that proofs/ doesn't answer",
            "package": "utf8_iter-1.1.0"
          },
          {
            "category": "proof-failure",
            "file": "crates/utf8_iter-1.1.0/src/str.rs",
            "line": 141,
            "message": "`str-impl-CharsWithHandler-a-H-consume_continuations` has goals that proofs/ doesn't answer",
            "package": "utf8_iter-1.1.0"
          },
          {
            "category": "proof-failure",
            "file": "crates/utf8_iter-1.1.0/src/str.rs",
            "line": 249,
            "message": "`str-impl-Iterator-for-CharsWithHandler-a-H-count` has goals that proofs/ doesn't answer",
            "package": "utf8_iter-1.1.0"
          },
          {
            "category": "proof-failure",
            "file": "crates/utf8_iter-1.1.0/src/str.rs",
            "line": 260,
            "message": "`str-impl-Iterator-for-CharsWithHandler-a-H-last` has goals that proofs/ doesn't answer",
            "package": "utf8_iter-1.1.0"
          },
          {
            "category": "proof-failure",
            "file": "crates/utf8_iter-1.1.0/src/str.rs",
            "line": 271,
            "message": "`str-impl-DoubleEndedIterator-for-CharsWithHandler-a-H-next_back` has goals that proofs/ doesn't answer",
            "package": "utf8_iter-1.1.0"
          },
          {
            "category": "proof-failure",
            "file": "crates/utf8_iter-1.1.0/src/basic.rs",
            "line": 78,
            "message": "`basic-impl-Iterator-for-Utf8Chars-a-count` has goals that proofs/ doesn't answer",
            "package": "utf8_iter-1.1.0"
          },
          {
            "category": "proof-failure",
            "file": "crates/utf8_iter-1.1.0/src/basic.rs",
            "line": 78,
            "message": "`basic-impl-Iterator-for-Utf8Chars-a-last` has goals that proofs/ doesn't answer",
            "package": "utf8_iter-1.1.0"
          },
          {
            "category": "proof-failure",
            "file": "crates/utf8_iter-1.1.0/src/basic.rs",
            "line": 78,
            "message": "`basic-impl-Iterator-for-Utf8CharIndices-a-count` has goals that proofs/ doesn't answer",
            "package": "utf8_iter-1.1.0"
          },
          {
            "category": "proof-failure",
            "file": "crates/utf8_iter-1.1.0/src/basic.rs",
            "line": 78,
            "message": "`basic-impl-Iterator-for-Utf8CharIndices-a-last` has goals that proofs/ doesn't answer",
            "package": "utf8_iter-1.1.0"
          },
          {
            "category": "proof-failure",
            "file": "crates/utf8_iter-1.1.0/src/report.rs",
            "line": 116,
            "message": "`report-impl-Iterator-for-ErrorReportingUtf8Chars-a-count` has goals that proofs/ doesn't answer",
            "package": "utf8_iter-1.1.0"
          },
          {
            "category": "proof-failure",
            "file": "crates/utf8_iter-1.1.0/src/report.rs",
            "line": 116,
            "message": "`report-impl-Iterator-for-ErrorReportingUtf8Chars-a-last` has goals that proofs/ doesn't answer",
            "package": "utf8_iter-1.1.0"
          },
          {
            "category": "proof-failure",
            "file": "crates/utf8_iter-1.1.0/src/report.rs",
            "line": 116,
            "message": "`report-impl-Iterator-for-ErrorReportingUtf8CharIndices-a-count` has goals that proofs/ doesn't answer",
            "package": "utf8_iter-1.1.0"
          },
          {
            "category": "proof-failure",
            "file": "crates/utf8_iter-1.1.0/src/report.rs",
            "line": 116,
            "message": "`report-impl-Iterator-for-ErrorReportingUtf8CharIndices-a-last` has goals that proofs/ doesn't answer",
            "package": "utf8_iter-1.1.0"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/utf8_iter-1.1.0-proved/build.log"
      }
    },
    {
      "crate": "utf8parse",
      "version": "0.2.2",
      "import": {
        "status": "ok",
        "seconds": 1.4,
        "packages": 1,
        "resolved_packages": [
          {
            "name": "utf8parse",
            "version": "0.2.2"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "accepted",
        "exit_code": 0,
        "seconds": 31.3,
        "categories": [],
        "packages": [],
        "root_blocked": false,
        "diagnostics": [],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/utf8parse-0.2.2/build.log"
      },
      "proved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 36.5,
        "categories": [
          "proof-failure"
        ],
        "packages": [
          "utf8parse-0.2.2"
        ],
        "root_blocked": true,
        "diagnostics": [
          {
            "category": "proof-failure",
            "file": "crates/utf8parse-0.2.2/src/lib.rs",
            "line": 56,
            "message": "`impl-Parser-perform_action` has goals that proofs/ doesn't answer",
            "package": "utf8parse-0.2.2"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/utf8parse-0.2.2-proved/build.log"
      }
    },
    {
      "crate": "uuid",
      "version": "1.30.0",
      "import": {
        "status": "ok",
        "seconds": 2.1,
        "packages": 1,
        "resolved_packages": [
          {
            "name": "uuid",
            "version": "1.30.0"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 29.6,
        "categories": [
          "other"
        ],
        "packages": [
          "uuid-1.30.0"
        ],
        "root_blocked": true,
        "diagnostics": [
          {
            "category": "other",
            "file": "crates/uuid-1.30.0/src/timestamp.rs",
            "line": 682,
            "message": "these generic arguments don't fit",
            "package": "uuid-1.30.0"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/uuid-1.30.0/build.log"
      }
    },
    {
      "crate": "vcpkg",
      "version": "0.2.15",
      "import": {
        "status": "ok",
        "seconds": 1.1,
        "packages": 1,
        "resolved_packages": [
          {
            "name": "vcpkg",
            "version": "0.2.15"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 26.6,
        "categories": [
          "unresolved-name"
        ],
        "packages": [
          "vcpkg-0.2.15"
        ],
        "root_blocked": true,
        "diagnostics": [
          {
            "category": "unresolved-name",
            "file": "crates/vcpkg-0.2.15/src/lib.rs",
            "line": 102,
            "message": "nothing named `AsciiExt` is in scope",
            "package": "vcpkg-0.2.15"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/vcpkg-0.2.15/build.log"
      }
    },
    {
      "crate": "version_check",
      "version": "0.9.5",
      "import": {
        "status": "ok",
        "seconds": 1.2,
        "packages": 1,
        "resolved_packages": [
          {
            "name": "version_check",
            "version": "0.9.5"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 30.4,
        "categories": [
          "unresolved-name"
        ],
        "packages": [
          "version_check-0.9.5"
        ],
        "root_blocked": true,
        "diagnostics": [
          {
            "category": "unresolved-name",
            "file": "crates/version_check-0.9.5/src/lib.rs",
            "line": 121,
            "message": "nothing named `Command` is in scope",
            "package": "version_check-0.9.5"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/version_check-0.9.5/build.log"
      }
    },
    {
      "crate": "walkdir",
      "version": "3.1.1",
      "import": {
        "status": "ok",
        "seconds": 1.8,
        "packages": 3,
        "resolved_packages": [
          {
            "name": "libc",
            "version": "0.2.192"
          },
          {
            "name": "same-file",
            "version": "1.0.6"
          },
          {
            "name": "walkdir",
            "version": "3.1.1"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [
          "build.rs is not executed by Rattle"
        ],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 30.4,
        "categories": [
          "syntax-unsupported"
        ],
        "packages": [
          "same-file-1.0.6"
        ],
        "root_blocked": false,
        "diagnostics": [
          {
            "category": "syntax-unsupported",
            "file": "crates/same-file-1.0.6/src/lib.rs",
            "line": 389,
            "message": "expected `>`",
            "package": "same-file-1.0.6"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/walkdir-3.1.1/build.log"
      }
    },
    {
      "crate": "want",
      "version": "0.3.2",
      "import": {
        "status": "ok",
        "seconds": 2.0,
        "packages": 2,
        "resolved_packages": [
          {
            "name": "try-lock",
            "version": "0.2.5"
          },
          {
            "name": "want",
            "version": "0.3.2"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "accepted",
        "exit_code": 0,
        "seconds": 32.0,
        "categories": [],
        "packages": [],
        "root_blocked": false,
        "diagnostics": [],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/want-0.3.2/build.log"
      },
      "proved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 38.5,
        "categories": [
          "unresolved-name"
        ],
        "packages": [
          "want-0.3.2"
        ],
        "root_blocked": true,
        "diagnostics": [
          {
            "category": "unresolved-name",
            "file": "crates/want-0.3.2/src/lib.rs",
            "line": 427,
            "message": "nothing named `tokio_sync` is in scope",
            "package": "want-0.3.2"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/want-0.3.2-proved/build.log"
      }
    },
    {
      "crate": "wasi",
      "version": "0.14.7+wasi-0.2.4",
      "import": {
        "status": "ok",
        "seconds": 1.2,
        "packages": 4,
        "resolved_packages": [
          {
            "name": "bitflags",
            "version": "2.13.4"
          },
          {
            "name": "wasi",
            "version": "0.14.7+wasi-0.2.4"
          },
          {
            "name": "wasip2",
            "version": "1.0.4+wasi-0.2.12"
          },
          {
            "name": "wit-bindgen",
            "version": "0.57.1"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 29.6,
        "categories": [
          "unsupported-attribute"
        ],
        "packages": [
          "wasip2-1.0.4_wasi-0.2.12"
        ],
        "root_blocked": false,
        "diagnostics": [
          {
            "category": "unsupported-attribute",
            "file": "crates/wasip2-1.0.4_wasi-0.2.12/src/command.rs",
            "line": 96,
            "message": "unknown attribute",
            "package": "wasip2-1.0.4_wasi-0.2.12"
          },
          {
            "category": "unsupported-attribute",
            "file": "crates/wasip2-1.0.4_wasi-0.2.12/src/imports.rs",
            "line": 11,
            "message": "unknown attribute",
            "package": "wasip2-1.0.4_wasi-0.2.12"
          },
          {
            "category": "unsupported-attribute",
            "file": "crates/wasip2-1.0.4_wasi-0.2.12/src/imports.rs",
            "line": 204,
            "message": "unknown attribute",
            "package": "wasip2-1.0.4_wasi-0.2.12"
          },
          {
            "category": "unsupported-attribute",
            "file": "crates/wasip2-1.0.4_wasi-0.2.12/src/imports.rs",
            "line": 258,
            "message": "unknown attribute",
            "package": "wasip2-1.0.4_wasi-0.2.12"
          },
          {
            "category": "unsupported-attribute",
            "file": "crates/wasip2-1.0.4_wasi-0.2.12/src/imports.rs",
            "line": 285,
            "message": "unknown attribute",
            "package": "wasip2-1.0.4_wasi-0.2.12"
          },
          {
            "category": "unsupported-attribute",
            "file": "crates/wasip2-1.0.4_wasi-0.2.12/src/imports.rs",
            "line": 312,
            "message": "unknown attribute",
            "package": "wasip2-1.0.4_wasi-0.2.12"
          },
          {
            "category": "unsupported-attribute",
            "file": "crates/wasip2-1.0.4_wasi-0.2.12/src/imports.rs",
            "line": 344,
            "message": "unknown attribute",
            "package": "wasip2-1.0.4_wasi-0.2.12"
          },
          {
            "category": "unsupported-attribute",
            "file": "crates/wasip2-1.0.4_wasi-0.2.12/src/imports.rs",
            "line": 396,
            "message": "unknown attribute",
            "package": "wasip2-1.0.4_wasi-0.2.12"
          },
          {
            "category": "unsupported-attribute",
            "file": "crates/wasip2-1.0.4_wasi-0.2.12/src/imports.rs",
            "line": 445,
            "message": "unknown attribute",
            "package": "wasip2-1.0.4_wasi-0.2.12"
          },
          {
            "category": "unsupported-attribute",
            "file": "crates/wasip2-1.0.4_wasi-0.2.12/src/imports.rs",
            "line": 493,
            "message": "unknown attribute",
            "package": "wasip2-1.0.4_wasi-0.2.12"
          },
          {
            "category": "unsupported-attribute",
            "file": "crates/wasip2-1.0.4_wasi-0.2.12/src/imports.rs",
            "line": 541,
            "message": "unknown attribute",
            "package": "wasip2-1.0.4_wasi-0.2.12"
          },
          {
            "category": "unsupported-attribute",
            "file": "crates/wasip2-1.0.4_wasi-0.2.12/src/imports.rs",
            "line": 597,
            "message": "unknown attribute",
            "package": "wasip2-1.0.4_wasi-0.2.12"
          },
          {
            "category": "unsupported-attribute",
            "file": "crates/wasip2-1.0.4_wasi-0.2.12/src/imports.rs",
            "line": 716,
            "message": "unknown attribute",
            "package": "wasip2-1.0.4_wasi-0.2.12"
          },
          {
            "category": "unsupported-attribute",
            "file": "crates/wasip2-1.0.4_wasi-0.2.12/src/imports.rs",
            "line": 838,
            "message": "unknown attribute",
            "package": "wasip2-1.0.4_wasi-0.2.12"
          },
          {
            "category": "unsupported-attribute",
            "file": "crates/wasip2-1.0.4_wasi-0.2.12/src/imports.rs",
            "line": 3572,
            "message": "unknown attribute",
            "package": "wasip2-1.0.4_wasi-0.2.12"
          },
          {
            "category": "unsupported-attribute",
            "file": "crates/wasip2-1.0.4_wasi-0.2.12/src/imports.rs",
            "line": 3648,
            "message": "unknown attribute",
            "package": "wasip2-1.0.4_wasi-0.2.12"
          },
          {
            "category": "unsupported-attribute",
            "file": "crates/wasip2-1.0.4_wasi-0.2.12/src/imports.rs",
            "line": 3759,
            "message": "unknown attribute",
            "package": "wasip2-1.0.4_wasi-0.2.12"
          },
          {
            "category": "unsupported-attribute",
            "file": "crates/wasip2-1.0.4_wasi-0.2.12/src/imports.rs",
            "line": 3926,
            "message": "unknown attribute",
            "package": "wasip2-1.0.4_wasi-0.2.12"
          },
          {
            "category": "unsupported-attribute",
            "file": "crates/wasip2-1.0.4_wasi-0.2.12/src/imports.rs",
            "line": 5086,
            "message": "unknown attribute",
            "package": "wasip2-1.0.4_wasi-0.2.12"
          },
          {
            "category": "unsupported-attribute",
            "file": "crates/wasip2-1.0.4_wasi-0.2.12/src/imports.rs",
            "line": 5169,
            "message": "unknown attribute",
            "package": "wasip2-1.0.4_wasi-0.2.12"
          },
          {
            "category": "unsupported-attribute",
            "file": "crates/wasip2-1.0.4_wasi-0.2.12/src/imports.rs",
            "line": 5248,
            "message": "unknown attribute",
            "package": "wasip2-1.0.4_wasi-0.2.12"
          },
          {
            "category": "unsupported-attribute",
            "file": "crates/wasip2-1.0.4_wasi-0.2.12/src/imports.rs",
            "line": 5298,
            "message": "unknown attribute",
            "package": "wasip2-1.0.4_wasi-0.2.12"
          },
          {
            "category": "unsupported-attribute",
            "file": "crates/wasip2-1.0.4_wasi-0.2.12/src/imports.rs",
            "line": 5708,
            "message": "unknown attribute",
            "package": "wasip2-1.0.4_wasi-0.2.12"
          },
          {
            "category": "unsupported-attribute",
            "file": "crates/wasip2-1.0.4_wasi-0.2.12/src/imports.rs",
            "line": 5736,
            "message": "unknown attribute",
            "package": "wasip2-1.0.4_wasi-0.2.12"
          },
          {
            "category": "unsupported-attribute",
            "file": "crates/wasip2-1.0.4_wasi-0.2.12/src/imports.rs",
            "line": 7485,
            "message": "unknown attribute",
            "package": "wasip2-1.0.4_wasi-0.2.12"
          },
          {
            "category": "unsupported-attribute",
            "file": "crates/wasip2-1.0.4_wasi-0.2.12/src/imports.rs",
            "line": 7562,
            "message": "unknown attribute",
            "package": "wasip2-1.0.4_wasi-0.2.12"
          },
          {
            "category": "unsupported-attribute",
            "file": "crates/wasip2-1.0.4_wasi-0.2.12/src/imports.rs",
            "line": 9491,
            "message": "unknown attribute",
            "package": "wasip2-1.0.4_wasi-0.2.12"
          },
          {
            "category": "unsupported-attribute",
            "file": "crates/wasip2-1.0.4_wasi-0.2.12/src/imports.rs",
            "line": 9568,
            "message": "unknown attribute",
            "package": "wasip2-1.0.4_wasi-0.2.12"
          },
          {
            "category": "unsupported-attribute",
            "file": "crates/wasip2-1.0.4_wasi-0.2.12/src/proxy.rs",
            "line": 44,
            "message": "unknown attribute",
            "package": "wasip2-1.0.4_wasi-0.2.12"
          },
          {
            "category": "unsupported-attribute",
            "file": "crates/wasip2-1.0.4_wasi-0.2.12/src/proxy.rs",
            "line": 6250,
            "message": "unknown attribute",
            "package": "wasip2-1.0.4_wasi-0.2.12"
          },
          {
            "category": "unsupported-attribute",
            "file": "crates/wasip2-1.0.4_wasi-0.2.12/src/proxy.rs",
            "line": 6862,
            "message": "unknown attribute",
            "package": "wasip2-1.0.4_wasi-0.2.12"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/wasi-0.14.7+wasi-0.2.4/build.log"
      }
    },
    {
      "crate": "wasm-bindgen",
      "version": "0.2.130",
      "import": {
        "status": "ok",
        "seconds": 2.2,
        "packages": 10,
        "resolved_packages": [
          {
            "name": "bumpalo",
            "version": "3.20.4"
          },
          {
            "name": "cfg-if",
            "version": "1.0.5"
          },
          {
            "name": "proc-macro2",
            "version": "1.0.113"
          },
          {
            "name": "quote",
            "version": "1.0.47"
          },
          {
            "name": "syn",
            "version": "3.0.14"
          },
          {
            "name": "unicode-ident",
            "version": "1.0.27"
          },
          {
            "name": "wasm-bindgen",
            "version": "0.2.130"
          },
          {
            "name": "wasm-bindgen-macro",
            "version": "0.2.130"
          },
          {
            "name": "wasm-bindgen-macro-support",
            "version": "0.2.130"
          },
          {
            "name": "wasm-bindgen-shared",
            "version": "0.2.130"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [
          "build.rs is not executed by Rattle"
        ],
        "package_blockers": {
          "wasm-bindgen-macro": [
            "proc-macro crate is not supported by Rattle"
          ]
        }
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 15.5,
        "categories": [
          "importer-blocked-dependency"
        ],
        "packages": [
          "wasm-bindgen-macro-0.2.130"
        ],
        "root_blocked": false,
        "diagnostics": [
          {
            "category": "importer-blocked-dependency",
            "file": "crates/wasm-bindgen-macro-0.2.130/BUILD.bazel",
            "line": 0,
            "message": "missing imported package crates/wasm-bindgen-macro-0.2.130 (blocked dependency)",
            "package": "wasm-bindgen-macro-0.2.130"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/wasm-bindgen-0.2.130/build.log"
      }
    },
    {
      "crate": "wasm-bindgen-macro",
      "version": "0.2.130",
      "import": {
        "status": "ok",
        "seconds": 1.2,
        "packages": 8,
        "resolved_packages": [
          {
            "name": "bumpalo",
            "version": "3.20.4"
          },
          {
            "name": "proc-macro2",
            "version": "1.0.113"
          },
          {
            "name": "quote",
            "version": "1.0.47"
          },
          {
            "name": "syn",
            "version": "3.0.14"
          },
          {
            "name": "unicode-ident",
            "version": "1.0.27"
          },
          {
            "name": "wasm-bindgen-macro",
            "version": "0.2.130"
          },
          {
            "name": "wasm-bindgen-macro-support",
            "version": "0.2.130"
          },
          {
            "name": "wasm-bindgen-shared",
            "version": "0.2.130"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [
          "proc-macro crate is not supported by Rattle"
        ],
        "root_warnings": [],
        "package_blockers": {
          "wasm-bindgen-macro": [
            "proc-macro crate is not supported by Rattle"
          ]
        }
      },
      "unproved": {
        "status": "blocked",
        "categories": [
          "importer_blocker"
        ]
      }
    },
    {
      "crate": "wasm-bindgen-macro-support",
      "version": "0.2.130",
      "import": {
        "status": "ok",
        "seconds": 1.1,
        "packages": 7,
        "resolved_packages": [
          {
            "name": "bumpalo",
            "version": "3.20.4"
          },
          {
            "name": "proc-macro2",
            "version": "1.0.113"
          },
          {
            "name": "quote",
            "version": "1.0.47"
          },
          {
            "name": "syn",
            "version": "3.0.14"
          },
          {
            "name": "unicode-ident",
            "version": "1.0.27"
          },
          {
            "name": "wasm-bindgen-macro-support",
            "version": "0.2.130"
          },
          {
            "name": "wasm-bindgen-shared",
            "version": "0.2.130"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 28.4,
        "categories": [
          "unresolved-name"
        ],
        "packages": [
          "bumpalo-3.20.4",
          "proc-macro2-1.0.113"
        ],
        "root_blocked": false,
        "diagnostics": [
          {
            "category": "unresolved-name",
            "file": "crates/proc-macro2-1.0.113/src/lib.rs",
            "line": 143,
            "message": "nothing named `proc_macro` is in scope",
            "package": "proc-macro2-1.0.113"
          },
          {
            "category": "unresolved-name",
            "file": "crates/bumpalo-3.20.4/src/alloc.rs",
            "line": 23,
            "message": "nothing named `LayoutErr` is in scope",
            "package": "bumpalo-3.20.4"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/wasm-bindgen-macro-support-0.2.130/build.log"
      }
    },
    {
      "crate": "wasm-bindgen-shared",
      "version": "0.2.130",
      "import": {
        "status": "ok",
        "seconds": 1.0,
        "packages": 2,
        "resolved_packages": [
          {
            "name": "unicode-ident",
            "version": "1.0.27"
          },
          {
            "name": "wasm-bindgen-shared",
            "version": "0.2.130"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [
          "build.rs is not executed by Rattle"
        ],
        "package_blockers": {}
      },
      "unproved": {
        "status": "accepted",
        "exit_code": 0,
        "seconds": 28.6,
        "categories": [],
        "packages": [],
        "root_blocked": false,
        "diagnostics": [],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/wasm-bindgen-shared-0.2.130/build.log"
      },
      "proved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 33.5,
        "categories": [
          "other"
        ],
        "packages": [
          "wasm-bindgen-shared-0.2.130"
        ],
        "root_blocked": true,
        "diagnostics": [
          {
            "category": "other",
            "file": "crates/wasm-bindgen-shared-0.2.130/src/schema_hash_approval.rs",
            "line": 31,
            "message": "the build gives no variable of this name, as with `--env`",
            "package": "wasm-bindgen-shared-0.2.130"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/wasm-bindgen-shared-0.2.130-proved/build.log"
      }
    },
    {
      "crate": "webpki-roots",
      "version": "1.0.12",
      "import": {
        "status": "ok",
        "seconds": 1.0,
        "packages": 2,
        "resolved_packages": [
          {
            "name": "rustls-pki-types",
            "version": "1.16.0"
          },
          {
            "name": "webpki-roots",
            "version": "1.0.12"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [
          "dependency alias pki_types differs from crate target rustls_pki_types"
        ],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 27.1,
        "categories": [
          "unsupported-macro"
        ],
        "packages": [
          "rustls-pki-types-1.16.0"
        ],
        "root_blocked": false,
        "diagnostics": [
          {
            "category": "unsupported-macro",
            "file": "crates/rustls-pki-types-1.16.0/src/alg_id.rs",
            "line": 21,
            "message": "no macro named `include_bytes` is in scope",
            "package": "rustls-pki-types-1.16.0"
          },
          {
            "category": "unsupported-macro",
            "file": "crates/rustls-pki-types-1.16.0/src/alg_id.rs",
            "line": 33,
            "message": "no macro named `include_bytes` is in scope",
            "package": "rustls-pki-types-1.16.0"
          },
          {
            "category": "unsupported-macro",
            "file": "crates/rustls-pki-types-1.16.0/src/alg_id.rs",
            "line": 45,
            "message": "no macro named `include_bytes` is in scope",
            "package": "rustls-pki-types-1.16.0"
          },
          {
            "category": "unsupported-macro",
            "file": "crates/rustls-pki-types-1.16.0/src/alg_id.rs",
            "line": 58,
            "message": "no macro named `include_bytes` is in scope",
            "package": "rustls-pki-types-1.16.0"
          },
          {
            "category": "unsupported-macro",
            "file": "crates/rustls-pki-types-1.16.0/src/alg_id.rs",
            "line": 71,
            "message": "no macro named `include_bytes` is in scope",
            "package": "rustls-pki-types-1.16.0"
          },
          {
            "category": "unsupported-macro",
            "file": "crates/rustls-pki-types-1.16.0/src/alg_id.rs",
            "line": 84,
            "message": "no macro named `include_bytes` is in scope",
            "package": "rustls-pki-types-1.16.0"
          },
          {
            "category": "unsupported-macro",
            "file": "crates/rustls-pki-types-1.16.0/src/alg_id.rs",
            "line": 97,
            "message": "no macro named `include_bytes` is in scope",
            "package": "rustls-pki-types-1.16.0"
          },
          {
            "category": "unsupported-macro",
            "file": "crates/rustls-pki-types-1.16.0/src/alg_id.rs",
            "line": 108,
            "message": "no macro named `include_bytes` is in scope",
            "package": "rustls-pki-types-1.16.0"
          },
          {
            "category": "unsupported-macro",
            "file": "crates/rustls-pki-types-1.16.0/src/alg_id.rs",
            "line": 119,
            "message": "no macro named `include_bytes` is in scope",
            "package": "rustls-pki-types-1.16.0"
          },
          {
            "category": "unsupported-macro",
            "file": "crates/rustls-pki-types-1.16.0/src/alg_id.rs",
            "line": 130,
            "message": "no macro named `include_bytes` is in scope",
            "package": "rustls-pki-types-1.16.0"
          },
          {
            "category": "unsupported-macro",
            "file": "crates/rustls-pki-types-1.16.0/src/alg_id.rs",
            "line": 142,
            "message": "no macro named `include_bytes` is in scope",
            "package": "rustls-pki-types-1.16.0"
          },
          {
            "category": "unsupported-macro",
            "file": "crates/rustls-pki-types-1.16.0/src/alg_id.rs",
            "line": 154,
            "message": "no macro named `include_bytes` is in scope",
            "package": "rustls-pki-types-1.16.0"
          },
          {
            "category": "unsupported-macro",
            "file": "crates/rustls-pki-types-1.16.0/src/alg_id.rs",
            "line": 166,
            "message": "no macro named `include_bytes` is in scope",
            "package": "rustls-pki-types-1.16.0"
          },
          {
            "category": "unsupported-macro",
            "file": "crates/rustls-pki-types-1.16.0/src/alg_id.rs",
            "line": 178,
            "message": "no macro named `include_bytes` is in scope",
            "package": "rustls-pki-types-1.16.0"
          },
          {
            "category": "unsupported-macro",
            "file": "crates/rustls-pki-types-1.16.0/src/alg_id.rs",
            "line": 222,
            "message": "no macro named `include_bytes` is in scope",
            "package": "rustls-pki-types-1.16.0"
          },
          {
            "category": "unsupported-macro",
            "file": "crates/rustls-pki-types-1.16.0/src/alg_id.rs",
            "line": 266,
            "message": "no macro named `include_bytes` is in scope",
            "package": "rustls-pki-types-1.16.0"
          },
          {
            "category": "unsupported-macro",
            "file": "crates/rustls-pki-types-1.16.0/src/alg_id.rs",
            "line": 310,
            "message": "no macro named `include_bytes` is in scope",
            "package": "rustls-pki-types-1.16.0"
          },
          {
            "category": "unsupported-macro",
            "file": "crates/rustls-pki-types-1.16.0/src/alg_id.rs",
            "line": 321,
            "message": "no macro named `include_bytes` is in scope",
            "package": "rustls-pki-types-1.16.0"
          },
          {
            "category": "unsupported-macro",
            "file": "crates/rustls-pki-types-1.16.0/src/alg_id.rs",
            "line": 332,
            "message": "no macro named `include_bytes` is in scope",
            "package": "rustls-pki-types-1.16.0"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/webpki-roots-1.0.12/build.log"
      }
    },
    {
      "crate": "winapi",
      "version": "0.3.9",
      "import": {
        "status": "ok",
        "seconds": 1.2,
        "packages": 1,
        "resolved_packages": [
          {
            "name": "winapi",
            "version": "0.3.9"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [
          "build.rs is not executed by Rattle"
        ],
        "package_blockers": {}
      },
      "unproved": {
        "status": "accepted",
        "exit_code": 0,
        "seconds": 29.2,
        "categories": [],
        "packages": [],
        "root_blocked": false,
        "diagnostics": [],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/winapi-0.3.9/build.log"
      },
      "proved": {
        "status": "accepted",
        "exit_code": 0,
        "seconds": 31.8,
        "categories": [],
        "packages": [],
        "root_blocked": false,
        "diagnostics": [],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/winapi-0.3.9-proved/build.log"
      }
    },
    {
      "crate": "windows-core",
      "version": "0.101.0",
      "import": {
        "status": "ok",
        "seconds": 1.5,
        "packages": 10,
        "resolved_packages": [
          {
            "name": "proc-macro2",
            "version": "1.0.113"
          },
          {
            "name": "quote",
            "version": "1.0.47"
          },
          {
            "name": "syn",
            "version": "2.0.119"
          },
          {
            "name": "unicode-ident",
            "version": "1.0.27"
          },
          {
            "name": "windows-core",
            "version": "0.101.0"
          },
          {
            "name": "windows-implement",
            "version": "0.101.0"
          },
          {
            "name": "windows-interface",
            "version": "0.101.0"
          },
          {
            "name": "windows-link",
            "version": "0.101.0"
          },
          {
            "name": "windows-result",
            "version": "0.101.0"
          },
          {
            "name": "windows-strings",
            "version": "0.101.0"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {
          "windows-implement": [
            "proc-macro crate is not supported by Rattle"
          ],
          "windows-interface": [
            "proc-macro crate is not supported by Rattle"
          ]
        }
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 22.1,
        "categories": [
          "importer-blocked-dependency"
        ],
        "packages": [
          "windows-implement-0.101.0"
        ],
        "root_blocked": false,
        "diagnostics": [
          {
            "category": "importer-blocked-dependency",
            "file": "crates/windows-implement-0.101.0/BUILD.bazel",
            "line": 0,
            "message": "missing imported package crates/windows-implement-0.101.0 (blocked dependency)",
            "package": "windows-implement-0.101.0"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/windows-core-0.101.0/build.log"
      }
    },
    {
      "crate": "windows-link",
      "version": "0.101.0",
      "import": {
        "status": "ok",
        "seconds": 0.9,
        "packages": 1,
        "resolved_packages": [
          {
            "name": "windows-link",
            "version": "0.101.0"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "accepted",
        "exit_code": 0,
        "seconds": 27.6,
        "categories": [],
        "packages": [],
        "root_blocked": false,
        "diagnostics": [],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/windows-link-0.101.0/build.log"
      },
      "proved": {
        "status": "accepted",
        "exit_code": 0,
        "seconds": 28.7,
        "categories": [],
        "packages": [],
        "root_blocked": false,
        "diagnostics": [],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/windows-link-0.101.0-proved/build.log"
      }
    },
    {
      "crate": "windows-sys",
      "version": "0.101.0",
      "import": {
        "status": "ok",
        "seconds": 2.2,
        "packages": 2,
        "resolved_packages": [
          {
            "name": "windows-link",
            "version": "0.101.0"
          },
          {
            "name": "windows-sys",
            "version": "0.101.0"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 44.0,
        "categories": [
          "unsupported-macro"
        ],
        "packages": [
          "windows-sys-0.101.0"
        ],
        "root_blocked": true,
        "diagnostics": [
          {
            "category": "unsupported-macro",
            "file": "crates/windows-sys-0.101.0/src/lib.rs",
            "line": 15,
            "message": "no macro named `include` is in scope",
            "package": "windows-sys-0.101.0"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/windows-sys-0.101.0/build.log"
      }
    },
    {
      "crate": "windows-targets",
      "version": "0.53.5",
      "import": {
        "status": "ok",
        "seconds": 0.9,
        "packages": 2,
        "resolved_packages": [
          {
            "name": "windows-targets",
            "version": "0.53.5"
          },
          {
            "name": "windows_x86_64_gnu",
            "version": "0.53.1"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "accepted",
        "exit_code": 0,
        "seconds": 31.7,
        "categories": [],
        "packages": [],
        "root_blocked": false,
        "diagnostics": [],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/windows-targets-0.53.5/build.log"
      },
      "proved": {
        "status": "accepted",
        "exit_code": 0,
        "seconds": 31.2,
        "categories": [],
        "packages": [],
        "root_blocked": false,
        "diagnostics": [],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/windows-targets-0.53.5-proved/build.log"
      }
    },
    {
      "crate": "windows_aarch64_gnullvm",
      "version": "0.53.1",
      "import": {
        "status": "ok",
        "seconds": 0.9,
        "packages": 1,
        "resolved_packages": [
          {
            "name": "windows_aarch64_gnullvm",
            "version": "0.53.1"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [
          "build.rs is not executed by Rattle"
        ],
        "package_blockers": {}
      },
      "unproved": {
        "status": "accepted",
        "exit_code": 0,
        "seconds": 30.0,
        "categories": [],
        "packages": [],
        "root_blocked": false,
        "diagnostics": [],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/windows_aarch64_gnullvm-0.53.1/build.log"
      },
      "proved": {
        "status": "accepted",
        "exit_code": 0,
        "seconds": 36.7,
        "categories": [],
        "packages": [],
        "root_blocked": false,
        "diagnostics": [],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/windows_aarch64_gnullvm-0.53.1-proved/build.log"
      }
    },
    {
      "crate": "windows_aarch64_msvc",
      "version": "0.53.1",
      "import": {
        "status": "ok",
        "seconds": 0.9,
        "packages": 1,
        "resolved_packages": [
          {
            "name": "windows_aarch64_msvc",
            "version": "0.53.1"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [
          "build.rs is not executed by Rattle"
        ],
        "package_blockers": {}
      },
      "unproved": {
        "status": "accepted",
        "exit_code": 0,
        "seconds": 32.0,
        "categories": [],
        "packages": [],
        "root_blocked": false,
        "diagnostics": [],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/windows_aarch64_msvc-0.53.1/build.log"
      },
      "proved": {
        "status": "accepted",
        "exit_code": 0,
        "seconds": 31.0,
        "categories": [],
        "packages": [],
        "root_blocked": false,
        "diagnostics": [],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/windows_aarch64_msvc-0.53.1-proved/build.log"
      }
    },
    {
      "crate": "windows_i686_gnu",
      "version": "0.53.1",
      "import": {
        "status": "ok",
        "seconds": 0.8,
        "packages": 1,
        "resolved_packages": [
          {
            "name": "windows_i686_gnu",
            "version": "0.53.1"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [
          "build.rs is not executed by Rattle"
        ],
        "package_blockers": {}
      },
      "unproved": {
        "status": "accepted",
        "exit_code": 0,
        "seconds": 31.9,
        "categories": [],
        "packages": [],
        "root_blocked": false,
        "diagnostics": [],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/windows_i686_gnu-0.53.1/build.log"
      },
      "proved": {
        "status": "accepted",
        "exit_code": 0,
        "seconds": 32.0,
        "categories": [],
        "packages": [],
        "root_blocked": false,
        "diagnostics": [],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/windows_i686_gnu-0.53.1-proved/build.log"
      }
    },
    {
      "crate": "windows_i686_gnullvm",
      "version": "0.53.1",
      "import": {
        "status": "ok",
        "seconds": 0.9,
        "packages": 1,
        "resolved_packages": [
          {
            "name": "windows_i686_gnullvm",
            "version": "0.53.1"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [
          "build.rs is not executed by Rattle"
        ],
        "package_blockers": {}
      },
      "unproved": {
        "status": "accepted",
        "exit_code": 0,
        "seconds": 29.5,
        "categories": [],
        "packages": [],
        "root_blocked": false,
        "diagnostics": [],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/windows_i686_gnullvm-0.53.1/build.log"
      },
      "proved": {
        "status": "accepted",
        "exit_code": 0,
        "seconds": 30.2,
        "categories": [],
        "packages": [],
        "root_blocked": false,
        "diagnostics": [],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/windows_i686_gnullvm-0.53.1-proved/build.log"
      }
    },
    {
      "crate": "windows_i686_msvc",
      "version": "0.53.1",
      "import": {
        "status": "ok",
        "seconds": 1.4,
        "packages": 1,
        "resolved_packages": [
          {
            "name": "windows_i686_msvc",
            "version": "0.53.1"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [
          "build.rs is not executed by Rattle"
        ],
        "package_blockers": {}
      },
      "unproved": {
        "status": "accepted",
        "exit_code": 0,
        "seconds": 34.0,
        "categories": [],
        "packages": [],
        "root_blocked": false,
        "diagnostics": [],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/windows_i686_msvc-0.53.1/build.log"
      },
      "proved": {
        "status": "accepted",
        "exit_code": 0,
        "seconds": 32.5,
        "categories": [],
        "packages": [],
        "root_blocked": false,
        "diagnostics": [],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/windows_i686_msvc-0.53.1-proved/build.log"
      }
    },
    {
      "crate": "windows_x86_64_gnu",
      "version": "0.53.1",
      "import": {
        "status": "ok",
        "seconds": 1.1,
        "packages": 1,
        "resolved_packages": [
          {
            "name": "windows_x86_64_gnu",
            "version": "0.53.1"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [
          "build.rs is not executed by Rattle"
        ],
        "package_blockers": {}
      },
      "unproved": {
        "status": "accepted",
        "exit_code": 0,
        "seconds": 34.3,
        "categories": [],
        "packages": [],
        "root_blocked": false,
        "diagnostics": [],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/windows_x86_64_gnu-0.53.1/build.log"
      },
      "proved": {
        "status": "accepted",
        "exit_code": 0,
        "seconds": 34.4,
        "categories": [],
        "packages": [],
        "root_blocked": false,
        "diagnostics": [],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/windows_x86_64_gnu-0.53.1-proved/build.log"
      }
    },
    {
      "crate": "windows_x86_64_gnullvm",
      "version": "0.53.1",
      "import": {
        "status": "ok",
        "seconds": 0.8,
        "packages": 1,
        "resolved_packages": [
          {
            "name": "windows_x86_64_gnullvm",
            "version": "0.53.1"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [
          "build.rs is not executed by Rattle"
        ],
        "package_blockers": {}
      },
      "unproved": {
        "status": "accepted",
        "exit_code": 0,
        "seconds": 30.5,
        "categories": [],
        "packages": [],
        "root_blocked": false,
        "diagnostics": [],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/windows_x86_64_gnullvm-0.53.1/build.log"
      },
      "proved": {
        "status": "accepted",
        "exit_code": 0,
        "seconds": 33.1,
        "categories": [],
        "packages": [],
        "root_blocked": false,
        "diagnostics": [],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/windows_x86_64_gnullvm-0.53.1-proved/build.log"
      }
    },
    {
      "crate": "windows_x86_64_msvc",
      "version": "0.53.1",
      "import": {
        "status": "ok",
        "seconds": 1.0,
        "packages": 1,
        "resolved_packages": [
          {
            "name": "windows_x86_64_msvc",
            "version": "0.53.1"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [
          "build.rs is not executed by Rattle"
        ],
        "package_blockers": {}
      },
      "unproved": {
        "status": "accepted",
        "exit_code": 0,
        "seconds": 31.9,
        "categories": [],
        "packages": [],
        "root_blocked": false,
        "diagnostics": [],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/windows_x86_64_msvc-0.53.1/build.log"
      },
      "proved": {
        "status": "accepted",
        "exit_code": 0,
        "seconds": 32.1,
        "categories": [],
        "packages": [],
        "root_blocked": false,
        "diagnostics": [],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/windows_x86_64_msvc-0.53.1-proved/build.log"
      }
    },
    {
      "crate": "winnow",
      "version": "1.0.5",
      "import": {
        "status": "ok",
        "seconds": 1.8,
        "packages": 1,
        "resolved_packages": [
          {
            "name": "winnow",
            "version": "1.0.5"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 35.7,
        "categories": [
          "syntax-unsupported"
        ],
        "packages": [
          "winnow-1.0.5"
        ],
        "root_blocked": true,
        "diagnostics": [
          {
            "category": "syntax-unsupported",
            "file": "crates/winnow-1.0.5/src/stream/bstr.rs",
            "line": 342,
            "message": "not supported yet: an impl for `str` or a slice, of another crate's trait or with an associated type",
            "package": "winnow-1.0.5"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/winnow-1.0.5/src/stream/bstr.rs",
            "line": 349,
            "message": "not supported yet: an impl for `str` or a slice, of another crate's trait or with an associated type",
            "package": "winnow-1.0.5"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/winnow-1.0.5/src/stream/bytes.rs",
            "line": 357,
            "message": "not supported yet: an impl for `str` or a slice, of another crate's trait or with an associated type",
            "package": "winnow-1.0.5"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/winnow-1.0.5/src/stream/bytes.rs",
            "line": 364,
            "message": "not supported yet: an impl for `str` or a slice, of another crate's trait or with an associated type",
            "package": "winnow-1.0.5"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/winnow-1.0.5/src/stream/bstr.rs",
            "line": 410,
            "message": "not supported yet: `str`, a slice or a `dyn` as an argument of this trait",
            "package": "winnow-1.0.5"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/winnow-1.0.5/src/stream/bstr.rs",
            "line": 410,
            "message": "not supported yet: an impl for `str` or a slice, of another crate's trait or with an associated type",
            "package": "winnow-1.0.5"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/winnow-1.0.5/src/stream/bstr.rs",
            "line": 412,
            "message": "not supported yet: `str`, a slice or a `dyn` as an argument of this trait",
            "package": "winnow-1.0.5"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/winnow-1.0.5/src/stream/bstr.rs",
            "line": 412,
            "message": "not supported yet: an impl for `str` or a slice, of another crate's trait or with an associated type",
            "package": "winnow-1.0.5"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/winnow-1.0.5/src/stream/bstr.rs",
            "line": 429,
            "message": "not supported yet: `str`, a slice or a `dyn` as an argument of this trait",
            "package": "winnow-1.0.5"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/winnow-1.0.5/src/stream/bstr.rs",
            "line": 429,
            "message": "not supported yet: an impl for `str` or a slice, of another crate's trait or with an associated type",
            "package": "winnow-1.0.5"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/winnow-1.0.5/src/stream/bstr.rs",
            "line": 431,
            "message": "not supported yet: `str`, a slice or a `dyn` as an argument of this trait",
            "package": "winnow-1.0.5"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/winnow-1.0.5/src/stream/bstr.rs",
            "line": 431,
            "message": "not supported yet: an impl for `str` or a slice, of another crate's trait or with an associated type",
            "package": "winnow-1.0.5"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/winnow-1.0.5/src/stream/bytes.rs",
            "line": 425,
            "message": "not supported yet: `str`, a slice or a `dyn` as an argument of this trait",
            "package": "winnow-1.0.5"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/winnow-1.0.5/src/stream/bytes.rs",
            "line": 425,
            "message": "not supported yet: an impl for `str` or a slice, of another crate's trait or with an associated type",
            "package": "winnow-1.0.5"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/winnow-1.0.5/src/stream/bytes.rs",
            "line": 427,
            "message": "not supported yet: `str`, a slice or a `dyn` as an argument of this trait",
            "package": "winnow-1.0.5"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/winnow-1.0.5/src/stream/bytes.rs",
            "line": 427,
            "message": "not supported yet: an impl for `str` or a slice, of another crate's trait or with an associated type",
            "package": "winnow-1.0.5"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/winnow-1.0.5/src/stream/bytes.rs",
            "line": 444,
            "message": "not supported yet: `str`, a slice or a `dyn` as an argument of this trait",
            "package": "winnow-1.0.5"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/winnow-1.0.5/src/stream/bytes.rs",
            "line": 444,
            "message": "not supported yet: an impl for `str` or a slice, of another crate's trait or with an associated type",
            "package": "winnow-1.0.5"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/winnow-1.0.5/src/stream/bytes.rs",
            "line": 446,
            "message": "not supported yet: `str`, a slice or a `dyn` as an argument of this trait",
            "package": "winnow-1.0.5"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/winnow-1.0.5/src/stream/bytes.rs",
            "line": 446,
            "message": "not supported yet: an impl for `str` or a slice, of another crate's trait or with an associated type",
            "package": "winnow-1.0.5"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/winnow-1.0.5/build.log"
      }
    },
    {
      "crate": "writeable",
      "version": "0.6.4",
      "import": {
        "status": "ok",
        "seconds": 0.8,
        "packages": 1,
        "resolved_packages": [
          {
            "name": "writeable",
            "version": "0.6.4"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 30.4,
        "categories": [
          "other"
        ],
        "packages": [
          "writeable-0.6.4"
        ],
        "root_blocked": true,
        "diagnostics": [
          {
            "category": "other",
            "file": "crates/writeable-0.6.4/src/impls.rs",
            "line": 144,
            "message": "a supertrait, or the bound of an associated type, needs an impl of `Drop`",
            "package": "writeable-0.6.4"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/writeable-0.6.4/build.log"
      }
    },
    {
      "crate": "yoke",
      "version": "0.8.4",
      "import": {
        "status": "ok",
        "seconds": 1.8,
        "packages": 3,
        "resolved_packages": [
          {
            "name": "stable_deref_trait",
            "version": "1.2.1"
          },
          {
            "name": "yoke",
            "version": "0.8.4"
          },
          {
            "name": "zerofrom",
            "version": "0.1.8"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 28.0,
        "categories": [
          "other",
          "syntax-unsupported"
        ],
        "packages": [
          "stable_deref_trait-1.2.1",
          "zerofrom-0.1.8"
        ],
        "root_blocked": false,
        "diagnostics": [
          {
            "category": "syntax-unsupported",
            "file": "crates/zerofrom-0.1.8/src/zero_from.rs",
            "line": 68,
            "message": "not supported yet: `str`, a slice or a `dyn` as an argument of this trait",
            "package": "zerofrom-0.1.8"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/zerofrom-0.1.8/src/zero_from.rs",
            "line": 83,
            "message": "not supported yet: `str`, a slice or a `dyn` as an argument of this trait",
            "package": "zerofrom-0.1.8"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/zerofrom-0.1.8/src/zero_from.rs",
            "line": 125,
            "message": "not supported yet: `str`, a slice or a `dyn` as an argument of this trait",
            "package": "zerofrom-0.1.8"
          },
          {
            "category": "other",
            "file": "crates/stable_deref_trait-1.2.1/src/lib.rs",
            "line": 161,
            "message": "a supertrait, or the bound of an associated type, needs an impl of `Deref`",
            "package": "stable_deref_trait-1.2.1"
          },
          {
            "category": "other",
            "file": "crates/stable_deref_trait-1.2.1/src/lib.rs",
            "line": 163,
            "message": "a supertrait, or the bound of an associated type, needs an impl of `Deref`",
            "package": "stable_deref_trait-1.2.1"
          },
          {
            "category": "other",
            "file": "crates/stable_deref_trait-1.2.1/src/lib.rs",
            "line": 172,
            "message": "a supertrait, or the bound of an associated type, needs an impl of `Deref`",
            "package": "stable_deref_trait-1.2.1"
          },
          {
            "category": "other",
            "file": "crates/stable_deref_trait-1.2.1/src/lib.rs",
            "line": 174,
            "message": "a supertrait, or the bound of an associated type, needs an impl of `Deref`",
            "package": "stable_deref_trait-1.2.1"
          },
          {
            "category": "other",
            "file": "crates/stable_deref_trait-1.2.1/src/lib.rs",
            "line": 200,
            "message": "a supertrait, or the bound of an associated type, needs an impl of `Deref`",
            "package": "stable_deref_trait-1.2.1"
          },
          {
            "category": "other",
            "file": "crates/stable_deref_trait-1.2.1/src/lib.rs",
            "line": 202,
            "message": "a supertrait, or the bound of an associated type, needs an impl of `Deref`",
            "package": "stable_deref_trait-1.2.1"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/yoke-0.8.4/build.log"
      }
    },
    {
      "crate": "yoke-derive",
      "version": "0.8.4",
      "import": {
        "status": "ok",
        "seconds": 1.0,
        "packages": 6,
        "resolved_packages": [
          {
            "name": "proc-macro2",
            "version": "1.0.113"
          },
          {
            "name": "quote",
            "version": "1.0.47"
          },
          {
            "name": "syn",
            "version": "3.0.14"
          },
          {
            "name": "synstructure",
            "version": "0.14.0"
          },
          {
            "name": "unicode-ident",
            "version": "1.0.27"
          },
          {
            "name": "yoke-derive",
            "version": "0.8.4"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [
          "proc-macro crate is not supported by Rattle"
        ],
        "root_warnings": [],
        "package_blockers": {
          "yoke-derive": [
            "proc-macro crate is not supported by Rattle"
          ]
        }
      },
      "unproved": {
        "status": "blocked",
        "categories": [
          "importer_blocker"
        ]
      }
    },
    {
      "crate": "zerocopy",
      "version": "0.8.66",
      "import": {
        "status": "ok",
        "seconds": 1.7,
        "packages": 1,
        "resolved_packages": [
          {
            "name": "zerocopy",
            "version": "0.8.66"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [
          "build.rs is not executed by Rattle"
        ],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 30.6,
        "categories": [
          "union-unsupported"
        ],
        "packages": [
          "zerocopy-0.8.66"
        ],
        "root_blocked": true,
        "diagnostics": [
          {
            "category": "union-unsupported",
            "file": "crates/zerocopy-0.8.66/src/util/mod.rs",
            "line": 310,
            "message": "unions aren't supported yet",
            "package": "zerocopy-0.8.66"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/zerocopy-0.8.66/build.log"
      }
    },
    {
      "crate": "zerocopy-derive",
      "version": "0.8.66",
      "import": {
        "status": "ok",
        "seconds": 1.9,
        "packages": 5,
        "resolved_packages": [
          {
            "name": "proc-macro2",
            "version": "1.0.113"
          },
          {
            "name": "quote",
            "version": "1.0.47"
          },
          {
            "name": "syn",
            "version": "2.0.119"
          },
          {
            "name": "unicode-ident",
            "version": "1.0.27"
          },
          {
            "name": "zerocopy-derive",
            "version": "0.8.66"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [
          "proc-macro crate is not supported by Rattle"
        ],
        "root_warnings": [],
        "package_blockers": {
          "zerocopy-derive": [
            "proc-macro crate is not supported by Rattle"
          ]
        }
      },
      "unproved": {
        "status": "blocked",
        "categories": [
          "importer_blocker"
        ]
      }
    },
    {
      "crate": "zerofrom",
      "version": "0.1.8",
      "import": {
        "status": "ok",
        "seconds": 0.7,
        "packages": 1,
        "resolved_packages": [
          {
            "name": "zerofrom",
            "version": "0.1.8"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 31.2,
        "categories": [
          "syntax-unsupported"
        ],
        "packages": [
          "zerofrom-0.1.8"
        ],
        "root_blocked": true,
        "diagnostics": [
          {
            "category": "syntax-unsupported",
            "file": "crates/zerofrom-0.1.8/src/zero_from.rs",
            "line": 68,
            "message": "not supported yet: `str`, a slice or a `dyn` as an argument of this trait",
            "package": "zerofrom-0.1.8"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/zerofrom-0.1.8/src/zero_from.rs",
            "line": 83,
            "message": "not supported yet: `str`, a slice or a `dyn` as an argument of this trait",
            "package": "zerofrom-0.1.8"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/zerofrom-0.1.8/src/zero_from.rs",
            "line": 125,
            "message": "not supported yet: `str`, a slice or a `dyn` as an argument of this trait",
            "package": "zerofrom-0.1.8"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/zerofrom-0.1.8/build.log"
      }
    },
    {
      "crate": "zerofrom-derive",
      "version": "0.1.8",
      "import": {
        "status": "ok",
        "seconds": 1.3,
        "packages": 6,
        "resolved_packages": [
          {
            "name": "proc-macro2",
            "version": "1.0.113"
          },
          {
            "name": "quote",
            "version": "1.0.47"
          },
          {
            "name": "syn",
            "version": "3.0.14"
          },
          {
            "name": "synstructure",
            "version": "0.14.0"
          },
          {
            "name": "unicode-ident",
            "version": "1.0.27"
          },
          {
            "name": "zerofrom-derive",
            "version": "0.1.8"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [
          "proc-macro crate is not supported by Rattle"
        ],
        "root_warnings": [],
        "package_blockers": {
          "zerofrom-derive": [
            "proc-macro crate is not supported by Rattle"
          ]
        }
      },
      "unproved": {
        "status": "blocked",
        "categories": [
          "importer_blocker"
        ]
      }
    },
    {
      "crate": "zeroize",
      "version": "1.9.2",
      "import": {
        "status": "ok",
        "seconds": 1.8,
        "packages": 1,
        "resolved_packages": [
          {
            "name": "zeroize",
            "version": "1.9.2"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 26.9,
        "categories": [
          "unresolved-name"
        ],
        "packages": [
          "zeroize-1.9.2"
        ],
        "root_blocked": true,
        "diagnostics": [
          {
            "category": "unresolved-name",
            "file": "crates/zeroize-1.9.2/src/x86.rs",
            "line": 8,
            "message": "nothing named `arch` is in scope",
            "package": "zeroize-1.9.2"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/zeroize-1.9.2/build.log"
      }
    },
    {
      "crate": "zerotrie",
      "version": "0.2.5",
      "import": {
        "status": "ok",
        "seconds": 1.2,
        "packages": 6,
        "resolved_packages": [
          {
            "name": "displaydoc",
            "version": "0.2.7"
          },
          {
            "name": "proc-macro2",
            "version": "1.0.113"
          },
          {
            "name": "quote",
            "version": "1.0.47"
          },
          {
            "name": "syn",
            "version": "3.0.14"
          },
          {
            "name": "unicode-ident",
            "version": "1.0.27"
          },
          {
            "name": "zerotrie",
            "version": "0.2.5"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {
          "displaydoc": [
            "proc-macro crate is not supported by Rattle"
          ]
        }
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 14.9,
        "categories": [
          "importer-blocked-dependency"
        ],
        "packages": [
          "displaydoc-0.2.7"
        ],
        "root_blocked": false,
        "diagnostics": [
          {
            "category": "importer-blocked-dependency",
            "file": "crates/displaydoc-0.2.7/BUILD.bazel",
            "line": 0,
            "message": "missing imported package crates/displaydoc-0.2.7 (blocked dependency)",
            "package": "displaydoc-0.2.7"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/zerotrie-0.2.5/build.log"
      }
    },
    {
      "crate": "zerovec",
      "version": "0.11.9",
      "import": {
        "status": "ok",
        "seconds": 0.9,
        "packages": 2,
        "resolved_packages": [
          {
            "name": "zerofrom",
            "version": "0.1.8"
          },
          {
            "name": "zerovec",
            "version": "0.11.9"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 28.0,
        "categories": [
          "syntax-unsupported"
        ],
        "packages": [
          "zerofrom-0.1.8"
        ],
        "root_blocked": false,
        "diagnostics": [
          {
            "category": "syntax-unsupported",
            "file": "crates/zerofrom-0.1.8/src/zero_from.rs",
            "line": 83,
            "message": "not supported yet: `str`, a slice or a `dyn` as an argument of this trait",
            "package": "zerofrom-0.1.8"
          },
          {
            "category": "syntax-unsupported",
            "file": "crates/zerofrom-0.1.8/src/zero_from.rs",
            "line": 125,
            "message": "not supported yet: `str`, a slice or a `dyn` as an argument of this trait",
            "package": "zerofrom-0.1.8"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/zerovec-0.11.9/build.log"
      }
    },
    {
      "crate": "zerovec-derive",
      "version": "0.11.7",
      "import": {
        "status": "ok",
        "seconds": 1.1,
        "packages": 5,
        "resolved_packages": [
          {
            "name": "proc-macro2",
            "version": "1.0.113"
          },
          {
            "name": "quote",
            "version": "1.0.47"
          },
          {
            "name": "syn",
            "version": "3.0.14"
          },
          {
            "name": "unicode-ident",
            "version": "1.0.27"
          },
          {
            "name": "zerovec-derive",
            "version": "0.11.7"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [
          "proc-macro crate is not supported by Rattle"
        ],
        "root_warnings": [],
        "package_blockers": {
          "zerovec-derive": [
            "proc-macro crate is not supported by Rattle"
          ]
        }
      },
      "unproved": {
        "status": "blocked",
        "categories": [
          "importer_blocker"
        ]
      }
    },
    {
      "crate": "zmij",
      "version": "1.0.23",
      "import": {
        "status": "ok",
        "seconds": 1.5,
        "packages": 1,
        "resolved_packages": [
          {
            "name": "zmij",
            "version": "1.0.23"
          }
        ],
        "adapted": false,
        "adaptations": [],
        "root_blockers": [],
        "root_warnings": [
          "build.rs is not executed by Rattle"
        ],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 25.4,
        "categories": [
          "unresolved-name"
        ],
        "packages": [
          "zmij-1.0.23"
        ],
        "root_blocked": true,
        "diagnostics": [
          {
            "category": "unresolved-name",
            "file": "crates/zmij-1.0.23/src/lib.rs",
            "line": 116,
            "message": "nothing named `arch` is in scope",
            "package": "zmij-1.0.23"
          }
        ],
        "log": "out/compat-refresh-2026-12-31/unchanged/workspaces/zmij-1.0.23/build.log"
      }
    }
  ]
};

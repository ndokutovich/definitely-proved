window.RATTLE_COMPAT_DATA = {
  "schema": "definitely-proved.compat-benchmark.v1",
  "generated_at": "2026-12-23T04:29:15.126694+00:00",
  "platform": "x86_64-unknown-linux-gnu",
  "rattle_commit": "3237c1496bb7566637d2bacf51c67d8c984d4e56",
  "method": {
    "importer": "dp import",
    "build_timeout_seconds": 120,
    "crate_list": "benchmarks/rust-rattle-compatibility/crates.json",
    "classification": "dp import --diagnose-log"
  },
  "summary": {
    "total": 100,
    "import_ok": 100,
    "import_errors": 0,
    "unproved_accepted": 18,
    "unproved_failed": 80,
    "unproved_blocked": 2,
    "unproved_timeout": 0,
    "proved_accepted": 13,
    "proved_failed": 5,
    "proved_timeout": 0,
    "proved_not_accepted": 0,
    "blocker_categories": {
      "unsized-type": 15,
      "union-unsupported": 13,
      "syntax-unsupported": 10,
      "unresolved-name": 8,
      "trait-resolution": 7,
      "generic-const": 6,
      "importer-blocked-dependency": 6,
      "macro-module": 6,
      "unsupported-attribute": 5,
      "dependent-error": 4,
      "drop-bound-unsupported": 4,
      "unsafe-required": 4,
      "unsized-pointer-cast": 4,
      "unsupported-macro": 4,
      "missing-method": 3,
      "final-trait-method-override": 2,
      "importer_blocker": 2,
      "pointer-type-mismatch": 2,
      "closure-type": 1
    },
    "proved_blocker_categories": {
      "proof-failure": 4,
      "auto-trait-unsupported": 1,
      "module-file-missing": 1
    },
    "blocked_crates_by_package": [
      {
        "package": "serde_core-1.0.230",
        "crates": 6,
        "samples": [
          "serde",
          "serde_json",
          "time",
          "toml",
          "toml_datetime",
          "toml_edit"
        ]
      },
      {
        "package": "memchr-2.8.4",
        "crates": 5,
        "samples": [
          "aho-corasick",
          "memchr",
          "regex",
          "regex-automata",
          "winnow"
        ]
      },
      {
        "package": "itoa-1.0.19",
        "crates": 4,
        "samples": [
          "http",
          "http-body",
          "itoa",
          "serde_json"
        ]
      },
      {
        "package": "libc-0.2.192",
        "crates": 4,
        "samples": [
          "errno",
          "getrandom",
          "libc",
          "socket2"
        ]
      },
      {
        "package": "pin-project-lite-0.2.19",
        "crates": 4,
        "samples": [
          "hyper",
          "pin-project-lite",
          "rustls",
          "tokio"
        ]
      },
      {
        "package": "typenum-1.20.1",
        "crates": 4,
        "samples": [
          "block-buffer",
          "crypto-common",
          "digest",
          "typenum"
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
        "package": "proc-macro2-1.0.107",
        "crates": 3,
        "samples": [
          "proc-macro2",
          "quote",
          "syn"
        ]
      },
      {
        "package": "smallvec-1.16.7",
        "crates": 3,
        "samples": [
          "parking_lot",
          "parking_lot_core",
          "smallvec"
        ]
      },
      {
        "package": "clap_lex-1.1.2",
        "crates": 2,
        "samples": [
          "clap",
          "clap_lex"
        ]
      },
      {
        "package": "displaydoc-0.2.7",
        "crates": 2,
        "samples": [
          "idna",
          "url"
        ]
      },
      {
        "package": "either-1.19.0",
        "crates": 2,
        "samples": [
          "either",
          "itertools"
        ]
      },
      {
        "package": "futures-core-0.3.34",
        "crates": 2,
        "samples": [
          "futures-channel",
          "futures-core"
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
        "package": "log-0.4.35",
        "crates": 2,
        "samples": [
          "log",
          "mio"
        ]
      },
      {
        "package": "percent-encoding-2.3.2",
        "crates": 2,
        "samples": [
          "form_urlencoded",
          "percent-encoding"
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
        "package": "zerocopy-0.8.66",
        "crates": 2,
        "samples": [
          "ppv-lite86",
          "zerocopy"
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
        "package": "bytes-1.12.2",
        "crates": 1,
        "samples": [
          "bytes"
        ]
      },
      {
        "package": "crossbeam-utils-0.8.23",
        "crates": 1,
        "samples": [
          "crossbeam-utils"
        ]
      },
      {
        "package": "find-msvc-tools-0.1.18",
        "crates": 1,
        "samples": [
          "cc"
        ]
      },
      {
        "package": "foldhash-0.2.0",
        "crates": 1,
        "samples": [
          "hashbrown"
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
        "package": "futures-macro-0.3.34",
        "crates": 1,
        "samples": [
          "futures-util"
        ]
      },
      {
        "package": "futures-sink-0.3.34",
        "crates": 1,
        "samples": [
          "futures-sink"
        ]
      },
      {
        "package": "futures-task-0.3.34",
        "crates": 1,
        "samples": [
          "futures-task"
        ]
      },
      {
        "package": "hashbrown-0.17.2",
        "crates": 1,
        "samples": [
          "indexmap"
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
        "package": "lazy_static-1.5.1",
        "crates": 1,
        "samples": [
          "lazy_static"
        ]
      },
      {
        "package": "lock_api-0.5.0",
        "crates": 1,
        "samples": [
          "lock_api"
        ]
      },
      {
        "package": "miniz_oxide-0.9.1",
        "crates": 1,
        "samples": [
          "miniz_oxide"
        ]
      },
      {
        "package": "num-traits-0.2.19",
        "crates": 1,
        "samples": [
          "num-traits"
        ]
      },
      {
        "package": "once_cell-1.21.4",
        "crates": 1,
        "samples": [
          "once_cell"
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
        "package": "rand_core-0.10.1",
        "crates": 1,
        "samples": [
          "rand_chacha"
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
        "package": "rustversion-1.0.23",
        "crates": 1,
        "samples": [
          "generic-array"
        ]
      },
      {
        "package": "slab-0.4.12",
        "crates": 1,
        "samples": [
          "slab"
        ]
      },
      {
        "package": "subtle-2.6.1",
        "crates": 1,
        "samples": [
          "rustls"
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
        "package": "tracing-attributes-0.1.32",
        "crates": 1,
        "samples": [
          "tracing"
        ]
      },
      {
        "package": "tracing-core-0.1.37",
        "crates": 1,
        "samples": [
          "tracing-core"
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
        "package": "windows-sys-0.101.0",
        "crates": 1,
        "samples": [
          "windows-sys"
        ]
      },
      {
        "package": "zmij-1.0.23",
        "crates": 1,
        "samples": [
          "serde_json"
        ]
      }
    ],
    "importer_blockers": {
      "proc-macro crate is not supported by Rattle": 2
    },
    "import_error_samples": [],
    "root_vs_dependency": {
      "root": 38,
      "dependency": 44,
      "unknown": 0
    },
    "breakdown": {
      "dependency_free": {
        "total": 49,
        "unproved_accepted": 17,
        "unproved_accepted_crates": [
          "bitflags",
          "cfg-if",
          "equivalent",
          "fastrand",
          "rustc-hash",
          "ryu",
          "scopeguard",
          "semver",
          "strsim",
          "unicode-ident",
          "windows_aarch64_gnullvm",
          "windows_aarch64_msvc",
          "windows_i686_gnu",
          "windows_i686_msvc",
          "windows_x86_64_gnu",
          "windows_x86_64_gnullvm",
          "windows_x86_64_msvc"
        ],
        "proved_accepted": 12,
        "proved_accepted_crates": [
          "cfg-if",
          "equivalent",
          "fastrand",
          "rustc-hash",
          "strsim",
          "windows_aarch64_gnullvm",
          "windows_aarch64_msvc",
          "windows_i686_gnu",
          "windows_i686_msvc",
          "windows_x86_64_gnu",
          "windows_x86_64_gnullvm",
          "windows_x86_64_msvc"
        ]
      },
      "with_dependencies": {
        "total": 51,
        "unproved_accepted": 1,
        "unproved_accepted_crates": [
          "windows-targets"
        ],
        "proved_accepted": 1,
        "proved_accepted_crates": [
          "windows-targets"
        ]
      },
      "platform_crates": {
        "total": 9,
        "unproved_accepted": 8,
        "unproved_accepted_crates": [
          "windows-targets",
          "windows_aarch64_gnullvm",
          "windows_aarch64_msvc",
          "windows_i686_gnu",
          "windows_i686_msvc",
          "windows_x86_64_gnu",
          "windows_x86_64_gnullvm",
          "windows_x86_64_msvc"
        ],
        "proved_accepted": 8,
        "proved_accepted_crates": [
          "windows-targets",
          "windows_aarch64_gnullvm",
          "windows_aarch64_msvc",
          "windows_i686_gnu",
          "windows_i686_msvc",
          "windows_x86_64_gnu",
          "windows_x86_64_gnullvm",
          "windows_x86_64_msvc"
        ]
      },
      "non_platform_crates": {
        "total": 91,
        "unproved_accepted": 10,
        "unproved_accepted_crates": [
          "bitflags",
          "cfg-if",
          "equivalent",
          "fastrand",
          "rustc-hash",
          "ryu",
          "scopeguard",
          "semver",
          "strsim",
          "unicode-ident"
        ],
        "proved_accepted": 5,
        "proved_accepted_crates": [
          "cfg-if",
          "equivalent",
          "fastrand",
          "rustc-hash",
          "strsim"
        ]
      },
      "multi_package_unproved_failures": {
        "total": 48,
        "without_root_blocker": 44,
        "dependency_only_crates": [
          "aho-corasick",
          "block-buffer",
          "cc",
          "clap",
          "crypto-common",
          "digest",
          "errno",
          "form_urlencoded",
          "futures-channel",
          "futures-util",
          "generic-array",
          "getrandom",
          "hashbrown",
          "http",
          "http-body",
          "hyper",
          "idna",
          "indexmap",
          "itertools",
          "mio",
          "parking_lot",
          "parking_lot_core",
          "ppv-lite86",
          "quote",
          "rand",
          "rand_chacha",
          "regex",
          "regex-automata",
          "rustix",
          "rustls",
          "serde",
          "serde_json",
          "sha2",
          "socket2",
          "syn",
          "thiserror",
          "time",
          "tokio",
          "toml",
          "toml_datetime",
          "toml_edit",
          "tracing",
          "url",
          "winnow"
        ]
      }
    }
  },
  "crates": [
    {
      "crate": "aho-corasick",
      "version": "1.1.5",
      "import": {
        "status": "ok",
        "seconds": 2.1,
        "packages": 2,
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 24.3,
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
        "log": "_tmp/compat-benchmark/workspaces/aho-corasick-1.1.5/build.log"
      }
    },
    {
      "crate": "anyhow",
      "version": "1.0.105",
      "import": {
        "status": "ok",
        "seconds": 1.4,
        "packages": 1,
        "root_blockers": [],
        "root_warnings": [
          "build.rs is not executed by Rattle"
        ],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 22.6,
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
        "log": "_tmp/compat-benchmark/workspaces/anyhow-1.0.105/build.log"
      }
    },
    {
      "crate": "autocfg",
      "version": "1.5.2",
      "import": {
        "status": "ok",
        "seconds": 1.7,
        "packages": 1,
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 26.5,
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
        "log": "_tmp/compat-benchmark/workspaces/autocfg-1.5.2/build.log"
      }
    },
    {
      "crate": "base64",
      "version": "0.23.1",
      "import": {
        "status": "ok",
        "seconds": 1.5,
        "packages": 1,
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 30.2,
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
        "log": "_tmp/compat-benchmark/workspaces/base64-0.23.1/build.log"
      }
    },
    {
      "crate": "bitflags",
      "version": "2.13.2",
      "import": {
        "status": "ok",
        "seconds": 3.4,
        "packages": 1,
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "accepted",
        "exit_code": 0,
        "seconds": 33.6,
        "categories": [],
        "packages": [],
        "root_blocked": false,
        "diagnostics": [],
        "log": "_tmp/compat-benchmark/workspaces/bitflags-2.13.2/build.log"
      },
      "proved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 36.6,
        "categories": [
          "module-file-missing"
        ],
        "packages": [
          "unknown"
        ],
        "root_blocked": false,
        "diagnostics": [
          {
            "category": "module-file-missing",
            "file": "",
            "line": 0,
            "message": "can't read crates/bitflags-2.13.2/src/tests/all.rt: No such file or directory (os error 2)",
            "package": null
          }
        ],
        "log": "_tmp/compat-benchmark/workspaces/bitflags-2.13.2-proved/build.log"
      }
    },
    {
      "crate": "block-buffer",
      "version": "0.12.3",
      "import": {
        "status": "ok",
        "seconds": 1.8,
        "packages": 3,
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 33.8,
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
        "log": "_tmp/compat-benchmark/workspaces/block-buffer-0.12.3/build.log"
      }
    },
    {
      "crate": "bytes",
      "version": "1.12.2",
      "import": {
        "status": "ok",
        "seconds": 2.4,
        "packages": 1,
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 25.8,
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
        "log": "_tmp/compat-benchmark/workspaces/bytes-1.12.2/build.log"
      }
    },
    {
      "crate": "cc",
      "version": "1.15.0",
      "import": {
        "status": "ok",
        "seconds": 1.7,
        "packages": 3,
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 23.9,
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
        "log": "_tmp/compat-benchmark/workspaces/cc-1.15.0/build.log"
      }
    },
    {
      "crate": "cfg-if",
      "version": "1.0.5",
      "import": {
        "status": "ok",
        "seconds": 1.9,
        "packages": 1,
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
        "log": "_tmp/compat-benchmark/workspaces/cfg-if-1.0.5/build.log"
      },
      "proved": {
        "status": "accepted",
        "exit_code": 0,
        "seconds": 48.1,
        "categories": [],
        "packages": [],
        "root_blocked": false,
        "diagnostics": [],
        "log": "_tmp/compat-benchmark/workspaces/cfg-if-1.0.5-proved/build.log"
      }
    },
    {
      "crate": "clap",
      "version": "4.6.10",
      "import": {
        "status": "ok",
        "seconds": 5.8,
        "packages": 11,
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 27.2,
        "categories": [
          "unsized-type"
        ],
        "packages": [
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
          }
        ],
        "log": "_tmp/compat-benchmark/workspaces/clap-4.6.10/build.log"
      }
    },
    {
      "crate": "clap_lex",
      "version": "1.1.2",
      "import": {
        "status": "ok",
        "seconds": 1.3,
        "packages": 1,
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 19.0,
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
        "log": "_tmp/compat-benchmark/workspaces/clap_lex-1.1.2/build.log"
      }
    },
    {
      "crate": "cpufeatures",
      "version": "0.3.2",
      "import": {
        "status": "ok",
        "seconds": 1.2,
        "packages": 1,
        "root_blockers": [],
        "root_warnings": [
          "build.rs is not executed by Rattle"
        ],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 31.2,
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
        "log": "_tmp/compat-benchmark/workspaces/cpufeatures-0.3.2/build.log"
      }
    },
    {
      "crate": "crossbeam-utils",
      "version": "0.8.23",
      "import": {
        "status": "ok",
        "seconds": 1.4,
        "packages": 1,
        "root_blockers": [],
        "root_warnings": [
          "build.rs is not executed by Rattle"
        ],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 19.7,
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
        "log": "_tmp/compat-benchmark/workspaces/crossbeam-utils-0.8.23/build.log"
      }
    },
    {
      "crate": "crypto-common",
      "version": "0.2.2",
      "import": {
        "status": "ok",
        "seconds": 1.7,
        "packages": 3,
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 26.8,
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
        "log": "_tmp/compat-benchmark/workspaces/crypto-common-0.2.2/build.log"
      }
    },
    {
      "crate": "digest",
      "version": "0.11.3",
      "import": {
        "status": "ok",
        "seconds": 3.5,
        "packages": 5,
        "root_blockers": [],
        "root_warnings": [
          "dependency alias common differs from crate target crypto_common"
        ],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 25.5,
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
        "log": "_tmp/compat-benchmark/workspaces/digest-0.11.3/build.log"
      }
    },
    {
      "crate": "either",
      "version": "1.19.0",
      "import": {
        "status": "ok",
        "seconds": 1.7,
        "packages": 1,
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 26.1,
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
        "log": "_tmp/compat-benchmark/workspaces/either-1.19.0/build.log"
      }
    },
    {
      "crate": "equivalent",
      "version": "1.0.3",
      "import": {
        "status": "ok",
        "seconds": 1.7,
        "packages": 1,
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "accepted",
        "exit_code": 0,
        "seconds": 17.0,
        "categories": [],
        "packages": [],
        "root_blocked": false,
        "diagnostics": [],
        "log": "_tmp/compat-benchmark/workspaces/equivalent-1.0.3/build.log"
      },
      "proved": {
        "status": "accepted",
        "exit_code": 0,
        "seconds": 28.2,
        "categories": [],
        "packages": [],
        "root_blocked": false,
        "diagnostics": [],
        "log": "_tmp/compat-benchmark/workspaces/equivalent-1.0.3-proved/build.log"
      }
    },
    {
      "crate": "errno",
      "version": "0.3.15",
      "import": {
        "status": "ok",
        "seconds": 3.1,
        "packages": 2,
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 21.9,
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
        "log": "_tmp/compat-benchmark/workspaces/errno-0.3.15/build.log"
      }
    },
    {
      "crate": "fastrand",
      "version": "2.5.0",
      "import": {
        "status": "ok",
        "seconds": 2.2,
        "packages": 1,
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "accepted",
        "exit_code": 0,
        "seconds": 79.3,
        "categories": [],
        "packages": [],
        "root_blocked": false,
        "diagnostics": [],
        "log": "_tmp/compat-benchmark/workspaces/fastrand-2.5.0/build.log"
      },
      "proved": {
        "status": "accepted",
        "exit_code": 0,
        "seconds": 50.7,
        "categories": [],
        "packages": [],
        "root_blocked": false,
        "diagnostics": [],
        "log": "_tmp/compat-benchmark/workspaces/fastrand-2.5.0-proved/build.log"
      }
    },
    {
      "crate": "form_urlencoded",
      "version": "1.2.3",
      "import": {
        "status": "ok",
        "seconds": 1.3,
        "packages": 2,
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 18.8,
        "categories": [
          "pointer-type-mismatch",
          "unsized-type"
        ],
        "packages": [
          "percent-encoding-2.3.2"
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
          }
        ],
        "log": "_tmp/compat-benchmark/workspaces/form_urlencoded-1.2.3/build.log"
      }
    },
    {
      "crate": "futures-channel",
      "version": "0.3.34",
      "import": {
        "status": "ok",
        "seconds": 1.3,
        "packages": 2,
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 18.4,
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
        "log": "_tmp/compat-benchmark/workspaces/futures-channel-0.3.34/build.log"
      }
    },
    {
      "crate": "futures-core",
      "version": "0.3.34",
      "import": {
        "status": "ok",
        "seconds": 1.8,
        "packages": 1,
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 20.9,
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
        "log": "_tmp/compat-benchmark/workspaces/futures-core-0.3.34/build.log"
      }
    },
    {
      "crate": "futures-io",
      "version": "0.3.34",
      "import": {
        "status": "ok",
        "seconds": 1.1,
        "packages": 1,
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 19.1,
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
        "log": "_tmp/compat-benchmark/workspaces/futures-io-0.3.34/build.log"
      }
    },
    {
      "crate": "futures-sink",
      "version": "0.3.34",
      "import": {
        "status": "ok",
        "seconds": 2.5,
        "packages": 1,
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 17.2,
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
        "log": "_tmp/compat-benchmark/workspaces/futures-sink-0.3.34/build.log"
      }
    },
    {
      "crate": "futures-task",
      "version": "0.3.34",
      "import": {
        "status": "ok",
        "seconds": 1.1,
        "packages": 1,
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 16.4,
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
        "log": "_tmp/compat-benchmark/workspaces/futures-task-0.3.34/build.log"
      }
    },
    {
      "crate": "futures-util",
      "version": "0.3.34",
      "import": {
        "status": "ok",
        "seconds": 2.8,
        "packages": 10,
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
        "seconds": 12.0,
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
        "log": "_tmp/compat-benchmark/workspaces/futures-util-0.3.34/build.log"
      }
    },
    {
      "crate": "generic-array",
      "version": "1.4.5",
      "import": {
        "status": "ok",
        "seconds": 1.5,
        "packages": 3,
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
        "seconds": 12.9,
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
        "log": "_tmp/compat-benchmark/workspaces/generic-array-1.4.5/build.log"
      }
    },
    {
      "crate": "getrandom",
      "version": "0.4.4",
      "import": {
        "status": "ok",
        "seconds": 4.0,
        "packages": 3,
        "root_blockers": [],
        "root_warnings": [
          "build.rs is not executed by Rattle"
        ],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 62.8,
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
        "log": "_tmp/compat-benchmark/workspaces/getrandom-0.4.4/build.log"
      }
    },
    {
      "crate": "hashbrown",
      "version": "0.17.2",
      "import": {
        "status": "ok",
        "seconds": 3.2,
        "packages": 4,
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 37.6,
        "categories": [
          "closure-type"
        ],
        "packages": [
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
          }
        ],
        "log": "_tmp/compat-benchmark/workspaces/hashbrown-0.17.2/build.log"
      }
    },
    {
      "crate": "heck",
      "version": "0.5.0",
      "import": {
        "status": "ok",
        "seconds": 1.7,
        "packages": 1,
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 26.3,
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
        "log": "_tmp/compat-benchmark/workspaces/heck-0.5.0/build.log"
      }
    },
    {
      "crate": "http",
      "version": "1.6.0",
      "import": {
        "status": "ok",
        "seconds": 3.5,
        "packages": 3,
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 29.7,
        "categories": [
          "unsized-pointer-cast",
          "unsized-type"
        ],
        "packages": [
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
          }
        ],
        "log": "_tmp/compat-benchmark/workspaces/http-1.6.0/build.log"
      }
    },
    {
      "crate": "http-body",
      "version": "1.1.0",
      "import": {
        "status": "ok",
        "seconds": 1.5,
        "packages": 4,
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 16.9,
        "categories": [
          "unsized-pointer-cast",
          "unsized-type"
        ],
        "packages": [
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
          }
        ],
        "log": "_tmp/compat-benchmark/workspaces/http-body-1.1.0/build.log"
      }
    },
    {
      "crate": "hyper",
      "version": "1.13.1",
      "import": {
        "status": "ok",
        "seconds": 2.9,
        "packages": 7,
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 21.9,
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
        "log": "_tmp/compat-benchmark/workspaces/hyper-1.13.1/build.log"
      }
    },
    {
      "crate": "idna",
      "version": "1.1.0",
      "import": {
        "status": "ok",
        "seconds": 3.3,
        "packages": 30,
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
        "seconds": 11.6,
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
        "log": "_tmp/compat-benchmark/workspaces/idna-1.1.0/build.log"
      }
    },
    {
      "crate": "indexmap",
      "version": "2.15.0",
      "import": {
        "status": "ok",
        "seconds": 4.6,
        "packages": 3,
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
        "log": "_tmp/compat-benchmark/workspaces/indexmap-2.15.0/build.log"
      }
    },
    {
      "crate": "itertools",
      "version": "0.16.0",
      "import": {
        "status": "ok",
        "seconds": 4.7,
        "packages": 2,
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 26.3,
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
        "log": "_tmp/compat-benchmark/workspaces/itertools-0.16.0/build.log"
      }
    },
    {
      "crate": "itoa",
      "version": "1.0.19",
      "import": {
        "status": "ok",
        "seconds": 2.0,
        "packages": 1,
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 31.3,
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
        "log": "_tmp/compat-benchmark/workspaces/itoa-1.0.19/build.log"
      }
    },
    {
      "crate": "lazy_static",
      "version": "1.5.1",
      "import": {
        "status": "ok",
        "seconds": 1.8,
        "packages": 1,
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 20.9,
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
        "log": "_tmp/compat-benchmark/workspaces/lazy_static-1.5.1/build.log"
      }
    },
    {
      "crate": "libc",
      "version": "0.2.192",
      "import": {
        "status": "ok",
        "seconds": 3.4,
        "packages": 1,
        "root_blockers": [],
        "root_warnings": [
          "build.rs is not executed by Rattle"
        ],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 40.9,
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
        "log": "_tmp/compat-benchmark/workspaces/libc-0.2.192/build.log"
      }
    },
    {
      "crate": "linux-raw-sys",
      "version": "0.12.1",
      "import": {
        "status": "ok",
        "seconds": 3.6,
        "packages": 1,
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 31.2,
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
        "log": "_tmp/compat-benchmark/workspaces/linux-raw-sys-0.12.1/build.log"
      }
    },
    {
      "crate": "lock_api",
      "version": "0.5.0",
      "import": {
        "status": "ok",
        "seconds": 4.2,
        "packages": 2,
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 39.5,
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
        "log": "_tmp/compat-benchmark/workspaces/lock_api-0.5.0/build.log"
      }
    },
    {
      "crate": "log",
      "version": "0.4.35",
      "import": {
        "status": "ok",
        "seconds": 1.3,
        "packages": 1,
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 27.2,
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
        "log": "_tmp/compat-benchmark/workspaces/log-0.4.35/build.log"
      }
    },
    {
      "crate": "memchr",
      "version": "2.8.4",
      "import": {
        "status": "ok",
        "seconds": 1.5,
        "packages": 1,
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 25.1,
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
        "log": "_tmp/compat-benchmark/workspaces/memchr-2.8.4/build.log"
      }
    },
    {
      "crate": "miniz_oxide",
      "version": "0.9.1",
      "import": {
        "status": "ok",
        "seconds": 1.5,
        "packages": 2,
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 16.4,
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
        "log": "_tmp/compat-benchmark/workspaces/miniz_oxide-0.9.1/build.log"
      }
    },
    {
      "crate": "mio",
      "version": "1.2.6",
      "import": {
        "status": "ok",
        "seconds": 7.2,
        "packages": 3,
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 31.7,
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
        "log": "_tmp/compat-benchmark/workspaces/mio-1.2.6/build.log"
      }
    },
    {
      "crate": "num-traits",
      "version": "0.2.19",
      "import": {
        "status": "ok",
        "seconds": 1.4,
        "packages": 1,
        "root_blockers": [],
        "root_warnings": [
          "build.rs is not executed by Rattle"
        ],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 28.0,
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
        "log": "_tmp/compat-benchmark/workspaces/num-traits-0.2.19/build.log"
      }
    },
    {
      "crate": "once_cell",
      "version": "1.21.4",
      "import": {
        "status": "ok",
        "seconds": 1.1,
        "packages": 1,
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 23.9,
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
        "log": "_tmp/compat-benchmark/workspaces/once_cell-1.21.4/build.log"
      }
    },
    {
      "crate": "parking_lot",
      "version": "0.13.0",
      "import": {
        "status": "ok",
        "seconds": 3.6,
        "packages": 6,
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
        "log": "_tmp/compat-benchmark/workspaces/parking_lot-0.13.0/build.log"
      }
    },
    {
      "crate": "parking_lot_core",
      "version": "0.10.0",
      "import": {
        "status": "ok",
        "seconds": 6.4,
        "packages": 3,
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 32.0,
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
        "log": "_tmp/compat-benchmark/workspaces/parking_lot_core-0.10.0/build.log"
      }
    },
    {
      "crate": "percent-encoding",
      "version": "2.3.2",
      "import": {
        "status": "ok",
        "seconds": 1.7,
        "packages": 1,
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 19.4,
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
        "log": "_tmp/compat-benchmark/workspaces/percent-encoding-2.3.2/build.log"
      }
    },
    {
      "crate": "pin-project-lite",
      "version": "0.2.19",
      "import": {
        "status": "ok",
        "seconds": 1.9,
        "packages": 1,
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 25.0,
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
        "log": "_tmp/compat-benchmark/workspaces/pin-project-lite-0.2.19/build.log"
      }
    },
    {
      "crate": "ppv-lite86",
      "version": "0.2.21",
      "import": {
        "status": "ok",
        "seconds": 1.6,
        "packages": 2,
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 19.7,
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
        "log": "_tmp/compat-benchmark/workspaces/ppv-lite86-0.2.21/build.log"
      }
    },
    {
      "crate": "proc-macro2",
      "version": "1.0.107",
      "import": {
        "status": "ok",
        "seconds": 1.3,
        "packages": 2,
        "root_blockers": [],
        "root_warnings": [
          "build.rs is not executed by Rattle"
        ],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 27.6,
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
        "log": "_tmp/compat-benchmark/workspaces/proc-macro2-1.0.107/build.log"
      }
    },
    {
      "crate": "quote",
      "version": "1.0.47",
      "import": {
        "status": "ok",
        "seconds": 1.7,
        "packages": 3,
        "root_blockers": [],
        "root_warnings": [
          "build.rs is not executed by Rattle"
        ],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 25.7,
        "categories": [
          "unresolved-name"
        ],
        "packages": [
          "proc-macro2-1.0.107"
        ],
        "root_blocked": false,
        "diagnostics": [
          {
            "category": "unresolved-name",
            "file": "crates/proc-macro2-1.0.107/src/lib.rs",
            "line": 142,
            "message": "nothing named `proc_macro` is in scope",
            "package": "proc-macro2-1.0.107"
          }
        ],
        "log": "_tmp/compat-benchmark/workspaces/quote-1.0.47/build.log"
      }
    },
    {
      "crate": "rand",
      "version": "0.10.5",
      "import": {
        "status": "ok",
        "seconds": 7.1,
        "packages": 7,
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 28.2,
        "categories": [
          "unsupported-macro"
        ],
        "packages": [
          "cpufeatures-0.3.2"
        ],
        "root_blocked": false,
        "diagnostics": [
          {
            "category": "unsupported-macro",
            "file": "crates/cpufeatures-0.3.2/src/x86.rs",
            "line": 6,
            "message": "no macro named `include` is in scope",
            "package": "cpufeatures-0.3.2"
          }
        ],
        "log": "_tmp/compat-benchmark/workspaces/rand-0.10.5/build.log"
      }
    },
    {
      "crate": "rand_chacha",
      "version": "0.10.1",
      "import": {
        "status": "ok",
        "seconds": 6.5,
        "packages": 4,
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 32.6,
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
        "log": "_tmp/compat-benchmark/workspaces/rand_chacha-0.10.1/build.log"
      }
    },
    {
      "crate": "rand_core",
      "version": "0.1.1",
      "import": {
        "status": "ok",
        "seconds": 3.1,
        "packages": 1,
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 34.2,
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
        "log": "_tmp/compat-benchmark/workspaces/rand_core-0.1.1/build.log"
      }
    },
    {
      "crate": "regex",
      "version": "1.13.2",
      "import": {
        "status": "ok",
        "seconds": 3.5,
        "packages": 5,
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 31.2,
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
        "log": "_tmp/compat-benchmark/workspaces/regex-1.13.2/build.log"
      }
    },
    {
      "crate": "regex-automata",
      "version": "0.4.19",
      "import": {
        "status": "ok",
        "seconds": 3.5,
        "packages": 4,
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 26.7,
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
        "log": "_tmp/compat-benchmark/workspaces/regex-automata-0.4.19/build.log"
      }
    },
    {
      "crate": "regex-syntax",
      "version": "0.8.12",
      "import": {
        "status": "ok",
        "seconds": 2.7,
        "packages": 1,
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 25.8,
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
        "log": "_tmp/compat-benchmark/workspaces/regex-syntax-0.8.12/build.log"
      }
    },
    {
      "crate": "rustc-hash",
      "version": "2.1.5",
      "import": {
        "status": "ok",
        "seconds": 1.6,
        "packages": 1,
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "accepted",
        "exit_code": 0,
        "seconds": 18.9,
        "categories": [],
        "packages": [],
        "root_blocked": false,
        "diagnostics": [],
        "log": "_tmp/compat-benchmark/workspaces/rustc-hash-2.1.5/build.log"
      },
      "proved": {
        "status": "accepted",
        "exit_code": 0,
        "seconds": 31.8,
        "categories": [],
        "packages": [],
        "root_blocked": false,
        "diagnostics": [],
        "log": "_tmp/compat-benchmark/workspaces/rustc-hash-2.1.5-proved/build.log"
      }
    },
    {
      "crate": "rustix",
      "version": "1.1.7",
      "import": {
        "status": "ok",
        "seconds": 9.7,
        "packages": 5,
        "root_blockers": [],
        "root_warnings": [
          "build.rs is not executed by Rattle",
          "dependency alias libc_errno differs from crate target errno"
        ],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 42.7,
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
        "log": "_tmp/compat-benchmark/workspaces/rustix-1.1.7/build.log"
      }
    },
    {
      "crate": "rustls",
      "version": "0.24.0-dev.4",
      "import": {
        "status": "ok",
        "seconds": 2.6,
        "packages": 9,
        "root_blockers": [],
        "root_warnings": [
          "dependency alias pki_types differs from crate target rustls_pki_types"
        ],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 21.8,
        "categories": [
          "drop-bound-unsupported",
          "unresolved-name"
        ],
        "packages": [
          "pin-project-lite-0.2.19",
          "subtle-2.6.1"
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
            "category": "unresolved-name",
            "file": "crates/subtle-2.6.1/src/lib.rs",
            "line": 232,
            "message": "nothing named `read_volatile` is in scope",
            "package": "subtle-2.6.1"
          }
        ],
        "log": "_tmp/compat-benchmark/workspaces/rustls-0.24.0-dev.4/build.log"
      }
    },
    {
      "crate": "ryu",
      "version": "1.0.23",
      "import": {
        "status": "ok",
        "seconds": 2.3,
        "packages": 1,
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "accepted",
        "exit_code": 0,
        "seconds": 20.1,
        "categories": [],
        "packages": [],
        "root_blocked": false,
        "diagnostics": [],
        "log": "_tmp/compat-benchmark/workspaces/ryu-1.0.23/build.log"
      },
      "proved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 30.2,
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
        "log": "_tmp/compat-benchmark/workspaces/ryu-1.0.23-proved/build.log"
      }
    },
    {
      "crate": "scopeguard",
      "version": "1.2.0",
      "import": {
        "status": "ok",
        "seconds": 2.3,
        "packages": 1,
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "accepted",
        "exit_code": 0,
        "seconds": 91.2,
        "categories": [],
        "packages": [],
        "root_blocked": false,
        "diagnostics": [],
        "log": "_tmp/compat-benchmark/workspaces/scopeguard-1.2.0/build.log"
      },
      "proved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 38.8,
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
            "line": 470,
            "message": "`impl-Drop-for-ScopeGuard-T-F-S-drop` has goals that proofs/ doesn't answer",
            "package": "scopeguard-1.2.0"
          },
          {
            "category": "proof-failure",
            "file": "crates/scopeguard-1.2.0/src/lib.rs",
            "line": 357,
            "message": "`impl-ScopeGuard-T-F-S-into_inner` has goals that proofs/ doesn't answer",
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
        "log": "_tmp/compat-benchmark/workspaces/scopeguard-1.2.0-proved/build.log"
      }
    },
    {
      "crate": "semver",
      "version": "1.0.28",
      "import": {
        "status": "ok",
        "seconds": 1.1,
        "packages": 1,
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "accepted",
        "exit_code": 0,
        "seconds": 17.8,
        "categories": [],
        "packages": [],
        "root_blocked": false,
        "diagnostics": [],
        "log": "_tmp/compat-benchmark/workspaces/semver-1.0.28/build.log"
      },
      "proved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 29.4,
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
        "log": "_tmp/compat-benchmark/workspaces/semver-1.0.28-proved/build.log"
      }
    },
    {
      "crate": "serde",
      "version": "1.0.230",
      "import": {
        "status": "ok",
        "seconds": 1.9,
        "packages": 2,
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
        "log": "_tmp/compat-benchmark/workspaces/serde-1.0.230/build.log"
      }
    },
    {
      "crate": "serde_derive",
      "version": "1.0.230",
      "import": {
        "status": "ok",
        "seconds": 2.3,
        "packages": 5,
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
        "seconds": 4.4,
        "packages": 5,
        "root_blockers": [],
        "root_warnings": [
          "build.rs is not executed by Rattle"
        ],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 28.1,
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
        "log": "_tmp/compat-benchmark/workspaces/serde_json-1.0.157/build.log"
      }
    },
    {
      "crate": "sha2",
      "version": "0.11.3",
      "import": {
        "status": "ok",
        "seconds": 3.8,
        "packages": 9,
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 25.9,
        "categories": [
          "unsupported-macro"
        ],
        "packages": [
          "cpufeatures-0.3.2"
        ],
        "root_blocked": false,
        "diagnostics": [
          {
            "category": "unsupported-macro",
            "file": "crates/cpufeatures-0.3.2/src/x86.rs",
            "line": 6,
            "message": "no macro named `include` is in scope",
            "package": "cpufeatures-0.3.2"
          }
        ],
        "log": "_tmp/compat-benchmark/workspaces/sha2-0.11.3/build.log"
      }
    },
    {
      "crate": "shlex",
      "version": "2.0.1",
      "import": {
        "status": "ok",
        "seconds": 1.6,
        "packages": 1,
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 19.6,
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
        "log": "_tmp/compat-benchmark/workspaces/shlex-2.0.1/build.log"
      }
    },
    {
      "crate": "slab",
      "version": "0.4.12",
      "import": {
        "status": "ok",
        "seconds": 1.4,
        "packages": 1,
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 17.6,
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
        "log": "_tmp/compat-benchmark/workspaces/slab-0.4.12/build.log"
      }
    },
    {
      "crate": "smallvec",
      "version": "1.16.7",
      "import": {
        "status": "ok",
        "seconds": 2.0,
        "packages": 1,
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 30.3,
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
        "log": "_tmp/compat-benchmark/workspaces/smallvec-1.16.7/build.log"
      }
    },
    {
      "crate": "socket2",
      "version": "0.6.7",
      "import": {
        "status": "ok",
        "seconds": 3.3,
        "packages": 2,
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 33.0,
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
        "log": "_tmp/compat-benchmark/workspaces/socket2-0.6.7/build.log"
      }
    },
    {
      "crate": "strsim",
      "version": "0.11.1",
      "import": {
        "status": "ok",
        "seconds": 1.5,
        "packages": 1,
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "accepted",
        "exit_code": 0,
        "seconds": 35.1,
        "categories": [],
        "packages": [],
        "root_blocked": false,
        "diagnostics": [],
        "log": "_tmp/compat-benchmark/workspaces/strsim-0.11.1/build.log"
      },
      "proved": {
        "status": "accepted",
        "exit_code": 0,
        "seconds": 61.8,
        "categories": [],
        "packages": [],
        "root_blocked": false,
        "diagnostics": [],
        "log": "_tmp/compat-benchmark/workspaces/strsim-0.11.1-proved/build.log"
      }
    },
    {
      "crate": "syn",
      "version": "3.0.10",
      "import": {
        "status": "ok",
        "seconds": 3.2,
        "packages": 4,
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 37.2,
        "categories": [
          "unresolved-name"
        ],
        "packages": [
          "proc-macro2-1.0.107"
        ],
        "root_blocked": false,
        "diagnostics": [
          {
            "category": "unresolved-name",
            "file": "crates/proc-macro2-1.0.107/src/lib.rs",
            "line": 142,
            "message": "nothing named `proc_macro` is in scope",
            "package": "proc-macro2-1.0.107"
          }
        ],
        "log": "_tmp/compat-benchmark/workspaces/syn-3.0.10/build.log"
      }
    },
    {
      "crate": "thiserror",
      "version": "2.0.21",
      "import": {
        "status": "ok",
        "seconds": 4.9,
        "packages": 6,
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
        "seconds": 21.2,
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
        "log": "_tmp/compat-benchmark/workspaces/thiserror-2.0.21/build.log"
      }
    },
    {
      "crate": "thiserror-impl",
      "version": "2.0.21",
      "import": {
        "status": "ok",
        "seconds": 1.7,
        "packages": 5,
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
      "crate": "time",
      "version": "0.3.55",
      "import": {
        "status": "ok",
        "seconds": 2.8,
        "packages": 6,
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 19.4,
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
        "log": "_tmp/compat-benchmark/workspaces/time-0.3.55/build.log"
      }
    },
    {
      "crate": "tokio",
      "version": "1.55.0",
      "import": {
        "status": "ok",
        "seconds": 1.8,
        "packages": 2,
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 18.8,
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
        "log": "_tmp/compat-benchmark/workspaces/tokio-1.55.0/build.log"
      }
    },
    {
      "crate": "toml",
      "version": "1.2.3+spec-1.1.0",
      "import": {
        "status": "ok",
        "seconds": 2.1,
        "packages": 10,
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 19.7,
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
        "log": "_tmp/compat-benchmark/workspaces/toml-1.2.3+spec-1.1.0/build.log"
      }
    },
    {
      "crate": "toml_datetime",
      "version": "1.1.3+spec-1.1.0",
      "import": {
        "status": "ok",
        "seconds": 1.8,
        "packages": 2,
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 18.4,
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
        "log": "_tmp/compat-benchmark/workspaces/toml_datetime-1.1.3+spec-1.1.0/build.log"
      }
    },
    {
      "crate": "toml_edit",
      "version": "0.25.22+spec-1.1.0",
      "import": {
        "status": "ok",
        "seconds": 2.7,
        "packages": 10,
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 19.7,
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
        "log": "_tmp/compat-benchmark/workspaces/toml_edit-0.25.22+spec-1.1.0/build.log"
      }
    },
    {
      "crate": "tracing",
      "version": "0.1.45",
      "import": {
        "status": "ok",
        "seconds": 1.9,
        "packages": 8,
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
        "seconds": 12.5,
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
        "log": "_tmp/compat-benchmark/workspaces/tracing-0.1.45/build.log"
      }
    },
    {
      "crate": "tracing-core",
      "version": "0.1.37",
      "import": {
        "status": "ok",
        "seconds": 1.4,
        "packages": 1,
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 16.2,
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
        "log": "_tmp/compat-benchmark/workspaces/tracing-core-0.1.37/build.log"
      }
    },
    {
      "crate": "typenum",
      "version": "1.20.1",
      "import": {
        "status": "ok",
        "seconds": 1.0,
        "packages": 1,
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 16.8,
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
        "log": "_tmp/compat-benchmark/workspaces/typenum-1.20.1/build.log"
      }
    },
    {
      "crate": "unicode-ident",
      "version": "1.0.27",
      "import": {
        "status": "ok",
        "seconds": 2.0,
        "packages": 1,
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "accepted",
        "exit_code": 0,
        "seconds": 25.5,
        "categories": [],
        "packages": [],
        "root_blocked": false,
        "diagnostics": [],
        "log": "_tmp/compat-benchmark/workspaces/unicode-ident-1.0.27/build.log"
      },
      "proved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 40.5,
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
        "log": "_tmp/compat-benchmark/workspaces/unicode-ident-1.0.27-proved/build.log"
      }
    },
    {
      "crate": "url",
      "version": "2.5.9",
      "import": {
        "status": "ok",
        "seconds": 3.7,
        "packages": 35,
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
        "seconds": 13.5,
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
        "log": "_tmp/compat-benchmark/workspaces/url-2.5.9/build.log"
      }
    },
    {
      "crate": "version_check",
      "version": "0.9.5",
      "import": {
        "status": "ok",
        "seconds": 1.5,
        "packages": 1,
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
        "log": "_tmp/compat-benchmark/workspaces/version_check-0.9.5/build.log"
      }
    },
    {
      "crate": "windows-sys",
      "version": "0.101.0",
      "import": {
        "status": "ok",
        "seconds": 6.5,
        "packages": 2,
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 32.5,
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
        "log": "_tmp/compat-benchmark/workspaces/windows-sys-0.101.0/build.log"
      }
    },
    {
      "crate": "windows-targets",
      "version": "0.53.5",
      "import": {
        "status": "ok",
        "seconds": 2.8,
        "packages": 2,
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
        "log": "_tmp/compat-benchmark/workspaces/windows-targets-0.53.5/build.log"
      },
      "proved": {
        "status": "accepted",
        "exit_code": 0,
        "seconds": 60.0,
        "categories": [],
        "packages": [],
        "root_blocked": false,
        "diagnostics": [],
        "log": "_tmp/compat-benchmark/workspaces/windows-targets-0.53.5-proved/build.log"
      }
    },
    {
      "crate": "windows_aarch64_gnullvm",
      "version": "0.53.1",
      "import": {
        "status": "ok",
        "seconds": 1.7,
        "packages": 1,
        "root_blockers": [],
        "root_warnings": [
          "build.rs is not executed by Rattle"
        ],
        "package_blockers": {}
      },
      "unproved": {
        "status": "accepted",
        "exit_code": 0,
        "seconds": 19.4,
        "categories": [],
        "packages": [],
        "root_blocked": false,
        "diagnostics": [],
        "log": "_tmp/compat-benchmark/workspaces/windows_aarch64_gnullvm-0.53.1/build.log"
      },
      "proved": {
        "status": "accepted",
        "exit_code": 0,
        "seconds": 28.7,
        "categories": [],
        "packages": [],
        "root_blocked": false,
        "diagnostics": [],
        "log": "_tmp/compat-benchmark/workspaces/windows_aarch64_gnullvm-0.53.1-proved/build.log"
      }
    },
    {
      "crate": "windows_aarch64_msvc",
      "version": "0.53.1",
      "import": {
        "status": "ok",
        "seconds": 2.0,
        "packages": 1,
        "root_blockers": [],
        "root_warnings": [
          "build.rs is not executed by Rattle"
        ],
        "package_blockers": {}
      },
      "unproved": {
        "status": "accepted",
        "exit_code": 0,
        "seconds": 38.3,
        "categories": [],
        "packages": [],
        "root_blocked": false,
        "diagnostics": [],
        "log": "_tmp/compat-benchmark/workspaces/windows_aarch64_msvc-0.53.1/build.log"
      },
      "proved": {
        "status": "accepted",
        "exit_code": 0,
        "seconds": 51.4,
        "categories": [],
        "packages": [],
        "root_blocked": false,
        "diagnostics": [],
        "log": "_tmp/compat-benchmark/workspaces/windows_aarch64_msvc-0.53.1-proved/build.log"
      }
    },
    {
      "crate": "windows_i686_gnu",
      "version": "0.53.1",
      "import": {
        "status": "ok",
        "seconds": 2.3,
        "packages": 1,
        "root_blockers": [],
        "root_warnings": [
          "build.rs is not executed by Rattle"
        ],
        "package_blockers": {}
      },
      "unproved": {
        "status": "accepted",
        "exit_code": 0,
        "seconds": 20.1,
        "categories": [],
        "packages": [],
        "root_blocked": false,
        "diagnostics": [],
        "log": "_tmp/compat-benchmark/workspaces/windows_i686_gnu-0.53.1/build.log"
      },
      "proved": {
        "status": "accepted",
        "exit_code": 0,
        "seconds": 31.6,
        "categories": [],
        "packages": [],
        "root_blocked": false,
        "diagnostics": [],
        "log": "_tmp/compat-benchmark/workspaces/windows_i686_gnu-0.53.1-proved/build.log"
      }
    },
    {
      "crate": "windows_i686_msvc",
      "version": "0.53.1",
      "import": {
        "status": "ok",
        "seconds": 2.6,
        "packages": 1,
        "root_blockers": [],
        "root_warnings": [
          "build.rs is not executed by Rattle"
        ],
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
        "log": "_tmp/compat-benchmark/workspaces/windows_i686_msvc-0.53.1/build.log"
      },
      "proved": {
        "status": "accepted",
        "exit_code": 0,
        "seconds": 45.8,
        "categories": [],
        "packages": [],
        "root_blocked": false,
        "diagnostics": [],
        "log": "_tmp/compat-benchmark/workspaces/windows_i686_msvc-0.53.1-proved/build.log"
      }
    },
    {
      "crate": "windows_x86_64_gnu",
      "version": "0.53.1",
      "import": {
        "status": "ok",
        "seconds": 2.1,
        "packages": 1,
        "root_blockers": [],
        "root_warnings": [
          "build.rs is not executed by Rattle"
        ],
        "package_blockers": {}
      },
      "unproved": {
        "status": "accepted",
        "exit_code": 0,
        "seconds": 30.3,
        "categories": [],
        "packages": [],
        "root_blocked": false,
        "diagnostics": [],
        "log": "_tmp/compat-benchmark/workspaces/windows_x86_64_gnu-0.53.1/build.log"
      },
      "proved": {
        "status": "accepted",
        "exit_code": 0,
        "seconds": 56.5,
        "categories": [],
        "packages": [],
        "root_blocked": false,
        "diagnostics": [],
        "log": "_tmp/compat-benchmark/workspaces/windows_x86_64_gnu-0.53.1-proved/build.log"
      }
    },
    {
      "crate": "windows_x86_64_gnullvm",
      "version": "0.53.1",
      "import": {
        "status": "ok",
        "seconds": 1.6,
        "packages": 1,
        "root_blockers": [],
        "root_warnings": [
          "build.rs is not executed by Rattle"
        ],
        "package_blockers": {}
      },
      "unproved": {
        "status": "accepted",
        "exit_code": 0,
        "seconds": 19.4,
        "categories": [],
        "packages": [],
        "root_blocked": false,
        "diagnostics": [],
        "log": "_tmp/compat-benchmark/workspaces/windows_x86_64_gnullvm-0.53.1/build.log"
      },
      "proved": {
        "status": "accepted",
        "exit_code": 0,
        "seconds": 27.6,
        "categories": [],
        "packages": [],
        "root_blocked": false,
        "diagnostics": [],
        "log": "_tmp/compat-benchmark/workspaces/windows_x86_64_gnullvm-0.53.1-proved/build.log"
      }
    },
    {
      "crate": "windows_x86_64_msvc",
      "version": "0.53.1",
      "import": {
        "status": "ok",
        "seconds": 2.2,
        "packages": 1,
        "root_blockers": [],
        "root_warnings": [
          "build.rs is not executed by Rattle"
        ],
        "package_blockers": {}
      },
      "unproved": {
        "status": "accepted",
        "exit_code": 0,
        "seconds": 28.8,
        "categories": [],
        "packages": [],
        "root_blocked": false,
        "diagnostics": [],
        "log": "_tmp/compat-benchmark/workspaces/windows_x86_64_msvc-0.53.1/build.log"
      },
      "proved": {
        "status": "accepted",
        "exit_code": 0,
        "seconds": 45.5,
        "categories": [],
        "packages": [],
        "root_blocked": false,
        "diagnostics": [],
        "log": "_tmp/compat-benchmark/workspaces/windows_x86_64_msvc-0.53.1-proved/build.log"
      }
    },
    {
      "crate": "winnow",
      "version": "1.0.5",
      "import": {
        "status": "ok",
        "seconds": 1.8,
        "packages": 2,
        "root_blockers": [],
        "root_warnings": [],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 34.7,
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
        "log": "_tmp/compat-benchmark/workspaces/winnow-1.0.5/build.log"
      }
    },
    {
      "crate": "zerocopy",
      "version": "0.8.66",
      "import": {
        "status": "ok",
        "seconds": 1.5,
        "packages": 1,
        "root_blockers": [],
        "root_warnings": [
          "build.rs is not executed by Rattle"
        ],
        "package_blockers": {}
      },
      "unproved": {
        "status": "failed",
        "exit_code": 1,
        "seconds": 19.3,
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
        "log": "_tmp/compat-benchmark/workspaces/zerocopy-0.8.66/build.log"
      }
    }
  ]
};

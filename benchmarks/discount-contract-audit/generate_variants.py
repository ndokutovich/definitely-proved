#!/usr/bin/env python3
"""Generate Rattle packages for the discount contract-audit experiment.

Each state is one implementation plus one contract. Implementations:
  correct  : result = price - price*percent/100        (rounding policy A)
  buggy    : result = price*percent/100                (returns the discount amount)

Per-call contract clauses (Rattle ensures) and the spec function they reference are fixed
here. The generator is the source of truth: edit it, then rerun it.

Run: python generate_variants.py
"""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent
VARIANTS = ROOT / "variants"

IMPLEMENTATIONS = {
    "correct": "p - p * d / 100",
    "alternative": "p * (100 - d) / 100",
    "buggy": "p * d / 100",
}

# name -> (implementation, contract description, ensures clauses, uses spec functions)
STATES = {
    "correct_A": ("correct", "A_exact", ["result ≡ specs.discount_exact price percent"], True),
    "buggy_A": ("buggy", "A_exact", ["result ≡ specs.discount_exact price percent"], True),
    "buggy_C": ("buggy", "C_bounds", ["result ≤ price"], False),
    "buggy_D": (
        "buggy",
        "D_endpoints",
        [
            "result ≤ price",
            "percent ≡ 0 → result ≡ price",
            "percent ≡ 100 → result ≡ 0",
        ],
        False,
    ),
    "buggy_G": ("buggy", "G_wrong_exact", ["result ≡ specs.discount_wrong_exact price percent"], True),
    "correct_B": ("correct", "B_alternative", ["result ≡ specs.discount_alternative price percent"], True),
    "correct_C": ("correct", "C_bounds", ["result ≤ price"], False),
    "correct_F": (
        "correct",
        "F_rounding_per_call",
        [
            "result ≤ price",
            "percent ≡ 0 → result ≡ price",
            "percent ≡ 100 → result ≡ 0",
            "100 * result ≤ price * (100 - percent) + 99",
            "price * (100 - percent) ≤ 100 * result + 99",
        ],
        False,
    ),
    "correct_D": (
        "correct",
        "D_endpoints",
        [
            "result ≤ price",
            "percent ≡ 0 → result ≡ price",
            "percent ≡ 100 → result ≡ 0",
        ],
        False,
    ),
    "alternative_B": ("alternative", "B_alternative", ["result ≡ specs.discount_alternative price percent"], True),
    "alternative_F": (
        "alternative",
        "F_rounding_per_call",
        [
            "result ≤ price",
            "percent ≡ 0 → result ≡ price",
            "percent ≡ 100 → result ≡ 0",
            "100 * result ≤ price * (100 - percent) + 99",
            "price * (100 - percent) ≤ 100 * result + 99",
        ],
        False,
    ),
    "correct_G": ("correct", "G_wrong_exact", ["result ≡ specs.discount_wrong_exact price percent"], True),
}

SPEC_LIB = """from Prim.Native.Nat use ℕ, ◌+◌, ◌-◌, ◌*◌, ◌/◌

abbrev pub discount_exact : ℕ → ℕ → ℕ
discount_exact price percent = price - price * percent / 100

abbrev pub discount_alternative : ℕ → ℕ → ℕ
discount_alternative price percent = price * (100 - percent) / 100

abbrev pub discount_wrong_exact : ℕ → ℕ → ℕ
discount_wrong_exact price percent = price * percent / 100
"""

PROOF_LIB = "pub from Rattle.core.specs.Lemmas.Auto use auto as default_tactic\n"

BUILD = """load("//bazel:rules.bzl", "rattle_library")

rattle_library(
    name = "discount",
    deps = ["//library/std"],
)
"""


def source(implementation_body: str, ensures: list[str]) -> str:
    lines = ["#[total]", "pub fn discount(price: u32, percent: u32) -> u64", "    requires { percent ≤ 100 }"]
    for clause in ensures:
        lines.append(f"    ensures {{ {clause} }}")
    lines.append("{")
    lines.append("    let p = price as u64;")
    lines.append("    let d = percent as u64;")
    lines.append(f"    {implementation_body}")
    lines.append("}")
    return "\n".join(lines) + "\n"


def write(path: Path, text: str) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_bytes(text.replace("\r\n", "\n").encode("utf-8"))


def main() -> None:
    summary = {}
    for name, (impl, contract, ensures, _uses_spec) in STATES.items():
        package = VARIANTS / name
        body = IMPLEMENTATIONS[impl]
        write(package / "src" / "lib.rt", source(body, ensures))
        write(package / "specs" / "Lib.antt", SPEC_LIB)
        write(package / "proofs" / "Lib.antt", PROOF_LIB)
        write(package / "BUILD.bazel", BUILD)
        contract_json = {
            "schema": "definitely-proved.contract.v1",
            "crate": "discount",
            "version": "0.1.0",
            "symbol": "discount",
            "scope": {"kind": "function", "symbol": "discount"},
            "contract": {
                "requires": "percent ≤ 100",
                "ensures": " ∧ ".join(ensures),
                "specs": "specs/Lib.antt",
            },
            "experiment": {"implementation": impl, "contract": contract, "state": name},
        }
        write(package / "contract.json", json.dumps(contract_json, indent=2, ensure_ascii=False) + "\n")
        summary[name] = {"implementation": impl, "contract": contract, "ensures": ensures}
    write(ROOT / "states.json", json.dumps(summary, indent=2, ensure_ascii=False) + "\n")
    print(f"wrote {len(STATES)} Rattle states to {VARIANTS}")


if __name__ == "__main__":
    main()

use crate::ast::{Condition, Expr, FunctionAst, Operand};
use crate::util::read_text;
use serde_json::{json, Map, Value};
use std::collections::{BTreeSet, HashMap};
use std::path::Path;

pub const MAX_AST_MUTANTS: usize = 64;

#[derive(Debug, Clone)]
pub struct AstMutant {
    pub id: String,
    pub code: String,
    pub body: Expr,
}

fn render_operand(op: &Operand) -> String {
    match op {
        Operand::Ident(name) => name.clone(),
        Operand::Number(n) => n.to_string(),
    }
}

pub fn inline_expr(expr: &Expr) -> String {
    crate::ast::render_inline(expr)
}

fn slug(text: &str) -> String {
    let mut out = String::new();
    for ch in text.chars() {
        if ch.is_ascii_alphanumeric() {
            out.push(ch.to_ascii_lowercase());
        } else if !out.ends_with('-') && !out.is_empty() {
            out.push('-');
        }
    }
    out.trim_matches('-').to_string()
}

fn op_slug(op: &str) -> &str {
    match op {
        "<" => "lt",
        "<=" => "le",
        ">" => "gt",
        ">=" => "ge",
        "==" => "eq",
        "!=" => "ne",
        "+" => "add",
        "-" => "sub",
        "*" => "mul",
        "/" => "div",
        "%" => "mod",
        "&&" => "and",
        "||" => "or",
        other => other,
    }
}

fn join_id(prefix: &str, part: &str) -> String {
    let part = part.trim_start_matches('-');
    if prefix.is_empty() {
        part.to_string()
    } else if part.is_empty() {
        prefix.to_string()
    } else {
        format!("{prefix}-{part}")
    }
}

fn collect_literals(expr: &Expr, out: &mut BTreeSet<u64>) {
    match expr {
        Expr::Ident(_) | Expr::Bool(_) | Expr::OptionNone => {}
        Expr::Number(n) => {
            out.insert(*n);
        }
        Expr::If { cond, then, otherwise } => {
            for operand in [&cond.left, &cond.right] {
                if let Operand::Number(n) = operand {
                    out.insert(*n);
                }
            }
            collect_literals(then, out);
            if let Some(otherwise) = otherwise {
                collect_literals(otherwise, out);
            }
        }
        Expr::IfExpr { cond, then, otherwise } => {
            collect_literals(cond, out);
            collect_literals(then, out);
            if let Some(otherwise) = otherwise {
                collect_literals(otherwise, out);
            }
        }
        Expr::Binary { left, right, .. } => {
            collect_literals(left, out);
            collect_literals(right, out);
        }
        Expr::Unary { expr, .. }
        | Expr::OptionSome(expr)
        | Expr::ResultOk(expr)
        | Expr::ResultErr(expr) => collect_literals(expr, out),
        Expr::MatchOption { scrutinee, some_body, none_body, .. } => {
            collect_literals(scrutinee, out);
            collect_literals(some_body, out);
            collect_literals(none_body, out);
        }
        Expr::MatchResult { scrutinee, ok_body, err_body, .. } => {
            collect_literals(scrutinee, out);
            collect_literals(ok_body, out);
            collect_literals(err_body, out);
        }
    }
}

fn collect_idents(expr: &Expr, out: &mut BTreeSet<String>) {
    match expr {
        Expr::Ident(name) => {
            out.insert(name.clone());
        }
        Expr::Number(_) | Expr::Bool(_) | Expr::OptionNone => {}
        Expr::If { cond, then, otherwise } => {
            for operand in [&cond.left, &cond.right] {
                if let Operand::Ident(name) = operand {
                    out.insert(name.clone());
                }
            }
            collect_idents(then, out);
            if let Some(otherwise) = otherwise {
                collect_idents(otherwise, out);
            }
        }
        Expr::IfExpr { cond, then, otherwise } => {
            collect_idents(cond, out);
            collect_idents(then, out);
            if let Some(otherwise) = otherwise {
                collect_idents(otherwise, out);
            }
        }
        Expr::Binary { left, right, .. } => {
            collect_idents(left, out);
            collect_idents(right, out);
        }
        Expr::Unary { expr, .. }
        | Expr::OptionSome(expr)
        | Expr::ResultOk(expr)
        | Expr::ResultErr(expr) => collect_idents(expr, out),
        Expr::MatchOption { scrutinee, some_body, none_body, .. } => {
            collect_idents(scrutinee, out);
            collect_idents(some_body, out);
            collect_idents(none_body, out);
        }
        Expr::MatchResult { scrutinee, ok_body, err_body, .. } => {
            collect_idents(scrutinee, out);
            collect_idents(ok_body, out);
            collect_idents(err_body, out);
        }
    }
}

fn leaf_replacements(
    expr: &Expr,
    candidates: &[Expr],
    prefix: &str,
    out: &mut Vec<(String, Expr)>,
) {
    match expr {
        Expr::Ident(_) | Expr::Number(_) | Expr::Bool(_) => {
            let current = inline_expr(expr);
            for candidate in candidates {
                let code = inline_expr(candidate);
                if code != current {
                    out.push((format!("{prefix}-to-{}", slug(&code)), candidate.clone()));
                }
            }
        }
        Expr::OptionNone => {}
        Expr::If { cond, then, otherwise } => {
            let mut then_mutants = Vec::new();
            leaf_replacements(then, candidates, "", &mut then_mutants);
            for (suffix, replacement) in then_mutants {
                let suffix = suffix.trim_start_matches('-');
                let id = if prefix.is_empty() || prefix == "-" {
                    format!("then-{suffix}")
                } else {
                    format!("{prefix}-then-{suffix}")
                };
                out.push((
                    id,
                    Expr::If {
                        cond: cond.clone(),
                        then: Box::new(replacement),
                        otherwise: otherwise.clone(),
                    },
                ));
            }
            if let Some(otherwise) = otherwise {
                let mut else_mutants = Vec::new();
                leaf_replacements(otherwise, candidates, "", &mut else_mutants);
                for (suffix, replacement) in else_mutants {
                    let suffix = suffix.trim_start_matches('-');
                    let id = if prefix.is_empty() || prefix == "-" {
                        format!("else-{suffix}")
                    } else {
                        format!("{prefix}-else-{suffix}")
                    };
                    out.push((
                        id,
                        Expr::If {
                            cond: cond.clone(),
                            then: then.clone(),
                            otherwise: Some(Box::new(replacement)),
                        },
                    ));
                }
            }
        }
        Expr::IfExpr { cond, then, otherwise } => {
            let mut cond_mutants = Vec::new();
            leaf_replacements(cond, candidates, "", &mut cond_mutants);
            for (suffix, replacement) in cond_mutants {
                out.push((
                    join_id(prefix, &format!("cond-{suffix}")),
                    Expr::IfExpr {
                        cond: Box::new(replacement),
                        then: then.clone(),
                        otherwise: otherwise.clone(),
                    },
                ));
            }
            let mut then_mutants = Vec::new();
            leaf_replacements(then, candidates, "", &mut then_mutants);
            for (suffix, replacement) in then_mutants {
                out.push((
                    join_id(prefix, &format!("then-{suffix}")),
                    Expr::IfExpr {
                        cond: cond.clone(),
                        then: Box::new(replacement),
                        otherwise: otherwise.clone(),
                    },
                ));
            }
            if let Some(otherwise) = otherwise {
                let mut else_mutants = Vec::new();
                leaf_replacements(otherwise, candidates, "", &mut else_mutants);
                for (suffix, replacement) in else_mutants {
                    out.push((
                        join_id(prefix, &format!("else-{suffix}")),
                        Expr::IfExpr {
                            cond: cond.clone(),
                            then: then.clone(),
                            otherwise: Some(Box::new(replacement)),
                        },
                    ));
                }
            }
        }
        Expr::Binary { op, left, right } => {
            let mut left_mutants = Vec::new();
            leaf_replacements(left, candidates, "", &mut left_mutants);
            for (suffix, replacement) in left_mutants {
                out.push((
                    join_id(prefix, &format!("left-{suffix}")),
                    Expr::Binary {
                        op: op.clone(),
                        left: Box::new(replacement),
                        right: right.clone(),
                    },
                ));
            }
            let mut right_mutants = Vec::new();
            leaf_replacements(right, candidates, "", &mut right_mutants);
            for (suffix, replacement) in right_mutants {
                out.push((
                    join_id(prefix, &format!("right-{suffix}")),
                    Expr::Binary {
                        op: op.clone(),
                        left: left.clone(),
                        right: Box::new(replacement),
                    },
                ));
            }
        }
        Expr::Unary { op, expr } => {
            let mut inner = Vec::new();
            leaf_replacements(expr, candidates, "", &mut inner);
            for (suffix, replacement) in inner {
                out.push((
                    join_id(prefix, &format!("inner-{suffix}")),
                    Expr::Unary { op: op.clone(), expr: Box::new(replacement) },
                ));
            }
        }
        Expr::OptionSome(inner) => {
            let mut items = Vec::new();
            leaf_replacements(inner, candidates, "", &mut items);
            for (suffix, replacement) in items {
                out.push((
                    join_id(prefix, &format!("some-{suffix}")),
                    Expr::OptionSome(Box::new(replacement)),
                ));
            }
        }
        Expr::ResultOk(inner) => {
            let mut items = Vec::new();
            leaf_replacements(inner, candidates, "", &mut items);
            for (suffix, replacement) in items {
                out.push((
                    join_id(prefix, &format!("ok-{suffix}")),
                    Expr::ResultOk(Box::new(replacement)),
                ));
            }
        }
        Expr::ResultErr(inner) => {
            let mut items = Vec::new();
            leaf_replacements(inner, candidates, "", &mut items);
            for (suffix, replacement) in items {
                out.push((
                    join_id(prefix, &format!("err-{suffix}")),
                    Expr::ResultErr(Box::new(replacement)),
                ));
            }
        }
        Expr::MatchOption { scrutinee, some_var, some_body, none_body } => {
            let mut scrut_items = Vec::new();
            leaf_replacements(scrutinee, candidates, "", &mut scrut_items);
            for (suffix, replacement) in scrut_items {
                out.push((
                    join_id(prefix, &format!("scrutinee-{suffix}")),
                    Expr::MatchOption {
                        scrutinee: Box::new(replacement),
                        some_var: some_var.clone(),
                        some_body: some_body.clone(),
                        none_body: none_body.clone(),
                    },
                ));
            }
            let mut some_items = Vec::new();
            leaf_replacements(some_body, candidates, "", &mut some_items);
            for (suffix, replacement) in some_items {
                out.push((
                    join_id(prefix, &format!("some-{suffix}")),
                    Expr::MatchOption {
                        scrutinee: scrutinee.clone(),
                        some_var: some_var.clone(),
                        some_body: Box::new(replacement),
                        none_body: none_body.clone(),
                    },
                ));
            }
            let mut none_items = Vec::new();
            leaf_replacements(none_body, candidates, "", &mut none_items);
            for (suffix, replacement) in none_items {
                out.push((
                    join_id(prefix, &format!("none-{suffix}")),
                    Expr::MatchOption {
                        scrutinee: scrutinee.clone(),
                        some_var: some_var.clone(),
                        some_body: some_body.clone(),
                        none_body: Box::new(replacement),
                    },
                ));
            }
        }
        Expr::MatchResult { scrutinee, ok_var, ok_body, err_var, err_body } => {
            let mut scrut_items = Vec::new();
            leaf_replacements(scrutinee, candidates, "", &mut scrut_items);
            for (suffix, replacement) in scrut_items {
                out.push((
                    join_id(prefix, &format!("scrutinee-{suffix}")),
                    Expr::MatchResult {
                        scrutinee: Box::new(replacement),
                        ok_var: ok_var.clone(),
                        ok_body: ok_body.clone(),
                        err_var: err_var.clone(),
                        err_body: err_body.clone(),
                    },
                ));
            }
            let mut ok_items = Vec::new();
            leaf_replacements(ok_body, candidates, "", &mut ok_items);
            for (suffix, replacement) in ok_items {
                out.push((
                    join_id(prefix, &format!("ok-{suffix}")),
                    Expr::MatchResult {
                        scrutinee: scrutinee.clone(),
                        ok_var: ok_var.clone(),
                        ok_body: Box::new(replacement),
                        err_var: err_var.clone(),
                        err_body: err_body.clone(),
                    },
                ));
            }
            let mut err_items = Vec::new();
            leaf_replacements(err_body, candidates, "", &mut err_items);
            for (suffix, replacement) in err_items {
                out.push((
                    join_id(prefix, &format!("err-{suffix}")),
                    Expr::MatchResult {
                        scrutinee: scrutinee.clone(),
                        ok_var: ok_var.clone(),
                        ok_body: ok_body.clone(),
                        err_var: err_var.clone(),
                        err_body: Box::new(replacement),
                    },
                ));
            }
        }
    }
}

fn push_mutant(
    out: &mut Vec<AstMutant>,
    seen_codes: &mut BTreeSet<String>,
    seen_ids: &mut BTreeSet<String>,
    original_code: &str,
    id: String,
    body: Expr,
) {
    let code = inline_expr(&body);
    if code == original_code {
        return;
    }
    if !seen_codes.insert(code.clone()) {
        return;
    }
    let base_id = id;
    let mut final_id = base_id.clone();
    let mut counter = 2;
    while !seen_ids.insert(final_id.clone()) {
        final_id = format!("{base_id}-{counter}");
        counter += 1;
    }
    out.push(AstMutant { id: final_id, code, body });
}

fn binop_alternatives(op: &str) -> &'static [&'static str] {
    match op {
        "+" => &["-", "*", "/", "%"],
        "-" => &["+", "*", "/", "%"],
        "*" => &["+", "-", "/", "%"],
        "/" => &["+", "-", "*", "%"],
        "%" => &["+", "-", "*", "/"],
        "==" => &["!=", "<", "<=", ">", ">="],
        "!=" => &["==", "<", "<=", ">", ">="],
        "<" => &["<=", ">", ">=", "==", "!="],
        "<=" => &["<", ">", ">=", "==", "!="],
        ">" => &["<", ">=", "<=", "==", "!="],
        ">=" => &["<", ">", "<=", "==", "!="],
        "&&" => &["||"],
        "||" => &["&&"],
        _ => &[],
    }
}

fn mutate_general(
    node: &Expr,
    path: &str,
    original_code: &str,
    candidates: &[Expr],
    out: &mut Vec<AstMutant>,
    seen_codes: &mut BTreeSet<String>,
    seen_ids: &mut BTreeSet<String>,
) {
    let mut variants: Vec<(String, Expr)> = Vec::new();
    match node {
        Expr::Binary { op, left, right } => {
            for alt in binop_alternatives(op) {
                variants.push((
                    join_id(path, &format!("op-{}", op_slug(alt))),
                    Expr::Binary {
                        op: (*alt).to_string(),
                        left: left.clone(),
                        right: right.clone(),
                    },
                ));
            }
            for (id, body) in variants {
                push_mutant(out, seen_codes, seen_ids, original_code, id, body);
            }
            mutate_expr(left, &join_id(path, "left"), original_code, candidates, out, seen_codes, seen_ids);
            mutate_expr(right, &join_id(path, "right"), original_code, candidates, out, seen_codes, seen_ids);
        }
        Expr::Unary { op: _, expr } => {
            variants.push((join_id(path, "drop-unary"), (**expr).clone()));
            for (id, body) in variants {
                push_mutant(out, seen_codes, seen_ids, original_code, id, body);
            }
            mutate_expr(expr, &join_id(path, "inner"), original_code, candidates, out, seen_codes, seen_ids);
        }
        Expr::OptionSome(inner) => {
            variants.push((join_id(path, "to-none"), Expr::OptionNone));
            let mut leaves = Vec::new();
            leaf_replacements(node, candidates, "", &mut leaves);
            for (suffix, body) in leaves {
                variants.push((join_id(path, &suffix), body));
            }
            for (id, body) in variants {
                push_mutant(out, seen_codes, seen_ids, original_code, id, body);
            }
            mutate_expr(inner, &join_id(path, "some"), original_code, candidates, out, seen_codes, seen_ids);
        }
        Expr::IfExpr { cond, then, otherwise } => {
            variants.push((join_id(path, "then-branch"), (**then).clone()));
            if let Some(otherwise) = otherwise {
                variants.push((join_id(path, "else-branch"), (**otherwise).clone()));
                variants.push((
                    join_id(path, "swap-branches"),
                    Expr::IfExpr {
                        cond: cond.clone(),
                        then: otherwise.clone(),
                        otherwise: Some(then.clone()),
                    },
                ));
            }
            let mut leaves = Vec::new();
            leaf_replacements(node, candidates, "", &mut leaves);
            for (suffix, body) in leaves {
                variants.push((join_id(path, &suffix), body));
            }
            for (id, body) in variants {
                push_mutant(out, seen_codes, seen_ids, original_code, id, body);
            }
            mutate_expr(cond, &join_id(path, "cond"), original_code, candidates, out, seen_codes, seen_ids);
            mutate_expr(then, &join_id(path, "then"), original_code, candidates, out, seen_codes, seen_ids);
            if let Some(otherwise) = otherwise {
                mutate_expr(otherwise, &join_id(path, "else"), original_code, candidates, out, seen_codes, seen_ids);
            }
        }
        Expr::MatchOption { scrutinee, some_var, some_body, none_body } => {
            let mut leaves = Vec::new();
            leaf_replacements(node, candidates, "", &mut leaves);
            for (suffix, body) in leaves {
                variants.push((join_id(path, &suffix), body));
            }
            for (id, body) in variants {
                push_mutant(out, seen_codes, seen_ids, original_code, id, body);
            }
            mutate_expr(scrutinee, &join_id(path, "scrutinee"), original_code, candidates, out, seen_codes, seen_ids);
            let mut some_candidates = candidates.to_vec();
            some_candidates.push(Expr::Ident(some_var.clone()));
            mutate_expr(some_body, &join_id(path, "some"), original_code, &some_candidates, out, seen_codes, seen_ids);
            mutate_expr(none_body, &join_id(path, "none"), original_code, candidates, out, seen_codes, seen_ids);
        }
        Expr::MatchResult { scrutinee, ok_var, ok_body, err_var, err_body } => {
            let mut leaves = Vec::new();
            leaf_replacements(node, candidates, "", &mut leaves);
            for (suffix, body) in leaves {
                variants.push((join_id(path, &suffix), body));
            }
            for (id, body) in variants {
                push_mutant(out, seen_codes, seen_ids, original_code, id, body);
            }
            mutate_expr(scrutinee, &join_id(path, "scrutinee"), original_code, candidates, out, seen_codes, seen_ids);
            let mut ok_candidates = candidates.to_vec();
            ok_candidates.push(Expr::Ident(ok_var.clone()));
            mutate_expr(ok_body, &join_id(path, "ok"), original_code, &ok_candidates, out, seen_codes, seen_ids);
            let mut err_candidates = candidates.to_vec();
            err_candidates.push(Expr::Ident(err_var.clone()));
            mutate_expr(err_body, &join_id(path, "err"), original_code, &err_candidates, out, seen_codes, seen_ids);
        }
        Expr::Ident(_) | Expr::Number(_) | Expr::Bool(_) | Expr::OptionNone
        | Expr::ResultOk(_) | Expr::ResultErr(_) => {
            let mut leaves = Vec::new();
            leaf_replacements(node, candidates, "", &mut leaves);
            for (suffix, body) in leaves {
                variants.push((join_id(path, &suffix), body));
            }
            for (id, body) in variants {
                push_mutant(out, seen_codes, seen_ids, original_code, id, body);
            }
        }
        Expr::If { .. } => {}
    }
}

fn mutate_expr(
    node: &Expr,
    path: &str,
    original_code: &str,
    candidates: &[Expr],
    out: &mut Vec<AstMutant>,
    seen_codes: &mut BTreeSet<String>,
    seen_ids: &mut BTreeSet<String>,
) {
    if matches!(node, Expr::If { .. }) {
        mutate_node(node, path, original_code, candidates, out, seen_codes, seen_ids);
    } else {
        mutate_general(node, path, original_code, candidates, out, seen_codes, seen_ids);
    }
}

fn mutate_node(
    node: &Expr,
    path: &str,
    original_code: &str,
    candidates: &[Expr],
    out: &mut Vec<AstMutant>,
    seen_codes: &mut BTreeSet<String>,
    seen_ids: &mut BTreeSet<String>,
) {
    if let Expr::If { cond, then, otherwise } = node {
        let mut variants: Vec<(String, Expr)> = Vec::new();
        variants.push((format!("{path}-then-branch"), (**then).clone()));
        if let Some(otherwise) = otherwise {
            variants.push((format!("{path}-else-branch"), (**otherwise).clone()));
            variants.push((
                format!("{path}-swap-branches"),
                Expr::If {
                    cond: cond.clone(),
                    then: otherwise.clone(),
                    otherwise: Some(then.clone()),
                },
            ));
        }
        for op in ["<", "<=", ">", ">=", "==", "!="] {
            if op != cond.op {
                variants.push((
                    format!("{path}-op-{}", op_slug(op)),
                    Expr::If {
                        cond: Condition {
                            left: cond.left.clone(),
                            op: op.to_string(),
                            right: cond.right.clone(),
                        },
                        then: then.clone(),
                        otherwise: otherwise.clone(),
                    },
                ));
            }
        }
        let left = render_operand(&cond.left);
        let right = render_operand(&cond.right);
        if left != right {
            variants.push((
                format!("{path}-swap-operands"),
                Expr::If {
                    cond: Condition {
                        left: cond.right.clone(),
                        op: cond.op.clone(),
                        right: cond.left.clone(),
                    },
                    then: then.clone(),
                    otherwise: otherwise.clone(),
                },
            ));
        }
        let mut leaves = Vec::new();
        leaf_replacements(node, candidates, "", &mut leaves);
        for (suffix, replacement) in leaves {
            variants.push((format!("{path}-{}", suffix.trim_start_matches('-')), replacement));
        }
        for (id, body) in variants {
            push_mutant(out, seen_codes, seen_ids, original_code, id, body);
        }
        if let Some(otherwise) = otherwise {
            mutate_expr(
                otherwise,
                &format!("{path}-else"),
                original_code,
                candidates,
                out,
                seen_codes,
                seen_ids,
            );
        }
        mutate_expr(
            then,
            &format!("{path}-then"),
            original_code,
            candidates,
            out,
            seen_codes,
            seen_ids,
        );
    }
}

fn default_literal(ty: &str) -> Option<Expr> {
    match ty {
        "bool" => Some(Expr::Bool(false)),
        "u8" | "u16" | "u32" | "u64" => Some(Expr::Number(0)),
        t if t.starts_with("Option<") => Some(Expr::OptionNone),
        _ => None,
    }
}

pub fn generate_ast_mutants(ast: &FunctionAst, contract: &Value) -> Vec<AstMutant> {
    let original_code = inline_expr(&ast.body);
    let mut idents: BTreeSet<String> = ast.params.iter().map(|(name, _)| name.clone()).collect();
    collect_idents(&ast.body, &mut idents);
    let mut numbers = BTreeSet::new();
    collect_literals(&ast.body, &mut numbers);
    let mut candidates: Vec<Expr> = idents
        .iter()
        .map(|name| Expr::Ident(name.clone()))
        .collect();
    for number in numbers {
        candidates.push(Expr::Number(number));
    }
    if !candidates.iter().any(|e| matches!(e, Expr::Number(0))) {
        candidates.push(Expr::Number(0));
    }
    let return_type = crate::ast::resolved_return_type(ast, contract).unwrap_or_default();
    if return_type == "bool" || return_type.contains("bool") {
        candidates.push(Expr::Bool(true));
        candidates.push(Expr::Bool(false));
    }
    let mut body_candidates = candidates.clone();
    if let Some(inner) = return_type.strip_prefix("Option<").and_then(|s| s.strip_suffix('>')) {
        body_candidates.push(Expr::OptionNone);
        if inner == "bool" {
            body_candidates.push(Expr::OptionSome(Box::new(Expr::Bool(true))));
            body_candidates.push(Expr::OptionSome(Box::new(Expr::Bool(false))));
        } else if let Some(lit) = default_literal(inner) {
            body_candidates.push(Expr::OptionSome(Box::new(lit)));
        }
    } else if return_type == "bool" {
        body_candidates.push(Expr::Bool(true));
        body_candidates.push(Expr::Bool(false));
    } else if let Some(inner) = return_type.strip_prefix("Result<").and_then(|s| s.strip_suffix('>')) {
        if let Some((ok_ty, err_ty)) = inner.split_once(',') {
            if let Some(ok_lit) = default_literal(ok_ty.trim()) {
                body_candidates.push(Expr::ResultOk(Box::new(ok_lit)));
            }
            if let Some(err_lit) = default_literal(err_ty.trim()) {
                body_candidates.push(Expr::ResultErr(Box::new(err_lit)));
            }
        }
    }
    let mut unique_candidates: Vec<Expr> = Vec::new();
    let mut candidate_codes = BTreeSet::new();
    for candidate in &candidates {
        let code = inline_expr(candidate);
        if candidate_codes.insert(code) {
            unique_candidates.push(candidate.clone());
        }
    }
    let mut unique_body_candidates: Vec<Expr> = Vec::new();
    let mut body_codes = BTreeSet::new();
    for candidate in &body_candidates {
        let code = inline_expr(candidate);
        if body_codes.insert(code) {
            unique_body_candidates.push(candidate.clone());
        }
    }

    let mut out = Vec::new();
    let mut seen_codes = BTreeSet::new();
    let mut seen_ids = BTreeSet::new();
    seen_codes.insert(original_code.clone());

    for candidate in &unique_body_candidates {
        let code = inline_expr(candidate);
        push_mutant(
            &mut out,
            &mut seen_codes,
            &mut seen_ids,
            &original_code,
            format!("body-{}", slug(&code)),
            candidate.clone(),
        );
    }
    mutate_expr(
        &ast.body,
        "root",
        &original_code,
        &unique_candidates,
        &mut out,
        &mut seen_codes,
        &mut seen_ids,
    );
    out.retain(|mutant| {
        crate::ast::validate_body_types(ast, &mutant.body, contract).is_ok()
    });
    // Nested branch chains can otherwise produce hundreds of single-leaf variants and make
    // sequential Rattle replay impractically long. Keep a deterministic bounded subset.
    out.truncate(MAX_AST_MUTANTS);
    out
}

#[derive(Debug, Clone, PartialEq)]
enum EvalVal {
    Num(u64),
    Bool(bool),
    Opt(Option<Box<EvalVal>>),
    Res(Result<Box<EvalVal>, Box<EvalVal>>),
}

fn eval_to_json(value: &EvalVal) -> Value {
    match value {
        EvalVal::Num(n) => json!(n),
        EvalVal::Bool(b) => json!(b),
        EvalVal::Opt(None) => Value::Null,
        EvalVal::Opt(Some(inner)) => eval_to_json(inner),
        EvalVal::Res(Ok(inner)) => json!({"ok": eval_to_json(inner)}),
        EvalVal::Res(Err(inner)) => json!({"err": eval_to_json(inner)}),
    }
}

impl EvalVal {
    fn as_num(&self) -> Result<u64, String> {
        match self {
            EvalVal::Num(n) => Ok(*n),
            other => Err(format!("expected integer, got {other:?}")),
        }
    }
    fn as_bool(&self) -> Result<bool, String> {
        match self {
            EvalVal::Bool(b) => Ok(*b),
            other => Err(format!("expected bool, got {other:?}")),
        }
    }
}

fn eval_operand(op: &Operand, env: &HashMap<String, EvalVal>) -> Result<u64, String> {
    match op {
        Operand::Number(n) => Ok(*n),
        Operand::Ident(name) => env
            .get(name)
            .ok_or_else(|| format!("unknown identifier {name}"))?
            .as_num(),
    }
}

fn eval_condition(cond: &Condition, env: &HashMap<String, EvalVal>) -> Result<bool, String> {
    let left = eval_operand(&cond.left, env)?;
    let right = eval_operand(&cond.right, env)?;
    match cond.op.as_str() {
        "<" => Ok(left < right),
        "<=" => Ok(left <= right),
        ">" => Ok(left > right),
        ">=" => Ok(left >= right),
        "==" => Ok(left == right),
        "!=" => Ok(left != right),
        other => Err(format!("unsupported comparison operator {other}")),
    }
}

fn eval_expr(expr: &Expr, env: &HashMap<String, EvalVal>) -> Result<EvalVal, String> {
    match expr {
        Expr::Ident(name) => env
            .get(name)
            .cloned()
            .ok_or_else(|| format!("unknown identifier {name}")),
        Expr::Number(n) => Ok(EvalVal::Num(*n)),
        Expr::Bool(b) => Ok(EvalVal::Bool(*b)),
        Expr::If { cond, then, otherwise } => {
            if eval_condition(cond, env)? {
                eval_expr(then, env)
            } else {
                match otherwise {
                    Some(otherwise) => eval_expr(otherwise, env),
                    None => Err("if expression without else in a value context".into()),
                }
            }
        }
        Expr::IfExpr { cond, then, otherwise } => {
            if eval_expr(cond, env)?.as_bool()? {
                eval_expr(then, env)
            } else {
                match otherwise {
                    Some(otherwise) => eval_expr(otherwise, env),
                    None => Err("if expression without else in a value context".into()),
                }
            }
        }
        Expr::Binary { op, left, right } => {
            if op == "&&" {
                let l = eval_expr(left, env)?.as_bool()?;
                return Ok(EvalVal::Bool(l && eval_expr(right, env)?.as_bool()?));
            }
            if op == "||" {
                let l = eval_expr(left, env)?.as_bool()?;
                return Ok(EvalVal::Bool(l || eval_expr(right, env)?.as_bool()?));
            }
            let l = eval_expr(left, env)?;
            let r = eval_expr(right, env)?;
            match op.as_str() {
                "==" => Ok(EvalVal::Bool(l == r)),
                "!=" => Ok(EvalVal::Bool(l != r)),
                "<" => Ok(EvalVal::Bool(l.as_num()? < r.as_num()?)),
                "<=" => Ok(EvalVal::Bool(l.as_num()? <= r.as_num()?)),
                ">" => Ok(EvalVal::Bool(l.as_num()? > r.as_num()?)),
                ">=" => Ok(EvalVal::Bool(l.as_num()? >= r.as_num()?)),
                "+" => Ok(EvalVal::Num(
                    l.as_num()?.checked_add(r.as_num()?).ok_or("integer overflow")?,
                )),
                "-" => Ok(EvalVal::Num(
                    l.as_num()?.checked_sub(r.as_num()?).ok_or("integer underflow")?,
                )),
                "*" => Ok(EvalVal::Num(
                    l.as_num()?.checked_mul(r.as_num()?).ok_or("integer overflow")?,
                )),
                "/" => {
                    let divisor = r.as_num()?;
                    if divisor == 0 {
                        return Err("division by zero".into());
                    }
                    Ok(EvalVal::Num(l.as_num()? / divisor))
                }
                "%" => {
                    let divisor = r.as_num()?;
                    if divisor == 0 {
                        return Err("modulo by zero".into());
                    }
                    Ok(EvalVal::Num(l.as_num()? % divisor))
                }
                other => Err(format!("unsupported binary operator {other}")),
            }
        }
        Expr::Unary { op, expr } => {
            let value = eval_expr(expr, env)?;
            match op.as_str() {
                "!" => Ok(EvalVal::Bool(!value.as_bool()?)),
                "-" => {
                    let n = value.as_num()?;
                    if n == 0 {
                        Ok(EvalVal::Num(0))
                    } else {
                        Err("unsigned negation underflow".into())
                    }
                }
                other => Err(format!("unsupported unary operator {other}")),
            }
        }
        Expr::OptionSome(inner) => Ok(EvalVal::Opt(Some(Box::new(eval_expr(inner, env)?)))),
        Expr::OptionNone => Ok(EvalVal::Opt(None)),
        Expr::ResultOk(inner) => Ok(EvalVal::Res(Ok(Box::new(eval_expr(inner, env)?)))),
        Expr::ResultErr(inner) => Ok(EvalVal::Res(Err(Box::new(eval_expr(inner, env)?)))),
        Expr::MatchOption { scrutinee, some_var, some_body, none_body } => {
            match eval_expr(scrutinee, env)? {
                EvalVal::Opt(Some(value)) => {
                    let mut env = env.clone();
                    env.insert(some_var.clone(), *value);
                    eval_expr(some_body, &env)
                }
                EvalVal::Opt(None) => eval_expr(none_body, env),
                other => Err(format!("match expects Option, got {other:?}")),
            }
        }
        Expr::MatchResult { scrutinee, ok_var, ok_body, err_var, err_body } => {
            match eval_expr(scrutinee, env)? {
                EvalVal::Res(Ok(value)) => {
                    let mut env = env.clone();
                    env.insert(ok_var.clone(), *value);
                    eval_expr(ok_body, &env)
                }
                EvalVal::Res(Err(value)) => {
                    let mut env = env.clone();
                    env.insert(err_var.clone(), *value);
                    eval_expr(err_body, &env)
                }
                other => Err(format!("match expects Result, got {other:?}")),
            }
        }
    }
}

#[derive(Debug, Clone, PartialEq)]
enum AntToken {
    Num(u128),
    Ident(String),
    Sym(String),
}

fn tokenize_antt(text: &str) -> Result<Vec<AntToken>, String> {
    let chars: Vec<char> = text.chars().collect();
    let mut tokens = Vec::new();
    let mut i = 0;
    while i < chars.len() {
        let ch = chars[i];
        if ch.is_whitespace() {
            i += 1;
            continue;
        }
        if ch == '-' && i + 1 < chars.len() && chars[i + 1] == '-' {
            while i < chars.len() && chars[i] != '\n' {
                i += 1;
            }
            continue;
        }
        if ch.is_ascii_digit() {
            let mut j = i + 1;
            while j < chars.len() && (chars[j].is_ascii_digit() || chars[j] == '_') {
                j += 1;
            }
            let raw: String = chars[i..j].iter().filter(|c| **c != '_').collect();
            let n: u128 = raw.parse().map_err(|e| format!("bad AnTT number {raw}: {e}"))?;
            tokens.push(AntToken::Num(n));
            i = j;
            continue;
        }
        if ch.is_alphabetic() || ch == '_' {
            let mut j = i + 1;
            while j < chars.len() && (chars[j].is_alphanumeric() || chars[j] == '_') {
                j += 1;
            }
            tokens.push(AntToken::Ident(chars[i..j].iter().collect()));
            i = j;
            continue;
        }
        if i + 1 < chars.len() {
            let two: String = [ch, chars[i + 1]].iter().collect();
            if two == "==" || two == "!=" || two == "<=" || two == ">=" || two == "->" {
                tokens.push(AntToken::Sym(two));
                i += 2;
                continue;
            }
        }
        if "≡≤≥≠×∧∨¬<>+=*/%()[],.:!-".contains(ch) {
            tokens.push(AntToken::Sym(ch.to_string()));
            i += 1;
            continue;
        }
        return Err(format!("unsupported character in AnTT expression: {ch:?}"));
    }
    Ok(tokens)
}

#[derive(Debug, Clone)]
enum AExpr {
    Num(u128),
    Var(String),
    Apply(String, Vec<AExpr>),
    Bin(String, Box<AExpr>, Box<AExpr>),
    Unary(String, Box<AExpr>),
}

struct AntParser<'a> {
    tokens: Vec<AntToken>,
    pos: usize,
    arities: &'a HashMap<String, usize>,
}

impl<'a> AntParser<'a> {
    fn new(tokens: Vec<AntToken>, arities: &'a HashMap<String, usize>) -> Self {
        Self { tokens, pos: 0, arities }
    }

    fn peek(&self) -> Option<&AntToken> {
        self.tokens.get(self.pos)
    }

    fn peek_sym(&self, sym: &str) -> bool {
        matches!(self.peek(), Some(AntToken::Sym(s)) if s == sym)
    }

    fn eat_sym(&mut self, sym: &str) -> bool {
        if self.peek_sym(sym) {
            self.pos += 1;
            true
        } else {
            false
        }
    }

    fn next(&mut self) -> Option<AntToken> {
        let token = self.tokens.get(self.pos).cloned();
        if token.is_some() {
            self.pos += 1;
        }
        token
    }

    fn starts_atom(&self) -> bool {
        match self.peek() {
            Some(AntToken::Num(_)) | Some(AntToken::Ident(_)) => true,
            Some(AntToken::Sym(s)) if s == "(" => true,
            _ => false,
        }
    }

    fn parse_or(&mut self) -> Result<AExpr, String> {
        let mut left = self.parse_and()?;
        while self.eat_sym("∨") {
            let right = self.parse_and()?;
            left = AExpr::Bin("∨".into(), Box::new(left), Box::new(right));
        }
        Ok(left)
    }

    fn parse_and(&mut self) -> Result<AExpr, String> {
        let mut left = self.parse_comparison()?;
        while self.eat_sym("∧") {
            let right = self.parse_comparison()?;
            left = AExpr::Bin("∧".into(), Box::new(left), Box::new(right));
        }
        Ok(left)
    }

    fn parse_comparison(&mut self) -> Result<AExpr, String> {
        let first = self.parse_additive()?;
        let mut lhs = first;
        let mut pieces = Vec::new();
        loop {
            let op = match self.peek() {
                Some(AntToken::Sym(s))
                    if ["<", ">", "≤", "≥", "≡", "=", "==", "≠", "!="].contains(&s.as_str()) =>
                {
                    s.clone()
                }
                _ => break,
            };
            self.next();
            let rhs = self.parse_additive()?;
            pieces.push(AExpr::Bin(op, Box::new(lhs.clone()), Box::new(rhs.clone())));
            lhs = rhs;
        }
        if pieces.is_empty() {
            Ok(lhs)
        } else {
            let mut iter = pieces.into_iter();
            let mut combined = iter.next().unwrap();
            for piece in iter {
                combined = AExpr::Bin("∧".into(), Box::new(combined), Box::new(piece));
            }
            Ok(combined)
        }
    }

    fn parse_additive(&mut self) -> Result<AExpr, String> {
        let mut left = self.parse_multiplicative()?;
        loop {
            let op = if self.eat_sym("+") {
                "+"
            } else if self.eat_sym("-") {
                "-"
            } else {
                break;
            };
            let right = self.parse_multiplicative()?;
            left = AExpr::Bin(op.into(), Box::new(left), Box::new(right));
        }
        Ok(left)
    }

    fn parse_multiplicative(&mut self) -> Result<AExpr, String> {
        let mut left = self.parse_unary()?;
        loop {
            let op = if self.eat_sym("*") {
                "*"
            } else if self.eat_sym("×") {
                "×"
            } else if self.eat_sym("/") {
                "/"
            } else if self.eat_sym("%") {
                "%"
            } else {
                break;
            };
            let right = self.parse_unary()?;
            left = AExpr::Bin(op.into(), Box::new(left), Box::new(right));
        }
        Ok(left)
    }

    fn parse_unary(&mut self) -> Result<AExpr, String> {
        if self.eat_sym("¬") || self.eat_sym("!") {
            let expr = self.parse_unary()?;
            return Ok(AExpr::Unary("¬".into(), Box::new(expr)));
        }
        if self.eat_sym("-") {
            let expr = self.parse_unary()?;
            return Ok(AExpr::Unary("-".into(), Box::new(expr)));
        }
        self.parse_atom()
    }

    fn parse_atom(&mut self) -> Result<AExpr, String> {
        match self.next() {
            Some(AntToken::Num(n)) => Ok(AExpr::Num(n)),
            Some(AntToken::Sym(s)) if s == "(" => {
                let expr = self.parse_or()?;
                if !self.eat_sym(")") {
                    return Err("missing ')' in AnTT expression".into());
                }
                Ok(expr)
            }
            Some(AntToken::Ident(mut name)) => {
                while self.eat_sym(".") {
                    match self.next() {
                        Some(AntToken::Ident(part)) => {
                            name.push('.');
                            name.push_str(&part);
                        }
                        _ => return Err(format!("bad qualified name after {name}.")),
                    }
                }
                let short = name.strip_prefix("specs.").unwrap_or(&name).to_string();
                if let Some(arity) = self.arities.get(&short).copied() {
                    let mut args = Vec::new();
                    for _ in 0..arity {
                        if !self.starts_atom() {
                            return Err(format!("AnTT function {name} expects {arity} arguments"));
                        }
                        args.push(self.parse_atom()?);
                    }
                    Ok(AExpr::Apply(name, args))
                } else {
                    Ok(AExpr::Var(name))
                }
            }
            Some(other) => Err(format!("unexpected AnTT token {other:?}")),
            None => Err("unexpected end of AnTT expression".into()),
        }
    }

    fn parse_all(mut self) -> Result<AExpr, String> {
        let expr = self.parse_or()?;
        if self.pos != self.tokens.len() {
            return Err(format!(
                "trailing tokens in AnTT expression starting at {:?}",
                self.tokens.get(self.pos)
            ));
        }
        Ok(expr)
    }
}

fn builtin_arities() -> HashMap<String, usize> {
    let mut map = HashMap::new();
    map.insert("cond".to_string(), 3);
    map.insert("ltb".to_string(), 2);
    map.insert("leb".to_string(), 2);
    map.insert("eqb".to_string(), 2);
    map.insert("some".to_string(), 1);
    map
}

fn parse_antt_expr(text: &str, arities: &HashMap<String, usize>) -> Result<AExpr, String> {
    AntParser::new(tokenize_antt(text)?, arities).parse_all()
}

#[derive(Clone)]
struct SpecDef {
    params: Vec<String>,
    body: AExpr,
}

#[derive(Clone, Default)]
struct SpecDefs {
    defs: HashMap<String, SpecDef>,
}

impl SpecDefs {
    fn load(dir: &Path) -> Result<Self, String> {
        let path = dir.join("specs").join("Lib.antt");
        if !path.is_file() {
            return Ok(Self::default());
        }
        let text = read_text(&path)?;
        let mut defs = HashMap::new();
        let mut arities = builtin_arities();
        for raw in text.lines() {
            let line = raw.trim();
            if line.is_empty()
                || line.starts_with("//")
                || line.starts_with("--")
                || line.starts_with("from ")
                || line.starts_with("use ")
                || line.starts_with("import ")
                || line.starts_with("abbrev ")
                || line.starts_with("pub ")
            {
                continue;
            }
            let Some((left, right)) = line.split_once('=') else {
                continue;
            };
            if right.trim_start().starts_with('=') {
                continue;
            }
            let mut parts = left.split_whitespace();
            let Some(name) = parts.next() else { continue };
            let params: Vec<String> = parts.map(|s| s.to_string()).collect();
            let body = parse_antt_expr(right.trim(), &arities)
                .map_err(|e| format!("specs/Lib.antt: {name}: {e}"))?;
            arities.insert(name.to_string(), params.len());
            defs.insert(name.to_string(), SpecDef { params, body });
        }
        Ok(Self { defs })
    }
}

#[derive(Debug, Clone, PartialEq)]
enum Val {
    Num(u128),
    Bool(bool),
    Opt(Option<Box<Val>>),
    Res(Result<Box<Val>, Box<Val>>),
}

fn eval_to_antt(value: &EvalVal) -> Result<Val, String> {
    match value {
        EvalVal::Num(n) => Ok(Val::Num(*n as u128)),
        EvalVal::Bool(b) => Ok(Val::Bool(*b)),
        EvalVal::Opt(None) => Ok(Val::Opt(None)),
        EvalVal::Opt(Some(inner)) => Ok(Val::Opt(Some(Box::new(eval_to_antt(inner)?)))),
        EvalVal::Res(Ok(inner)) => Ok(Val::Res(Ok(Box::new(eval_to_antt(inner)?)))),
        EvalVal::Res(Err(inner)) => Ok(Val::Res(Err(Box::new(eval_to_antt(inner)?)))),
    }
}

impl Val {
    fn num(self) -> Result<u128, String> {
        match self {
            Val::Num(n) => Ok(n),
            _ => Err("expected a number in AnTT expression".into()),
        }
    }
    fn boolean(self) -> Result<bool, String> {
        match self {
            Val::Bool(b) => Ok(b),
            _ => Err("expected a Boolean in AnTT expression".into()),
        }
    }
}

fn eval_antt(
    expr: &AExpr,
    env: &HashMap<String, Val>,
    defs: &SpecDefs,
    depth: usize,
) -> Result<Val, String> {
    if depth > 64 {
        return Err("AnTT evaluation recursion limit exceeded".into());
    }
    match expr {
        AExpr::Num(n) => Ok(Val::Num(*n)),
        AExpr::Var(name) => {
            if let Some(value) = env.get(name) {
                return Ok(value.clone());
            }
            match name.as_str() {
                "none" => Ok(Val::Opt(None)),
                "true" => Ok(Val::Bool(true)),
                "false" => Ok(Val::Bool(false)),
                _ => Err(format!("unknown AnTT variable {name}")),
            }
        }
        AExpr::Unary(op, inner) => {
            let value = eval_antt(inner, env, defs, depth + 1)?;
            match op.as_str() {
                "¬" => Ok(Val::Bool(!value.boolean()?)),
                "-" => Ok(Val::Num(0u128.wrapping_sub(value.num()?))),
                _ => Err(format!("unsupported unary operator {op}")),
            }
        }
        AExpr::Bin(op, left, right) => {
            let left_value = eval_antt(left, env, defs, depth + 1)?;
            let right_value = eval_antt(right, env, defs, depth + 1)?;
            if op == "×" {
                if let (Val::Bool(a), Val::Bool(b)) = (&left_value, &right_value) {
                    return Ok(Val::Bool(*a && *b));
                }
            }
            match op.as_str() {
                "≡" | "=" | "==" => Ok(Val::Bool(left_value == right_value)),
                "≠" | "!=" => Ok(Val::Bool(left_value != right_value)),
                "<" => Ok(Val::Bool(left_value.num()? < right_value.num()?)),
                ">" => Ok(Val::Bool(left_value.num()? > right_value.num()?)),
                "≤" => Ok(Val::Bool(left_value.num()? <= right_value.num()?)),
                "≥" => Ok(Val::Bool(left_value.num()? >= right_value.num()?)),
                "+" => {
                    let sum = left_value.num()?.checked_add(right_value.num()?).ok_or("AnTT addition overflow")?;
                    Ok(Val::Num(sum))
                }
                "-" => {
                    let diff = left_value.num()?.checked_sub(right_value.num()?).ok_or("AnTT subtraction underflow")?;
                    Ok(Val::Num(diff))
                }
                "*" => {
                    let product = left_value.num()?.checked_mul(right_value.num()?).ok_or("AnTT multiplication overflow")?;
                    Ok(Val::Num(product))
                }
                "×" => {
                    let product = left_value.num()?.checked_mul(right_value.num()?).ok_or("AnTT multiplication overflow")?;
                    Ok(Val::Num(product))
                }
                "/" => {
                    let divisor = right_value.num()?;
                    if divisor == 0 {
                        return Err("AnTT division by zero".into());
                    }
                    Ok(Val::Num(left_value.num()? / divisor))
                }
                "%" => {
                    let divisor = right_value.num()?;
                    if divisor == 0 {
                        return Err("AnTT modulo by zero".into());
                    }
                    Ok(Val::Num(left_value.num()? % divisor))
                }
                "∧" => Ok(Val::Bool(left_value.boolean()? && right_value.boolean()?)),
                "∨" => Ok(Val::Bool(left_value.boolean()? || right_value.boolean()?)),
                other => Err(format!("unsupported AnTT operator {other}")),
            }
        }
        AExpr::Apply(name, args) => {
            let short = name.strip_prefix("specs.").unwrap_or(name);
            if short == "cond" {
                if args.len() != 3 {
                    return Err("cond expects 3 arguments".into());
                }
                let cond = eval_antt(&args[0], env, defs, depth + 1)?.boolean()?;
                return eval_antt(if cond { &args[1] } else { &args[2] }, env, defs, depth + 1);
            }
            if short == "ltb" {
                if args.len() != 2 {
                    return Err("ltb expects 2 arguments".into());
                }
                let a = eval_antt(&args[0], env, defs, depth + 1)?.num()?;
                let b = eval_antt(&args[1], env, defs, depth + 1)?.num()?;
                return Ok(Val::Bool(a < b));
            }
            if short == "leb" {
                if args.len() != 2 {
                    return Err("leb expects 2 arguments".into());
                }
                let a = eval_antt(&args[0], env, defs, depth + 1)?.num()?;
                let b = eval_antt(&args[1], env, defs, depth + 1)?.num()?;
                return Ok(Val::Bool(a <= b));
            }
            if short == "eqb" {
                if args.len() != 2 {
                    return Err("eqb expects 2 arguments".into());
                }
                let a = eval_antt(&args[0], env, defs, depth + 1)?.num()?;
                let b = eval_antt(&args[1], env, defs, depth + 1)?.num()?;
                return Ok(Val::Bool(a == b));
            }
            if short == "some" {
                if args.len() != 1 {
                    return Err("some expects 1 argument".into());
                }
                let value = eval_antt(&args[0], env, defs, depth + 1)?;
                return Ok(Val::Opt(Some(Box::new(value))));
            }
            let def = defs
                .defs
                .get(short)
                .ok_or_else(|| format!("unknown AnTT function {name}"))?;
            if def.params.len() != args.len() {
                return Err(format!(
                    "AnTT function {short} expects {} arguments, got {}",
                    def.params.len(),
                    args.len()
                ));
            }
            let mut local = HashMap::new();
            for (param, arg) in def.params.iter().zip(args.iter()) {
                local.insert(param.clone(), eval_antt(arg, env, defs, depth + 1)?);
            }
            eval_antt(&def.body, &local, defs, depth + 1)
        }
    }
}

struct ContractEval {
    requires: Option<AExpr>,
    ensures: AExpr,
    defs: SpecDefs,
}

impl ContractEval {
    fn from_contract(contract: &Value, dir: &Path) -> Result<Self, String> {
        let requires = contract
            .pointer("/contract/requires")
            .and_then(|v| v.as_str())
            .unwrap_or("")
            .trim()
            .to_string();
        let ensures = contract
            .pointer("/contract/ensures")
            .and_then(|v| v.as_str())
            .unwrap_or("")
            .trim()
            .to_string();
        if ensures.is_empty() {
            return Err("contract.ensures is empty".into());
        }
        let defs = SpecDefs::load(dir)?;
        let mut arities = builtin_arities();
        for (name, def) in &defs.defs {
            arities.insert(name.clone(), def.params.len());
        }
        let requires = if requires.is_empty() {
            None
        } else {
            Some(parse_antt_expr(&requires, &arities).map_err(|e| format!("requires: {e}"))?)
        };
        let ensures = parse_antt_expr(&ensures, &arities).map_err(|e| format!("ensures: {e}"))?;
        Ok(Self { requires, ensures, defs })
    }

    fn check_requires(&self, env: &HashMap<String, Val>) -> Result<bool, String> {
        match &self.requires {
            Some(expr) => eval_antt(expr, env, &self.defs, 0)?.boolean(),
            None => Ok(true),
        }
    }

    fn check_ensures(&self, env: &HashMap<String, Val>, result: &EvalVal) -> Result<bool, String> {
        let mut env = env.clone();
        env.insert("result".into(), eval_to_antt(result)?);
        eval_antt(&self.ensures, &env, &self.defs, 0)?.boolean()
    }
}

fn domain_values(ast: &FunctionAst) -> Vec<u64> {
    let mut values: BTreeSet<u64> = [0, 1, 2, 3].into_iter().collect();
    let mut literals = BTreeSet::new();
    collect_literals(&ast.body, &mut literals);
    for n in literals {
        values.insert(n);
        if n > 0 {
            values.insert(n - 1);
        }
        if n < u64::MAX {
            values.insert(n + 1);
        }
    }
    values.into_iter().collect()
}

fn enumerate_inputs(params: &[String], values: &[u64]) -> Result<Vec<Vec<u64>>, String> {
    let total = values.len().checked_pow(params.len() as u32).unwrap_or(usize::MAX);
    if total > 200_000 {
        return Err(format!(
            "bounded domain too large: {} inputs for {} parameters",
            total,
            params.len()
        ));
    }
    let mut inputs: Vec<Vec<u64>> = vec![Vec::new()];
    for _ in &params[..] {
        let mut next = Vec::with_capacity(inputs.len() * values.len());
        for prefix in &inputs {
            for value in values {
                let mut row = prefix.clone();
                row.push(*value);
                next.push(row);
            }
        }
        inputs = next;
    }
    Ok(inputs)
}

pub fn audit_ast(ast: &FunctionAst, contract: &Value, dir: &Path) -> Result<Value, String> {
    let eval = ContractEval::from_contract(contract, dir)?;
    let params: Vec<String> = ast.params.iter().map(|(name, _)| name.clone()).collect();
    let values = domain_values(ast);
    let inputs = enumerate_inputs(&params, &values)?;
    let mutants = generate_ast_mutants(ast, contract);
    if mutants.is_empty() {
        return Err("no mutants could be generated from the AST body".into());
    }

    let mut valid_inputs: Vec<(Vec<u64>, HashMap<String, EvalVal>, HashMap<String, Val>)> = Vec::new();
    for row in inputs {
        let env_eval: HashMap<String, EvalVal> = params
            .iter()
            .cloned()
            .zip(row.iter().map(|v| EvalVal::Num(*v)))
            .collect();
        let env_val: HashMap<String, Val> = params
            .iter()
            .cloned()
            .zip(row.iter().map(|v| Val::Num(*v as u128)))
            .collect();
        if eval.check_requires(&env_val)? {
            valid_inputs.push((row, env_eval, env_val));
        }
    }
    if valid_inputs.is_empty() {
        return Err("contract requires rejects every input in the bounded domain".into());
    }

    let mut baseline: Vec<EvalVal> = Vec::with_capacity(valid_inputs.len());
    let mut failure: Option<Value> = None;
    for (row, env_eval, env_val) in &valid_inputs {
        let result = eval_expr(&ast.body, env_eval)
            .map_err(|e| format!("baseline evaluation failed at {row:?}: {e}"))?;
        if failure.is_none() && !eval.check_ensures(env_val, &result)? {
            failure = Some(json!({"inputs": row, "result": eval_to_json(&result)}));
        }
        baseline.push(result);
    }

    let mut rows: Vec<Map<String, Value>> = Vec::new();
    for mutant in &mutants {
        let mut row = Map::new();
        row.insert("id".into(), Value::String(mutant.id.clone()));
        row.insert("code".into(), Value::String(mutant.code.clone()));
        for (index, (inputs, env_eval, env_val)) in valid_inputs.iter().enumerate() {
            let expected = &baseline[index];
            match eval_expr(&mutant.body, env_eval) {
                Ok(result) => {
                    if &result != expected && !row.contains_key("difference") {
                        row.insert(
                            "difference".into(),
                            json!({"inputs": inputs, "original": eval_to_json(expected), "result": eval_to_json(&result)}),
                        );
                    }
                    if !eval.check_ensures(env_val, &result)? && !row.contains_key("rejected") {
                        row.insert(
                            "rejected".into(),
                            json!({"inputs": inputs, "result": eval_to_json(&result)}),
                        );
                    }
                }
                Err(error) => {
                    if !row.contains_key("difference") {
                        row.insert(
                            "difference".into(),
                            json!({"inputs": inputs, "original": eval_to_json(expected), "result": Value::Null, "error": error}),
                        );
                    }
                    if !row.contains_key("rejected") {
                        row.insert(
                            "rejected".into(),
                            json!({"inputs": inputs, "error": error}),
                        );
                    }
                }
            }
        }
        let rejected = row.contains_key("rejected");
        let has_diff = row.contains_key("difference");
        let status = if rejected {
            "killed"
        } else if has_diff {
            "survived"
        } else {
            "equivalent"
        };
        row.insert("status".into(), Value::String(status.into()));
        rows.push(row);
    }

    let max_value = values.last().copied().unwrap_or(0);
    Ok(json!({
        "claim": contract.pointer("/contract/ensures").and_then(|v| v.as_str()).unwrap_or(""),
        "limits": vec![max_value; params.len()],
        "domain_values": values,
        "cases": valid_inputs.len(),
        "failure": failure,
        "rows": rows
    }))
}

pub fn bounded_domain(ast: &FunctionAst) -> Vec<u64> {
    domain_values(ast)
}

fn format_eval_val(value: &EvalVal) -> String {
    match value {
        EvalVal::Num(n) => n.to_string(),
        EvalVal::Bool(b) => b.to_string(),
        EvalVal::Opt(None) => "None".to_string(),
        EvalVal::Opt(Some(inner)) => format!("Some({})", format_eval_val(inner)),
        EvalVal::Res(Ok(inner)) => format!("Ok({})", format_eval_val(inner)),
        EvalVal::Res(Err(inner)) => format!("Err({})", format_eval_val(inner)),
    }
}

pub fn eval_ast_oracle(expr: &Expr, env: &[(String, u64)]) -> Result<String, String> {
    let map: HashMap<String, EvalVal> = env
        .iter()
        .map(|(name, value)| (name.clone(), EvalVal::Num(*value)))
        .collect();
    let result = eval_expr(expr, &map)?;
    Ok(format_eval_val(&result))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn bounded_evaluator_understands_leb() {
        let arities = builtin_arities();
        let expr = parse_antt_expr("leb 2 2", &arities).unwrap();
        let value = eval_antt(&expr, &HashMap::new(), &SpecDefs::default(), 0).unwrap();
        assert_eq!(value, Val::Bool(true));
        let false_expr = parse_antt_expr("leb 3 2", &arities).unwrap();
        let false_value = eval_antt(&false_expr, &HashMap::new(), &SpecDefs::default(), 0).unwrap();
        assert_eq!(false_value, Val::Bool(false));
    }

    #[test]
    fn mutation_generation_is_bounded_for_nested_if_chains() {
        let mut body = "0".to_string();
        for threshold in (1..=9).rev() {
            body = format!("if v < {threshold} {{ {threshold} }} else {{ {body} }}");
        }
        let source = format!("pub fn f(v: u32) -> u32 {{ {body} }}");
        let ast = crate::ast::parse_function(&source, "f").unwrap();
        let contract = serde_json::json!({"scope": {"instantiation": {}}});
        let mutants = generate_ast_mutants(&ast, &contract);
        assert!(!mutants.is_empty());
        assert!(mutants.len() <= MAX_AST_MUTANTS);
    }
}

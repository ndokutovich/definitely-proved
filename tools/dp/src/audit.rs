use crate::util::{project_root, read_text, write_text};
use serde_json::{json, Map, Value};
use std::collections::BTreeMap;
use std::io::Write;
use std::path::{Path, PathBuf};
use std::process::{Command, Stdio};

const MAX_DEPTH: usize = 64;

#[derive(Debug, Clone, PartialEq)]
enum Tok {
    Ident(String),
    Num(String),
    LParen,
    RParen,
    Op(String),
}

#[derive(Debug, Clone)]
enum Expr {
    Num(String),
    Ident(String),
    App { head: Box<Expr>, args: Vec<Expr> },
    Bin { op: String, left: Box<Expr>, right: Box<Expr> },
    Unary { op: String, expr: Box<Expr> },
}

#[derive(Debug, Clone)]
struct SpecDef {
    params: Vec<String>,
    body: Expr,
}

fn lex(text: &str) -> Result<Vec<Tok>, String> {
    let chars: Vec<char> = text.chars().collect();
    let mut out = Vec::new();
    let mut i = 0usize;
    while i < chars.len() {
        let c = chars[i];
        if c.is_whitespace() {
            i += 1;
            continue;
        }
        if c == '(' {
            out.push(Tok::LParen);
            i += 1;
            continue;
        }
        if c == ')' {
            out.push(Tok::RParen);
            i += 1;
            continue;
        }
        if c.is_ascii_digit() {
            let start = i;
            while i < chars.len() && chars[i].is_ascii_digit() {
                i += 1;
            }
            out.push(Tok::Num(chars[start..i].iter().collect()));
            continue;
        }
        if c.is_ascii_alphabetic() || c == '_' {
            let start = i;
            while i < chars.len()
                && (chars[i].is_ascii_alphanumeric() || chars[i] == '_' || chars[i] == '.')
            {
                i += 1;
            }
            out.push(Tok::Ident(chars[start..i].iter().collect()));
            continue;
        }
        let two: String = chars[i..(i + 2).min(chars.len())].iter().collect();
        let three: String = chars[i..(i + 3).min(chars.len())].iter().collect();
        if matches!(two.as_str(), "<=" | ">=" | "==" | "!=" | "->" | "&&" | "||") {
            out.push(Tok::Op(two));
            i += 2;
            continue;
        }
        if matches!(three.as_str(), "===") {
            out.push(Tok::Op(three));
            i += 3;
            continue;
        }
        if "≤≥≡≢→×∧∨¬<>+-*/%=!".contains(c) {
            out.push(Tok::Op(c.to_string()));
            i += 1;
            continue;
        }
        return Err(format!("unsupported token in contract expression: {c:?}"));
    }
    Ok(out)
}

struct Parser {
    tokens: Vec<Tok>,
    pos: usize,
}

impl Parser {
    fn new(tokens: Vec<Tok>) -> Self {
        Self { tokens, pos: 0 }
    }

    fn peek(&self) -> Option<&Tok> {
        self.tokens.get(self.pos)
    }

    fn next(&mut self) -> Option<Tok> {
        let tok = self.tokens.get(self.pos).cloned();
        if tok.is_some() {
            self.pos += 1;
        }
        tok
    }

    fn parse(&mut self) -> Result<Expr, String> {
        self.parse_implication()
    }

    fn is_op(&self, ops: &[&str]) -> bool {
        matches!(self.peek(), Some(Tok::Op(op)) if ops.contains(&op.as_str()))
    }

    fn parse_implication(&mut self) -> Result<Expr, String> {
        let left = self.parse_or()?;
        if self.is_op(&["→", "->"]) {
            let op = match self.next() {
                Some(Tok::Op(op)) => op,
                _ => unreachable!(),
            };
            let right = self.parse_implication()?;
            return Ok(Expr::Bin { op, left: Box::new(left), right: Box::new(right) });
        }
        Ok(left)
    }

    fn parse_or(&mut self) -> Result<Expr, String> {
        let mut left = self.parse_and()?;
        while self.is_op(&["∨", "||"]) {
            let op = match self.next() {
                Some(Tok::Op(op)) => op,
                _ => unreachable!(),
            };
            let right = self.parse_and()?;
            left = Expr::Bin { op, left: Box::new(left), right: Box::new(right) };
        }
        Ok(left)
    }

    fn parse_and(&mut self) -> Result<Expr, String> {
        let mut left = self.parse_comparison()?;
        while self.is_op(&["×", "∧", "&&"]) {
            let op = match self.next() {
                Some(Tok::Op(op)) => op,
                _ => unreachable!(),
            };
            let right = self.parse_comparison()?;
            left = Expr::Bin { op, left: Box::new(left), right: Box::new(right) };
        }
        Ok(left)
    }

    fn parse_comparison(&mut self) -> Result<Expr, String> {
        let mut left = self.parse_add()?;
        while self.is_op(&["≡", "≢", "≤", "≥", "<", ">", "=", "==", "!="]) {
            let op = match self.next() {
                Some(Tok::Op(op)) => op,
                _ => unreachable!(),
            };
            let right = self.parse_add()?;
            left = Expr::Bin { op, left: Box::new(left), right: Box::new(right) };
        }
        Ok(left)
    }

    fn parse_add(&mut self) -> Result<Expr, String> {
        let mut left = self.parse_mul()?;
        while self.is_op(&["+", "-"]) {
            let op = match self.next() {
                Some(Tok::Op(op)) => op,
                _ => unreachable!(),
            };
            let right = self.parse_mul()?;
            left = Expr::Bin { op, left: Box::new(left), right: Box::new(right) };
        }
        Ok(left)
    }

    fn parse_mul(&mut self) -> Result<Expr, String> {
        let mut left = self.parse_unary()?;
        while self.is_op(&["*", "/", "%"]) {
            let op = match self.next() {
                Some(Tok::Op(op)) => op,
                _ => unreachable!(),
            };
            let right = self.parse_unary()?;
            left = Expr::Bin { op, left: Box::new(left), right: Box::new(right) };
        }
        Ok(left)
    }

    fn parse_unary(&mut self) -> Result<Expr, String> {
        if self.is_op(&["¬", "!", "-"]) {
            let op = match self.next() {
                Some(Tok::Op(op)) => op,
                _ => unreachable!(),
            };
            let expr = self.parse_unary()?;
            return Ok(Expr::Unary { op, expr: Box::new(expr) });
        }
        self.parse_app()
    }

    fn parse_app(&mut self) -> Result<Expr, String> {
        let mut head = self.parse_primary()?;
        let mut args = Vec::new();
        while matches!(self.peek(), Some(Tok::Ident(_)) | Some(Tok::Num(_)) | Some(Tok::LParen)) {
            args.push(self.parse_primary()?);
        }
        if !args.is_empty() {
            head = Expr::App { head: Box::new(head), args };
        }
        Ok(head)
    }

    fn parse_primary(&mut self) -> Result<Expr, String> {
        match self.next() {
            Some(Tok::Num(n)) => Ok(Expr::Num(n)),
            Some(Tok::Ident(name)) => Ok(Expr::Ident(name)),
            Some(Tok::LParen) => {
                let expr = self.parse()?;
                match self.next() {
                    Some(Tok::RParen) => Ok(expr),
                    _ => Err("expected `)` in contract expression".into()),
                }
            }
            other => Err(format!("unexpected token in contract expression: {other:?}")),
        }
    }
}

fn parse_expr(text: &str) -> Result<Expr, String> {
    let tokens = lex(text)?;
    let mut parser = Parser::new(tokens);
    let expr = parser.parse()?;
    if parser.peek().is_some() {
        return Err(format!("trailing tokens in contract expression: {text}"));
    }
    Ok(expr)
}

fn flatten_app(expr: &Expr) -> Option<(String, Vec<Expr>)> {
    match expr {
        Expr::App { head, args } => {
            if let Expr::Ident(name) = head.as_ref() {
                Some((name.clone(), args.clone()))
            } else {
                None
            }
        }
        _ => None,
    }
}

fn translate_expr(
    expr: &Expr,
    env: &BTreeMap<String, String>,
    specs: &BTreeMap<String, SpecDef>,
    depth: usize,
) -> Result<String, String> {
    if depth > MAX_DEPTH {
        return Err("contract expression nesting is too deep (possible recursive spec)".into());
    }
    match expr {
        Expr::Num(n) => Ok(n.clone()),
        Expr::Ident(name) => {
            if let Some(value) = env.get(name) {
                return Ok(value.clone());
            }
            match name.as_str() {
                "true" => Ok("true".into()),
                "false" => Ok("false".into()),
                _ => Err(format!("unknown identifier in contract expression: {name}")),
            }
        }
        Expr::Unary { op, expr } => {
            let inner = translate_expr(expr, env, specs, depth + 1)?;
            match op.as_str() {
                "¬" | "!" => Ok(format!("(not {inner})")),
                "-" => Ok(format!("(- {inner})")),
                _ => Err(format!("unsupported unary operator: {op}")),
            }
        }
        Expr::Bin { op, left, right } => {
            let l = translate_expr(left, env, specs, depth + 1)?;
            let r = translate_expr(right, env, specs, depth + 1)?;
            let smt_op = match op.as_str() {
                "≡" | "=" | "==" => "=",
                "≢" | "!=" => "distinct",
                "≤" => "<=",
                "≥" => ">=",
                "<" => "<",
                ">" => ">",
                "+" => "+",
                "-" => "-",
                "*" => "*",
                "/" => "div",
                "%" => "mod",
                "×" | "∧" | "&&" => "and",
                "∨" | "||" => "or",
                "→" | "->" => "=>",
                other => return Err(format!("unsupported operator in contract expression: {other}")),
            };
            Ok(format!("({smt_op} {l} {r})"))
        }
        Expr::App { .. } => {
            let (name, args) = flatten_app(expr)
                .ok_or_else(|| "unsupported function application in contract expression".to_string())?;
            let translated: Vec<String> = args
                .iter()
                .map(|arg| translate_expr(arg, env, specs, depth + 1))
                .collect::<Result<_, _>>()?;
            if let Some(spec) = specs.get(&name).or_else(|| specs.get(name.strip_prefix("specs.").unwrap_or(&name))) {
                if spec.params.len() != translated.len() {
                    return Err(format!(
                        "spec function {name} expects {} argument(s), got {}",
                        spec.params.len(),
                        translated.len()
                    ));
                }
                let mut inner_env = env.clone();
                for (param, arg) in spec.params.iter().zip(translated.iter()) {
                    inner_env.insert(param.clone(), arg.clone());
                }
                return translate_expr(&spec.body, &inner_env, specs, depth + 1);
            }
            let builtin = match name.as_str() {
                "cond" if translated.len() == 3 => Some(format!("(ite {} {} {})", translated[0], translated[1], translated[2])),
                "ltb" if translated.len() == 2 => Some(format!("(< {} {})", translated[0], translated[1])),
                "leb" if translated.len() == 2 => Some(format!("(<= {} {})", translated[0], translated[1])),
                "eqb" if translated.len() == 2 => Some(format!("(= {} {})", translated[0], translated[1])),
                "gtb" if translated.len() == 2 => Some(format!("(> {} {})", translated[0], translated[1])),
                "geb" if translated.len() == 2 => Some(format!("(>= {} {})", translated[0], translated[1])),
                _ => None,
            };
            builtin.ok_or_else(|| format!("unknown function in contract expression: {name}"))
        }
    }
}

fn strip_comments(text: &str) -> String {
    let bytes = text.as_bytes();
    let mut out = bytes.to_vec();
    let mut i = 0usize;
    let mut depth = 0usize;
    while i < bytes.len() {
        if depth > 0 {
            if i + 1 < bytes.len() && bytes[i] == b'/' && bytes[i + 1] == b'*' {
                depth += 1;
                out[i] = b' ';
                out[i + 1] = b' ';
                i += 2;
                continue;
            }
            if i + 1 < bytes.len() && bytes[i] == b'*' && bytes[i + 1] == b'/' {
                depth -= 1;
                out[i] = b' ';
                out[i + 1] = b' ';
                i += 2;
                continue;
            }
            if bytes[i] != b'\n' {
                out[i] = b' ';
            }
            i += 1;
            continue;
        }
        if bytes[i] == b'"' {
            i += 1;
            while i < bytes.len() {
                if bytes[i] == b'\\' && i + 1 < bytes.len() {
                    i += 2;
                    continue;
                }
                if bytes[i] == b'"' {
                    i += 1;
                    break;
                }
                i += 1;
            }
            continue;
        }
        if i + 1 < bytes.len() && bytes[i] == b'/' && bytes[i + 1] == b'/' {
            while i < bytes.len() && bytes[i] != b'\n' {
                out[i] = b' ';
                i += 1;
            }
            continue;
        }
        if i + 1 < bytes.len() && bytes[i] == b'/' && bytes[i + 1] == b'*' {
            out[i] = b' ';
            out[i + 1] = b' ';
            i += 2;
            depth = 1;
            continue;
        }
        i += 1;
    }
    String::from_utf8(out).unwrap_or_else(|_| text.to_string())
}

fn extract_blocks(text: &str, keyword: &str) -> Vec<String> {
    let bytes = text.as_bytes();
    let mut out = Vec::new();
    let mut search = 0usize;
    while let Some(rel) = text[search..].find(keyword) {
        let i = search + rel;
        let mut j = i + keyword.len();
        while j < bytes.len() && bytes[j].is_ascii_whitespace() {
            j += 1;
        }
        if j < bytes.len() && bytes[j] == b'{' {
            let block_start = j + 1;
            let mut depth = 1i32;
            let mut k = block_start;
            while k < bytes.len() && depth > 0 {
                match bytes[k] {
                    b'{' => depth += 1,
                    b'}' => depth -= 1,
                    _ => {}
                }
                k += 1;
            }
            if depth == 0 {
                out.push(text[block_start..k - 1].trim().to_string());
                search = k;
                continue;
            }
        }
        search = i + keyword.len();
    }
    out
}

#[derive(Debug, Clone)]
struct Signature {
    name: String,
    params: Vec<(String, String)>,
    return_type: String,
}

fn skip_balanced_braces(text: &str, open: usize) -> Option<usize> {
    let bytes = text.as_bytes();
    if bytes.get(open) != Some(&b'{') {
        return None;
    }
    let mut depth = 0i32;
    let mut i = open;
    while i < bytes.len() {
        match bytes[i] {
            b'{' => depth += 1,
            b'}' => {
                depth -= 1;
                if depth == 0 {
                    return Some(i + 1);
                }
            }
            _ => {}
        }
        i += 1;
    }
    None
}

fn extract_function(source: &str, wanted: Option<&str>) -> Result<(Signature, String), String> {
    let mut search = 0usize;
    loop {
        let Some(rel) = source[search..].find("pub fn ") else {
            return Err(match wanted {
                Some(name) => format!("function `{name}` not found in src/lib.rt"),
                None => "no `pub fn` found in src/lib.rt".into(),
            });
        };
        let func_start = search + rel;
        let rest_start = func_start + "pub fn ".len();
        let rest = &source[rest_start..];
        let Some(paren) = rest.find('(') else {
            return Err("malformed function signature in src/lib.rt".into());
        };
        let name: String = rest[..paren].trim().split('<').next().unwrap_or("").trim().to_string();
        let Some(close) = rest[paren + 1..].find(')') else {
            return Err("malformed function parameters in src/lib.rt".into());
        };
        let inside = &rest[paren + 1..paren + 1 + close];
        let after_pos = rest_start + paren + 1 + close + 1;
        if let Some(selected) = wanted {
            if name != selected {
                search = after_pos;
                continue;
            }
        }
        let after = &source[after_pos..];
        let Some(arrow) = after.find("->") else {
            return Err("function signature has no return type".into());
        };
        let ret_tail = &after[arrow + 2..];
        let ret_trimmed = ret_tail.trim_start();
        let ret_start = after_pos + arrow + 2 + (ret_tail.len() - ret_trimmed.len());
        let ret_len = ret_trimmed
            .find(|c: char| c.is_whitespace() || c == '{')
            .unwrap_or(ret_trimmed.len());
        let return_type = ret_trimmed[..ret_len].to_string();
        let mut params = Vec::new();
        for piece in inside.split(',') {
            let piece = piece.trim();
            if piece.is_empty() {
                continue;
            }
            let Some((pname, ptype)) = piece.split_once(':') else {
                return Err(format!("unsupported parameter syntax: {piece}"));
            };
            params.push((pname.trim().to_string(), ptype.trim().to_string()));
        }
        let mut pos = ret_start + ret_len;
        let bytes = source.as_bytes();
        let body_open = loop {
            while pos < bytes.len() && bytes[pos].is_ascii_whitespace() {
                pos += 1;
            }
            if source[pos..].starts_with("//") {
                pos += source[pos..].find('\n').unwrap_or(bytes.len() - pos);
                continue;
            }
            let clause = ["requires", "ensures"]
                .iter()
                .find(|keyword| source[pos..].starts_with(**keyword));
            if let Some(keyword) = clause {
                pos += keyword.len();
                while pos < bytes.len() && bytes[pos].is_ascii_whitespace() {
                    pos += 1;
                }
                if let Some(next) = skip_balanced_braces(source, pos) {
                    pos = next;
                    continue;
                }
            }
            if bytes.get(pos) == Some(&b'{') {
                break pos;
            }
            if pos >= bytes.len() {
                return Err(format!("function `{name}` has no body in src/lib.rt"));
            }
            pos += 1;
        };
        let body_end = skip_balanced_braces(source, body_open)
            .ok_or_else(|| format!("unclosed body for function `{name}` in src/lib.rt"))?;
        let slice = source[func_start..body_end].to_string();
        return Ok((Signature { name, params, return_type }, slice));
    }
}

fn parse_specs(text: &str) -> Result<BTreeMap<String, SpecDef>, String> {
    let mut defs = BTreeMap::new();
    for line in text.lines() {
        let line = line.trim();
        if line.is_empty() || line.starts_with("from ") || line.starts_with("--") {
            continue;
        }
        let Some((lhs, rhs)) = line.split_once('=') else {
            continue;
        };
        let lhs = lhs.trim();
        if lhs.starts_with("abbrev") || lhs.contains(':') {
            continue;
        }
        let mut parts = lhs.split_whitespace();
        let Some(name) = parts.next() else { continue };
        let params: Vec<String> = parts.map(str::to_string).collect();
        let body = parse_expr(rhs.trim()).map_err(|e| format!("specs/Lib.antt `{name}`: {e}"))?;
        defs.insert(name.to_string(), SpecDef { params, body });
    }
    Ok(defs)
}

fn type_bounds(ty: &str) -> Result<(String, String), String> {
    let max = match ty {
        "u8" => u8::MAX as u128,
        "u16" => u16::MAX as u128,
        "u32" => u32::MAX as u128,
        "u64" => u64::MAX as u128,
        "u128" => u128::MAX,
        other => return Err(format!("unsupported integer type in audit: {other}")),
    };
    Ok(("0".to_string(), max.to_string()))
}

fn parse_values(output: &str, names: &[String]) -> BTreeMap<String, String> {
    let mut values = BTreeMap::new();
    let bytes = output.as_bytes();
    let mut i = output.find("((").map(|p| p + 1).unwrap_or(bytes.len());
    while i < bytes.len() {
        if bytes[i] == b'(' {
            let mut depth = 1i32;
            let start = i + 1;
            let mut j = start;
            while j < bytes.len() && depth > 0 {
                match bytes[j] {
                    b'(' => depth += 1,
                    b')' => depth -= 1,
                    _ => {}
                }
                j += 1;
            }
            if depth == 0 {
                let piece = output[start..j - 1].trim();
                if let Some((name, value)) = piece.split_once(char::is_whitespace) {
                    values.insert(name.trim().to_string(), value.trim().to_string());
                }
                i = j;
                continue;
            }
        }
        if bytes[i].is_ascii_whitespace() {
            i += 1;
            continue;
        }
        i += 1;
    }
    for name in names {
        values.entry(name.clone()).or_insert_with(|| "<unknown>".into());
    }
    values
}

fn run_solver(solver: &str, script: &str) -> Result<String, String> {
    let mut child = Command::new(solver)
        .args(["-smt2", "-in"])
        .stdin(Stdio::piped())
        .stdout(Stdio::piped())
        .stderr(Stdio::piped())
        .spawn()
        .map_err(|e| format!("cannot start SMT solver `{solver}`: {e}"))?;
    if let Some(mut stdin) = child.stdin.take() {
        stdin
            .write_all(script.as_bytes())
            .map_err(|e| format!("write to SMT solver: {e}"))?;
    }
    let output = child
        .wait_with_output()
        .map_err(|e| format!("wait for SMT solver: {e}"))?;
    let stdout = String::from_utf8_lossy(&output.stdout).to_string();
    let stderr = String::from_utf8_lossy(&output.stderr).to_string();
    if !output.status.success() {
        return Err(format!("SMT solver failed: {}", if stderr.trim().is_empty() { stdout.trim() } else { stderr.trim() }));
    }
    Ok(stdout)
}

fn first_solver_line(output: &str) -> String {
    output
        .lines()
        .map(str::trim)
        .find(|line| !line.is_empty())
        .unwrap_or("unknown")
        .to_string()
}

fn resolve_package(arg: &str) -> Result<PathBuf, String> {
    let direct = PathBuf::from(arg);
    if direct.is_dir() {
        return Ok(direct.canonicalize().map_err(|e| e.to_string())?);
    }
    let root = project_root();
    for candidate in [root.join("contracts").join(arg), root.join("rattle-libs").join(arg)] {
        if candidate.is_dir() {
            return Ok(candidate.canonicalize().map_err(|e| e.to_string())?);
        }
    }
    Err(format!("package directory not found: {arg}"))
}

fn package_target(package_dir: &Path) -> Option<String> {
    let raw = read_text(&package_dir.join("contract.json")).ok()?;
    let contract: Value = serde_json::from_str(&raw).ok()?;
    contract
        .pointer("/scope/symbol")
        .and_then(|v| v.as_str())
        .or_else(|| contract.get("symbol").and_then(|v| v.as_str()))
        .map(str::to_string)
}

fn audit_status(sat_status: &str, determinacy: &str, totality: &str) -> &'static str {
    match sat_status {
        "unsat" => "UNSATISFIABLE",
        "sat" if determinacy == "AMBIGUOUS" => "AMBIGUOUS",
        "sat" if totality == "INCOMPLETE" => "INCOMPLETE",
        "sat" if determinacy == "DETERMINISTIC" && totality == "TOTAL" => "DETERMINISTIC",
        _ => "UNKNOWN",
    }
}

pub fn audit_package(package_dir: &Path, wanted_function: Option<&str>, solver: &str, timeout_ms: u64) -> Result<Value, String> {
    let source_path = package_dir.join("src").join("lib.rt");
    let raw_source = read_text(&source_path).map_err(|e| format!("{}: {e}", source_path.display()))?;
    let source = strip_comments(&raw_source);
    let (signature, function_source) = extract_function(&source, wanted_function)?;
    let specs_path = package_dir.join("specs").join("Lib.antt");
    let specs = if specs_path.is_file() {
        parse_specs(&strip_comments(&read_text(&specs_path)?))?
    } else {
        BTreeMap::new()
    };
    let requires = extract_blocks(&function_source, "requires");
    let ensures = extract_blocks(&function_source, "ensures");
    if ensures.is_empty() {
        return Err(format!(
            "{}: no ensures clause found for function `{}`",
            package_dir.display(),
            signature.name
        ));
    }
    let mut declarations = Vec::new();
    let mut pre_parts = Vec::new();
    for (name, ty) in &signature.params {
        let (lo, hi) = type_bounds(ty)?;
        declarations.push(format!("(declare-const {name} Int)"));
        pre_parts.push(format!("(and (>= {name} {lo}) (<= {name} {hi}))"));
    }
    let (result_lo, result_hi) = type_bounds(&signature.return_type)?;
    let mut env = BTreeMap::new();
    for (name, _) in &signature.params {
        env.insert(name.clone(), name.clone());
    }
    for clause in &requires {
        let expr = parse_expr(clause)?;
        pre_parts.push(translate_expr(&expr, &env, &specs, 0)?);
    }
    let mut ensures_parts = Vec::new();
    for clause in &ensures {
        let expr = parse_expr(clause)?;
        ensures_parts.push(expr);
    }
    let mut result_env = env.clone();
    result_env.insert("result".to_string(), "result".to_string());
    let post = |result_name: &str| -> Result<String, String> {
        let mut local = result_env.clone();
        local.insert("result".to_string(), result_name.to_string());
        let translated: Vec<String> = ensures_parts
            .iter()
            .map(|expr| translate_expr(expr, &local, &specs, 0))
            .collect::<Result<_, _>>()?;
        Ok(format!("(and {})", translated.join(" ")))
    };
    let pre = if pre_parts.is_empty() { "true".to_string() } else { format!("(and {})", pre_parts.join(" ")) };
    let param_names: Vec<String> = signature.params.iter().map(|(name, _)| name.clone()).collect();
    let mut witness_names = param_names.clone();
    witness_names.push("result1".into());
    witness_names.push("result2".into());
    let header = |script: &mut String| {
        script.push_str(&format!("(set-option :timeout {timeout_ms})\n"));
        for decl in &declarations {
            script.push_str(decl);
            script.push('\n');
        }
    };

    // Satisfiability: is there at least one input with an allowed result?
    let mut sat_script = String::new();
    header(&mut sat_script);
    sat_script.push_str("(declare-const result Int)\n");
    sat_script.push_str(&format!("(assert {pre})\n"));
    sat_script.push_str(&format!("(assert (and (>= result {result_lo}) (<= result {result_hi})))\n"));
    sat_script.push_str(&format!("(assert {})\n(check-sat)\n", post("result")?));
    let sat_status = first_solver_line(&run_solver(solver, &sat_script)?);
    let satisfiable = match sat_status.as_str() {
        "sat" => Some(true),
        "unsat" => Some(false),
        _ => None,
    };
    let mut determinacy = "NOT_EVALUATED".to_string();
    let mut ambiguous: Option<bool> = None;
    let mut witness: Option<Value> = None;
    let mut totality = "NOT_EVALUATED".to_string();
    let mut complete: Option<bool> = None;
    let mut incompleteness_witness: Option<Value> = None;
    if sat_status == "sat" {
        let mut amb_script = String::new();
        header(&mut amb_script);
        amb_script.push_str("(declare-const result1 Int)\n(declare-const result2 Int)\n");
        amb_script.push_str(&format!("(assert {pre})\n"));
        amb_script.push_str(&format!("(assert (and (>= result1 {result_lo}) (<= result1 {result_hi})))\n"));
        amb_script.push_str(&format!("(assert (and (>= result2 {result_lo}) (<= result2 {result_hi})))\n"));
        amb_script.push_str(&format!("(assert {})\n", post("result1")?));
        amb_script.push_str(&format!("(assert {})\n", post("result2")?));
        amb_script.push_str("(assert (distinct result1 result2))\n(check-sat)\n");
        let amb_status = first_solver_line(&run_solver(solver, &amb_script)?);
        match amb_status.as_str() {
            "sat" => {
                determinacy = "AMBIGUOUS".to_string();
                ambiguous = Some(true);
                let mut value_script = amb_script.clone();
                value_script.push_str(&format!("(get-value ({}))\n", witness_names.join(" ")));
                let value_out = run_solver(solver, &value_script)?;
                let values = parse_values(&value_out, &witness_names);
                let mut inputs = Map::new();
                for name in &param_names {
                    inputs.insert(name.clone(), Value::String(values.get(name).cloned().unwrap_or_default()));
                }
                witness = Some(json!({
                    "inputs": Value::Object(inputs),
                    "results": [values.get("result1").cloned().unwrap_or_default(), values.get("result2").cloned().unwrap_or_default()],
                }));
            }
            "unsat" => {
                determinacy = "DETERMINISTIC".to_string();
                ambiguous = Some(false);
            }
            _ => {
                determinacy = "UNKNOWN".to_string();
                ambiguous = None;
            }
        }

        // Totality: for every allowed input, is there at least one allowed result?
        let mut total_script = String::new();
        header(&mut total_script);
        total_script.push_str(&format!("(assert {pre})\n"));
        total_script.push_str(&format!(
            "(assert (forall ((result Int)) (=> (and (>= result {result_lo}) (<= result {result_hi})) (not {}))))\n(check-sat)\n",
            post("result")?
        ));
        let total_status = first_solver_line(&run_solver(solver, &total_script)?);
        match total_status.as_str() {
            "unsat" => {
                totality = "TOTAL".to_string();
                complete = Some(true);
            }
            "sat" => {
                totality = "INCOMPLETE".to_string();
                complete = Some(false);
                let mut value_script = total_script.clone();
                value_script.push_str(&format!("(get-value ({}))\n", param_names.join(" ")));
                let value_out = run_solver(solver, &value_script)?;
                let values = parse_values(&value_out, &param_names);
                let mut inputs = Map::new();
                for name in &param_names {
                    inputs.insert(name.clone(), Value::String(values.get(name).cloned().unwrap_or_default()));
                }
                incompleteness_witness = Some(json!({"inputs": Value::Object(inputs)}));
            }
            _ => {
                totality = "UNKNOWN".to_string();
                complete = None;
            }
        }
    }
    let status = audit_status(&sat_status, &determinacy, &totality);
    Ok(build_report(
        package_dir,
        &signature,
        solver,
        timeout_ms,
        status,
        satisfiable,
        &determinacy,
        ambiguous,
        witness,
        &totality,
        complete,
        incompleteness_witness,
        &requires,
        &ensures,
        &specs,
    ))
}

#[allow(clippy::too_many_arguments)]
fn build_report(
    package_dir: &Path,
    signature: &Signature,
    solver: &str,
    timeout_ms: u64,
    status: &str,
    satisfiable: Option<bool>,
    determinacy: &str,
    ambiguous: Option<bool>,
    witness: Option<Value>,
    totality: &str,
    complete: Option<bool>,
    incompleteness_witness: Option<Value>,
    requires: &[String],
    ensures: &[String],
    specs: &BTreeMap<String, SpecDef>,
) -> Value {
    json!({
        "schema": "definitely-proved.audit.v1",
        "package": package_dir.file_name().and_then(|v| v.to_str()).unwrap_or("?"),
        "function": signature.name,
        "status": status,
        "satisfiable": satisfiable,
        "determinacy": determinacy,
        "ambiguous": ambiguous,
        "witness": witness,
        "totality": totality,
        "complete": complete,
        "incompleteness_witness": incompleteness_witness,
        "solver": solver,
        "timeout_ms": timeout_ms,
        "domain": {
            "params": signature.params.iter().map(|(n, t)| json!({"name": n, "type": t})).collect::<Vec<_>>(),
            "result_type": signature.return_type,
        },
        "requires": requires,
        "ensures": ensures,
        "spec_functions": specs.keys().cloned().collect::<Vec<_>>(),
        "limits": [
            "Clauses are extracted only from the selected `pub fn` (signature, requires/ensures, and body).",
            "Supported contract fragment: integer types u8..u128, arithmetic + - * / %, comparisons, boolean conjunction ×/∧/&&, disjunction ∨, implication →, cond, ltb/leb/eqb/gtb/geb, and non-recursive specs/Lib.antt definitions.",
            "SMT uses mathematical integers with explicit type bounds; division and modulo use SMT-LIB div/mod. Floating point, loops, quantifiers in source contracts, field projections, options/results and recursive specs are not supported.",
            "Satisfiable: at least one input has an allowed result. Determinacy: whether one input can have two results. Totality: whether every input satisfying requires has at least one result. UNSATISFIABLE means no allowed call exists; UNKNOWN covers solver timeouts or unknown answers.",
            "Audit checks determinacy and totality, not whether the specification matches the developer's intent.",
        ],
    })
}

fn render_human(report: &Value) -> String {
    let package = report["package"].as_str().unwrap_or("?");
    let function = report["function"].as_str().unwrap_or("?");
    let status = report["status"].as_str().unwrap_or("?");
    let mut out = format!("{package}::{function} — {status}\n");
    out.push_str(&format!("solver: {}\n", report["solver"].as_str().unwrap_or("?")));
    out.push_str(&format!("determinacy: {}\n", report["determinacy"].as_str().unwrap_or("?")));
    out.push_str(&format!("totality: {}\n", report["totality"].as_str().unwrap_or("?")));
    if let Some(witness) = report.get("witness").filter(|v| !v.is_null()) {
        if let Some(inputs) = witness["inputs"].as_object() {
            let rendered: Vec<String> = inputs.iter().map(|(k, v)| format!("{k}={}", v.as_str().unwrap_or("?"))).collect();
            out.push_str(&format!("inputs: {}\n", rendered.join(", ")));
        }
        if let Some(results) = witness["results"].as_array() {
            out.push_str(&format!(
                "results: {} and {}\n",
                results.first().and_then(|v| v.as_str()).unwrap_or("?"),
                results.get(1).and_then(|v| v.as_str()).unwrap_or("?")
            ));
        }
    }
    if let Some(witness) = report.get("incompleteness_witness").filter(|v| !v.is_null()) {
        if let Some(inputs) = witness["inputs"].as_object() {
            let rendered: Vec<String> = inputs.iter().map(|(k, v)| format!("{k}={}", v.as_str().unwrap_or("?"))).collect();
            out.push_str(&format!("incomplete inputs: {}\n", rendered.join(", ")));
        }
    }
    if status == "DETERMINISTIC" {
        out.push_str("no two different results satisfy the parsed contract and every allowed input has a result\n");
    } else if status == "AMBIGUOUS" {
        out.push_str("two different results satisfy the parsed contract for the same input\n");
    } else if status == "INCOMPLETE" {
        out.push_str("some allowed inputs have no result satisfying the parsed contract\n");
    } else if status == "UNSATISFIABLE" {
        out.push_str("no result satisfies the parsed contract\n");
    } else if status == "UNKNOWN" {
        out.push_str("solver returned unknown or timed out\n");
    }
    out
}

pub fn cmd_audit(args: &[String]) -> Result<(), String> {
    let (positional, flags, switches) = crate::parse_flags(args);
    let target = positional.first().ok_or_else(|| {
        "usage: dp audit <package-dir> [--solver PATH] [--function NAME] [--timeout-ms N] [--out FILE] [--json]".to_string()
    })?;
    let package_dir = resolve_package(target)?;
    let wanted = flags
        .get("function")
        .cloned()
        .or_else(|| package_target(&package_dir));
    let solver = flags
        .get("solver")
        .cloned()
        .or_else(|| std::env::var("DP_SOLVER").ok().filter(|v| !v.is_empty()))
        .or_else(|| std::env::var("Z3").ok().filter(|v| !v.is_empty()))
        .unwrap_or_else(|| "z3".to_string());
    let timeout_ms = flags
        .get("timeout-ms")
        .and_then(|v| v.parse::<u64>().ok())
        .unwrap_or(10_000);
    let report = audit_package(&package_dir, wanted.as_deref(), &solver, timeout_ms)?;
    if let Some(out) = flags.get("out") {
        write_text(Path::new(out), &(serde_json::to_string_pretty(&report).map_err(|e| e.to_string())? + "\n"))?;
    }
    if switches.iter().any(|s| s == "--json") {
        println!("{}", serde_json::to_string_pretty(&report).map_err(|e| e.to_string())?);
    } else {
        print!("{}", render_human(&report));
    }
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn parses_clamp_signature_spec_and_blocks_with_unicode() {
        let source = "#[total]\npub fn clamp(low: u32, value: u32, high: u32) -> u32\n    requires { low ≤ high }\n    ensures { result ≡ specs.clamp low value high }\n{\n    value\n}\n";
        let (sig, scoped) = extract_function(source, Some("clamp")).unwrap();
        assert_eq!(sig.params.len(), 3);
        assert_eq!(sig.return_type, "u32");
        assert_eq!(extract_blocks(&scoped, "requires"), vec!["low ≤ high"]);
        assert_eq!(extract_blocks(&scoped, "ensures"), vec!["result ≡ specs.clamp low value high"]);
        let specs = parse_specs("abbrev pub clamp : ℕ → ℕ → ℕ → ℕ\nclamp low value high = cond (ltb value low) low (cond (ltb high value) high value)\n").unwrap();
        let expr = parse_expr("result ≡ specs.clamp low value high").unwrap();
        let mut env = BTreeMap::new();
        env.insert("result".into(), "result".into());
        env.insert("low".into(), "low".into());
        env.insert("value".into(), "value".into());
        env.insert("high".into(), "high".into());
        let smt = translate_expr(&expr, &env, &specs, 0).unwrap();
        assert!(smt.contains("(= result (ite (< value low) low"));
        assert!(smt.contains("(ite (< high value) high value)"));
    }

    #[test]
    fn translates_discount_arithmetic_and_parses_values() {
        let specs = parse_specs("abbrev pub discount_exact : ℕ → ℕ → ℕ\ndiscount_exact price percent = price - price * percent / 100\n").unwrap();
        let expr = parse_expr("result ≡ specs.discount_exact price percent").unwrap();
        let mut env = BTreeMap::new();
        for name in ["result", "price", "percent"] {
            env.insert(name.into(), name.into());
        }
        let smt = translate_expr(&expr, &env, &specs, 0).unwrap();
        assert!(smt.contains("(div (* price percent) 100)"));
        let values = parse_values("sat\n((low 0) (value 0) (high 1) (result1 0) (result2 1))\n", &["low".into(), "value".into(), "high".into(), "result1".into(), "result2".into()]);
        assert_eq!(values["low"], "0");
        assert_eq!(values["result2"], "1");
    }
}

#[cfg(test)]
mod scope_tests {
    use super::*;

    #[test]
    fn clauses_are_scoped_to_selected_function() {
        let source = "pub fn f(x: u32) -> u32\n    ensures { result ≤ x }\n{ x }\n\npub fn g(x: u32) -> u32\n    ensures { result ≡ x }\n{ x }\n";
        let (f_sig, f_source) = extract_function(source, Some("f")).unwrap();
        assert_eq!(f_sig.name, "f");
        assert_eq!(extract_blocks(&f_source, "ensures"), vec!["result ≤ x"]);
        let (g_sig, g_source) = extract_function(source, Some("g")).unwrap();
        assert_eq!(g_sig.name, "g");
        assert_eq!(extract_blocks(&g_source, "ensures"), vec!["result ≡ x"]);
    }
}


#[cfg(test)]
mod safety_tests {
    use super::*;

    #[test]
    fn commented_clauses_are_ignored() {
        let source = "pub fn f(x: u32) -> u32\n    ensures { result ≤ x }\n    // ensures { result ≡ x }\n    /* requires { x > 0 } */\n{\n    x\n}\n";
        let cleaned = strip_comments(source);
        let (_, scoped) = extract_function(&cleaned, Some("f")).unwrap();
        assert_eq!(extract_blocks(&scoped, "ensures"), vec!["result ≤ x"]);
        assert!(extract_blocks(&scoped, "requires").is_empty());
    }

    #[test]
    fn positive_status_requires_explicit_solver_confirmation() {
        assert_eq!(audit_status("sat", "DETERMINISTIC", "TOTAL"), "DETERMINISTIC");
        assert_eq!(audit_status("sat", "DETERMINISTIC", "INCOMPLETE"), "INCOMPLETE");
        assert_eq!(audit_status("sat", "AMBIGUOUS", "TOTAL"), "AMBIGUOUS");
        assert_eq!(audit_status("unsat", "NOT_EVALUATED", "NOT_EVALUATED"), "UNSATISFIABLE");
        assert_eq!(audit_status("garbage", "DETERMINISTIC", "TOTAL"), "UNKNOWN");
        assert_eq!(audit_status("sat", "DETERMINISTIC", "UNKNOWN"), "UNKNOWN");
        assert_eq!(audit_status("unknown", "NOT_EVALUATED", "NOT_EVALUATED"), "UNKNOWN");
    }
}

use std::collections::HashMap;

#[derive(Debug, Clone, PartialEq)]
pub enum Token {
    Ident(String),
    Number(u64),
    Punct(String),
    Literal(String),
}

impl Token {
    pub fn text(&self) -> String {
        match self {
            Token::Ident(s) => s.clone(),
            Token::Number(n) => n.to_string(),
            Token::Punct(s) => s.clone(),
            Token::Literal(s) => s.clone(),
        }
    }
}

pub fn tokenize_rust(src: &str) -> Result<Vec<Token>, String> {
    let bytes = src.as_bytes();
    let mut tokens = Vec::new();
    let mut i = 0;
    while i < bytes.len() {
        let c = bytes[i] as char;
        if c.is_whitespace() {
            i += 1;
            continue;
        }
        if src[i..].starts_with("//") {
            while i < bytes.len() && bytes[i] != b'\n' {
                i += 1;
            }
            continue;
        }
        if src[i..].starts_with("/*") {
            match src[i + 2..].find("*/") {
                Some(end) => i += 2 + end + 2,
                None => return Err("Unterminated block comment".into()),
            }
            continue;
        }
        if c == '"' || c == '\'' {
            let quote = bytes[i];
            let mut j = i + 1;
            while j < bytes.len() && bytes[j] != quote {
                if bytes[j] == b'\\' {
                    j += 1;
                }
                j += 1;
            }
            if j >= bytes.len() {
                return Err("Unterminated literal".into());
            }
            tokens.push(Token::Literal(src[i..=j].to_string()));
            i = j + 1;
            continue;
        }
        if c.is_ascii_alphabetic() || c == '_' {
            let mut j = i + 1;
            while j < bytes.len() && ((bytes[j] as char).is_ascii_alphanumeric() || bytes[j] == b'_') {
                j += 1;
            }
            tokens.push(Token::Ident(src[i..j].to_string()));
            i = j;
            continue;
        }
        if c.is_ascii_digit() {
            let mut j = i + 1;
            while j < bytes.len() && ((bytes[j] as char).is_ascii_digit() || bytes[j] == b'_') {
                j += 1;
            }
            let raw = src[i..j].replace('_', "");
            let number: u64 = raw.parse().map_err(|_| format!("Invalid number literal {raw}"))?;
            tokens.push(Token::Number(number));
            i = j;
            continue;
        }
        if i + 1 < bytes.len() {
            let two = &src[i..i + 2];
            if ["<=", ">=", "==", "!=", "&&", "||", "->", "::"].contains(&two) {
                tokens.push(Token::Punct(two.to_string()));
                i += 2;
                continue;
            }
        }
        if "(){}<>,;:+-*/%[]&!|.#=@$?^~".contains(c) {
            tokens.push(Token::Punct(c.to_string()));
            i += 1;
            continue;
        }
        return Err(format!("Unsupported character in Rust source: {c:?}"));
    }
    Ok(tokens)
}

#[derive(Debug, Clone)]
pub enum Operand {
    Ident(String),
    Number(u64),
}

#[derive(Debug, Clone)]
pub struct Condition {
    pub left: Operand,
    pub op: String,
    pub right: Operand,
}

#[derive(Debug, Clone)]
pub enum Expr {
    Ident(String),
    Number(u64),
    Bool(bool),
    If {
        cond: Condition,
        then: Box<Expr>,
        otherwise: Option<Box<Expr>>,
    },
    IfExpr {
        cond: Box<Expr>,
        then: Box<Expr>,
        otherwise: Option<Box<Expr>>,
    },
    Binary {
        op: String,
        left: Box<Expr>,
        right: Box<Expr>,
    },
    Unary {
        op: String,
        expr: Box<Expr>,
    },
    OptionSome(Box<Expr>),
    OptionNone,
    ResultOk(Box<Expr>),
    ResultErr(Box<Expr>),
    MatchOption {
        scrutinee: Box<Expr>,
        some_var: String,
        some_body: Box<Expr>,
        none_body: Box<Expr>,
    },
    MatchResult {
        scrutinee: Box<Expr>,
        ok_var: String,
        ok_body: Box<Expr>,
        err_var: String,
        err_body: Box<Expr>,
    },
}

#[derive(Debug, Clone)]
pub struct FunctionAst {
    pub name: String,
    pub generics: Vec<String>,
    pub params: Vec<(String, String)>,
    pub return_type: String,
    pub body: Expr,
    pub ignored_debug_assert: bool,
}

struct Parser {
    tokens: Vec<Token>,
    pos: usize,
}

fn is_numeric_type(ty: &str) -> bool {
    ["u8", "u16", "u32", "u64"].contains(&ty)
}

fn is_simple_type(ty: &str) -> bool {
    is_numeric_type(ty) || ty == "bool"
}

impl Parser {
    fn peek(&self) -> Option<&Token> {
        self.tokens.get(self.pos)
    }
    fn peek_text(&self, text: &str) -> bool {
        self.peek().map(|t| t.text() == text).unwrap_or(false)
    }
    fn next(&mut self) -> Option<Token> {
        let t = self.tokens.get(self.pos).cloned();
        if t.is_some() {
            self.pos += 1;
        }
        t
    }
    fn expect(&mut self, text: &str) -> Result<(), String> {
        let t = self.next();
        match t {
            Some(token) if token.text() == text => Ok(()),
            Some(token) => Err(format!("Expected '{text}' but found {:?}", token.text())),
            None => Err(format!("Expected '{text}' but found end of file")),
        }
    }
    fn eat(&mut self, text: &str) -> bool {
        if self.peek_text(text) {
            self.pos += 1;
            true
        } else {
            false
        }
    }
    fn expect_ident(&mut self) -> Result<String, String> {
        match self.next() {
            Some(Token::Ident(name)) => Ok(name),
            Some(other) => Err(format!("Expected identifier but found {:?}", other.text())),
            None => Err("Expected identifier".into()),
        }
    }
    fn parse_type(&mut self) -> Result<String, String> {
        let mut base = self.expect_ident()?;
        while self.peek_text("::") {
            self.next();
            base.push_str("::");
            base.push_str(&self.expect_ident()?);
        }
        if self.peek_text("<") {
            self.next();
            let mut args = Vec::new();
            while !self.peek_text(">") {
                args.push(self.parse_type()?);
                if !self.eat(",") {
                    break;
                }
            }
            self.expect(">")?;
            return Ok(format!("{base}<{}>", args.join(",")));
        }
        Ok(base)
    }
    fn skip_debug_assert(&mut self, ignored: &mut bool) -> Result<bool, String> {
        if !self.peek_text("debug_assert") {
            return Ok(false);
        }
        self.next();
        self.expect("!")?;
        self.expect("(")?;
        let mut depth = 1i32;
        while depth > 0 {
            let token = self.next().ok_or_else(|| "Unterminated debug_assert".to_string())?;
            match token.text().as_str() {
                "(" => depth += 1,
                ")" => depth -= 1,
                _ => {}
            }
        }
        if self.peek_text(";") {
            self.next();
        }
        *ignored = true;
        Ok(true)
    }
    fn binary_precedence(op: &str) -> Option<u8> {
        match op {
            "||" => Some(1),
            "&&" => Some(2),
            "==" | "!=" | "<" | "<=" | ">" | ">=" => Some(3),
            "+" | "-" => Some(4),
            "*" | "/" | "%" => Some(5),
            _ => None,
        }
    }
    fn parse_expr(&mut self) -> Result<Expr, String> {
        self.parse_binary(0)
    }
    fn parse_binary(&mut self, min_prec: u8) -> Result<Expr, String> {
        let mut left = self.parse_unary()?;
        loop {
            let op = match self.peek() {
                Some(Token::Punct(op)) => op.clone(),
                _ => break,
            };
            let Some(prec) = Self::binary_precedence(&op) else {
                break;
            };
            if prec < min_prec {
                break;
            }
            self.next();
            let right = self.parse_binary(prec + 1)?;
            left = Expr::Binary {
                op,
                left: Box::new(left),
                right: Box::new(right),
            };
        }
        Ok(left)
    }
    fn parse_unary(&mut self) -> Result<Expr, String> {
        if self.eat("!") {
            let expr = self.parse_unary()?;
            return Ok(Expr::Unary { op: "!".into(), expr: Box::new(expr) });
        }
        if self.eat("-") {
            let expr = self.parse_unary()?;
            return Ok(Expr::Unary { op: "-".into(), expr: Box::new(expr) });
        }
        self.parse_postfix()
    }
    fn parse_postfix(&mut self) -> Result<Expr, String> {
        let mut expr = self.parse_primary()?;
        while self.eat(".") {
            let method = self.expect_ident()?;
            self.expect("(")?;
            let mut args = Vec::new();
            while !self.peek_text(")") {
                args.push(self.parse_expr()?);
                if !self.eat(",") {
                    break;
                }
            }
            self.expect(")")?;
            if method == "is_multiple_of" && args.len() == 1 {
                let modulo = Expr::Binary {
                    op: "%".into(),
                    left: Box::new(expr),
                    right: Box::new(args.remove(0)),
                };
                expr = Expr::Binary {
                    op: "==".into(),
                    left: Box::new(modulo),
                    right: Box::new(Expr::Number(0)),
                };
            } else {
                return Err(format!("Unsupported method call .{method}()"));
            }
        }
        Ok(expr)
    }
    fn parse_call_args(&mut self) -> Result<Vec<Expr>, String> {
        self.expect("(")?;
        let mut args = Vec::new();
        while !self.peek_text(")") {
            args.push(self.parse_expr()?);
            if !self.eat(",") {
                break;
            }
        }
        self.expect(")")?;
        Ok(args)
    }
    fn parse_if(&mut self) -> Result<Expr, String> {
        self.expect("if")?;
        let cond = self.parse_expr()?;
        self.expect("{")?;
        let then = Box::new(self.parse_block_value()?);
        self.expect("}")?;
        let mut otherwise = None;
        if self.eat("else") {
            if self.peek_text("if") {
                otherwise = Some(Box::new(self.parse_if()?));
            } else {
                self.expect("{")?;
                otherwise = Some(Box::new(self.parse_block_value()?));
                self.expect("}")?;
            }
        }
        if let Some(simple) = simple_condition(&cond) {
            return Ok(Expr::If { cond: simple, then, otherwise });
        }
        Ok(Expr::IfExpr { cond: Box::new(cond), then, otherwise })
    }
    fn parse_match(&mut self) -> Result<Expr, String> {
        self.expect("match")?;
        let scrutinee = Box::new(self.parse_expr()?);
        self.expect("{")?;
        let mut some_arm: Option<(String, Expr)> = None;
        let mut none_arm: Option<Expr> = None;
        let mut ok_arm: Option<(String, Expr)> = None;
        let mut err_arm: Option<(String, Expr)> = None;
        while !self.peek_text("}") {
            if self.peek_text("Some") || self.peek_text("Ok") || self.peek_text("Err") {
                let ctor = self.expect_ident()?;
                self.expect("(")?;
                let var = self.expect_ident()?;
                self.expect(")")?;
                self.expect("=>")?;
                let body = self.parse_expr()?;
                match ctor.as_str() {
                    "Some" => some_arm = Some((var, body)),
                    "Ok" => ok_arm = Some((var, body)),
                    "Err" => err_arm = Some((var, body)),
                    _ => unreachable!(),
                }
            } else if self.eat("None") {
                self.expect("=>")?;
                none_arm = Some(self.parse_expr()?);
            } else {
                return Err("Unsupported match pattern".into());
            }
            self.eat(",");
        }
        self.expect("}")?;
        if let (Some((some_var, some_body)), Some(none_body)) = (some_arm, none_arm) {
            return Ok(Expr::MatchOption {
                scrutinee,
                some_var,
                some_body: Box::new(some_body),
                none_body: Box::new(none_body),
            });
        }
        if let (Some((ok_var, ok_body)), Some((err_var, err_body))) = (ok_arm, err_arm) {
            return Ok(Expr::MatchResult {
                scrutinee,
                ok_var,
                ok_body: Box::new(ok_body),
                err_var,
                err_body: Box::new(err_body),
            });
        }
        Err("match must have exhaustive arms".into())
    }
    fn parse_primary(&mut self) -> Result<Expr, String> {
        match self.next() {
            Some(Token::Number(n)) => {
                if let Some(Token::Ident(suffix)) = self.peek() {
                    if ["u8", "u16", "u32", "u64", "i8", "i16", "i32", "i64", "usize"].contains(&suffix.as_str()) {
                        self.next();
                    }
                }
                Ok(Expr::Number(n))
            }
            Some(Token::Ident(name)) => {
                if name == "true" {
                    return Ok(Expr::Bool(true));
                }
                if name == "false" {
                    return Ok(Expr::Bool(false));
                }
                if name == "if" {
                    self.pos -= 1;
                    return self.parse_if();
                }
                if name == "match" {
                    self.pos -= 1;
                    return self.parse_match();
                }
                if name == "Some" && self.peek_text("(") {
                    let mut args = self.parse_call_args()?;
                    if args.len() != 1 {
                        return Err("Some expects one argument".into());
                    }
                    return Ok(Expr::OptionSome(Box::new(args.remove(0))));
                }
                if name == "None" && !self.peek_text("(") {
                    return Ok(Expr::OptionNone);
                }
                if name == "Ok" && self.peek_text("(") {
                    let mut args = self.parse_call_args()?;
                    if args.len() != 1 {
                        return Err("Ok expects one argument".into());
                    }
                    return Ok(Expr::ResultOk(Box::new(args.remove(0))));
                }
                if name == "Err" && self.peek_text("(") {
                    let mut args = self.parse_call_args()?;
                    if args.len() != 1 {
                        return Err("Err expects one argument".into());
                    }
                    return Ok(Expr::ResultErr(Box::new(args.remove(0))));
                }
                if self.peek_text("(") {
                    return Err(format!("Unsupported function call {name}()"));
                }
                Ok(Expr::Ident(name))
            }
            Some(Token::Punct(p)) if p == "(" => {
                let expr = self.parse_expr()?;
                self.expect(")")?;
                Ok(expr)
            }
            Some(other) => Err(format!("Unsupported expression token {:?}", other.text())),
            None => Err("Unexpected end of function body".into()),
        }
    }
    fn parse_block_value(&mut self) -> Result<Expr, String> {
        let mut ignored = false;
        while self.skip_debug_assert(&mut ignored)? {}
        let value = self.parse_expr()?;
        if self.peek_text(";") {
            self.next();
        }
        if !self.peek_text("}") {
            return Err("Only a single expression is supported in a block".into());
        }
        Ok(value)
    }
}

fn simple_condition(expr: &Expr) -> Option<Condition> {
    if let Expr::Binary { op, left, right } = expr {
        if !["<", "<=", ">", ">=", "==", "!="].contains(&op.as_str()) {
            return None;
        }
        let to_operand = |e: &Expr| match e {
            Expr::Ident(name) => Some(Operand::Ident(name.clone())),
            Expr::Number(n) => Some(Operand::Number(*n)),
            _ => None,
        };
        return Some(Condition {
            left: to_operand(left)?,
            op: op.clone(),
            right: to_operand(right)?,
        });
    }
    None
}

pub fn parse_function(src: &str, symbol: &str) -> Result<FunctionAst, String> {
    let tokens = tokenize_rust(src)?;
    let mut parser = Parser { tokens, pos: 0 };
    let mut found = false;
    while parser.pos < parser.tokens.len() {
        if parser.peek_text("pub") {
            let start = parser.pos;
            let mut pos = start + 1;
            while pos < parser.tokens.len()
                && ["const", "async", "unsafe", "extern"].contains(&parser.tokens[pos].text().as_str())
            {
                pos += 1;
            }
            if pos + 1 < parser.tokens.len()
                && parser.tokens[pos].text() == "fn"
                && parser.tokens[pos + 1].text() == symbol
            {
                parser.pos = pos + 2;
                found = true;
                break;
            }
        }
        parser.pos += 1;
    }
    if !found {
        return Err(format!("Function not found: {symbol}"));
    }
    let mut generics = Vec::new();
    if parser.peek_text("<") {
        parser.next();
        while !parser.peek_text(">") && parser.peek().is_some() {
            generics.push(parser.expect_ident()?);
            if parser.peek_text(":") {
                parser.next();
                let mut depth = 0i32;
                while parser.peek().is_some() {
                    if depth == 0 && (parser.peek_text(",") || parser.peek_text(">")) {
                        break;
                    }
                    let text = parser.peek().unwrap().text();
                    if text == "<" {
                        depth += 1;
                    } else if text == ">" {
                        depth -= 1;
                    }
                    parser.next();
                }
            }
            if parser.peek_text(",") {
                parser.next();
            }
        }
        parser.expect(">")?;
    }
    parser.expect("(")?;
    let mut params = Vec::new();
    while !parser.peek_text(")") {
        let name = parser.expect_ident()?;
        parser.expect(":")?;
        let ty = parser.parse_type()?;
        params.push((name, ty));
        if parser.peek_text(",") {
            parser.next();
        }
    }
    parser.expect(")")?;
    parser.expect("->")?;
    let return_type = parser.parse_type()?;
    if parser.peek_text("where") {
        while parser.peek().is_some() && !parser.peek_text("{") {
            parser.next();
        }
    }
    parser.expect("{")?;
    let mut exprs: Vec<Expr> = Vec::new();
    let mut ignored_debug_assert = false;
    while !parser.peek_text("}") {
        if parser.peek_text(";") {
            parser.next();
            continue;
        }
        if parser.skip_debug_assert(&mut ignored_debug_assert)? {
            continue;
        }
        let value = parser.parse_expr()?;
        if parser.peek_text(";") {
            parser.next();
            continue;
        }
        exprs.push(value);
        if !parser.peek_text("}") {
            return Err("Unsupported statement in function body".into());
        }
    }
    parser.expect("}")?;
    if exprs.len() != 1 {
        return Err("Expected a single return expression".into());
    }
    Ok(FunctionAst {
        name: symbol.to_string(),
        generics,
        params,
        return_type,
        body: exprs.remove(0),
        ignored_debug_assert,
    })
}

pub fn validate_expr(expr: &Expr, names: &[String]) -> Result<(), String> {
    match expr {
        Expr::Ident(name) => {
            if names.contains(name) {
                Ok(())
            } else {
                Err(format!("Unknown identifier: {name}"))
            }
        }
        Expr::Number(_) | Expr::Bool(_) | Expr::OptionNone => Ok(()),
        Expr::If { cond, then, otherwise } => {
            for operand in [&cond.left, &cond.right] {
                if let Operand::Ident(name) = operand {
                    if !names.contains(name) {
                        return Err(format!("Unknown identifier: {name}"));
                    }
                }
            }
            validate_expr(then, names)?;
            if let Some(otherwise) = otherwise {
                validate_expr(otherwise, names)?;
            }
            Ok(())
        }
        Expr::IfExpr { cond, then, otherwise } => {
            validate_expr(cond, names)?;
            validate_expr(then, names)?;
            if let Some(otherwise) = otherwise {
                validate_expr(otherwise, names)?;
            }
            Ok(())
        }
        Expr::Binary { left, right, .. } => {
            validate_expr(left, names)?;
            validate_expr(right, names)
        }
        Expr::Unary { expr, .. } => validate_expr(expr, names),
        Expr::OptionSome(expr) | Expr::ResultOk(expr) | Expr::ResultErr(expr) => {
            validate_expr(expr, names)
        }
        Expr::MatchOption { scrutinee, some_var, some_body, none_body } => {
            validate_expr(scrutinee, names)?;
            let mut extended = names.to_vec();
            extended.push(some_var.clone());
            validate_expr(some_body, &extended)?;
            validate_expr(none_body, names)
        }
        Expr::MatchResult { scrutinee, ok_var, ok_body, err_var, err_body } => {
            validate_expr(scrutinee, names)?;
            let mut ok_names = names.to_vec();
            ok_names.push(ok_var.clone());
            validate_expr(ok_body, &ok_names)?;
            let mut err_names = names.to_vec();
            err_names.push(err_var.clone());
            validate_expr(err_body, &err_names)
        }
    }
}

fn render_operand(op: &Operand) -> String {
    match op {
        Operand::Ident(name) => name.clone(),
        Operand::Number(n) => n.to_string(),
    }
}

fn expr_precedence(expr: &Expr) -> u8 {
    match expr {
        Expr::Binary { op, .. } => match op.as_str() {
            "||" => 1,
            "&&" => 2,
            "==" | "!=" | "<" | "<=" | ">" | ">=" => 3,
            "+" | "-" => 4,
            "*" | "/" | "%" => 5,
            _ => 0,
        },
        Expr::Unary { .. } => 6,
        _ => 7,
    }
}

pub fn render_inline(expr: &Expr) -> String {
    match expr {
        Expr::Ident(name) => name.clone(),
        Expr::Number(n) => n.to_string(),
        Expr::Bool(b) => b.to_string(),
        Expr::Binary { op, left, right } => {
            let prec = expr_precedence(expr);
            let sides = [left.as_ref(), right.as_ref()];
            let mut parts = Vec::new();
            for side in sides {
                let rendered = render_inline(side);
                if expr_precedence(side) < prec {
                    parts.push(format!("({rendered})"));
                } else {
                    parts.push(rendered);
                }
            }
            format!("{} {} {}", parts[0], op, parts[1])
        }
        Expr::Unary { op, expr } => {
            let inner = render_inline(expr);
            if expr_precedence(expr) < 6 {
                format!("{op}({inner})")
            } else {
                format!("{op}{inner}")
            }
        }
        Expr::OptionSome(inner) => format!("Some({})", render_inline(inner)),
        Expr::OptionNone => "None".into(),
        Expr::ResultOk(inner) => format!("Ok({})", render_inline(inner)),
        Expr::ResultErr(inner) => format!("Err({})", render_inline(inner)),
        Expr::If { cond, then, otherwise } => {
            let tail = match otherwise {
                Some(other) => match other.as_ref() {
                    Expr::If { .. } | Expr::IfExpr { .. } => format!(" else {}", render_inline(other)),
                    _ => format!(" else {{ {} }}", render_inline(other)),
                },
                None => String::new(),
            };
            format!(
                "if {} {} {} {{ {} }}{}",
                render_operand(&cond.left),
                cond.op,
                render_operand(&cond.right),
                render_inline(then),
                tail
            )
        }
        Expr::IfExpr { cond, then, otherwise } => {
            let tail = match otherwise {
                Some(other) => match other.as_ref() {
                    Expr::If { .. } | Expr::IfExpr { .. } => format!(" else {}", render_inline(other)),
                    _ => format!(" else {{ {} }}", render_inline(other)),
                },
                None => String::new(),
            };
            format!("if {} {{ {} }}{}", render_inline(cond), render_inline(then), tail)
        }
        Expr::MatchOption { scrutinee, some_var, some_body, none_body } => format!(
            "match {} {{ Some({some_var}) => {} | None => {} }}",
            render_inline(scrutinee),
            render_inline(some_body),
            render_inline(none_body)
        ),
        Expr::MatchResult { scrutinee, ok_var, ok_body, err_var, err_body } => format!(
            "match {} {{ Ok({ok_var}) => {} | Err({err_var}) => {} }}",
            render_inline(scrutinee),
            render_inline(ok_body),
            render_inline(err_body)
        ),
    }
}

pub fn render_expr(expr: &Expr, depth: usize) -> String {
    let pad = "    ".repeat(depth);
    match expr {
        Expr::Ident(name) => format!("{pad}{name}"),
        Expr::Number(n) => format!("{pad}{n}"),
        Expr::Bool(b) => format!("{pad}{b}"),
        Expr::If { cond, then, otherwise } => {
            let mut out = format!(
                "{pad}if {} {} {} {{\n{}\n{pad}}}",
                render_operand(&cond.left),
                cond.op,
                render_operand(&cond.right),
                render_expr(then, depth + 1)
            );
            match otherwise {
                Some(other) if matches!(other.as_ref(), Expr::If { .. }) => {
                    let nested = render_expr(other, depth);
                    out.push_str(" else ");
                    out.push_str(nested.trim_start());
                }
                Some(other) => {
                    out.push_str(&format!(" else {{\n{}\n{pad}}}", render_expr(other, depth + 1)));
                }
                None => {}
            }
            out
        }
        Expr::IfExpr { cond, then, otherwise } => {
            let mut out = format!(
                "{pad}if {} {{\n{}\n{pad}}}",
                render_inline(cond),
                render_expr(then, depth + 1)
            );
            match otherwise {
                Some(other) if matches!(other.as_ref(), Expr::IfExpr { .. } | Expr::If { .. }) => {
                    let nested = render_expr(other, depth);
                    out.push_str(" else ");
                    out.push_str(nested.trim_start());
                }
                Some(other) => {
                    out.push_str(&format!(" else {{\n{}\n{pad}}}", render_expr(other, depth + 1)));
                }
                None => {}
            }
            out
        }
        Expr::Binary { .. } | Expr::Unary { .. } | Expr::OptionSome(_) | Expr::OptionNone
        | Expr::ResultOk(_) | Expr::ResultErr(_) => format!("{pad}{}", render_inline(expr)),
        Expr::MatchOption { scrutinee, some_var, some_body, none_body } => format!(
            "{pad}match {} {{\n{pad}    Some({some_var}) => {},\n{pad}    None => {},\n{pad}}}",
            render_inline(scrutinee),
            render_inline(some_body),
            render_inline(none_body)
        ),
        Expr::MatchResult { scrutinee, ok_var, ok_body, err_var, err_body } => format!(
            "{pad}match {} {{\n{pad}    Ok({ok_var}) => {},\n{pad}    Err({err_var}) => {},\n{pad}}}",
            render_inline(scrutinee),
            render_inline(ok_body),
            render_inline(err_body)
        ),
    }
}

fn resolve_type(ty: &str, inst: Option<&serde_json::Map<String, serde_json::Value>>) -> Result<String, String> {
    if is_simple_type(ty) {
        return Ok(ty.to_string());
    }
    if let Some(mapped) = inst.and_then(|m| m.get(ty)).and_then(|v| v.as_str()) {
        return resolve_type(mapped, None);
    }
    if let Some(inner) = ty.strip_prefix("Option<").and_then(|s| s.strip_suffix('>')) {
        return Ok(format!("Option<{}>", resolve_type(inner, inst)?));
    }
    if let Some(inner) = ty.strip_prefix("Result<").and_then(|s| s.strip_suffix('>')) {
        let mut depth = 0i32;
        let mut split = None;
        for (idx, ch) in inner.char_indices() {
            match ch {
                '<' => depth += 1,
                '>' => depth -= 1,
                ',' if depth == 0 => {
                    split = Some(idx);
                    break;
                }
                _ => {}
            }
        }
        if let Some(idx) = split {
            let ok = resolve_type(inner[..idx].trim(), inst)?;
            let err = resolve_type(inner[idx + 1..].trim(), inst)?;
            return Ok(format!("Result<{ok},{err}>"));
        }
    }
    Err(format!("Unsupported type: {ty}"))
}

fn check_operand_type(
    operand: &Operand,
    env: &HashMap<String, String>,
    hint: Option<&str>,
) -> Result<String, String> {
    match operand {
        Operand::Number(_) => match hint {
            Some(t) if is_numeric_type(t) => Ok(t.to_string()),
            Some(t) => Err(format!("numeric literal has non-numeric expected type {t}")),
            None => Ok("u32".to_string()),
        },
        Operand::Ident(name) => {
            let ty = env
                .get(name)
                .ok_or_else(|| format!("Unknown identifier: {name}"))?
                .clone();
            if let Some(expected) = hint {
                if expected != ty {
                    return Err(format!("type mismatch: {name} has {ty}, expected {expected}"));
                }
            }
            Ok(ty)
        }
    }
}

fn check_expr(
    expr: &Expr,
    env: &HashMap<String, String>,
    expected: Option<&str>,
) -> Result<String, String> {
    let ensure_expected = |actual: String| -> Result<String, String> {
        if let Some(expected) = expected {
            if expected != actual {
                return Err(format!("type mismatch: got {actual}, expected {expected}"));
            }
        }
        Ok(actual)
    };
    match expr {
        Expr::Ident(name) => {
            let ty = env
                .get(name)
                .ok_or_else(|| format!("Unknown identifier: {name}"))?
                .clone();
            ensure_expected(ty)
        }
        Expr::Number(_) => match expected {
            Some(t) if is_numeric_type(t) => Ok(t.to_string()),
            Some(t) => Err(format!("numeric literal cannot have expected type {t}")),
            None => Ok("u32".to_string()),
        },
        Expr::Bool(_) => ensure_expected("bool".to_string()),
        Expr::If { cond, then, otherwise } => {
            let lt = check_operand_type(&cond.left, env, None)?;
            let rt = check_operand_type(&cond.right, env, Some(&lt))?;
            if !(lt == rt && (is_numeric_type(&lt) || lt == "bool")) {
                return Err(format!("invalid comparison types {lt} and {rt}"));
            }
            let then_ty = check_expr(then, env, expected)?;
            let else_ty = match otherwise {
                Some(other) => check_expr(other, env, Some(&then_ty))?,
                None => return Err("if expression must have an else branch".into()),
            };
            if then_ty != else_ty {
                return Err(format!("if branches have types {then_ty} and {else_ty}"));
            }
            ensure_expected(then_ty)
        }
        Expr::IfExpr { cond, then, otherwise } => {
            check_expr(cond, env, Some("bool"))?;
            let then_ty = check_expr(then, env, expected)?;
            let else_ty = match otherwise {
                Some(other) => check_expr(other, env, Some(&then_ty))?,
                None => return Err("if expression must have an else branch".into()),
            };
            if then_ty != else_ty {
                return Err(format!("if branches have types {then_ty} and {else_ty}"));
            }
            ensure_expected(then_ty)
        }
        Expr::Binary { op, left, right } => {
            if op == "&&" || op == "||" {
                check_expr(left, env, Some("bool"))?;
                check_expr(right, env, Some("bool"))?;
                return ensure_expected("bool".to_string());
            }
            let is_cmp = ["==", "!=", "<", "<=", ">", ">="].contains(&op.as_str());
            let left_literal = matches!(left.as_ref(), Expr::Number(_));
            let right_literal = matches!(right.as_ref(), Expr::Number(_));
            let (lt, rt) = if left_literal && !right_literal {
                let rt = check_expr(right, env, None)?;
                let lt = check_expr(left, env, Some(&rt))?;
                (lt, rt)
            } else if right_literal && !left_literal {
                let lt = check_expr(left, env, None)?;
                let rt = check_expr(right, env, Some(&lt))?;
                (lt, rt)
            } else {
                let lt = check_expr(left, env, expected.filter(|_| !is_cmp))?;
                let rt = check_expr(right, env, Some(&lt))?;
                (lt, rt)
            };
            if lt != rt {
                return Err(format!("binary operator {op} type mismatch: {lt} vs {rt}"));
            }
            if is_cmp {
                if !(is_numeric_type(&lt) || lt == "bool") {
                    return Err(format!("cannot compare values of type {lt}"));
                }
                ensure_expected("bool".to_string())
            } else {
                if !is_numeric_type(&lt) {
                    return Err(format!("arithmetic operator {op} requires integers, got {lt}"));
                }
                ensure_expected(lt)
            }
        }
        Expr::Unary { op, expr } => {
            if op == "!" {
                check_expr(expr, env, Some("bool"))?;
                ensure_expected("bool".to_string())
            } else {
                let ty = check_expr(expr, env, expected)?;
                if !is_numeric_type(&ty) {
                    return Err(format!("unary {op} requires integer, got {ty}"));
                }
                ensure_expected(ty)
            }
        }
        Expr::OptionSome(inner) => {
            let inner_expected = expected.and_then(|t| t.strip_prefix("Option<")?.strip_suffix('>'));
            let inner_ty = check_expr(inner, env, inner_expected)?;
            ensure_expected(format!("Option<{inner_ty}>"))
        }
        Expr::OptionNone => match expected {
            Some(t) if t.starts_with("Option<") && t.ends_with('>') => Ok(t.to_string()),
            _ => Err("cannot infer type of None without an expected Option type".into()),
        },
        Expr::ResultOk(inner) => match expected {
            Some(t) if t.starts_with("Result<") && t.ends_with('>') => {
                let args = &t["Result<".len()..t.len() - 1];
                let ok_ty = args.split(',').next().unwrap_or("");
                check_expr(inner, env, Some(ok_ty))?;
                Ok(t.to_string())
            }
            _ => Err("cannot infer type of Ok without an expected Result type".into()),
        },
        Expr::ResultErr(inner) => match expected {
            Some(t) if t.starts_with("Result<") && t.ends_with('>') => {
                let args = &t["Result<".len()..t.len() - 1];
                let err_ty = args.rsplit(',').next().unwrap_or("");
                check_expr(inner, env, Some(err_ty))?;
                Ok(t.to_string())
            }
            _ => Err("cannot infer type of Err without an expected Result type".into()),
        },
        Expr::MatchOption { scrutinee, some_var, some_body, none_body } => {
            let scrut_ty = check_expr(scrutinee, env, expected.and_then(|t| if t.starts_with("Option<") { Some(t) } else { None }))?;
            let inner_ty = scrut_ty
                .strip_prefix("Option<")
                .and_then(|s| s.strip_suffix('>'))
                .ok_or_else(|| format!("match expects Option scrutinee, got {scrut_ty}"))?;
            let mut some_env = env.clone();
            some_env.insert(some_var.clone(), inner_ty.to_string());
            let some_ty = check_expr(some_body, &some_env, expected)?;
            let none_ty = check_expr(none_body, env, Some(&some_ty))?;
            if some_ty != none_ty {
                return Err(format!("match arms have types {some_ty} and {none_ty}"));
            }
            ensure_expected(some_ty)
        }
        Expr::MatchResult { scrutinee, ok_var, ok_body, err_var, err_body } => {
            let scrut_ty = check_expr(scrutinee, env, None)?;
            let inner = scrut_ty
                .strip_prefix("Result<")
                .and_then(|s| s.strip_suffix('>'))
                .ok_or_else(|| format!("match expects Result scrutinee, got {scrut_ty}"))?;
            let (ok_ty, err_ty) = inner.split_once(',').ok_or("bad Result type")?;
            let mut ok_env = env.clone();
            ok_env.insert(ok_var.clone(), ok_ty.trim().to_string());
            let mut err_env = env.clone();
            err_env.insert(err_var.clone(), err_ty.trim().to_string());
            let ok_body_ty = check_expr(ok_body, &ok_env, expected)?;
            let err_body_ty = check_expr(err_body, &err_env, Some(&ok_body_ty))?;
            if ok_body_ty != err_body_ty {
                return Err(format!("match arms have types {ok_body_ty} and {err_body_ty}"));
            }
            ensure_expected(ok_body_ty)
        }
    }
}

pub fn compile_function(
    ast: &FunctionAst,
    contract: &serde_json::Value,
) -> Result<String, String> {
    let inst = contract
        .pointer("/scope/instantiation")
        .and_then(|v| v.as_object());
    for generic in &ast.generics {
        if inst.and_then(|m| m.get(generic)).and_then(|v| v.as_str()).is_none() {
            return Err("Missing generic instantiation".into());
        }
    }
    let mut params = Vec::new();
    let mut env = HashMap::new();
    for (name, ty) in &ast.params {
        let resolved = resolve_type(ty, inst)?;
        params.push((name.clone(), resolved.clone()));
        env.insert(name.clone(), resolved);
    }
    if params.is_empty() {
        return Err("At least one parameter is required".into());
    }
    let return_type = resolve_type(&ast.return_type, inst)?;
    let names: Vec<String> = params.iter().map(|(n, _)| n.clone()).collect();
    validate_expr(&ast.body, &names)?;
    check_expr(&ast.body, &env, Some(&return_type))?;
    let requires = contract.pointer("/contract/requires").and_then(|v| v.as_str()).unwrap_or("");
    let ensures = contract.pointer("/contract/ensures").and_then(|v| v.as_str()).unwrap_or("");
    let params_text = params
        .iter()
        .map(|(n, t)| format!("{n}: {t}"))
        .collect::<Vec<_>>()
        .join(", ");
    let mut out = format!("#[total]\npub fn {}({params_text}) -> {return_type}\n", ast.name);
    if !requires.is_empty() {
        out.push_str(&format!("    requires {{ {requires} }}\n"));
    }
    if !ensures.is_empty() {
        out.push_str(&format!("    ensures {{ {ensures} }}\n"));
    }
    out.push_str("{\n");
    out.push_str(&render_expr(&ast.body, 1));
    out.push_str("\n}\n");
    Ok(out)
}

pub fn validate_body_types(
    ast: &FunctionAst,
    body: &Expr,
    contract: &serde_json::Value,
) -> Result<(), String> {
    let inst = contract
        .pointer("/scope/instantiation")
        .and_then(|v| v.as_object());
    let mut env = HashMap::new();
    for (name, ty) in &ast.params {
        env.insert(name.clone(), resolve_type(ty, inst)?);
    }
    let return_type = resolve_type(&ast.return_type, inst)?;
    let names: Vec<String> = ast.params.iter().map(|(n, _)| n.clone()).collect();
    validate_expr(body, &names)?;
    check_expr(body, &env, Some(&return_type))?;
    Ok(())
}

pub fn resolved_return_type(
    ast: &FunctionAst,
    contract: &serde_json::Value,
) -> Result<String, String> {
    let inst = contract
        .pointer("/scope/instantiation")
        .and_then(|v| v.as_object());
    resolve_type(&ast.return_type, inst)
}

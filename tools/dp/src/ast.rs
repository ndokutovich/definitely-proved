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
    If {
        cond: Condition,
        then: Box<Expr>,
        otherwise: Option<Box<Expr>>,
    },
}

impl Expr {
    pub fn operand(operand: &Operand) -> Expr {
        match operand {
            Operand::Ident(name) => Expr::Ident(name.clone()),
            Operand::Number(n) => Expr::Number(*n),
        }
    }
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
    fn expect_ident(&mut self) -> Result<String, String> {
        match self.next() {
            Some(Token::Ident(name)) => Ok(name),
            Some(other) => Err(format!("Expected identifier but found {:?}", other.text())),
            None => Err("Expected identifier".into()),
        }
    }
    fn parse_type(&mut self) -> Result<String, String> {
        let mut ty = self.expect_ident()?;
        while self.peek_text("::") {
            self.next();
            ty.push_str("::");
            ty.push_str(&self.expect_ident()?);
        }
        if self.peek_text("<") {
            let mut depth = 0i32;
            loop {
                let token = self.next().ok_or_else(|| "Unterminated generic type".to_string())?;
                match token.text().as_str() {
                    "<" => depth += 1,
                    ">" => depth -= 1,
                    _ => {}
                }
                if depth == 0 {
                    break;
                }
            }
            ty.push_str("<...>");
        }
        Ok(ty)
    }
    fn parse_atom(&mut self) -> Result<Operand, String> {
        match self.next() {
            Some(Token::Number(n)) => Ok(Operand::Number(n)),
            Some(Token::Ident(name)) => Ok(Operand::Ident(name)),
            Some(other) => Err(format!("Unsupported expression: {:?}", other.text())),
            None => Err("Unexpected end of function body".into()),
        }
    }
    fn parse_condition(&mut self) -> Result<Condition, String> {
        let left = self.parse_atom()?;
        let op = match self.next() {
            Some(Token::Punct(op)) if ["<", "<=", ">", ">=", "==", "!="].contains(&op.as_str()) => op,
            Some(other) => return Err(format!("Expected comparison operator, found {:?}", other.text())),
            None => return Err("Expected comparison operator".into()),
        };
        let right = self.parse_atom()?;
        Ok(Condition { left, op, right })
    }
    fn parse_value(&mut self) -> Result<Expr, String> {
        if !self.peek_text("if") {
            return Ok(Expr::operand(&self.parse_atom()?));
        }
        self.expect("if")?;
        let cond = self.parse_condition()?;
        self.expect("{")?;
        let then = Box::new(self.parse_block_value()?);
        self.expect("}")?;
        let mut otherwise = None;
        if self.peek_text("else") {
            self.next();
            if self.peek_text("if") {
                otherwise = Some(Box::new(self.parse_value()?));
            } else {
                self.expect("{")?;
                otherwise = Some(Box::new(self.parse_block_value()?));
                self.expect("}")?;
            }
        }
        Ok(Expr::If { cond, then, otherwise })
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
    fn parse_block_value(&mut self) -> Result<Expr, String> {
        let mut ignored = false;
        while self.skip_debug_assert(&mut ignored)? {}
        let value = self.parse_value()?;
        if self.peek_text(";") {
            self.next();
        }
        if !self.peek_text("}") {
            return Err("Only a single expression is supported in a block".into());
        }
        Ok(value)
    }
}

pub fn parse_function(src: &str, symbol: &str) -> Result<FunctionAst, String> {
    let tokens = tokenize_rust(src)?;
    let mut parser = Parser { tokens, pos: 0 };
    let mut found = false;
    while parser.pos + 2 < parser.tokens.len() {
        if parser.peek_text("pub")
            && parser.tokens[parser.pos + 1].text() == "fn"
            && parser.tokens[parser.pos + 2].text() == symbol
        {
            parser.pos += 3;
            found = true;
            break;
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
        exprs.push(parser.parse_value()?);
        if parser.peek_text(";") {
            parser.next();
        } else if !parser.peek_text("}") {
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
        Expr::Number(_) => Ok(()),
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
    }
}

pub fn render_expr(expr: &Expr, depth: usize) -> String {
    let pad = "    ".repeat(depth);
    match expr {
        Expr::Ident(name) => format!("{pad}{name}"),
        Expr::Number(n) => format!("{pad}{n}"),
        Expr::If { cond, then, otherwise } => {
            let render_operand = |op: &Operand| match op {
                Operand::Ident(name) => name.clone(),
                Operand::Number(n) => n.to_string(),
            };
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
    }
}

pub fn compile_function(
    ast: &FunctionAst,
    contract: &serde_json::Value,
) -> Result<String, String> {
    let inst = contract
        .pointer("/scope/instantiation")
        .and_then(|v| v.as_object());
    let resolve_type = |ty: &str| -> Option<String> {
        if ty == "u32" {
            Some("u32".into())
        } else {
            inst.and_then(|m| m.get(ty)).and_then(|v| v.as_str()).map(|s| s.to_string())
        }
    };
    for generic in &ast.generics {
        let mapped = inst.and_then(|m| m.get(generic)).and_then(|v| v.as_str());
        if mapped.is_none() {
            return Err("Missing generic instantiation".into());
        }
    }
    let mut params = Vec::new();
    for (name, ty) in &ast.params {
        let resolved = resolve_type(ty).ok_or_else(|| format!("Unsupported parameter type: {ty}"))?;
        if resolved != "u32" {
            return Err("Only u32 parameters are supported".into());
        }
        params.push((name.clone(), resolved));
    }
    if params.is_empty() {
        return Err("Only u32 parameters are supported".into());
    }
    if resolve_type(&ast.return_type).as_deref() != Some("u32") {
        return Err("Only u32 return is supported".into());
    }
    let names: Vec<String> = params.iter().map(|(n, _)| n.clone()).collect();
    validate_expr(&ast.body, &names)?;
    let requires = contract.pointer("/contract/requires").and_then(|v| v.as_str()).unwrap_or("");
    let ensures = contract.pointer("/contract/ensures").and_then(|v| v.as_str()).unwrap_or("");
    let params_text = params
        .iter()
        .map(|(n, t)| format!("{n}: {t}"))
        .collect::<Vec<_>>()
        .join(", ");
    let mut out = format!("#[total]\npub fn {}({params_text}) -> u32\n", ast.name);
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

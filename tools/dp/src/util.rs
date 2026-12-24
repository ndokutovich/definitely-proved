use sha2::{Digest, Sha256};
use std::fs;
use std::path::{Path, PathBuf};

pub fn sha256_bytes(data: &[u8]) -> String {
    let mut hasher = Sha256::new();
    hasher.update(data);
    format!("{:x}", hasher.finalize())
}

pub fn sha256_file(path: &Path) -> Result<String, String> {
    let data = fs::read(path).map_err(|e| format!("read {}: {e}", path.display()))?;
    Ok(sha256_bytes(&data))
}

pub fn read_text(path: &Path) -> Result<String, String> {
    fs::read_to_string(path).map_err(|e| format!("read {}: {e}", path.display()))
}

pub fn write_text(path: &Path, content: &str) -> Result<(), String> {
    if let Ok(existing) = fs::read_to_string(path) {
        if existing == content {
            return Ok(());
        }
    }
    if let Some(parent) = path.parent() {
        fs::create_dir_all(parent).map_err(|e| format!("mkdir {}: {e}", parent.display()))?;
    }
    fs::write(path, content).map_err(|e| format!("write {}: {e}", path.display()))
}

pub fn project_root() -> PathBuf {
    let cwd = std::env::current_dir().unwrap_or_else(|_| PathBuf::from("."));
    let mut dir = cwd.as_path();
    loop {
        if dir.join("contracts").is_dir() && dir.join("Cargo.toml").is_file() {
            return dir.to_path_buf();
        }
        match dir.parent() {
            Some(parent) => dir = parent,
            None => return cwd,
        }
    }
}

pub fn is_hex64(value: &str) -> bool {
    value.len() == 64 && value.bytes().all(|b| b.is_ascii_hexdigit() && !b.is_ascii_uppercase())
}

pub fn toml_field(text: &str, key: &str) -> Option<String> {
    for line in text.lines() {
        let trimmed = line.trim_start();
        if let Some(rest) = trimmed.strip_prefix(key) {
            let rest = rest.trim_start();
            if let Some(rest) = rest.strip_prefix('=') {
                let rest = rest.trim();
                if let Some(rest) = rest.strip_prefix('"') {
                    if let Some(end) = rest.find('"') {
                        return Some(rest[..end].to_string());
                    }
                }
            }
        }
    }
    None
}

fn module_declares_public(text: &str, module: &str, symbol: &str) -> bool {
    for raw in text.lines() {
        let line = raw.trim();
        if let Some(rest) = line.strip_prefix("pub mod ") {
            let name: String = rest
                .chars()
                .take_while(|c| c.is_ascii_alphanumeric() || *c == '_')
                .collect();
            if name == module {
                return true;
            }
        }
        if line.starts_with("pub use ") && (line.contains(module) || line.contains(symbol) || line.contains('*')) {
            return true;
        }
    }
    false
}

fn parent_module_path(dir: &Path, parts: &[&str]) -> Option<PathBuf> {
    let mut current = dir.to_path_buf();
    for (index, part) in parts.iter().enumerate() {
        let file = current.join(format!("{part}.rs"));
        let mod_file = current.join(part).join("mod.rs");
        let mod_exists = mod_file.is_file();
        let file_exists = file.is_file();
        if index + 1 == parts.len() {
            return if mod_exists {
                Some(mod_file)
            } else if file_exists {
                Some(file)
            } else {
                None
            };
        }
        if mod_exists {
            current = current.join(part);
        } else {
            return None;
        }
    }
    None
}

/// Whether `source_rel` inside `crate_root` is reachable through public modules (or a `pub use`)
/// from the crate root. This catches `pub fn` in a private module such as `src/common.rs`.
pub fn is_public_api_source(crate_root: &Path, source_rel: &str, symbol: &str) -> bool {
    let rel = source_rel.replace('\\', "/");
    if rel == "lib.rs" || rel == "src/lib.rs" {
        return true;
    }
    let inside_src = rel.strip_prefix("src/").unwrap_or(&rel);
    if inside_src == "lib.rs" || inside_src == "main.rs" {
        return true;
    }
    let mut parts: Vec<&str> = inside_src.split('/').collect();
    if let Some(last) = parts.last_mut() {
        if *last == "mod.rs" {
            parts.pop();
        } else {
            *last = last.strip_suffix(".rs").unwrap_or(last);
        }
    }
    if parts.is_empty() {
        return false;
    }
    let lib = if crate_root.join("src").join("lib.rs").is_file() {
        crate_root.join("src").join("lib.rs")
    } else if crate_root.join("lib.rs").is_file() {
        crate_root.join("lib.rs")
    } else {
        return false;
    };
    let Ok(root_text) = read_text(&lib) else { return false };
    if !module_declares_public(&root_text, parts[0], symbol) {
        return false;
    }
    let src_dir = if crate_root.join("src").is_dir() {
        crate_root.join("src")
    } else {
        crate_root.to_path_buf()
    };
    for index in 1..parts.len() {
        let parent = if index == 1 {
            parent_module_path(&src_dir, &parts[0..1])
        } else {
            parent_module_path(&src_dir.join(parts[0]), &parts[1..index])
        };
        let Some(parent_path) = parent else { return false };
        let Ok(parent_text) = read_text(&parent_path) else { return false };
        if !module_declares_public(&parent_text, parts[index], symbol) {
            return false;
        }
    }
    true
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::time::{SystemTime, UNIX_EPOCH};

    #[test]
    fn is_public_api_source_rejects_private_modules() {
        let tmp = std::env::temp_dir().join(format!(
            "dp-util-api-{}-{}",
            std::process::id(),
            SystemTime::now().duration_since(UNIX_EPOCH).unwrap().as_nanos()
        ));
        fs::create_dir_all(tmp.join("src")).unwrap();
        fs::write(tmp.join("src/lib.rs"), "mod common;\n").unwrap();
        fs::write(tmp.join("src/common.rs"), "pub fn f() {}\n").unwrap();
        assert!(!is_public_api_source(&tmp, "src/common.rs", "f"));
        fs::write(tmp.join("src/lib.rs"), "pub mod common;\n").unwrap();
        assert!(is_public_api_source(&tmp, "src/common.rs", "f"));
        fs::write(tmp.join("src/lib.rs"), "mod common;\npub use common::f;\n").unwrap();
        assert!(is_public_api_source(&tmp, "src/common.rs", "f"));
        let _ = fs::remove_dir_all(&tmp);
    }
}

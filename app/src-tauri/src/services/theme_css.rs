//! Checks the `theme.css` of a theme before the launcher injects it.
//!
//! A theme may add CSS for what its JSON files cannot express, but only for the named
//! elements of the interface: every style rule must target `[data-zf…]` selectors, and
//! `:root` may only set custom properties. `@keyframes`, `@font-face` and `@media` are
//! allowed; any other at-rule, escapes, script-like values and `url()` that point outside
//! the theme folder are refused.

/// Why a stylesheet was refused, with a short description of the offending part.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct CssRejection(pub String);

/// A stylesheet that passed the checks.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct SafeCss {
    /// The stylesheet without comments.
    pub text: String,
    /// Relative paths of the files referenced with `url()`, in order of appearance.
    pub files: Vec<String>,
}

const FORBIDDEN: &[&str] = &[
    "expression(",
    "javascript:",
    "vbscript:",
    "behavior",
    "-moz-binding",
    "</",
    "<!--",
    "\\",
];

const ALLOWED_AT_RULES: &[&str] = &["@keyframes", "@font-face", "@media"];

fn reject(detail: impl Into<String>) -> CssRejection {
    CssRejection(detail.into())
}

fn strip_comments(css: &str) -> Result<String, CssRejection> {
    let mut text = String::with_capacity(css.len());
    let mut rest = css;
    while let Some(start) = rest.find("/*") {
        text.push_str(&rest[..start]);
        let after = &rest[start + 2..];
        let end = after.find("*/").ok_or_else(|| reject("unclosed comment"))?;
        rest = &after[end + 2..];
    }
    text.push_str(rest);
    Ok(text)
}

/// A top-level rule: what comes before `{`, and its body without the braces.
struct Block<'a> {
    prelude: &'a str,
    body: &'a str,
}

fn split_blocks(css: &str) -> Result<Vec<Block<'_>>, CssRejection> {
    let mut blocks = Vec::new();
    let mut depth = 0_usize;
    let mut prelude_start = 0;
    let mut body_start = 0;
    let mut prelude = "";
    for (index, character) in css.char_indices() {
        match character {
            '{' => {
                if depth == 0 {
                    prelude = css[prelude_start..index].trim();
                    body_start = index + 1;
                }
                depth += 1;
            }
            '}' => {
                depth = depth
                    .checked_sub(1)
                    .ok_or_else(|| reject("unbalanced braces"))?;
                if depth == 0 {
                    blocks.push(Block {
                        prelude,
                        body: &css[body_start..index],
                    });
                    prelude_start = index + 1;
                }
            }
            ';' if depth == 0 => {
                return Err(reject(format!(
                    "statement outside a rule: {}",
                    css[prelude_start..index].trim()
                )));
            }
            _ => {}
        }
    }
    if depth != 0 {
        return Err(reject("unbalanced braces"));
    }
    if !css[prelude_start..].trim().is_empty() {
        return Err(reject("text after the last rule"));
    }
    Ok(blocks)
}

fn check_selectors(prelude: &str) -> Result<(), CssRejection> {
    for selector in prelude.split(',').map(str::trim) {
        if selector.is_empty() || !selector.starts_with("[data-zf") {
            return Err(reject(format!(
                "selector outside the named elements: {selector}"
            )));
        }
    }
    Ok(())
}

fn check_root(body: &str) -> Result<(), CssRejection> {
    for declaration in body
        .split(';')
        .map(str::trim)
        .filter(|line| !line.is_empty())
    {
        if !declaration.starts_with("--") {
            return Err(reject(format!(
                ":root may only set variables: {declaration}"
            )));
        }
    }
    Ok(())
}

fn check_rules(css: &str, files: &mut Vec<String>, in_keyframes: bool) -> Result<(), CssRejection> {
    for block in split_blocks(css)? {
        let lower = block.prelude.to_ascii_lowercase();
        if lower.starts_with('@') {
            let name = lower
                .split(|character: char| character.is_whitespace() || character == '(')
                .next()
                .unwrap_or_default();
            if !ALLOWED_AT_RULES.contains(&name) {
                return Err(reject(format!("at-rule not allowed: {name}")));
            }
            match name {
                "@keyframes" => check_rules(block.body, files, true)?,
                "@media" => check_rules(block.body, files, false)?,
                _ => collect_urls(block.body, files)?,
            }
        } else if in_keyframes {
            collect_urls(block.body, files)?;
        } else if block.prelude == ":root" {
            check_root(block.body)?;
            collect_urls(block.body, files)?;
        } else {
            check_selectors(block.prelude)?;
            collect_urls(block.body, files)?;
        }
    }
    Ok(())
}

fn collect_urls(body: &str, files: &mut Vec<String>) -> Result<(), CssRejection> {
    let lower = body.to_ascii_lowercase();
    let mut search = 0;
    while let Some(found) = lower[search..].find("url(") {
        let start = search + found + 4;
        let end = lower[start..]
            .find(')')
            .map(|offset| start + offset)
            .ok_or_else(|| reject("unclosed url("))?;
        let path = body[start..end]
            .trim()
            .trim_matches(|character| character == '"' || character == '\'');
        let external = path.is_empty()
            || path.contains(':')
            || path.starts_with('/')
            || path.split('/').any(|part| part == "..");
        if external {
            return Err(reject(format!("url outside the theme: {path}")));
        }
        files.push(path.to_owned());
        search = end + 1;
    }
    Ok(())
}

/// Check a stylesheet and list the theme files it references.
///
/// # Errors
///
/// Returns a [`CssRejection`] describing the first part that is not allowed.
pub fn sanitize(css: &str) -> Result<SafeCss, CssRejection> {
    let text = strip_comments(css)?;
    let lower = text.to_ascii_lowercase();
    if let Some(found) = FORBIDDEN.iter().find(|pattern| lower.contains(*pattern)) {
        return Err(reject(format!("forbidden text: {found}")));
    }
    let mut files = Vec::new();
    check_rules(&text, &mut files, false)?;
    Ok(SafeCss {
        text: text.trim().to_owned(),
        files,
    })
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn accepts_rules_for_named_elements() -> Result<(), CssRejection> {
        let css = r#"
            /* the play button */
            :root { --glow: #c8a24a; }
            [data-zf="home.play"], [data-zf="home.play"]:hover span { background: url("images/play.png") no-repeat; }
            @keyframes pulse { from { opacity: 0.6 } to { opacity: 1 } }
            @font-face { font-family: Friz; src: url('fonts/friz.ttf'); }
            @media (max-width: 900px) { [data-zf="sidebar"] { width: 64px } }
        "#;
        let safe = sanitize(css)?;
        assert!(!safe.text.contains("the play button"));
        assert_eq!(safe.files, vec!["images/play.png", "fonts/friz.ttf"]);
        Ok(())
    }

    #[test]
    fn refuses_anything_outside_the_named_elements() {
        for css in [
            "body { display: none }",
            "[data-zf=\"home\"], body { color: red }",
            ":root { color: red }",
            "@import url(\"x.css\");",
            "@namespace svg url(http://www.w3.org/2000/svg) { }",
            "[data-zf=\"home\"] { background: url(https://tracker.example/x.png) }",
            "[data-zf=\"home\"] { background: url(../outside.png) }",
            "[data-zf=\"home\"] { background: url(/absolute.png) }",
            "[data-zf=\"home\"] { width: expression(alert(1)) }",
            "[data-zf=\"home\"] { content: \"\\75 rl(x)\" }",
            "[data-zf=\"home\"] { color: red }}",
            "[data-zf=\"home\"] { color: red ",
            "/* open",
        ] {
            assert!(sanitize(css).is_err(), "accepted: {css}");
        }
    }
}

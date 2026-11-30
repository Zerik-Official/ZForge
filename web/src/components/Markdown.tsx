import ReactMarkdown, { type Components } from "react-markdown";
import { Link } from "react-router-dom";
import rehypeSlug from "rehype-slug";
import remarkGfm from "remark-gfm";
import { Mermaid } from "./Mermaid";
import { ZoomImage } from "./ZoomImage";

/** Props of {@link Markdown}. */
interface MarkdownProps {
  /** Markdown text to render. */
  source: string;
  /** Route of a relative link inside the site, or `null` to leave it as it is. */
  resolveLink?: (href: string) => string | null;
  /** Address of a relative image. */
  resolveImage?: (src: string) => string | null;
}

/** Links that leave the site. */
const EXTERNAL = /^(https?:|mailto:)/i;

/**
 * GitHub flavored Markdown with heading anchors, Mermaid diagrams, site links and images that
 * open in the full screen viewer.
 *
 * @param props - The Markdown and how to resolve its relative links and images.
 */
export function Markdown({ source, resolveLink, resolveImage }: MarkdownProps) {
  const components: Components = {
    a({ href = "", children }) {
      if (EXTERNAL.test(href)) {
        return (
          <a href={href} target="_blank" rel="noopener noreferrer">
            {children}
          </a>
        );
      }
      if (href.startsWith("#")) return <a href={href}>{children}</a>;
      const route = resolveLink?.(href);
      if (route && EXTERNAL.test(route)) {
        return (
          <a href={route} target="_blank" rel="noopener noreferrer">
            {children}
          </a>
        );
      }
      return route ? <Link to={route}>{children}</Link> : <a href={href}>{children}</a>;
    },
    img({ src = "", alt = "" }) {
      const resolved = typeof src === "string" && !EXTERNAL.test(src) ? (resolveImage?.(src) ?? src) : src;
      return <ZoomImage src={resolved as string} alt={alt} loading="lazy" decoding="async" />;
    },
    code({ className, children }) {
      const language = /language-(\w+)/.exec(className ?? "")?.[1];
      if (language === "mermaid") return <Mermaid code={String(children).trim()} />;
      return <code className={className}>{children}</code>;
    },
    pre({ children, node }) {
      const child = node?.children[0];
      const isMermaid =
        child?.type === "element" &&
        Array.isArray(child.properties?.className) &&
        child.properties.className.includes("language-mermaid");
      return isMermaid ? <>{children}</> : <pre>{children}</pre>;
    },
  };

  return (
    <div className="prose-forge">
      <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeSlug]} components={components}>
        {source}
      </ReactMarkdown>
    </div>
  );
}

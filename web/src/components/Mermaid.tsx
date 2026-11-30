import { useEffect, useId, useState } from "react";

/**
 * A Mermaid diagram drawn with the site palette; the library loads only when a page needs it.
 * When the diagram cannot be drawn, its source is shown as code.
 *
 * @param props.code - Mermaid source of the diagram.
 */
export function Mermaid({ code }: { code: string }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const [svg, setSvg] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    void import("mermaid")
      .then(async ({ default: mermaid }) => {
        mermaid.initialize({
          startOnLoad: false,
          theme: "base",
          fontFamily: "Archivo Variable, ui-sans-serif, sans-serif",
          themeVariables: {
            darkMode: true,
            background: "#0f1211",
            primaryColor: "#212523",
            primaryTextColor: "#e6e3da",
            primaryBorderColor: "#2f6d63",
            secondaryColor: "#191d1b",
            tertiaryColor: "#191d1b",
            lineColor: "#6fcfbf",
            textColor: "#c6c4ba",
            edgeLabelBackground: "#131615",
            fontSize: "14px",
          },
        });
        const { svg: rendered } = await mermaid.render(`mermaid-${id}`, code);
        if (!cancelled) setSvg(rendered);
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });
    return () => {
      cancelled = true;
    };
  }, [code, id]);

  if (failed) {
    return (
      <pre>
        <code>{code}</code>
      </pre>
    );
  }
  return (
    <div
      className="flex justify-center overflow-x-auto rounded-[10px] border border-white/8 bg-basalt-900 p-5"
      aria-busy={svg === null}
      dangerouslySetInnerHTML={svg ? { __html: svg } : undefined}
    />
  );
}

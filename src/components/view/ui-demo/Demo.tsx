import type { ReactNode } from "react";
import "@/css/screens/ui-demo/demo.css";

export function DemoPage({
  title,
  description,
  wide = false,
  children,
}: {
  title: string;
  description: string;
  /** 넓은 표 등 화면 폭을 다 써야 하는 페이지 */
  wide?: boolean;
  children: ReactNode;
}) {
  return (
    <main className={wide ? "demo-page demo-page--wide" : "demo-page"}>
      <header>
        <h1 className="demo-page__title">{title}</h1>
        <p className="demo-page__desc">{description}</p>
      </header>
      {children}
    </main>
  );
}

export function DemoSection({ title, description, children, code }: { title: string; description?: string; children: ReactNode; code?: string }) {
  return (
    <section className="demo-section">
      <div className="demo-section__head">
        <h2 className="demo-section__title">{title}</h2>
        {description && <p className="demo-section__desc">{description}</p>}
      </div>
      <div className="demo-section__body">{children}</div>
      {code && (
        <pre className="demo-section__code">
          <code>{code.trim()}</code>
        </pre>
      )}
    </section>
  );
}

/** 현재 값 표시 */
export function ValueView({ value }: { value: unknown }) {
  return (
    <p className="demo-value">
      value: {JSON.stringify(value)}
    </p>
  );
}

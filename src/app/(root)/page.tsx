export default function LanguageGate() {
  return (
    <main className="gate">
      <meta httpEquiv="refresh" content="0; url=./en/" />
      <p className="eyebrow">IYC concept demo</p>
      <h1 className="gate-title">Atelier Nawra</h1>
      <p className="gate-links">
        <a href="./en/" hrefLang="en">English</a>
        <span aria-hidden="true">·</span>
        <a href="./ar/" hrefLang="ar" lang="ar">العربية</a>
      </p>
    </main>
  );
}

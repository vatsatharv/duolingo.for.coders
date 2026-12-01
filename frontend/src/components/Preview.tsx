// Live preview for HTML and CSS questions. The sandbox blocks scripts and links to other pages.
export default function Preview({ html }: { html: string }) {
  return (
    <section className="card">
      <h3>Preview</h3>
      <iframe className="preview" title="Preview of your code" sandbox="" srcDoc={html} />
    </section>
  );
}

// A small "explained for you" callout — a computed, data-driven takeaway
// sentence, rendered under a chart or table. Not a live AI call (this is a
// static site with no backend) — the sentence is generated from the actual
// numbers on the page, the same way a natural-language insight engine would
// phrase it, so it reads clearly without the person having to parse the chart.
export default function Insight({ children }) {
  return (
    <div className="insight-note">
      <span className="icon">💡</span>
      <span>{children}</span>
    </div>
  )
}

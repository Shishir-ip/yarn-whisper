import Reveal from './Reveal';
import { Icon } from './Icons';

// Customer testimonials — managed in Admin → Settings. Renders nothing until added.
// 3+ reviews become a slow marquee (pauses on hover/touch); fewer stay a static grid.
export default function Testimonials({ items }) {
  const list = (Array.isArray(items) ? items : []).filter(t => t && t.text).slice(0, 6);
  if (!list.length) return null;
  const cards = list.map((t, i) => (
    <figure className="testi-card" key={i}>
      <div className="testi-stars" aria-label={`${Number(t.rating) || 5} out of 5 stars`}>
        {Array.from({ length: 5 }).map((_, k) => (
          <Icon key={k} name="star" size={14} style={k < (Number(t.rating) || 5) ? { fill: 'currentColor' } : { opacity: .3 }} />
        ))}
      </div>
      <blockquote>“{t.text}”</blockquote>
      <figcaption>— {t.name || 'A happy customer'}</figcaption>
    </figure>
  ));
  const marquee = list.length >= 3;
  return (
    <section className="section testi-section">
      <div className="container">
        <Reveal className="section-head">
          <span className="script">kind words</span>
          <h2>From our customers</h2>
        </Reveal>
        {marquee ? (
          <div className="testi-marquee" tabIndex={0} aria-label="Customer testimonials — scroll pauses on touch">
            <div className="testi-track">
              <div className="testi-half">{cards}</div>
              <div className="testi-half" aria-hidden="true">{cards}</div>
            </div>
          </div>
        ) : (
          <div className="testi-grid">
            {list.map((t, i) => (
              <Reveal key={i} delay={i * 80}>{cards[i]}</Reveal>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
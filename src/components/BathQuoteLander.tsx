import { useEffect, useRef } from "react";

// Bath & Shower Pros — geo-targeted quote comparison lander
// Ported as a single component (raw markup + injected CSS) to preserve the
// exact structure/styling already built and tested outside Lovable.
//
// State/city are auto-detected from the visitor's IP — no URL params needed.
// Lookup order: optional /api/geo (edge host), then public IP-geo APIs.
// If every source fails, the "Your Area" defaults in the markup stay put.

const PAGE_CSS = `:root{
  --bg:#F5F7FA;
  --panel:#FFFFFF;
  --ink:#141C26;
  --ink-soft:#4E5B69;
  --blue:#1273E6;
  --blue-deep:#0B5AB8;
  --green:#0E8A4A;
  --red:#C93B3B;
  --gold:#FF9900;
  --line:#DFE5EC;
  --sans:'Inter',-apple-system,Segoe UI,sans-serif;
}
*{margin:0;padding:0;box-sizing:border-box}
@media (prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}
body{background:var(--bg);color:var(--ink);font-family:var(--sans);font-size:1.05rem;line-height:1.6}
.wrap{max-width:640px;margin:0 auto;padding:0 1.1rem}
.topbar{background:var(--panel);border-bottom:1px solid var(--line)}
.topbar .wrap{display:flex;justify-content:space-between;align-items:center;padding-top:.7rem;padding-bottom:.7rem}
.logo{font-weight:900;font-size:1.02rem;letter-spacing:-.01em}
.logo span{color:var(--blue)}
.datestamp{font-size:.78rem;color:var(--ink-soft);text-align:right;line-height:1.3}
.datestamp b{color:var(--ink);display:block}
.hero{padding:1.6rem 0 .4rem;text-align:center}
.geo-eyebrow{display:inline-block;background:#FFF3D6;border:1px solid #F0D48A;color:#7A5A00;font-weight:700;font-size:.8rem;padding:.3rem .8rem;border-radius:99px;margin-bottom:.9rem}
h1{font-size:clamp(1.75rem,6vw,2.4rem);line-height:1.12;font-weight:900;letter-spacing:-.02em;margin-bottom:.8rem}
h1 em{font-style:normal;color:var(--blue)}
.sub{color:var(--ink-soft);font-size:1.08rem;max-width:520px;margin:0 auto 1.2rem}
.cta-btn{display:block;width:100%;background:var(--blue);color:#fff;text-decoration:none;text-align:center;font-weight:800;font-size:1.15rem;padding:1.1rem 1rem;border-radius:10px;box-shadow:0 4px 14px rgba(18,115,230,.3);transition:background .15s ease, transform .12s ease}
.cta-btn:hover,.cta-btn:focus-visible{background:var(--blue-deep);transform:translateY(-1px)}
.cta-btn:focus-visible{outline:3px solid var(--ink);outline-offset:2px}
.trust-line{display:flex;justify-content:center;gap:1.2rem;font-size:.85rem;color:var(--ink-soft);margin:.7rem 0 0}
.trust-line span::before{content:"✓ ";color:var(--green);font-weight:800}
.ba{margin:1.6rem 0 0;border-radius:12px;overflow:hidden;border:1px solid var(--line);background:var(--panel);position:relative}
.ba img{display:block;width:100%;height:auto;aspect-ratio:16/10;object-fit:cover}
.ba.noimg img{display:none}
.ba-fallback{display:none}
.ba.noimg .ba-fallback{display:flex;aspect-ratio:16/10;align-items:center;justify-content:center;flex-direction:column;gap:.5rem;color:var(--ink-soft);font-size:.8rem;text-align:center;padding:1rem;background:#EDF1F5}
.ba-labels{position:absolute;top:.7rem;left:.7rem;right:.7rem;display:flex;justify-content:space-between;pointer-events:none}
.ba-tag{font-size:.72rem;font-weight:800;letter-spacing:.06em;padding:.28rem .7rem;border-radius:4px;color:#fff}
.ba-tag.before{background:rgba(20,28,38,.85)}
.ba-tag.after{background:var(--green)}
section{padding:1.9rem 0 0}
h2{font-size:1.45rem;font-weight:800;letter-spacing:-.01em;text-align:center;margin-bottom:1.1rem}
.hiw{display:grid;grid-template-columns:repeat(3,1fr);gap:.8rem}
@media(max-width:560px){.hiw{grid-template-columns:1fr}}
.hiw-step{background:var(--panel);border:1px solid var(--line);border-radius:10px;padding:1.1rem 1rem;text-align:center}
.hiw-num{width:2.1rem;height:2.1rem;border-radius:50%;background:var(--blue);color:#fff;font-weight:800;display:flex;align-items:center;justify-content:center;margin:0 auto .6rem}
.hiw-step b{display:block;font-size:.98rem;margin-bottom:.25rem}
.hiw-step p{font-size:.86rem;color:var(--ink-soft)}
.prose{background:var(--panel);border:1px solid var(--line);border-radius:12px;padding:1.4rem 1.3rem}
.prose p{margin-bottom:1rem}
.prose p:last-child{margin-bottom:0}
.prose .lead-in{font-weight:800}
.prose ul{list-style:none;margin:.4rem 0 0}
.prose li{padding-left:1.6rem;position:relative;margin-bottom:.55rem;color:var(--ink-soft)}
.prose li b{color:var(--ink)}
.prose li::before{content:"✓";position:absolute;left:0;color:var(--green);font-weight:800}
.fit{display:grid;grid-template-columns:1fr 1fr;gap:.8rem}
@media(max-width:560px){.fit{grid-template-columns:1fr}}
.fit-card{background:var(--panel);border:1px solid var(--line);border-radius:10px;padding:1.1rem 1.15rem}
.fit-card h3{font-size:1rem;margin-bottom:.6rem}
.fit-card.yes h3::before{content:"✓ ";color:var(--green)}
.fit-card.no h3::before{content:"✕ ";color:var(--red)}
.fit-card ul{list-style:none}
.fit-card li{font-size:.9rem;color:var(--ink-soft);margin-bottom:.4rem;padding-left:.9rem;position:relative}
.fit-card li::before{content:"·";position:absolute;left:0;font-weight:900}
.qualify{background:var(--panel);border:2px solid var(--blue);border-radius:12px;padding:1.4rem 1.3rem}
.qualify h2{margin-bottom:.9rem}
.qualify ul{list-style:none;max-width:420px;margin:0 auto 1.2rem}
.qualify li{padding:.5rem 0 .5rem 2.1rem;position:relative;font-weight:600;border-bottom:1px solid var(--line)}
.qualify li:last-child{border-bottom:none}
.qualify li::before{content:"✓";position:absolute;left:.3rem;top:.45rem;width:1.35rem;height:1.35rem;border-radius:4px;background:var(--green);color:#fff;display:flex;align-items:center;justify-content:center;font-size:.85rem}
.faq details{background:var(--panel);border:1px solid var(--line);border-radius:8px;margin-bottom:.6rem;overflow:hidden}
.faq summary{cursor:pointer;padding:.95rem 1.15rem;font-weight:700;font-size:.98rem;list-style:none;display:flex;justify-content:space-between;align-items:center;gap:1rem}
.faq summary::-webkit-details-marker{display:none}
.faq summary::after{content:"+";color:var(--blue);font-size:1.25rem;font-weight:400}
.faq details[open] summary::after{content:"–"}
.faq .faq-body{padding:0 1.15rem 1rem;color:var(--ink-soft);font-size:.94rem}
/* Amazon-style reviews */
.rev-summary{background:var(--panel);border:1px solid var(--line);border-radius:12px;padding:1.3rem;display:grid;grid-template-columns:auto 1fr;gap:1.4rem;align-items:center;margin-bottom:1rem}
@media(max-width:520px){.rev-summary{grid-template-columns:1fr;text-align:center}}
.rev-score{text-align:center}
.rev-score .big{font-size:2.6rem;font-weight:900;line-height:1}
.rev-score .stars{color:var(--gold);font-size:1.05rem;letter-spacing:.08em;margin:.25rem 0}
.rev-score .count{font-size:.8rem;color:var(--ink-soft)}
.rev-bars{display:grid;gap:.35rem}
.rev-bar{display:grid;grid-template-columns:2.6rem 1fr 2.4rem;gap:.6rem;align-items:center;font-size:.78rem;color:var(--ink-soft)}
.rev-bar .track{height:14px;background:#EDF1F5;border:1px solid var(--line);border-radius:3px;overflow:hidden}
.rev-bar .fill{height:100%;background:var(--gold)}
.review{background:var(--panel);border:1px solid var(--line);border-radius:10px;padding:1.1rem 1.2rem;margin-bottom:.8rem}
.review-head{display:flex;align-items:center;gap:.6rem;margin-bottom:.35rem}
.avatar{width:2.15rem;height:2.15rem;border-radius:50%;background:#DDE5EC;color:var(--ink-soft);font-weight:800;font-size:.85rem;display:flex;align-items:center;justify-content:center;overflow:hidden;flex-shrink:0}
.avatar img{width:100%;height:100%;object-fit:cover;display:block}
.review-head b{font-size:.92rem}
.review .stars{color:var(--gold);font-size:.9rem;letter-spacing:.06em}
.review .rev-title{font-weight:800;font-size:.98rem;margin:.3rem 0 .15rem}
.review .meta{font-size:.76rem;color:var(--ink-soft);margin-bottom:.5rem}
.review .meta .vp{color:#B85C00;font-weight:700}
.review p{font-size:.93rem;color:var(--ink-soft)}
.review .helpful{font-size:.78rem;color:var(--ink-soft);margin-top:.6rem}
.rev-photo{margin:.7rem 0 0}
.rev-photo-grid{display:grid;grid-template-columns:1fr 1fr;gap:.5rem;max-width:420px}
.rev-img-slot{position:relative;border-radius:6px;overflow:hidden;border:1px solid var(--line);background:#EDF1F5}
.rev-img-slot img{display:block;width:100%;height:auto;aspect-ratio:4/3;object-fit:cover}
.rev-img-slot.noimg img{display:none}
.rev-img-fallback{display:none}
.rev-img-slot.noimg .rev-img-fallback{display:flex;aspect-ratio:4/3;align-items:center;justify-content:center;text-align:center;font-size:.62rem;color:var(--ink-soft);padding:.4rem;line-height:1.4}
.rev-img-tag{position:absolute;top:.4rem;left:.4rem;font-size:.62rem;font-weight:800;letter-spacing:.05em;padding:.18rem .5rem;border-radius:3px;background:rgba(20,28,38,.85);color:#fff}
.rev-img-tag.after{background:var(--green)}
.rev-photo-cap{font-size:.72rem;color:var(--ink-soft);margin-top:.3rem}
.final-cta{background:linear-gradient(165deg,var(--blue-deep),var(--blue));border-radius:14px;color:#fff;padding:2rem 1.4rem;margin:2.2rem 0 0;text-align:center}
.final-cta h2{color:#fff}
.final-cta p{opacity:.92;margin-bottom:1.3rem}
.final-cta .cta-btn{background:#fff;color:var(--blue-deep);box-shadow:0 4px 14px rgba(0,0,0,.2)}
.final-cta .cta-btn:hover{background:#F2F7FF}
.final-cta .trust-line{color:#fff}
.final-cta .trust-line span::before{color:#9FE8BE}
footer{border-top:1px solid var(--line);margin-top:2.6rem;background:var(--panel)}
.foot-inner{padding:1.5rem 0;font-size:.76rem;color:var(--ink-soft);line-height:1.6}
.foot-inner a{color:var(--ink-soft)}
.foot-links{margin-top:.5rem}
.foot-links a{margin-right:1rem}`;

const PAGE_HTML = `<header class="topbar">
  <div class="wrap">
    <div class="logo">Bath<span>Quote</span>Check</div>
    <div class="datestamp"><b data-date>—</b><span data-city-line>Local pricing check</span></div>
  </div>
</header>

<div class="wrap">

  <div class="hero">
    <div class="geo-eyebrow">⚠ For homeowners in <span data-state>your area</span> · Updated <span data-date>—</span></div>
    <h1>The Real Cost Of A Bath Remodel In <span data-state>Your Area</span> <em>Will Surprise You</em></h1>
    <p class="sub">Most homeowners assume a number that's far too high — then overpay anyway by accepting the first quote they get. A 60‑second check shows what your bathroom could actually cost.</p>
    <figure class="ba">
      <div class="ba-labels"><span class="ba-tag before">BEFORE</span><span class="ba-tag after">AFTER · 1 DAY</span></div>
      <img src="/src/assets/bath-hero.png" alt="Before: dated, worn bathroom with stained tub. After: bright modern walk-in shower installed in one day." onerror="this.parentElement.classList.add('noimg')">
      <div class="ba-fallback">
        <strong>[HERO IMAGE — 1600×1000 before/after split]</strong>
        <span>Higgsfield prompt: "Side-by-side before/after of the same bathroom. LEFT: dilapidated 1980s bathroom, stained yellowing bathtub, cracked tile, peeling caulk, dim lighting, grimy grout. RIGHT: same room transformed — bright modern walk-in shower, white grout-free panels, glass door, brushed nickel fixtures, clean daylight. Photorealistic, straight-on angle, identical camera position both sides."</span>
      </div>
    </figure>
    <a class="cta-btn" href="#" data-cta>CLICK HERE TO QUALIFY →</a>
    <div class="trust-line"><span>Free</span><span>No obligation</span><span>60 seconds</span></div>

  </div>

  <section>
    <h2>How It Works</h2>
    <div class="hiw">
      <div class="hiw-step"><div class="hiw-num">1</div><b>Check Your Zip</b><p>See if professionals are taking new projects in your area</p></div>
      <div class="hiw-step"><div class="hiw-num">2</div><b>Get Your Quote</b><p>A free, no‑obligation estimate for your bathroom</p></div>
      <div class="hiw-step"><div class="hiw-num">3</div><b>Enjoy Your New Bath</b><p>Professional installation, often completed in about a day</p></div>
    </div>
  </section>

  <section>
    <div class="prose">
      <p><span class="lead-in">Here's the trap most homeowners fall into:</span> they assume a bath remodel means weeks of contractors, a demolished bathroom, and a five‑figure bill. So they wait. The cracked tub stays. The stained grout stays. Years go by.</p>
      <p><span class="lead-in">What changed:</span> modern bath systems are custom‑measured to your bathroom <em>before</em> installers arrive. No demolition of the whole room, no weeks of labor — which is exactly why the price surprises people. The wet area is replaced, typically in about a day:</p>
      <ul>
        <li><b>Walk‑in showers &amp; tub‑to‑shower conversions</b> — no more climbing over a slippery tub wall</li>
        <li><b>Grout‑free wall systems</b> — modern look, and nothing for mold to grip onto</li>
        <li><b>Built‑in seating &amp; grab bars available</b> — safety without the "medical" look</li>
        <li><b>Fast installation</b> — your bathroom back the same day, in most cases</li>
      </ul>
    </div>
  </section>

  <section>
    <h2>Is This For You?</h2>
    <div class="fit">
      <div class="fit-card yes">
        <h3>This IS for you if:</h3>
        <ul>
          <li>You own your home</li>
          <li>Your bathroom feels outdated or unsafe</li>
          <li>You want it done without weeks of disruption</li>
          <li>You're ready to compare real quotes</li>
        </ul>
      </div>
      <div class="fit-card no">
        <h3>This is NOT for you if:</h3>
        <ul>
          <li>You're looking for a DIY kit</li>
          <li>You rent your home</li>
          <li>You're not ready to see real pricing</li>
          <li>You'd rather keep putting it off</li>
        </ul>
      </div>
    </div>
  </section>

  <section>
    <div class="qualify">
      <h2>Check These 4 Boxes</h2>
      <ul>
        <li>I own my home</li>
        <li>My bathroom is at least 5 years old</li>
        <li>I want a safer, more modern bathroom</li>
        <li>I want to know my real price before deciding anything</li>
      </ul>
      <a class="cta-btn" href="#" data-cta>CLICK HERE TO QUALIFY →</a>
      <div class="trust-line"><span>Free</span><span>No obligation</span><span>60 seconds</span></div>
    </div>
  </section>

  <section>
    <h2>Common Questions</h2>
    <div class="faq">
      <details>
        <summary>How fast can my bathroom be done?</summary>
        <div class="faq-body">Because wall systems and bases are custom‑measured before installation day, most projects are completed in about a day. Jobs involving plumbing repairs or changes can take longer — your quote spells out the timeline for your bathroom.</div>
      </details>
      <details>
        <summary>Will my house be a construction zone?</summary>
        <div class="faq-body">No. This is not a traditional gut remodel — work is contained to the tub/shower area. No demolition of the full bathroom, and far less dust and disruption than homeowners expect.</div>
      </details>
      <details>
        <summary>Is the quote really free?</summary>
        <div class="faq-body">Yes. The quote is free and there's no obligation. You see your real number, then decide — most homeowners are checking pricing for the first time and simply want to know what it would cost.</div>
      </details>
      <details>
        <summary>Why do quotes vary so much between companies?</summary>
        <div class="faq-body">Different wall systems, overhead, and installer availability in your area. Two quotes for the same bathroom can come back far apart — which is exactly why seeing your quote before committing to anyone protects your budget.</div>
      </details>
    </div>
  </section>

  <section>
    <h2>What Homeowners Are Saying</h2>

    <div class="rev-summary">
      <div class="rev-score">
        <div class="big">4.8</div>
        <div class="stars">★★★★★</div>
        <div class="count">Based on customer reviews</div>
      </div>
      <div class="rev-bars">
        <div class="rev-bar"><span>5 star</span><div class="track"><div class="fill" style="width:82%"></div></div><span>82%</span></div>
        <div class="rev-bar"><span>4 star</span><div class="track"><div class="fill" style="width:18%"></div></div><span>18%</span></div>
        <div class="rev-bar"><span>3 star</span><div class="track"><div class="fill" style="width:0%"></div></div><span>0%</span></div>
        <div class="rev-bar"><span>2 star</span><div class="track"><div class="fill" style="width:0%"></div></div><span>0%</span></div>
        <div class="rev-bar"><span>1 star</span><div class="track"><div class="fill" style="width:0%"></div></div><span>0%</span></div>
      </div>
    </div>

    <div class="review">
      <div class="review-head"><div class="avatar"><img src="/reviews/avatar-linda.jpg" alt="" onerror="this.remove()"></div><b>Linda M.</b></div>
      <div class="stars">★★★★★</div>
      <div class="rev-title">Finally not embarrassed by our bathroom</div>
      <div class="meta"><span class="vp">✓ Verified Customer</span> · Reviewed in Plano, Texas on March 12, 2026</div>
      <p>Our old bathroom was horrible, we were ashamed of having people visiting. Now it looks brand new and I keep calling our friends to visit! Crew was in and out in one day — I still can't believe it's the same room.</p>
      <figure class="rev-photo">
        <div class="rev-photo-grid">
          <div class="rev-img-slot">
            <img src="/reviews/review-before.jpg" alt="Customer photo: bathroom before remodel" onerror="this.parentElement.classList.add('noimg')">
            <span class="rev-img-tag">Before</span>
            <div class="rev-img-fallback">Before photo unavailable</div>
          </div>
          <div class="rev-img-slot">
            <img src="/reviews/review-after.jpg" alt="Customer photo: bathroom after remodel" onerror="this.parentElement.classList.add('noimg')">
            <span class="rev-img-tag after">After</span>
            <div class="rev-img-fallback">After photo unavailable</div>
          </div>
        </div>
        <figcaption class="rev-photo-cap">Customer images</figcaption>
      </figure>
      <div class="helpful">142 people found this helpful &nbsp;·&nbsp; Helpful · Report</div>
    </div>
    <div class="review">
      <div class="review-head"><div class="avatar"><img src="/reviews/avatar-james.jpg" alt="" onerror="this.remove()"></div><b>James R.</b></div>
      <div class="stars">★★★★★</div>
      <div class="rev-title">Walk-in shower was the best decision we made</div>
      <div class="meta"><span class="vp">✓ Verified Customer</span> · Reviewed in Columbus, Ohio on February 28, 2026</div>
      <p>Wife and I are both in our 60s and that old tub wall was getting scary. The new walk-in with the seat is so much safer. Installers cleaned up after themselves — house didn't look like a construction site at all. Would recommend in a heartbeat.</p>
      <div class="helpful">98 people found this helpful &nbsp;·&nbsp; Helpful · Report</div>
    </div>
    <div class="review">
      <div class="review-head"><div class="avatar"><img src="/reviews/avatar-maria.jpg" alt="" onerror="this.remove()"></div><b>Maria G.</b></div>
      <div class="stars">★★★★½</div>
      <div class="rev-title">Looks expensive — cost less than I feared</div>
      <div class="meta"><span class="vp">✓ Verified Customer</span> · Reviewed in Tempe, Arizona on April 3, 2026</div>
      <p>I put this off for years because I thought a remodel meant $20k and two months of dust. Got a real quote in about a minute, booked it, done in a day. Only ding is scheduling took a little longer than I wanted — but the finished shower is gorgeous and so easy to clean. No more scrubbing grout.</p>
      <div class="helpful">87 people found this helpful &nbsp;·&nbsp; Helpful · Report</div>
    </div>
    <div class="review">
      <div class="review-head"><div class="avatar"><img src="/reviews/avatar-david.jpg" alt="" onerror="this.remove()"></div><b>David K.</b></div>
      <div class="stars">★★★★★</div>
      <div class="rev-title">Same day, totally different bathroom</div>
      <div class="meta"><span class="vp">✓ Verified Customer</span> · Reviewed in Raleigh, North Carolina on January 19, 2026</div>
      <p>Honestly expected a mess. They measured ahead of time, showed up with everything cut to fit, and we were back to normal showers that night. Kids keep saying it looks like a hotel. Worth every penny of the quote we got.</p>
      <div class="helpful">76 people found this helpful &nbsp;·&nbsp; Helpful · Report</div>
    </div>
  </section>

  <div class="final-cta">
    <h2>Ready To See Your Number?</h2>
    <p>Homeowners across <span data-city>the country</span> are finding out what a modern bath remodel actually costs — before talking to a single salesperson. Your quote takes about a minute.</p>
    <a class="cta-btn" href="#" data-cta>GET MY FREE QUOTE →</a>
    <div class="trust-line"><span>Free</span><span>No obligation</span><span>60 seconds</span></div>
  </div>

</div>

<footer>
  <div class="wrap foot-inner">
    <p><strong>ADVERTISEMENT.</strong> This is a marketing website, not a contractor, and does not provide home improvement services. We may receive compensation when you request a quote through links on this page. Project pricing and timelines are determined by the professionals who quote your project and vary by location, bathroom condition, materials, and scope. Installation timeframes depend on project scope. Savings are not typical and depend on quotes received. Home improvement projects are paid services.</p>
    <div class="foot-links">
      <a href="../privacy.html">Privacy Policy</a>
      <a href="../terms.html">Terms of Use</a>
    </div>
  </div>
</footer>`;

const STATE_NAMES: Record<string, string> = {
  AL:"Alabama",AK:"Alaska",AZ:"Arizona",AR:"Arkansas",CA:"California",CO:"Colorado",
  CT:"Connecticut",DE:"Delaware",FL:"Florida",GA:"Georgia",HI:"Hawaii",ID:"Idaho",
  IL:"Illinois",IN:"Indiana",IA:"Iowa",KS:"Kansas",KY:"Kentucky",LA:"Louisiana",
  ME:"Maine",MD:"Maryland",MA:"Massachusetts",MI:"Michigan",MN:"Minnesota",
  MS:"Mississippi",MO:"Missouri",MT:"Montana",NE:"Nebraska",NV:"Nevada",
  NH:"New Hampshire",NJ:"New Jersey",NM:"New Mexico",NY:"New York",NC:"North Carolina",
  ND:"North Dakota",OH:"Ohio",OK:"Oklahoma",OR:"Oregon",PA:"Pennsylvania",
  RI:"Rhode Island",SC:"South Carolina",SD:"South Dakota",TN:"Tennessee",TX:"Texas",
  UT:"Utah",VT:"Vermont",VA:"Virginia",WA:"Washington",WV:"West Virginia",
  WI:"Wisconsin",WY:"Wyoming",DC:"District of Columbia",
};

type GeoResult = { state?: string | null; city?: string | null };

function applyState(root: ParentNode, rawState?: string | null) {
  if (!rawState) return false;
  const key = String(rawState).trim();
  const name = STATE_NAMES[key.toUpperCase()] || key;
  root.querySelectorAll("[data-state]").forEach((el) => {
    el.textContent = name;
  });
  return true;
}

function applyCity(root: ParentNode, rawCity?: string | null) {
  if (!rawCity) return false;
  const city = String(rawCity).trim();
  if (!city) return false;
  root.querySelectorAll("[data-city]").forEach((el) => {
    el.textContent = city;
  });
  const cl = root.querySelector("[data-city-line]");
  if (cl) cl.textContent = `${city} pricing check`;
  return true;
}

/** Fetch JSON with a hard timeout so a hung geo API never blocks the page. */
async function fetchJson(url: string, timeoutMs = 4000): Promise<Record<string, unknown>> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: ctrl.signal, headers: { Accept: "application/json" } });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return (await res.json()) as Record<string, unknown>;
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Resolve visitor state + city from IP. No URL params.
 * Tries an optional same-origin edge route first, then public IP-geo APIs.
 */
async function detectVisitorGeo(): Promise<GeoResult> {
  // 1) Optional host edge route (e.g. Cloudflare /api/geo → { state, city })
  try {
    const data = await fetchJson("/api/geo", 2000);
    const state = (data.state ?? data.region_code ?? data.region) as string | undefined;
    const city = data.city as string | undefined;
    if (state || city) return { state, city };
  } catch {
    /* continue */
  }

  // 2) ipapi.co — region_code is a US/CA state abbrev when available
  try {
    const data = await fetchJson("https://ipapi.co/json/");
    if (data.error) throw new Error(String(data.reason ?? "ipapi error"));
    return {
      state: (data.region_code || data.region) as string | undefined,
      city: data.city as string | undefined,
    };
  } catch {
    /* continue */
  }

  // 3) geojs.io
  try {
    const data = await fetchJson("https://get.geojs.io/v1/ip/geo.json");
    return {
      state: (data.region || data.region_code) as string | undefined,
      city: data.city as string | undefined,
    };
  } catch {
    /* continue */
  }

  // 4) ipwho.is
  try {
    const data = await fetchJson("https://ipwho.is/");
    if (data.success === false) throw new Error("ipwho failed");
    return {
      state: (data.region_code || data.region) as string | undefined,
      city: data.city as string | undefined,
    };
  } catch {
    /* keep defaults */
  }

  return {};
}

export default function BathQuoteLander() {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    // === CONFIG: set your RedTrack click URL here ===
    const CTA_URL = "{OFFER_CLICK_URL}";

    // Today's date stamp (urgency via freshness)
    const d = new Date();
    const months = [
      "January", "February", "March", "April", "May", "June", "July",
      "August", "September", "October", "November", "December",
    ];
    const dateStr = `${months[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`;
    root.querySelectorAll("[data-date]").forEach((el) => {
      el.textContent = dateStr;
    });

    // IP-based state/city — no URL parameters required
    let cancelled = false;
    detectVisitorGeo()
      .then((geo) => {
        if (cancelled || !rootRef.current) return;
        applyState(rootRef.current, geo.state);
        applyCity(rootRef.current, geo.city);
      })
      .catch(() => {
        /* keep defaults — never break the page */
      });

    // Pass incoming query params through to every CTA for tracking continuity
    const qs = window.location.search;
    root.querySelectorAll<HTMLAnchorElement>("[data-cta]").forEach((a) => {
      a.href =
        CTA_URL +
        (qs ? (CTA_URL.indexOf("?") > -1 ? "&" + qs.slice(1) : qs) : "");
    });

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <>
      <style>{PAGE_CSS}</style>
      <div ref={rootRef} dangerouslySetInnerHTML={{ __html: PAGE_HTML }} />
    </>
  );
}

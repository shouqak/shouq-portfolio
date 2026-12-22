import { useEffect, useRef, useState } from 'react';
import { fmtN } from '../engine';

const EMAIL = 'shouqalkanhal@gmail.com';
const MS_COL = ['#2a5bea', '#7a5af8', '#0f7a44'];

// "10+" → animate the number inside the string from 0 up to its final value.
function countText(lang, raw, k) {
  const s = String(raw);
  const fin = +s.replace(/[٠-٩]/g, c => '٠١٢٣٤٥٦٧٨٩'.indexOf(c)).replace(/\D/g, '');
  return s.replace(/[0-9٠-٩]+/, fmtN(lang, Math.round(fin * k)));
}

function GotChaos({ d, lang }) {
  const [gi, setGi] = useState(0);
  const g = d.gc[gi];
  return (
    <section id="got"><div className="wrap">
      <h2>{d.gotH}</h2>
      <p className="lead">{d.gotLead}</p>
      <div className="got">
        <div id="gcBtns" role="group">
          {d.gc.map((x, i) => (
            <button key={i} type="button" aria-pressed={i === gi} onClick={() => setGi(i)}>{x.t}</button>
          ))}
        </div>
        {/* key remounts the panel so the step animations replay */}
        <div className="gp" id="gcPanel" aria-live="polite" key={lang + gi}>
          <h3>{g.t}</h3>
          <ol>{g.s.map((x, i) => <li key={i} style={{ animationDelay: i * 130 + 'ms' }}>{x}</li>)}</ol>
          <p className="res" style={{ animationDelay: g.s.length * 130 + 80 + 'ms' }}>{g.r}</p>
          <a className="btn k" href="#contact">{d.gotCta}</a>
        </div>
      </div>
    </div></section>
  );
}

export function Cv({ d, lang, show, issues, result, h1Ref, onUndo, onQuickCv }) {
  const fmt = n => fmtN(lang, n);
  const [statK, setStatK] = useState(1);
  const [toastSt, setToastSt] = useState('');
  const [tick, setTick] = useState(false);
  const [copied, setCopied] = useState(false);
  const cardsRef = useRef(null);

  // Arrival: KPIs count up, then the "complete" status is stamped; issue cards tick when seen.
  useEffect(() => {
    if (!show) return;
    setTick(false); setToastSt('hide'); setStatK(0);
    const dur = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 750, t0 = performance.now();
    let raf;
    const frame = now => {
      const k = dur ? Math.min(1, (now - t0) / dur) : 1;
      setStatK(1 - Math.pow(1 - k, 3));
      if (k < 1) raf = requestAnimationFrame(frame); else setToastSt('stamp');
    };
    raf = requestAnimationFrame(frame);
    let io;
    if ('IntersectionObserver' in window && cardsRef.current) {
      io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { setTick(true); io.disconnect(); } }, { threshold: .25 });
      io.observe(cardsRef.current);
    }
    return () => { cancelAnimationFrame(raf); io?.disconnect(); };
  }, [show]);

  async function copy() {
    let ok = false;
    try { await navigator.clipboard.writeText(EMAIL); ok = true; } catch (e) {
      try {
        const t = document.createElement('textarea'); t.value = EMAIL; document.body.appendChild(t); t.select();
        ok = document.execCommand('copy'); t.remove();
      } catch (e2) { /* give up */ }
    }
    if (ok) { setCopied(true); setTimeout(() => setCopied(false), 2000); }
  }

  const sw = result ? d.sw(result.a, result.n, result.b, result.t, result.sk, fmt) : '';

  return (
    <main id="cv" className={show ? 'show' : ''}>
      <header className="rep"><div className="wrap">
        <div className="rephd">
          <span>{d.repT}</span><span aria-hidden="true">·</span><span>{d.repP}</span>
          <span className={'toast' + (toastSt === 'stamp' ? ' stampin' : '')} style={toastSt === 'hide' ? { opacity: 0 } : undefined}>
            {d.toast.replace('{n}', fmt(issues))}
          </span>
        </div>
        <div className="rephero">
          <div><h1 ref={h1Ref} tabIndex={-1}>{d.name}</h1><div className="role">{d.role}</div><p className="tagl">{d.tagline}</p></div>
        </div>
        <p className="sw" id="sw">{sw}</p>
      </div></header>

      <nav className="qnav" aria-label="Sections"><div className="wrap">
        <a href="#issues">{d.h2a}</a><a href="#got">{d.gotH}</a><a href="#toolkit">{d.tkH}</a><a href="#contact">{d.nvPlan}</a>
        <button className="qcv" type="button" onClick={onQuickCv}>{d.qcv}</button>
        <a className="pri" href="#contact">{d.talk}</a>
      </div></nav>

      <div className="wrap kpi">
        <h2>{d.kpiH}</h2>
        <div className="stats">
          {[1, 2, 3].map(i => (
            <div className="stat" key={i}><b data-k={'sv' + i}>{countText(lang, d['sv' + i], statK)}</b><span>{d['st' + i]}</span></div>
          ))}
        </div>
      </div>

      <section id="issues"><div className="wrap">
        <h2><span>{d.h2a}</span><small className="sub">{d.leada}</small></h2>
        <div className={'cards' + (tick ? ' tick' : '')} id="cards" ref={cardsRef}>
          {d.sto.map((x, i) => (
            <article className="card" key={i}>
              <div className="top"><span className="iid" dir="ltr">ISS-0{i + 1}</span><span className="ok" style={{ '--i': i }}>{d.done}</span></div>
              <h3>{x[0]}</h3>
              <dl>
                <dt className="p">{d.sP}</dt><dd>{x[1]}</dd>
                <dt className="a">{d.sA}</dt><dd>{x[2]}</dd>
                <dt className="r">{d.sR}</dt><dd>{x[3]}</dd>
              </dl>
            </article>
          ))}
        </div>
      </div></section>

      <GotChaos d={d} lang={lang} />

      <section id="toolkit"><div className="wrap">
        <h2>{d.tkH}</h2>
        <p className="lead">{d.tkLead}</p>
        <div className="tk" id="tk">
          {d.tk.map(([t, l]) => (
            <div key={t}><h3>{t}<span className="cnt">{fmt(l.length)}</span></h3><ul>{l.map(x => <li key={x}>{x}</li>)}</ul></div>
          ))}
        </div>
        <p className="edu">{d.edu}</p>
      </div></section>

      <div className="wrap"><section className="next" id="contact" style={{ borderTop: '2px dashed var(--ink)' }}>
        <div>
          <span className="tag">{d.pending}</span>
          <h2>{d.nxH}</h2>
          <p>{d.nxP}</p>
          <div className="acts">
            <a className="btn k" href={'mailto:' + EMAIL}>{d.approve}</a>
            <a className="btn" href="https://www.linkedin.com/in/shouqalkanhal" target="_blank" rel="noopener">LinkedIn</a>
            <a className="btn" href="ShouqAlkanhal_PM_CV.pdf" download="ShouqAlkanhal_PM_CV.pdf">{d.dlT}</a>
          </div>
          <p className="cl">
            <span>{d.mailL}</span> <b dir="ltr">{EMAIL}</b>{' '}
            <button className={"btn cvd-cp" + (copied ? " on" : "")} id="cpy" type="button" onClick={copy} aria-label={copied ? d.copiedT : d.copyT} title={copied ? d.copiedT : d.copyT}>{copied
              ? <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
              : <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><rect x="8.5" y="8.5" width="11" height="11" rx="2.5" fill="none" stroke="currentColor" strokeWidth="1.9" /><path d="M15.5 5.5v-.5a2 2 0 0 0-2-2H6.5a2 2 0 0 0-2 2V12a2 2 0 0 0 2 2H7" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" /></svg>}</button><br />
            <span>{d.liL}</span> <b dir="ltr">linkedin.com/in/shouqalkanhal</b>
          </p>
          <div className="acts"><button className="btn qcv" type="button" onClick={onQuickCv}>{d.qcv}</button></div>
        </div>
        <div>
          <h3 style={{ fontSize: 22, marginBottom: 12 }}>{d.msH}</h3>
          <div className="ms" id="chMs">
            {d.ms.map(([t, x], i) => (
              <div key={i}>
                <b>{t}</b>
                <span className="bar" aria-hidden="true"><i style={{ width: (i + 1) * 33.4 + '%', background: MS_COL[i] }} /></span>
                <span>{x}</span>
              </div>
            ))}
          </div>
        </div>
      </section></div>

      <p className="again"><button className="lnk undo" type="button" onClick={onUndo}>{d.undo}</button></p>
    </main>
  );
}

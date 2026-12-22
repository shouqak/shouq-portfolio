import { fmtN } from '../engine';

const SLOTS = [
  ['g1', '0', '24%'],
  ['g2', '18%', '32%'],
  ['g3', '42%', '36%'],
  ['g4', '74%', '14%'],
  ['g5', '86%', '14%'],
];

export function Board({ d, lang, els, step, cap, big }) {
  const fmt = n => fmtN(lang, n);
  const pct = Math.round((big.total - big.v) / big.total * 100);
  return (
    <div id="board" aria-hidden="true" ref={el => { els.board = el; }}>
      <div className="bh"><h3>{d.sortH}</h3><span>{d.sortSub}</span></div>
      <div className="pl">
        <div id="plFill" style={{ width: Math.max(0, Math.min(4, step)) * 20 + '%' }} />
        {[1, 2, 3, 4, 5].map(j => {
          const done = j - 1 < step, on = j - 1 === step;
          return (
            <div key={j} className={'stn' + (done ? ' done' : on ? ' on' : '')} id={'stn' + j}>
              <i>{done ? '✓' : fmt(j)}</i><span>{d['sn' + j]}</span>
            </div>
          );
        })}
      </div>
      <p className="cap" id="cap" aria-live="polite">{cap}</p>
      <div className="big">
        <b>{fmt(Math.round(big.v))}</b>
        <span>{d.bigL.replace('{n}', fmt(big.total))}</span>
        <div className="bar"><i style={{ width: pct + '%' }} /></div>
        <em>{fmt(pct) + (lang === 'ar' ? '٪' : '%')}</em>
      </div>
      <div className="cols">
        <div>
          <h4>{d.timeline}</h4>
          <div className="gr">
            {SLOTS.map(([id, start, width]) => [
              <span key={id + 'l'}>{d[id]}</span>,
              <div key={id} className="trk"><div className="slot" id={'t-' + id} style={{ insetInlineStart: start, width }} /></div>,
            ])}
          </div>
        </div>
        <div>
          <h4>{d.issues}</h4>
          <div className="iss">
            {['a1', 'a2', 'a3', 'a4'].map(id => <div key={id} className="slot" id={'t-' + id} />)}
          </div>
        </div>
      </div>
    </div>
  );
}

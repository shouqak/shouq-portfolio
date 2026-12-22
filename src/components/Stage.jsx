import { SPEC, GCOL, fmtN } from '../engine';

const CALL_COL = ['#e8392f', '#3366ff', '#7a5af8', '#f08a24', '#0e9384'];

// One floating item. Its className and style never change after mount,
// so React won't overwrite the classes and positions the engine sets.
function Item({ s, d, ok, register }) {
  const cls = 'it ' + s.c + (s.c === 'st' || s.c === 'al' ? ' drag' : '') + (s.extra ? ' x' : '');
  const style = s.c === 'br' ? { background: GCOL[s.id], ...(s.id === 'g4' ? { color: '#141414' } : null) } : undefined;
  let inner;
  if (s.extra) inner = <div className="in"><span>{d.x[s.xi]}</span></div>;
  else if (s.c === 'al') inner = (
    <div className="in">
      <span>{ok ? d[s.id + 'ok'] : d[s.id]}</span>
      <small>{ok ? d.solved : d[s.id + 'n']}</small>
    </div>
  );
  else if (s.c === 'em') inner = <><span>{d.e1}</span><small>{d.e1n}</small></>;
  else inner = <span>{d[s.id]}</span>;
  return <div ref={register} className={cls} style={style}>{inner}</div>;
}

export function Stage({ d, lang, els, okIds, issues, hint, onPointerDown, onGo }) {
  return (
    <div id="stage" ref={el => { els.stage = el; }} onPointerDown={e => onPointerDown(e.nativeEvent)}>
      <div id="decor" aria-hidden="true">
        {SPEC.map(s => (
          <Item key={s.id} s={s} d={d} ok={okIds.includes(s.id)} register={el => { if (el) els.items[s.id] = el; }} />
        ))}
      </div>
      <div id="cta" ref={el => { els.cta = el; }}>
        <p className="sr">{d.srIntro}</p>
        <p className="idl"><b>{d.whoN}</b> <span>{d.idT}</span></p>
        <p className="s" id="status">{d.status.replace('{n}', fmtN(lang, issues))}</p>
        <button id="go" type="button" onClick={onGo}>{d.go}</button>
        <p>{d.warn}</p>
      </div>
      <div id="hint" hidden={!hint}>{d.hint}</div>
    </div>
  );
}

export function Call({ d, call, onDecline, onAnswer }) {
  const k = d.callers[call.ci];
  const text = call.mode === 'talk'
    ? k.lines[call.line % k.lines.length]
    : d.ringing + (call.missed ? ' · ' + d.missed.replace('{n}', call.missed) : '');
  return (
    <div id="call" hidden={!call.show} aria-hidden="true" className={call.mode === 'talk' ? 'talk' : 'ringing'}>
      <div className="av" style={{ background: CALL_COL[call.ci] }}>{k.a}</div>
      <div><b>{k.n}</b><span>{text}</span></div>
      <div className="bt">
        <button id="dec" type="button" tabIndex={-1} onClick={onDecline}>{d.decline}</button>
        <button id="ans" type="button" tabIndex={-1} onClick={onAnswer}>{d.answer}</button>
      </div>
    </div>
  );
}

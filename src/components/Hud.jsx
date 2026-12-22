export function Hud({ d, els, skip, stamp, sr, onSkip, onLang }) {
  return (
    <>
      <div id="hud">
        <div id="who">
          <b>{d.whoN}</b><span>{d.whoT}</span>
          <button id="jump" type="button" title={d.skipTitle} onClick={onSkip}>{d.jumpT}</button>
        </div>
        <div id="meter"><span>{d.level}</span><i><b ref={el => { els.meter = el; }} /></i></div>
      </div>
      <button id="lang" type="button" onClick={onLang}>{d.other}</button>
      <button id="skip" type="button" hidden={!skip} title={d.skipTitle} onClick={onSkip}>{d.skipT}</button>
      <p className="sr" id="srLive" aria-live="polite">{sr}</p>
      <div id="toasts" aria-hidden="true" ref={el => { els.toasts = el; }} />
      <div id="stamp" className={stamp ? 'on' : ''}>{d.stampT}</div>
    </>
  );
}

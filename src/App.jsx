import { useLayoutEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { D } from './i18n';
import { createEngine, BASE_ISSUES } from './engine';
import { Hud } from './components/Hud';
import { Stage, Call } from './components/Stage';
import { Board } from './components/Board';
import { Cv } from './components/Cv';
import { CvDialog } from './components/CvDialog';

const initialLang = () => { try { return localStorage.getItem('sa-lang') || 'en'; } catch (e) { return 'en'; } };

export default function App() {
  const [lang, setLang] = useState(initialLang);
  const [extraN, setExtraN] = useState(0);
  const [okIds, setOk] = useState([]);
  const [call, setCall] = useState({ show: false, mode: 'ring', ci: 0, line: 0, missed: 0 });
  const [hint, setHint] = useState(false);
  const [skip, setSkip] = useState(false);
  const [stamp, setStamp] = useState(false);
  const [step, setStep] = useState(-1);
  const [cap, setCap] = useState('');
  const [sr, setSr] = useState('');
  const [big, setBig] = useState({ v: BASE_ISSUES, total: BASE_ISSUES });
  const [cvShow, setCvShow] = useState(false);
  const [result, setResult] = useState(null);

  const langRef = useRef(lang);
  langRef.current = lang;
  const els = useRef({ items: {} }).current; // DOM nodes the engine moves around
  const dialogRef = useRef(null);
  const h1Ref = useRef(null);
  const engine = useRef(null);
  const d = D[lang];
  const issues = BASE_ISSUES + extraN;

  useLayoutEffect(() => {
    const h = document.documentElement;
    h.lang = lang;
    h.dir = lang === 'ar' ? 'rtl' : 'ltr';
  }, [lang]);

  useLayoutEffect(() => {
    const e = createEngine({
      els,
      lang: () => langRef.current,
      sync: flushSync,
      dialogOpen: () => !!dialogRef.current?.open,
      focusH1: () => h1Ref.current?.focus({ preventScroll: true }),
      setExtraN, setOk, setCall, setHint, setSkip, setStamp, setStep, setCap, setSr, setCvShow, setResult,
      setBig: (v, total) => setBig({ v, total }),
    });
    engine.current = e;
    e.start();
    return () => e.destroy();
  }, []);

  // Text widths change with the language, so re-scatter the chaos after the new text renders.
  const mounted = useRef(false);
  useLayoutEffect(() => {
    if (!mounted.current) { mounted.current = true; return; }
    engine.current?.onLang();
  }, [lang]);

  const toggleLang = () => {
    const next = lang === 'en' ? 'ar' : 'en';
    try { localStorage.setItem('sa-lang', next); } catch (e) { /* ignore */ }
    setLang(next);
  };
  const openQuickCv = () => {
    const dlg = dialogRef.current;
    try { dlg.showModal(); } catch (err) { dlg.setAttribute('open', ''); }
  };
  const E = () => engine.current;

  return (
    <>
      <Hud d={d} els={els} skip={skip} stamp={stamp} sr={sr} onSkip={() => E().skipNow()} onLang={toggleLang} />
      <Stage
        d={d} lang={lang} els={els} okIds={okIds} issues={issues} hint={hint}
        onPointerDown={e => E().pointerDown(e)} onGo={() => E().order()}
      />
      <Call d={d} call={call} onDecline={() => E().decline()} onAnswer={() => E().answer()} />
      <Board d={d} lang={lang} els={els} step={step} cap={cap} big={big} />
      <Cv
        d={d} lang={lang} show={cvShow} issues={issues} result={result} h1Ref={h1Ref}
        onUndo={() => E().chaos()} onQuickCv={openQuickCv}
      />
      <CvDialog ref={dialogRef} />
    </>
  );
}

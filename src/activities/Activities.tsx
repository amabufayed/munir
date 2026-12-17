import { useMemo, useState } from 'react';
import type {
  Activity,
  MatchActivity,
  McqActivity,
  OrderActivity,
  PickImageActivity,
  SpotErrorActivity,
  TrueFalseActivity,
} from '../content/types';
import { phrases, pick } from '../content/phrases';
import { actions } from '../lib/storage';
import { MunirSays } from '../components/ui';
import Icon from '../components/Icon';
import { quote, t } from '../lib/i18n';

type Feedback = { ok: boolean; text: string } | null;

function shuffle<T>(arr: T[], seed: number): T[] {
  const a = arr.slice();
  let s = seed || 1;
  for (let i = a.length - 1; i > 0; i--) {
    s = (s * 9301 + 49297) % 233280;
    const j = Math.floor((s / 233280) * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function seedOf(id: string) {
  let h = 0;
  for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) % 100000;
  return h + 7;
}

function FeedbackBox({ fb, explain }: { fb: Feedback; explain?: string }) {
  if (!fb) return null;
  return (
    <MunirSays pose={fb.ok ? 'happy' : 'encourage'} expression={fb.ok ? 'happy' : 'smile'} size={90} live say={[fb.text]} className={`feedback ${fb.ok ? 'is-ok' : 'is-no'}`}>
      <strong>{fb.text}</strong>
      {fb.ok && explain && <p>{explain}</p>}
    </MunirSays>
  );
}

const typeLabel: Record<Activity['type'], string> = {
  mcq: t('اختر الإجابة الصحيحة'),
  trueFalse: t('صح أم خطأ؟'),
  match: t('طابِق'),
  order: t('رتّب'),
  spotError: t('اكتشف الخطأ'),
  pickImage: t('اختر الصورة الصحيحة'),
};

export function ActivityCard({ activity, index }: { activity: Activity; index: number }) {
  return (
    <section className="activity" aria-labelledby={`act-${activity.id}`}>
      <header className="activity__head">
        <span className="activity__num">{index + 1}</span>
        <span id={`act-${activity.id}`} className="activity__type">
          {typeLabel[activity.type]}
        </span>
      </header>
      <ActivityBody activity={activity} />
    </section>
  );
}

function ActivityBody({ activity }: { activity: Activity }) {
  switch (activity.type) {
    case 'mcq':
      return <Mcq a={activity} />;
    case 'trueFalse':
      return <TrueFalse a={activity} />;
    case 'match':
      return <Match a={activity} />;
    case 'order':
      return <Order a={activity} />;
    case 'spotError':
      return <SpotError a={activity} />;
    case 'pickImage':
      return <PickImage a={activity} />;
  }
}

function useFeedback(id: string) {
  const [fb, setFb] = useState<Feedback>(null);
  const answer = (ok: boolean) => {
    setFb({ ok, text: ok ? pick(phrases.correct) : pick(phrases.wrong) });
    if (ok) actions.solveActivity(id);
  };
  return { fb, answer, reset: () => setFb(null) };
}

function Mcq({ a }: { a: McqActivity }) {
  const { fb, answer } = useFeedback(a.id);
  const [chosen, setChosen] = useState<number | null>(null);
  const solved = fb?.ok;
  return (
    <div>
      <p className="activity__q">{a.question}</p>
      <div className="options">
        {a.options.map((o, i) => (
          <button
            key={i}
            type="button"
            className={`option ${chosen === i ? (i === a.answer ? 'is-ok' : 'is-no') : ''}`}
            disabled={solved}
            onClick={() => {
              setChosen(i);
              answer(i === a.answer);
            }}
          >
            {o}
          </button>
        ))}
      </div>
      <FeedbackBox fb={fb} explain={a.explain} />
    </div>
  );
}

function TrueFalse({ a }: { a: TrueFalseActivity }) {
  const { fb, answer } = useFeedback(a.id);
  const [chosen, setChosen] = useState<boolean | null>(null);
  return (
    <div>
      <p className="activity__q">{quote(a.statement)}</p>
      <div className="options options--row">
        {[true, false].map((v) => (
          <button
            key={String(v)}
            type="button"
            className={`option option--big ${chosen === v ? (v === a.answer ? 'is-ok' : 'is-no') : ''}`}
            disabled={fb?.ok}
            onClick={() => {
              setChosen(v);
              answer(v === a.answer);
            }}
          >
            {v ? t('✓ صح') : t('✗ خطأ')}
          </button>
        ))}
      </div>
      <FeedbackBox fb={fb} explain={a.explain} />
    </div>
  );
}

function Match({ a }: { a: MatchActivity }) {
  const rights = useMemo(() => shuffle(a.pairs.map((p, i) => ({ ...p, i })), seedOf(a.id)), [a]);
  const [selLeft, setSelLeft] = useState<number | null>(null);
  const [matched, setMatched] = useState<number[]>([]);
  const [wrong, setWrong] = useState<number | null>(null);
  const [fb, setFb] = useState<Feedback>(null);

  const tryMatch = (rightIdx: number) => {
    if (selLeft === null) return;
    if (selLeft === rightIdx) {
      const next = [...matched, rightIdx];
      setMatched(next);
      setSelLeft(null);
      setWrong(null);
      if (next.length === a.pairs.length) {
        setFb({ ok: true, text: pick(phrases.correct) });
        actions.solveActivity(a.id);
      } else setFb(null);
    } else {
      setWrong(rightIdx);
      setFb({ ok: false, text: pick(phrases.wrong) });
    }
  };

  return (
    <div>
      <p className="activity__q">{a.prompt}</p>
      <p className="activity__hint">{t('اختر من العمود الأول، ثم ما يناسبه من العمود الثاني.')}</p>
      <div className="match">
        <ul className="match__col" aria-label={t('العمود الأول')}>
          {a.pairs.map((p, i) => (
            <li key={i}>
              <button
                type="button"
                className={`option ${matched.includes(i) ? 'is-ok' : ''} ${selLeft === i ? 'is-sel' : ''}`}
                disabled={matched.includes(i)}
                aria-pressed={selLeft === i}
                onClick={() => setSelLeft(i)}
              >
                {p.icon && <Icon name={p.icon} size={28} />} {p.left}
              </button>
            </li>
          ))}
        </ul>
        <ul className="match__col" aria-label={t('العمود الثاني')}>
          {rights.map((p) => (
            <li key={p.i}>
              <button
                type="button"
                className={`option ${matched.includes(p.i) ? 'is-ok' : ''} ${wrong === p.i ? 'is-no' : ''}`}
                disabled={matched.includes(p.i) || selLeft === null}
                onClick={() => tryMatch(p.i)}
              >
                {p.right}
              </button>
            </li>
          ))}
        </ul>
      </div>
      <FeedbackBox fb={fb} />
    </div>
  );
}

function Order({ a }: { a: OrderActivity }) {
  const start = useMemo(() => {
    let s = shuffle(a.items.map((t, i) => ({ t, i })), seedOf(a.id));
    if (s.every((x, k) => x.i === k)) s = s.slice().reverse();
    return s;
  }, [a]);
  const [list, setList] = useState(start);
  const { fb, answer } = useFeedback(a.id);

  const move = (k: number, d: -1 | 1) => {
    const j = k + d;
    if (j < 0 || j >= list.length) return;
    const n = list.slice();
    [n[k], n[j]] = [n[j], n[k]];
    setList(n);
  };

  return (
    <div>
      <p className="activity__q">{a.prompt}</p>
      <p className="activity__hint">{t('استخدم الأسهم لتحريك كل بطاقة إلى مكانها الصحيح.')}</p>
      <ol className="order-list">
        {list.map((x, k) => (
          <li key={x.i} className={`order-item ${fb?.ok ? 'is-ok' : ''}`}>
            <span className="order-item__n">{k + 1}</span>
            <span className="order-item__t">{x.t}</span>
            <span className="order-item__btns">
              <button type="button" onClick={() => move(k, -1)} disabled={k === 0 || fb?.ok} aria-label={t('حرّك {x} إلى الأعلى', { x: quote(x.t) })}>
                ▲
              </button>
              <button type="button" onClick={() => move(k, 1)} disabled={k === list.length - 1 || fb?.ok} aria-label={t('حرّك {x} إلى الأسفل', { x: quote(x.t) })}>
                ▼
              </button>
            </span>
          </li>
        ))}
      </ol>
      {!fb?.ok && (
        <button type="button" className="btn btn--primary" onClick={() => answer(list.every((x, k) => x.i === k))}>
          {t('تحقّق من الترتيب')}
        </button>
      )}
      <FeedbackBox fb={fb} explain={a.explain} />
    </div>
  );
}

function SpotError({ a }: { a: SpotErrorActivity }) {
  const { fb, answer } = useFeedback(a.id);
  const [chosen, setChosen] = useState<number | null>(null);
  return (
    <div>
      <p className="activity__q">{a.prompt}</p>
      <div className="options">
        {a.sentences.map((s, i) => (
          <button
            key={i}
            type="button"
            className={`option option--text ${chosen === i ? (i === a.wrongIndex ? 'is-ok' : 'is-no') : ''}`}
            disabled={fb?.ok}
            onClick={() => {
              setChosen(i);
              answer(i === a.wrongIndex);
            }}
          >
            {s}
          </button>
        ))}
      </div>
      <FeedbackBox fb={fb} explain={a.explain} />
    </div>
  );
}

function PickImage({ a }: { a: PickImageActivity }) {
  const { fb, answer } = useFeedback(a.id);
  const [chosen, setChosen] = useState<number | null>(null);
  return (
    <div>
      <p className="activity__q">{a.question}</p>
      <div className="pick-grid">
        {a.options.map((o, i) => (
          <button
            key={i}
            type="button"
            className={`pick ${chosen === i ? (i === a.answer ? 'is-ok' : 'is-no') : ''}`}
            disabled={fb?.ok}
            onClick={() => {
              setChosen(i);
              answer(i === a.answer);
            }}
          >
            <Icon name={o.icon} size={56} />
            <span>{o.label}</span>
          </button>
        ))}
      </div>
      <FeedbackBox fb={fb} explain={a.explain} />
    </div>
  );
}

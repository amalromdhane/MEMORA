import { useState } from 'react';
import { Link } from 'react-router-dom';
import { detective } from '@/core/services';
import { passport } from '@/core/passport';
import { useAsync } from '@/core/useAsync';
import type { DetectiveAnswer, DetectiveQuestion, DetectiveResult } from '@/core/models';
import { PageHeader } from '@/components/PageHeader';
import { StatePanel } from '@/components/StatePanel';
import { StampEarned } from '@/components/StampEarned';

export default function Detective() {
  const { data, loading: loadingQuestions } = useAsync(() => detective.questions(), []);
  const questions = data ?? [];
  const [answers, setAnswers] = useState<DetectiveAnswer[]>([]);
  const [index, setIndex] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<DetectiveResult | null>(null);
  const current = questions[index] ?? null;
  const percent = Math.round((index / Math.max(questions.length, 1)) * 100);

  async function answer(q: DetectiveQuestion, optionId: string) {
    const next = [...answers.filter(a => a.questionId !== q.id), { questionId: q.id, optionId }];
    setAnswers(next);
    if (index < questions.length - 1) { setIndex(i => i + 1); return; }
    setSubmitting(true);
    try {
      setResult(await detective.submit(next));
      passport.stamp('detective');
    } finally {
      setSubmitting(false);
    }
  }

  function restart() { setAnswers([]); setIndex(0); setResult(null); }

  return (
    <div className="container">
      <PageHeader title="Detective" lead="Five questions reveal how you investigate." />
      {loadingQuestions || submitting ? <StatePanel />
        : result ? (
          <>
            <section className="card" aria-live="polite">
              <h2>{result.title}</h2>
              <p>{result.description}</p>
              <div className="row">
                <Link className="btn primary" to={{ pathname: '/exhibitions', hash: result.suggestedExhibitionId }}>See your gallery</Link>
                <button className="btn" type="button" onClick={restart}>Start again</button>
              </div>
            </section>
            <StampEarned stampId="detective" />
          </>
        )
        : current && (
          <section className="card" aria-labelledby="q">
            <div className="progress" role="progressbar" aria-label="Progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent}><span style={{ width: `${percent}%` }} /></div>
            <p className="muted">Question {index + 1} of {questions.length}</p>
            <h2 id="q">{current.text}</h2>
            <div className="options" role="group" aria-labelledby="q">
              {current.options.map(o => (
                <button key={o.id} type="button" className="btn opt" onClick={() => void answer(current, o.id)}>{o.label}</button>
              ))}
            </div>
            {index > 0 && <button className="btn back" type="button" onClick={() => setIndex(i => Math.max(0, i - 1))}>Previous question</button>}
          </section>
        )}
    </div>
  );
}

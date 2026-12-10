import { useEffect, useState } from 'react';
import { Brain, CalendarClock, CheckCircle2 } from 'lucide-react';

const ratings = [
  { value: 'missed', label: "Couldn't retrieve it", intervalDays: 1 },
  { value: 'partial', label: 'Partly recalled', intervalDays: 3 },
  { value: 'solid', label: 'Could teach it', intervalDays: 7 }
];

const formatDate = (value) => new Date(value).toLocaleDateString(undefined, {
  month: 'short',
  day: 'numeric'
});

const getDueLabel = (value) => {
  const dueDate = new Date(value);
  const today = new Date();
  const startOfToday = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const isToday = dueDate.getFullYear() === today.getFullYear()
    && dueDate.getMonth() === today.getMonth()
    && dueDate.getDate() === today.getDate();

  if (dueDate < startOfToday) return 'Overdue';
  return isToday ? 'Due today' : `Due ${formatDate(value)}`;
};

function RecallLoopPanel({ cards = [], recallPrompt, onPromptChange, onReview }) {
  const [attempts, setAttempts] = useState({});
  const [selectedRatings, setSelectedRatings] = useState({});
  const [statusMessage, setStatusMessage] = useState('');
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const interval = window.setInterval(() => setNow(Date.now()), 60_000);
    return () => window.clearInterval(interval);
  }, []);

  const dueCards = cards
    .filter((card) => card.status === 'due' || Date.parse(card.dueAt) <= now)
    .sort((a, b) => Date.parse(a.dueAt) - Date.parse(b.dueAt));
  const upcomingCards = cards
    .filter((card) => card.status !== 'due' && Date.parse(card.dueAt) > now)
    .sort((a, b) => Date.parse(a.dueAt) - Date.parse(b.dueAt));

  const submitRecall = (card) => {
    const attempt = (attempts[card.id] || '').trim();
    const rating = selectedRatings[card.id];
    if (!attempt || !rating) return;

    onReview(card.id, rating);
    const intervalDays = ratings.find((item) => item.value === rating)?.intervalDays;
    setAttempts((previous) => ({ ...previous, [card.id]: '' }));
    setSelectedRatings((previous) => ({ ...previous, [card.id]: '' }));
    setStatusMessage(`Recall saved. This prompt is scheduled again in ${intervalDays} ${intervalDays === 1 ? 'day' : 'days'}.`);
  };

  return (
    <section className="bg-themeCard border border-themeBorder rounded-lg p-5 sm:p-6 space-y-6" aria-labelledby="recall-loop-heading">
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 border-b border-themeBorder pb-4">
        <div>
          <h3 id="recall-loop-heading" className="flex items-center gap-2 text-base font-bold text-themeTextH">
            <Brain className="w-5 h-5 text-themeAccent" aria-hidden="true" />
            Recall loop
          </h3>
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-themeText">
            Turn a timer block into retrieval practice. Set one question, answer it from memory when the timer ends, then revisit it on a spaced schedule.
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-1.5 rounded-full border border-themeBorder bg-themeBg px-3 py-1.5 text-[11px] font-semibold text-themeText">
          <CalendarClock className="w-3.5 h-3.5 text-themeAccent" aria-hidden="true" />
          {dueCards.length} due
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] gap-6">
        <div>
          <label htmlFor="recall-prompt" className="block text-xs font-bold text-themeTextH mb-2">
            One question to retrieve later <span className="font-normal text-themeText">(optional)</span>
          </label>
          <textarea
            id="recall-prompt"
            rows={3}
            maxLength={280}
            value={recallPrompt}
            onChange={(event) => onPromptChange(event.target.value)}
            placeholder="For example: why does BFS find the shortest path in an unweighted graph?"
            className="w-full resize-y bg-themeBg border border-themeBorder p-3 text-sm text-themeTextH focus:outline-none focus:border-themeAccent"
          />
          <p className="mt-2 text-xs leading-relaxed text-themeText/75">
            {recallPrompt.trim()
              ? 'This question joins your due queue when the timer completes.'
              : 'The timer works as usual if you leave this blank.'}
          </p>
        </div>

        <div className="space-y-3" aria-live="polite">
          <div className="flex items-baseline justify-between gap-3">
            <h4 className="text-sm font-bold text-themeTextH">Due recall</h4>
            <span className="text-xs text-themeText">{dueCards.length} prompt{dueCards.length === 1 ? '' : 's'}</span>
          </div>

          {dueCards.length === 0 ? (
            <div className="border border-dashed border-themeBorder bg-themeBg p-4">
              <p className="text-sm font-semibold text-themeTextH">Nothing due right now.</p>
              <p className="mt-1 text-xs leading-relaxed text-themeText">
                {upcomingCards.length > 0
                  ? `${upcomingCards.length} prompt${upcomingCards.length === 1 ? '' : 's'} scheduled. Next review ${formatDate(upcomingCards[0].dueAt)}.`
                  : 'Add a question before your next timer block to build a small, useful review queue.'}
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {dueCards.map((card) => (
                <article key={card.id} className="border border-themeBorder bg-themeBg p-4 sm:p-5">
                  <div className="flex flex-wrap items-center gap-2 text-[10px] font-bold uppercase tracking-wide text-themeText/75">
                    <span className="rounded-full border border-themeAccent/20 bg-themeAccent/10 px-2.5 py-1 text-themeAccent">
                      {getDueLabel(card.dueAt)}
                    </span>
                    {card.taskTitle && <span className="truncate">{card.taskTitle}</span>}
                    {card.topic && <span className="rounded-full border border-themeBorder px-2.5 py-1">{card.topic}</span>}
                  </div>
                  <p className="mt-3 text-sm font-semibold leading-relaxed text-themeTextH">{card.prompt}</p>

                  <label htmlFor={`recall-attempt-${card.id}`} className="mt-4 block text-xs font-semibold text-themeTextH">
                    What can you recall without notes?
                  </label>
                  <textarea
                    id={`recall-attempt-${card.id}`}
                    rows={2}
                    value={attempts[card.id] || ''}
                    onChange={(event) => setAttempts((previous) => ({ ...previous, [card.id]: event.target.value }))}
                    placeholder="Write a short explanation from memory…"
                    className="mt-1.5 w-full resize-y bg-themeCard border border-themeBorder p-3 text-sm text-themeTextH focus:outline-none focus:border-themeAccent"
                  />

                  <fieldset className="mt-4">
                    <legend className="text-xs font-semibold text-themeTextH">How did retrieval feel?</legend>
                    <div className="mt-2 grid grid-cols-1 sm:grid-cols-3 gap-2">
                      {ratings.map((rating) => (
                        <label
                          key={rating.value}
                          className={`flex min-h-10 cursor-pointer items-center gap-2 border px-3 py-2 text-xs transition-colors ${
                            selectedRatings[card.id] === rating.value
                              ? 'border-themeAccent bg-themeAccent/10 text-themeTextH'
                              : 'border-themeBorder bg-themeCard text-themeText hover:border-themeAccent/50'
                          }`}
                        >
                          <input
                            type="radio"
                            name={`recall-rating-${card.id}`}
                            value={rating.value}
                            checked={selectedRatings[card.id] === rating.value}
                            onChange={() => setSelectedRatings((previous) => ({ ...previous, [card.id]: rating.value }))}
                            className="accent-themeAccent"
                          />
                          <span>{rating.label}</span>
                        </label>
                      ))}
                    </div>
                  </fieldset>

                  <div className="mt-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <span className="text-[11px] text-themeText/70">Your written attempt is not saved with the review card.</span>
                    <button
                      type="button"
                      onClick={() => submitRecall(card)}
                      disabled={!(attempts[card.id] || '').trim() || !selectedRatings[card.id]}
                      className="inline-flex items-center justify-center gap-2 rounded-md bg-themeAccent px-4 py-2.5 text-xs font-bold text-white transition-colors hover:bg-themeAccentHover disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                      Schedule next review
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>

      <p className="min-h-4 text-xs text-themeAccent" role="status" aria-live="polite">{statusMessage}</p>
    </section>
  );
}

export default RecallLoopPanel;

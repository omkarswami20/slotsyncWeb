import { useMemo, useState } from 'react';
import { useToast } from '../../app/hooks';
import { ErrorCard, PageHead, SkeletonCard } from '../../components/Feedback';
import { SelectField } from '../../components/Fields';
import {
  allTimeZones,
  browserTimeZone,
  sortRules,
  validateRules,
  WEEKDAYS,
} from '../../lib/schedule';
import { useMyScheduleQuery, useSaveScheduleMutation } from '../../services/api';
import { errorMessage, type Rule, type Schedule } from '../../types';

// Monday to Friday first, as most people think of the week.
const DAY_ORDER = [1, 2, 3, 4, 5, 6, 0];

function ScheduleEditor({ initial }: { initial: Schedule }) {
  const toast = useToast();
  const [save, { isLoading }] = useSaveScheduleMutation();
  const [timezone, setTimezone] = useState(initial.timezone ?? browserTimeZone());
  const [rules, setRules] = useState<Rule[]>(initial.rules);
  const [problem, setProblem] = useState('');

  const zones = useMemo(() => {
    const all = allTimeZones();
    return (all.includes(timezone) ? all : [timezone, ...all]).map((z) => ({ value: z, label: z }));
  }, [timezone]);

  const change = (next: Rule[]) => {
    setRules(next);
    setProblem('');
  };
  const update = (target: Rule, patch: Partial<Rule>) =>
    change(rules.map((r) => (r === target ? { ...r, ...patch } : r)));

  async function onSave() {
    const found = validateRules(rules);
    setProblem(found);
    if (found) return;
    try {
      await save({ timezone, rules: sortRules(rules) }).unwrap();
      toast('success', 'Availability saved.');
    } catch (err) {
      toast('error', errorMessage(err, 'Could not save your availability.'));
    }
  }

  return (
    <>
      <div className="card">
        <SelectField
          label="Your time zone"
          value={timezone}
          onValueChange={setTimezone}
          options={zones}
        />
        <p className="hint">
          Hours below are in this time zone, and stay the same through daylight-saving changes.
        </p>
      </div>

      <div className="card stack">
        <div className="toolbar">
          <div>
            <h2>Weekly hours</h2>
            <p className="sub">Add one or more time ranges for each day you work.</p>
          </div>
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() =>
              change([1, 2, 3, 4, 5].map((weekday) => ({ weekday, start: '09:00', end: '17:00' })))
            }
          >
            Mon–Fri, 09:00–17:00
          </button>
        </div>

        {DAY_ORDER.map((weekday) => {
          const dayRules = rules.filter((r) => r.weekday === weekday);
          return (
            <div className="rule-day" key={weekday}>
              <strong>{WEEKDAYS[weekday]}</strong>
              <div className="rule-list">
                {dayRules.length === 0 && <span className="hint">Not available</span>}
                {dayRules.map((r, i) => (
                  <div className="rule-row" key={i}>
                    <input
                      className="input"
                      type="time"
                      aria-label={`${WEEKDAYS[weekday]} start time`}
                      value={r.start}
                      onChange={(e) => update(r, { start: e.target.value })}
                    />
                    <span>to</span>
                    <input
                      className="input"
                      type="time"
                      aria-label={`${WEEKDAYS[weekday]} end time`}
                      value={r.end}
                      onChange={(e) => update(r, { end: e.target.value })}
                    />
                    <button
                      type="button"
                      className="icon-btn"
                      aria-label={`Remove ${WEEKDAYS[weekday]} range`}
                      onClick={() => change(rules.filter((x) => x !== r))}
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => change([...rules, { weekday, start: '09:00', end: '17:00' }])}
              >
                + Add range
              </button>
            </div>
          );
        })}

        {problem && (
          <div className="form-alert" role="alert">
            {problem}
          </div>
        )}
        <div className="row-actions">
          <button type="button" className="btn btn-primary" disabled={isLoading} onClick={onSave}>
            {isLoading ? 'Saving…' : 'Save availability'}
          </button>
        </div>
      </div>
    </>
  );
}

export function AvailabilityPage() {
  const schedule = useMyScheduleQuery();
  return (
    <>
      <PageHead
        title="Availability"
        subtitle="Set the hours customers can book you. Slots follow your services' durations."
      />
      {schedule.isLoading && <SkeletonCard />}
      {schedule.isError && <ErrorCard error={schedule.error} />}
      {/* The key remounts the editor with the saved values whenever the server copy changes. */}
      {schedule.data && (
        <ScheduleEditor key={JSON.stringify(schedule.data)} initial={schedule.data} />
      )}
    </>
  );
}

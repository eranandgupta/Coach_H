'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { Dumbbell, Plus, Trash2, Pencil, Copy, Trophy, ListChecks, Loader2, X, Clock } from 'lucide-react';
import { toast } from 'sonner';
import { progressApi, type DayBundle, type NewPR, type SetRow, type WorkoutRow } from './api';
import { Card, Empty, Field, Stat, UnitToggle, btnGhost, btnPrimary, fmtDate, fmtNum, inputCls, useWeightUnit } from './ui';
import {
  SET_KINDS, fmtDuration, fmtWeight, kgToUnit, parseDuration, prDetail, prPrevious, setKindOf, unitToKg, weightNum, workoutTotals,
  type ExercisePR, type SetKind, type WeightUnit,
} from '@/lib/progressCalc';

/** One row in the editor. Which fields matter depends on the exercise's kind. */
interface SetDraft { reps: string; weight: string; time: string; km: string }
interface ExerciseDraft { name: string; note: string; kind: SetKind; sets: SetDraft[] }
interface Draft { id?: number; title: string; durationMin: string; notes: string; exercises: ExerciseDraft[] }

const blankSet = (): SetDraft => ({ reps: '', weight: '', time: '', km: '' });
const blankExercise = (name = '', kind: SetKind = 'weights'): ExerciseDraft => ({ name, note: '', kind, sets: [blankSet()] });
const blankDraft = (): Draft => ({ title: '', durationMin: '', notes: '', exercises: [blankExercise()] });

const KIND_HINT: Record<SetKind, string> = {
  weights: 'Sets x reps x weight',
  cardio: 'Time and distance',
  stretch: 'Hold time or reps',
};
const NAME_PLACEHOLDER: Record<SetKind, string> = {
  weights: 'Exercise (e.g. Bench Press)',
  cardio: 'Cardio (e.g. Treadmill, Cycling, Skipping)',
  stretch: 'Stretch (e.g. Hamstring stretch)',
};

/** Stretch holds are typed in seconds ("30"), or mm:ss for long ones ("1:30"). */
const parseHold = (t: string): number | null => {
  const v = t.trim();
  if (!v) return null;
  if (v.includes(':')) return parseDuration(v);
  const n = Math.round(Number(v));
  return Number.isFinite(n) && n > 0 ? n : null;
};
const fmtHold = (sec: number) => (sec < 60 ? `${sec}s` : fmtDuration(sec));

const sameGroup = (a: { name: string; kind: string }, b: { exercise: string; kind?: string }) =>
  a.name.toLowerCase() === b.exercise.toLowerCase() && a.kind === setKindOf(b);

function toDraft(w: WorkoutRow, unit: WeightUnit): Draft {
  const groups: ExerciseDraft[] = [];
  for (const s of w.sets) {
    let g = groups[groups.length - 1];
    if (!g || !sameGroup(g, s)) {
      g = { name: s.exercise, note: s.exerciseNote ?? '', kind: setKindOf(s), sets: [] };
      groups.push(g);
    }
    g.sets.push({
      reps: s.reps ? String(s.reps) : '',
      weight: s.weightKg ? weightNum(s.weightKg, unit) : '',
      time: s.durationSec ? (g.kind === 'stretch' ? (s.durationSec < 60 ? String(s.durationSec) : fmtDuration(s.durationSec)) : fmtDuration(s.durationSec)) : '',
      km: s.distanceKm ? String(s.distanceKm) : '',
    });
  }
  return { id: w.id, title: w.title ?? '', durationMin: w.durationMin ? String(w.durationMin) : '', notes: w.notes ?? '', exercises: groups.length ? groups : [blankExercise()] };
}

/** Editor -> API rows (weights in kg). Rows with nothing to save are dropped. */
function flatten(d: Draft, unit: WeightUnit): SetRow[] {
  const out: SetRow[] = [];
  for (const e of d.exercises) {
    const exercise = e.name.trim();
    if (!exercise) continue;
    for (const s of e.sets) {
      const base = { exercise, exerciseNote: e.note.trim() || null, kind: e.kind };
      if (e.kind === 'weights') {
        const reps = Number(s.reps) || 0;
        if (reps > 0) out.push({ ...base, reps, weightKg: Math.round(unitToKg(Number(s.weight) || 0, unit) * 100) / 100 });
      } else if (e.kind === 'cardio') {
        const durationSec = parseDuration(s.time);
        const distanceKm = Number(s.km) || null;
        if (durationSec || distanceKm) out.push({ ...base, reps: 0, weightKg: 0, durationSec, distanceKm });
      } else {
        const durationSec = parseHold(s.time);
        const reps = Number(s.reps) || 0;
        if (durationSec || reps) out.push({ ...base, reps, weightKg: 0, durationSec });
      }
    }
  }
  return out;
}

/** Group a saved session's sets by exercise for display. */
function groupSets(w: WorkoutRow) {
  const out: { name: string; kind: SetKind; note: string | null; sets: SetRow[] }[] = [];
  for (const s of w.sets) {
    const last = out[out.length - 1];
    if (last && sameGroup(last, s)) last.sets.push(s);
    else out.push({ name: s.exercise, kind: setKindOf(s), note: s.exerciseNote ?? null, sets: [s] });
  }
  return out;
}

function setLabel(s: SetRow, unit: WeightUnit): string {
  const kind = setKindOf(s);
  if (kind === 'cardio') return [s.durationSec ? fmtDuration(s.durationSec) : null, s.distanceKm ? `${s.distanceKm} km` : null].filter(Boolean).join(' · ');
  if (kind === 'stretch') return [s.durationSec ? `${fmtHold(s.durationSec)} hold` : null, s.reps ? `${s.reps} reps` : null].filter(Boolean).join(' · ');
  return s.weightKg ? `${s.reps} x ${fmtWeight(s.weightKg, unit)}` : `${s.reps} reps`;
}

/** "12 sets · 96 reps · 2,400 kg volume · 15:00 cardio (2 km) · 4 stretches" */
function totalsLine(t: ReturnType<typeof workoutTotals>, unit: WeightUnit): string[] {
  const parts: string[] = [];
  if (t.sets) parts.push(`${t.sets} sets`, `${fmtNum(t.reps)} reps`, `${fmtNum(kgToUnit(t.volume, unit))} ${unit} volume`);
  if (t.cardioSec || t.cardioKm) parts.push(`${t.cardioSec ? `${fmtDuration(t.cardioSec)} ` : ''}cardio${t.cardioKm ? ` (${t.cardioKm} km)` : ''}`);
  if (t.stretchSets) parts.push(`${t.stretchSets} stretch${t.stretchSets === 1 ? '' : 'es'}${t.stretchSec ? ` (${fmtDuration(t.stretchSec)})` : ''}`);
  return parts;
}

export default function WorkoutTab({ bundle, userId, onChanged, prs }: { bundle: DayBundle; userId?: number | null; onChanged: () => void; prs: ExercisePR[] }) {
  const [draft, setDraft] = useState<Draft | null>(null);
  const [saving, setSaving] = useState(false);
  const [lastPRs, setLastPRs] = useState<NewPR[]>([]);
  const [unit, setUnit] = useWeightUnit();

  useEffect(() => { setDraft(null); setLastPRs([]); }, [bundle.date]);

  // Switching kg <-> lbs mid-entry converts what's already typed.
  const prevUnit = useRef(unit);
  useEffect(() => {
    const from = prevUnit.current;
    prevUnit.current = unit;
    if (from === unit) return;
    setDraft((d) => d && {
      ...d,
      exercises: d.exercises.map((e) => ({
        ...e,
        sets: e.sets.map((s) => (s.weight && Number(s.weight) ? { ...s, weight: weightNum(unitToKg(Number(s.weight), from), unit) } : s)),
      })),
    });
  }, [unit]);

  const suggestions = useMemo(() => {
    const names = new Set<string>();
    bundle.planned?.exercises.forEach((e) => names.add(e.name));
    prs.forEach((p) => names.add(p.exercise));
    return Array.from(names).sort();
  }, [bundle.planned, prs]);

  const prByKey = useMemo(() => new Map(prs.map((p) => [p.exerciseKey, p])), [prs]);
  const dayTotals = workoutTotals(bundle.workouts.flatMap((w) => w.sets));
  const dayMinutes = bundle.workouts.reduce((a, w) => a + (w.durationMin ?? 0), 0);
  const draftTotals = draft ? workoutTotals(flatten(draft, unit)) : null;

  const update = (fn: (d: Draft) => void) => setDraft((d) => { if (!d) return d; const c: Draft = JSON.parse(JSON.stringify(d)); fn(c); return c; });

  const loadPlan = () => {
    if (!bundle.planned?.exercises.length) return;
    const exercises = bundle.planned.exercises.map((e) => {
      const reps = String(e.reps ?? '').match(/\d+/)?.[0] ?? '';
      const count = Math.max(1, Math.min(10, e.sets ?? 1));
      return { ...blankExercise(e.name), sets: Array.from({ length: count }, () => ({ ...blankSet(), reps })) };
    });
    setDraft({ ...blankDraft(), title: bundle.planned.title, exercises });
  };

  const save = async () => {
    if (!draft) return;
    const badTime = draft.exercises.some((e) => e.kind !== 'weights' && e.sets.some((s) => s.time.trim() && (e.kind === 'cardio' ? parseDuration(s.time) : parseHold(s.time)) == null));
    if (badTime) { toast.error('Cardio time looks like 15 (minutes) or 15:30; stretch holds like 30 (seconds) or 1:30'); return; }
    const sets = flatten(draft, unit);
    if (!sets.length) { toast.error('Add at least one exercise: reps for weights, a time or distance for cardio, a hold or reps for stretching'); return; }
    setSaving(true);
    try {
      const payload = { id: draft.id, date: bundle.date, title: draft.title, durationMin: draft.durationMin, notes: draft.notes, sets };
      const res = await progressApi<{ newPRs: NewPR[] }>('workouts', { method: draft.id ? 'PUT' : 'POST', body: payload, userId });
      setDraft(null);
      setLastPRs(res.newPRs ?? []);
      if (res.newPRs?.length) {
        toast.success(`New personal record${res.newPRs.length > 1 ? 's' : ''}`, { description: res.newPRs.map((p) => `${p.exercise}: ${prDetail(p, unit)}`).join(' · ') });
      } else {
        toast.success('Workout saved');
      }
      onChanged();
    } catch (e: any) {
      toast.error(e.message || 'Could not save workout');
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id: number) => {
    if (!confirm('Delete this workout and all its sets?')) return;
    try {
      await progressApi('workouts', { method: 'DELETE', query: { id }, userId });
      toast.success('Workout deleted');
      onChanged();
    } catch (e: any) {
      toast.error(e.message || 'Could not delete');
    }
  };

  return (
    <div className="space-y-4">
      {lastPRs.length > 0 && (
        <div className="rounded-xl border border-brand-gold/40 bg-brand-gold/[0.08] p-4">
          <div className="flex items-start justify-between gap-2">
            <p className="flex items-center gap-2 text-sm font-bold text-white"><Trophy className="w-4 h-4 text-brand-gold" /> New personal record{lastPRs.length > 1 ? 's' : ''}</p>
            <button onClick={() => setLastPRs([])} className="text-gray-500 hover:text-white" aria-label="Dismiss"><X className="w-4 h-4" /></button>
          </div>
          <ul className="mt-2 space-y-1">
            {lastPRs.map((p, i) => (
              <li key={i} className="text-sm text-gray-200">
                <span className="font-semibold">{p.exercise}</span> — {prDetail(p, unit)}
                <span className="text-gray-500"> (was {prPrevious(p, unit)})</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="flex items-center justify-end gap-2">
        <span className="text-xs text-gray-500">Weights in</span>
        <UnitToggle unit={unit} onChange={setUnit} />
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        <Stat label="Sets" value={dayTotals.sets} />
        <Stat label="Reps" value={fmtNum(dayTotals.reps)} />
        <Stat label="Volume" value={`${fmtNum(kgToUnit(dayTotals.volume, unit))} ${unit}`} />
        <Stat label="Duration" value={dayMinutes ? `${dayMinutes} min` : '—'} />
      </div>

      {/* Coach's plan for this weekday */}
      {bundle.planned && bundle.planned.exercises.length > 0 && !draft && (
        <Card title={`Planned: ${bundle.planned.title}`} icon={ListChecks} action={<button onClick={loadPlan} className={btnGhost}><Copy className="w-3.5 h-3.5" /> Log this plan</button>}>
          <ul className="grid sm:grid-cols-2 gap-x-4 gap-y-1">
            {bundle.planned.exercises.map((e, i) => {
              const done = bundle.workouts.some((w) => w.sets.some((s) => s.exercise.toLowerCase().trim() === e.name.toLowerCase().trim()));
              return (
                <li key={i} className={`text-sm flex items-center justify-between gap-2 ${done ? 'text-emerald-400' : 'text-gray-300'}`}>
                  <span className="truncate">{e.name}</span>
                  <span className="text-xs text-gray-500 flex-shrink-0">{e.sets ? `${e.sets} x ${e.reps ?? ''}` : e.reps}</span>
                </li>
              );
            })}
          </ul>
        </Card>
      )}

      {/* Editor */}
      {draft ? (
        <Card title={draft.id ? 'Edit workout' : 'Log a workout'} icon={Dumbbell}>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 mb-3">
            <Field label="Session name"><input className={inputCls} placeholder="Push day, Legs..." value={draft.title} onChange={(e) => update((d) => { d.title = e.target.value; })} /></Field>
            <Field label="Duration (min)"><input className={inputCls} inputMode="numeric" placeholder="60" value={draft.durationMin} onChange={(e) => update((d) => { d.durationMin = e.target.value.replace(/[^\d]/g, ''); })} /></Field>
            <Field label="Session notes"><input className={inputCls} placeholder="Felt strong today" value={draft.notes} onChange={(e) => update((d) => { d.notes = e.target.value; })} /></Field>
          </div>

          <datalist id="progress-exercise-names">{suggestions.map((n) => <option key={n} value={n} />)}</datalist>

          <div className="space-y-3">
            {draft.exercises.map((ex, ei) => {
              const pr = ex.kind === 'weights' ? prByKey.get(ex.name.toLowerCase().replace(/\s+/g, ' ').trim()) : undefined;
              const cols = 'grid-cols-[2rem_1fr_1fr_2rem]';
              return (
                <div key={ei} className="rounded-lg border border-white/[0.08] bg-white/[0.02] p-3">
                  <div role="radiogroup" aria-label="Exercise type" className="flex flex-wrap items-center gap-1.5 mb-2">
                    {SET_KINDS.map((k) => (
                      <button
                        key={k.key}
                        role="radio"
                        aria-checked={ex.kind === k.key}
                        onClick={() => update((d) => { d.exercises[ei].kind = k.key; })}
                        className={`px-2.5 py-1 rounded-md text-[11px] font-semibold border transition-colors ${ex.kind === k.key ? 'bg-brand-blue/15 border-brand-blue/40 text-brand-blue' : 'bg-white/[0.03] border-white/10 text-gray-400 hover:text-white'}`}
                      >
                        {k.label}
                      </button>
                    ))}
                    <span className="text-[11px] text-gray-500 ml-1">{KIND_HINT[ex.kind]}</span>
                  </div>
                  <div className="flex items-center gap-2 mb-2">
                    <input list="progress-exercise-names" className={`${inputCls} font-semibold`} placeholder={NAME_PLACEHOLDER[ex.kind]} value={ex.name} onChange={(e) => update((d) => { d.exercises[ei].name = e.target.value; })} />
                    {draft.exercises.length > 1 && (
                      <button onClick={() => update((d) => { d.exercises.splice(ei, 1); })} className="p-2 text-gray-500 hover:text-rose-400" aria-label="Remove exercise"><Trash2 className="w-4 h-4" /></button>
                    )}
                  </div>
                  {pr && <p className="text-[11px] text-gray-500 mb-2">Your best: {fmtWeight(pr.maxWeight, unit)} x {pr.maxWeightReps} · most reps {pr.maxReps}</p>}
                  <div className="space-y-1.5">
                    <div className={`grid ${cols} gap-2 text-[11px] uppercase tracking-wide text-gray-500 px-0.5`}>
                      {ex.kind === 'weights' && <><span>Set</span><span>Reps</span><span>Weight ({unit})</span><span /></>}
                      {ex.kind === 'cardio' && <><span>#</span><span>Time (min or mm:ss)</span><span>Distance (km)</span><span /></>}
                      {ex.kind === 'stretch' && <><span>Set</span><span>Hold (sec)</span><span>Reps (optional)</span><span /></>}
                    </div>
                    {ex.sets.map((s, si) => (
                      <div key={si} className={`grid ${cols} gap-2 items-center`}>
                        <span className="text-xs font-bold text-gray-400 text-center">{si + 1}</span>
                        {ex.kind === 'weights' && (
                          <>
                            <input className={inputCls} inputMode="numeric" placeholder="10" aria-label="Reps" value={s.reps} onChange={(e) => update((d) => { d.exercises[ei].sets[si].reps = e.target.value.replace(/[^\d]/g, ''); })} />
                            <input className={inputCls} inputMode="decimal" placeholder="0" aria-label={`Weight in ${unit}`} value={s.weight} onChange={(e) => update((d) => { d.exercises[ei].sets[si].weight = e.target.value.replace(/[^\d.]/g, ''); })} />
                          </>
                        )}
                        {ex.kind === 'cardio' && (
                          <>
                            <input className={inputCls} placeholder="15:00" aria-label="Time" value={s.time} onChange={(e) => update((d) => { d.exercises[ei].sets[si].time = e.target.value.replace(/[^\d:]/g, ''); })} />
                            <input className={inputCls} inputMode="decimal" placeholder="2" aria-label="Distance in km" value={s.km} onChange={(e) => update((d) => { d.exercises[ei].sets[si].km = e.target.value.replace(/[^\d.]/g, ''); })} />
                          </>
                        )}
                        {ex.kind === 'stretch' && (
                          <>
                            <input className={inputCls} placeholder="30" aria-label="Hold in seconds" value={s.time} onChange={(e) => update((d) => { d.exercises[ei].sets[si].time = e.target.value.replace(/[^\d:]/g, ''); })} />
                            <input className={inputCls} inputMode="numeric" placeholder="—" aria-label="Reps" value={s.reps} onChange={(e) => update((d) => { d.exercises[ei].sets[si].reps = e.target.value.replace(/[^\d]/g, ''); })} />
                          </>
                        )}
                        <button onClick={() => update((d) => { d.exercises[ei].sets.splice(si, 1); if (!d.exercises[ei].sets.length) d.exercises[ei].sets.push(blankSet()); })} className="p-1.5 text-gray-600 hover:text-rose-400" aria-label="Remove set"><X className="w-3.5 h-3.5" /></button>
                      </div>
                    ))}
                  </div>
                  <div className="flex items-center gap-2 mt-2">
                    <button onClick={() => update((d) => { const last = d.exercises[ei].sets[d.exercises[ei].sets.length - 1]; d.exercises[ei].sets.push({ ...last }); })} className={btnGhost}>
                      <Plus className="w-3.5 h-3.5" /> {ex.kind === 'cardio' ? 'Add round' : 'Add set'}
                    </button>
                    <input className={`${inputCls} text-xs`} placeholder={ex.kind === 'cardio' ? 'Notes (speed, incline, intervals...)' : ex.kind === 'stretch' ? 'Notes (each side, how it felt...)' : 'Exercise notes (form, tempo...)'} value={ex.note} onChange={(e) => update((d) => { d.exercises[ei].note = e.target.value; })} />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="grid grid-cols-3 gap-2 mt-3">
            {SET_KINDS.map((k) => (
              <button key={k.key} onClick={() => update((d) => { d.exercises.push(blankExercise('', k.key)); })} className={btnGhost}>
                <Plus className="w-3.5 h-3.5" /> {k.label}
              </button>
            ))}
          </div>

          {draftTotals && (
            <p className="text-xs text-gray-400 mt-3">
              {draftTotals.exercises} exercise{draftTotals.exercises === 1 ? '' : 's'}
              {totalsLine(draftTotals, unit).map((p) => ` · ${p}`).join('')}
            </p>
          )}

          <div className="flex gap-2 mt-4">
            <button onClick={() => setDraft(null)} className={`${btnGhost} flex-1`}>Cancel</button>
            <button onClick={save} disabled={saving} className={`${btnPrimary} flex-[2]`}>{saving && <Loader2 className="w-4 h-4 animate-spin" />} {draft.id ? 'Save changes' : 'Save workout'}</button>
          </div>
        </Card>
      ) : (
        <button onClick={() => setDraft(blankDraft())} className={`${btnPrimary} w-full`}><Plus className="w-4 h-4" /> Log a workout</button>
      )}

      {/* Sessions on this day */}
      {bundle.workouts.length === 0 && !draft ? (
        <Empty icon={Dumbbell} text={`No workout logged for ${fmtDate(bundle.date, { weekday: 'long', day: 'numeric', month: 'short' })}`} />
      ) : (
        bundle.workouts.map((w) => {
          const t = workoutTotals(w.sets);
          return (
            <Card key={w.id} title={w.title || 'Workout'} icon={Dumbbell} action={
              <div className="flex gap-1">
                <button onClick={() => setDraft(toDraft(w, unit))} className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-white/5" aria-label="Edit"><Pencil className="w-3.5 h-3.5" /></button>
                <button onClick={() => remove(w.id)} className="p-1.5 rounded-lg text-gray-400 hover:text-rose-400 hover:bg-white/5" aria-label="Delete"><Trash2 className="w-3.5 h-3.5" /></button>
              </div>
            }>
              <p className="text-xs text-gray-500 mb-3 flex flex-wrap gap-x-3">
                {totalsLine(t, unit).map((p) => <span key={p}>{p}</span>)}
                {w.durationMin ? <span className="inline-flex items-center gap-1"><Clock className="w-3 h-3" />{w.durationMin} min</span> : null}
              </p>
              <div className="space-y-2">
                {groupSets(w).map((g, i) => (
                  <div key={i} className="text-sm">
                    <p className="text-white font-semibold">
                      {g.name}
                      {g.kind !== 'weights' && <span className="ml-2 align-middle text-[11px] font-semibold uppercase tracking-wide text-brand-blue">{g.kind === 'cardio' ? 'Cardio' : 'Stretching'}</span>}
                    </p>
                    <p className="text-gray-400 text-xs mt-0.5">{g.sets.map((s) => setLabel(s, unit)).join('  ·  ')}</p>
                    {g.note && <p className="text-gray-500 text-xs italic mt-0.5">{g.note}</p>}
                  </div>
                ))}
              </div>
              {w.notes && <p className="text-xs text-gray-400 mt-3 border-t border-white/5 pt-2">{w.notes}</p>}
            </Card>
          );
        })
      )}

      {/* Personal records (weight sets only) */}
      <Card title="Personal records" icon={Trophy}>
        {prs.length === 0 ? (
          <p className="text-sm text-gray-500">Records appear here once you log the same weights exercise twice.</p>
        ) : (
          <div className="overflow-x-auto -mx-1">
            <table className="w-full text-xs min-w-[420px]">
              <thead>
                <tr className="text-gray-500 text-left">
                  <th className="py-1.5 px-1 font-medium">Exercise</th>
                  <th className="py-1.5 px-1 font-medium">Heaviest</th>
                  <th className="py-1.5 px-1 font-medium">Most reps</th>
                  <th className="py-1.5 px-1 font-medium">Est. 1RM</th>
                  <th className="py-1.5 px-1 font-medium text-right">Sessions</th>
                </tr>
              </thead>
              <tbody>
                {prs.map((p) => (
                  <tr key={p.exerciseKey} className="border-t border-white/5">
                    <td className="py-1.5 px-1 text-white font-medium">{p.exercise}</td>
                    <td className="py-1.5 px-1 text-gray-300">{p.maxWeight ? `${fmtWeight(p.maxWeight, unit)} x ${p.maxWeightReps}` : '—'}<span className="block text-[11px] text-gray-500">{fmtDate(p.maxWeightDate)}</span></td>
                    <td className="py-1.5 px-1 text-gray-300">{p.maxReps}{p.maxRepsWeight ? ` @ ${fmtWeight(p.maxRepsWeight, unit)}` : ''}<span className="block text-[11px] text-gray-500">{fmtDate(p.maxRepsDate)}</span></td>
                    <td className="py-1.5 px-1 text-gray-300">{p.best1RM ? fmtWeight(p.best1RM, unit) : '—'}</td>
                    <td className="py-1.5 px-1 text-gray-400 text-right">{p.sessions}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}

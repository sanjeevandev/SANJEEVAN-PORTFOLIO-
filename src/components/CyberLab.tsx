import React, { useMemo, useState } from 'react';
import { Activity, ArrowRight, Check, Crosshair, LockKeyhole, RotateCcw, ShieldCheck, Terminal, Trophy, X } from 'lucide-react';

type Choice = { label: string; detail: string; correct: boolean; feedback: string };
type Scenario = {
  id: string;
  phase: string;
  title: string;
  brief: string;
  telemetry: string[];
  objective: string;
  choices: Choice[];
};

const SCENARIOS: Scenario[] = [
  {
    id: '01',
    phase: 'DETECTION',
    title: 'The impossible sign-in',
    brief: 'A user reports an unfamiliar sign-in alert. The event stream shows a successful login from a new region shortly after repeated failures.',
    telemetry: [
      '08:41:02  AUTH  user=analyst  result=FAIL  source=198.51.100.24',
      '08:41:11  AUTH  user=analyst  result=FAIL  source=198.51.100.24',
      '08:41:19  AUTH  user=analyst  result=SUCCESS  source=203.0.113.77',
      '08:42:03  SESSION  device=unknown  mfa=not_recorded',
    ],
    objective: 'What is the strongest first response?',
    choices: [
      { label: 'Treat it as suspicious', detail: 'Preserve the events and contain the unfamiliar session.', correct: true, feedback: 'Correct. The failure burst followed by a successful login from a new source is a strong account-compromise signal. Preserve evidence and contain the session.' },
      { label: 'Delete the login records', detail: 'Remove the noisy events and wait for another alert.', correct: false, feedback: 'Deleting telemetry destroys evidence. Keep the logs intact so the incident can be investigated.' },
      { label: 'Ignore the alert', detail: 'A different region always means the user is travelling.', correct: false, feedback: 'A location change alone is not proof, but the sequence of failures and unfamiliar successful access needs investigation.' },
    ],
  },
  {
    id: '02',
    phase: 'INVESTIGATION',
    title: 'The suspicious attachment',
    brief: 'A workstation opened an unexpected attachment. The endpoint reports a newly spawned process and an outbound connection to an unfamiliar host.',
    telemetry: [
      '10:16:44  MAIL  attachment=invoice_review.iso',
      '10:18:09  PROCESS  parent=explorer.exe  child=unknown.exe',
      '10:18:14  NETWORK  outbound=203.0.113.42:443',
      '10:18:20  EDR  alert=untrusted_process_network_activity',
    ],
    objective: 'Which action best protects evidence while reducing risk?',
    choices: [
      { label: 'Isolate the workstation', detail: 'Use the approved response process and preserve endpoint evidence.', correct: true, feedback: 'Correct. Network isolation can limit further communication while allowing responders to preserve and examine endpoint evidence.' },
      { label: 'Reformat immediately', detail: 'Wipe the device before collecting any information.', correct: false, feedback: 'Immediate wiping can destroy volatile and forensic evidence. Follow an evidence-preserving containment process.' },
      { label: 'Run the attachment again', detail: 'Reopen it to see whether the alert repeats.', correct: false, feedback: 'Do not execute a suspicious attachment again on a live workstation. Use an isolated analysis environment managed by responders.' },
    ],
  },
  {
    id: '03',
    phase: 'RESPONSE',
    title: 'The encrypted file alert',
    brief: 'Several files have changed unexpectedly and a note has appeared. The endpoint monitoring system reports rapid file modifications.',
    telemetry: [
      '14:02:01  FILE  modified_count=184  window=30s',
      '14:02:05  PROCESS  image=unknown  file_activity=high',
      '14:02:08  ALERT  category=possible_ransomware',
      '14:02:12  BACKUP  last_known_good=昨日  status=available',
    ],
    objective: 'What is the safest response priority?',
    choices: [
      { label: 'Contain and escalate', detail: 'Isolate affected systems through the incident-response process; protect backups.', correct: true, feedback: 'Correct. Containment and escalation help limit spread. Protect backups and validate recovery sources before restoring.' },
      { label: 'Pay immediately', detail: 'Assume payment guarantees recovery of every file.', correct: false, feedback: 'Payment does not guarantee recovery and can create further risk. Follow the organisation’s incident-response and legal processes.' },
      { label: 'Connect the backup drive', detail: 'Attach every backup to the affected machine.', correct: false, feedback: 'Connecting backups to a potentially compromised machine may expose them. Protect backup systems and validate a clean recovery path.' },
    ],
  },
];

export const CyberLab: React.FC = () => {
  const [started, setStarted] = useState(false);
  const [round, setRound] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const scenario = SCENARIOS[round];
  const progress = useMemo(() => (finished ? 100 : started ? (round / SCENARIOS.length) * 100 : 0), [finished, started, round]);

  const choose = (index: number) => {
    if (selected !== null) return;
    setSelected(index);
    if (scenario.choices[index].correct) setScore((value) => value + 1);
  };

  const next = () => {
    if (round === SCENARIOS.length - 1) {
      setFinished(true);
      return;
    }
    setRound((value) => value + 1);
    setSelected(null);
  };

  const reset = () => {
    setStarted(false);
    setRound(0);
    setSelected(null);
    setScore(0);
    setFinished(false);
  };

  return (
    <section id="cyber-lab" className="relative overflow-hidden border-y px-6 py-24 sm:px-10 sm:py-32" style={{ backgroundColor: 'var(--bg-deep)', borderColor: 'var(--hairline)' }}>
      <div className="pointer-events-none absolute -right-32 top-10 h-96 w-96 rounded-full blur-3xl opacity-20" style={{ background: 'radial-gradient(circle, #C6A66B, transparent 68%)' }} />
      <div className="relative mx-auto max-w-7xl">
        <div className="mb-12 flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="type-kicker mb-3 flex items-center gap-2" style={{ color: 'var(--color-gold)' }}><span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: 'var(--color-gold)' }} /> INTERACTIVE SECURITY SIMULATION // 01</p>
            <h2 className="type-editorial font-medium">Cyber <span className="italic font-light">Operations Lab</span></h2>
          </div>
          <p className="max-w-lg text-sm leading-relaxed" style={{ color: 'var(--text-muted)' }}>Step into a simulated security operations desk. Read the telemetry, identify the risk and choose a responsible response. No real systems are accessed or changed.</p>
        </div>

        <div className="overflow-hidden rounded-[28px] border shadow-[var(--shadow-editorial)]" style={{ borderColor: 'var(--hairline)', backgroundColor: 'var(--bg-card)' }}>
          <div className="flex flex-wrap items-center justify-between gap-4 border-b px-5 py-4 sm:px-7" style={{ borderColor: 'var(--hairline)', backgroundColor: 'var(--glass-bg)' }}>
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl" style={{ backgroundColor: 'var(--color-pc935)', color: 'var(--color-gold)' }}><ShieldCheck className="h-5 w-5" /></div>
              <div><p className="type-micro" style={{ color: 'var(--color-gold)' }}>SANJEEVAN V // TRAINING SIMULATOR</p><p className="text-sm font-semibold">INCIDENT ZERO</p></div>
            </div>
            <div className="flex items-center gap-4 text-[10px] font-semibold uppercase tracking-[0.18em]" style={{ color: 'var(--text-muted)' }}>
              <span className="inline-flex items-center gap-1.5"><Activity className="h-3.5 w-3.5" /> SIMULATION</span>
              <span className="inline-flex items-center gap-1.5"><LockKeyhole className="h-3.5 w-3.5" /> SANDBOX ONLY</span>
            </div>
          </div>

          <div className="grid lg:grid-cols-[0.85fr_1.5fr]">
            <aside className="border-b p-6 sm:p-8 lg:border-b-0 lg:border-r" style={{ borderColor: 'var(--hairline)', backgroundColor: 'var(--bg-deep)' }}>
              <div className="mb-7 flex items-center justify-between"><span className="type-micro" style={{ color: 'var(--color-gold)' }}>MISSION STATUS</span><Crosshair className="h-4 w-4" style={{ color: 'var(--color-gold)' }} /></div>
              <div className="mb-2 flex items-end justify-between"><span className="font-serif-editorial text-4xl">{started ? (finished ? '03' : String(round + 1).padStart(2, '0')) : '00'}</span><span className="type-micro" style={{ color: 'var(--text-muted)' }}> / 03 CASES</span></div>
              <div className="h-1.5 overflow-hidden rounded-full" style={{ backgroundColor: 'var(--hairline)' }}><div className="h-full rounded-full transition-all duration-500" style={{ width: progress + '%', backgroundColor: 'var(--color-gold)' }} /></div>
              <div className="mt-7 space-y-3">
                {SCENARIOS.map((item, index) => <div key={item.id} className="flex items-center gap-3 rounded-xl border p-3" style={{ borderColor: started && index === round && !finished ? 'var(--color-gold)' : 'var(--hairline)', backgroundColor: started && index === round && !finished ? 'var(--glass-bg)' : 'transparent' }}>
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-[10px]" style={{ borderColor: 'var(--hairline)', color: index < round || finished ? 'var(--color-gold)' : 'var(--text-muted)' }}>{index < round || finished ? <Check className="h-3.5 w-3.5" /> : item.id}</span>
                  <div className="min-w-0"><p className="type-micro" style={{ color: 'var(--text-muted)' }}>{item.phase}</p><p className="truncate text-xs font-semibold">{item.title}</p></div>
                </div>)}
              </div>
              <div className="mt-7 rounded-xl border p-4" style={{ borderColor: 'var(--hairline)' }}>
                <p className="type-micro mb-2" style={{ color: 'var(--color-gold)' }}>ANALYST SCORE</p>
                <p className="font-serif-editorial text-3xl">{score}<span className="ml-1 text-base" style={{ color: 'var(--text-muted)' }}>/ 3</span></p>
              </div>
            </aside>

            <div className="min-w-0 p-6 sm:p-8 lg:p-10">
              {!started ? (
                <div className="flex min-h-[420px] flex-col justify-center">
                  <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl border" style={{ borderColor: 'var(--color-gold)', color: 'var(--color-gold)' }}><Terminal className="h-6 w-6" /></div>
                  <p className="type-micro mb-3" style={{ color: 'var(--color-gold)' }}>MISSION BRIEFING // 3 SCENARIOS</p>
                  <h3 className="font-serif-editorial text-4xl leading-tight sm:text-5xl">Think like an <span className="italic">analyst.</span></h3>
                  <p className="mt-5 max-w-xl text-sm leading-relaxed" style={{ color: 'var(--text-muted)' }}>Investigate three fictional security events. Each round gives you a short evidence trail and three possible actions. Choose carefully, learn from the feedback and complete the incident-response exercise.</p>
                  <div className="mt-8 flex flex-wrap gap-3 text-[10px] font-semibold uppercase tracking-[0.16em]" style={{ color: 'var(--text-muted)' }}><span className="rounded-full border px-3 py-2" style={{ borderColor: 'var(--hairline)' }}>3 CASES</span><span className="rounded-full border px-3 py-2" style={{ borderColor: 'var(--hairline)' }}>NO TIME LIMIT</span><span className="rounded-full border px-3 py-2" style={{ borderColor: 'var(--hairline)' }}>BEGINNER FRIENDLY</span></div>
                  <button type="button" onClick={() => setStarted(true)} className="mt-9 inline-flex w-fit items-center gap-3 rounded-full px-7 py-3.5 text-[11px] font-semibold uppercase tracking-[0.2em] transition-transform hover:-translate-y-0.5" style={{ backgroundColor: 'var(--color-gold)', color: '#241F21' }}>Enter simulation <ArrowRight className="h-4 w-4" /></button>
                </div>
              ) : finished ? (
                <div className="flex min-h-[420px] flex-col justify-center">
                  <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl" style={{ backgroundColor: 'var(--color-gold)', color: '#241F21' }}><Trophy className="h-6 w-6" /></div>
                  <p className="type-micro mb-3" style={{ color: 'var(--color-gold)' }}>SIMULATION COMPLETE</p>
                  <h3 className="font-serif-editorial text-5xl">{score === 3 ? 'Excellent work.' : score === 2 ? 'Good analysis.' : 'Keep investigating.'}</h3>
                  <p className="mt-4 text-sm" style={{ color: 'var(--text-muted)' }}>You identified {score} of 3 best-practice responses. Review the explanations and try again to improve your incident-response decisions.</p>
                  <button type="button" onClick={reset} className="mt-8 inline-flex w-fit items-center gap-3 rounded-full border px-6 py-3 text-[11px] font-semibold uppercase tracking-[0.18em]" style={{ borderColor: 'var(--color-gold)' }}><RotateCcw className="h-4 w-4" /> Replay simulation</button>
                </div>
              ) : (
                <div>
                  <div className="mb-6 flex items-center justify-between gap-4"><p className="type-micro" style={{ color: 'var(--color-gold)' }}>CASE {scenario.id} // {scenario.phase}</p><span className="text-[10px]" style={{ color: 'var(--text-muted)' }}>Choose one response</span></div>
                  <h3 className="font-serif-editorial text-3xl sm:text-4xl">{scenario.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed" style={{ color: 'var(--text-muted)' }}>{scenario.brief}</p>
                  <div className="mt-6 overflow-hidden rounded-xl border" style={{ borderColor: 'var(--hairline)', backgroundColor: 'var(--bg-deep)' }}>
                    <div className="flex items-center gap-2 border-b px-4 py-3" style={{ borderColor: 'var(--hairline)' }}><Terminal className="h-3.5 w-3.5" style={{ color: 'var(--color-gold)' }} /><span className="type-micro">EVENT TELEMETRY // SIMULATED</span></div>
                    <div className="space-y-2 p-4">{scenario.telemetry.map((line) => <p key={line} className="break-all font-mono text-[10px] leading-relaxed sm:text-xs" style={{ color: 'var(--text-muted)' }}>{line}</p>)}</div>
                  </div>
                  <p className="mt-7 text-sm font-semibold">{scenario.objective}</p>
                  <div className="mt-4 grid gap-3">
                    {scenario.choices.map((choice, index) => {
                      const active = selected === index;
                      const revealCorrect = selected !== null && choice.correct;
                      const revealWrong = active && !choice.correct;
                      return <button key={choice.label} type="button" disabled={selected !== null} onClick={() => choose(index)} className="rounded-xl border p-4 text-left transition-all duration-200 disabled:cursor-default" style={{ borderColor: revealCorrect ? 'var(--color-gold)' : revealWrong ? 'var(--color-pc935)' : 'var(--hairline)', backgroundColor: revealCorrect ? 'rgba(198,166,107,0.13)' : revealWrong ? 'rgba(36,31,33,0.06)' : 'var(--bg-card)' }}>
                        <span className="flex items-center justify-between gap-3"><span className="text-sm font-semibold">{choice.label}</span>{revealCorrect ? <Check className="h-4 w-4" style={{ color: 'var(--color-gold)' }} /> : revealWrong ? <X className="h-4 w-4" /> : <ArrowRight className="h-4 w-4 opacity-40" />}</span>
                        <span className="mt-1 block text-xs leading-relaxed" style={{ color: 'var(--text-muted)' }}>{choice.detail}</span>
                      </button>;
                    })}
                  </div>
                  {selected !== null && <div className="mt-5 rounded-xl border p-4" style={{ borderColor: 'var(--color-gold)', backgroundColor: 'rgba(198,166,107,0.10)' }}><p className="type-micro mb-2" style={{ color: 'var(--color-gold)' }}>{scenario.choices[selected].correct ? 'ASSESSMENT // CORRECT' : 'ASSESSMENT // REVIEW'}</p><p className="text-sm leading-relaxed">{scenario.choices[selected].feedback}</p><button type="button" onClick={next} className="mt-4 inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-[10px] font-semibold uppercase tracking-[0.18em]" style={{ backgroundColor: 'var(--color-pc935)', color: 'var(--color-cream)' }}>{round === SCENARIOS.length - 1 ? 'View final result' : 'Next case'} <ArrowRight className="h-3.5 w-3.5" /></button></div>}
                </div>
              )}
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 border-t px-5 py-4 text-[9px] font-semibold uppercase tracking-[0.16em] sm:px-7" style={{ borderColor: 'var(--hairline)', color: 'var(--text-muted)' }}><span>Training concept · fictional telemetry · no live targets</span><span>Incident Zero / Sanjeevan V</span></div>
        </div>
      </div>
    </section>
  );
};

import { useState } from "react";
import ImprovementCard from "../components/ImprovementCard";
import { Button, EmptyState } from "../components/ui";
import { languages } from "../data";
import { usePageTitle, useStored, useSubmissions } from "../hooks";
import { Status, WorkItem } from "../types";
import { findAutoItems, findLanguage } from "../utils";

export default function ThingsToWorkOn() {
  usePageTitle("Things to work on");
  const [subs] = useSubmissions();
  const [manual, setManual] = useStored<WorkItem[]>("redcap-manual", []);
  const [statuses, setStatuses] = useStored<Record<string, Status>>("redcap-status", {});
  const [dismissed, setDismissed] = useStored<string[]>("redcap-dismissed", []);
  const [done] = useStored<string[]>("redcap-done", []);

  const [newLanguage, setNewLanguage] = useState("python");
  const [newTopic, setNewTopic] = useState("");
  const [note, setNote] = useState("");

  const topics = findLanguage(newLanguage)?.topics ?? [];
  const topicId = newTopic || topics[0]?.id || "";

  const key = (item: WorkItem) => `${item.languageId}/${item.topicId}`;
  const manualKeys = manual.map(key);
  const auto = findAutoItems(subs).filter((a) => !dismissed.includes(key(a)));
  const items = [...manual, ...auto.filter((a) => !manualKeys.includes(key(a)))];

  function addTopic() {
    if (!topicId || manualKeys.includes(`${newLanguage}/${topicId}`)) return;
    setManual([...manual, { languageId: newLanguage, topicId, manual: true, reason: note.trim() || "You added this topic to improve." }]);
    setDismissed(dismissed.filter((k) => k !== `${newLanguage}/${topicId}`));
    setNote("");
  }

  function remove(item: WorkItem) {
    if (item.manual) setManual(manual.filter((m) => key(m) !== key(item)));
    else setDismissed([...dismissed, key(item)]);
  }

  return (
    <>
      <h1 className="page-title">Things to work on</h1>
      <p className="muted page-sub">Topics that could use a little more practice. Everyone has some, and they get easier with time.</p>

      <section className="card">
        <h3>Add a topic yourself</h3>
        <div className="filters">
          <select className="select" value={newLanguage} onChange={(e) => { setNewLanguage(e.target.value); setNewTopic(""); }} aria-label="Language">
            {languages.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
          </select>
          <select className="select" value={topicId} onChange={(e) => setNewTopic(e.target.value)} aria-label="Topic">
            {topics.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
          </select>
          <input className="input" placeholder="Why is this hard? (optional)" aria-label="Why is this hard? (optional)" value={note} onChange={(e) => setNote(e.target.value)} />
          <Button onClick={addTopic}>Add topic</Button>
        </div>
      </section>

      {items.length === 0 ? (
        <section className="card">
          <EmptyState title="Nothing here right now" text="Topics will show up as you practise, or you can add your own above." />
        </section>
      ) : (
        <div className="grid-2">
          {items.map((item) => (
            <ImprovementCard
              key={key(item)}
              item={item}
              done={done}
              status={statuses[key(item)] ?? "Not started"}
              onStatus={(value) => setStatuses({ ...statuses, [key(item)]: value })}
              onRemove={() => remove(item)}
            />
          ))}
        </div>
      )}
    </>
  );
}

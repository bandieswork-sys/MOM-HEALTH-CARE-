const routine: [string, string[]][] = [
  ["Morning", ["Gentle wake-up, one step at a time", "Toileting with a safe, stable setup", "Hygiene and dressing, encouraging what she can do herself", "Breakfast and fluids", "Medication only as prescribed, then log it"]],
  ["Afternoon", ["Meal and fluids", "Gentle movement as advised by her clinician", "An activity she enjoys", "Rest"]],
  ["Evening", ["Meal and fluids", "Toileting", "Medication only as prescribed, then log it", "Prepare clothes for the next day"]],
  ["Night", ["Clear, well-lit path to the toilet", "Log any night waking", "Follow any prescribed night-time plan"]],
];

export default function Profile() {
  return (
    <>
      <section className="card">
        <h2>Emergency</h2>
        <p>Call emergency services immediately for sudden confusion, hallucinations, breathing difficulty, choking, stroke signs, or a serious fall. Do not wait for this app.</p>
        <p className="muted mt-2">Contacts, allergies, diagnoses and doctor details are kept in Notion (01 — Profile). Anything not verified there is Not Provided.</p>
      </section>
      <section className="card">
        <h2>Communication and safety</h2>
        <ul className="list-disc space-y-1 pl-5">
          <li>Give one simple step at a time.</li>
          <li>Allow extra time to respond before repeating or helping.</li>
          <li>Offer a limited number of meaningful choices.</li>
          <li>Never force unsafe movement.</li>
          <li>Keep bathroom pathways clear. Never use an unstable makeshift toilet setup.</li>
          <li>Coughing when eating or drinking, or sudden confusion: get help promptly.</li>
          <li>A missed task or dose is not the same as a refusal. Record what happened and why, if known.</li>
        </ul>
      </section>
      <section className="card">
        <h2>Daily routine guide</h2>
        <p className="muted mb-2">A flexible guide. It contains no medication times.</p>
        {routine.map(([t, items]) => (
          <div key={t}><h3>{t}</h3><ul className="list-disc pl-5">{items.map((i) => <li key={i}>{i}</li>)}</ul></div>
        ))}
      </section>
    </>
  );
}

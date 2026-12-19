import { useCallback, useEffect, useState } from "react";
import {
  ArrowUpRight,
  CalendarDays,
  Check,
  ChevronDown,
  Clock3,
  GraduationCap,
  LoaderCircle,
  Plus,
  Search,
  Sparkles,
  Trash2,
  Users,
  X,
} from "lucide-react";

const emptyWorkshop = { name: "", trainerName: "", date: "", availableSeats: "" };

function formatDate(value) {
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(value));
}

async function request(url, options) {
  const response = await fetch(url, {
    ...options,
    headers: { "Content-Type": "application/json", ...options?.headers },
  });
  const payload = await response.json();
  if (!response.ok) throw new Error(payload.message || "Something went wrong");
  return payload;
}

function App() {
  const [workshops, setWorkshops] = useState([]);
  const [registrations, setRegistrations] = useState({});
  const [loading, setLoading] = useState(true);
  const [formOpen, setFormOpen] = useState(false);
  const [workshopForm, setWorkshopForm] = useState(emptyWorkshop);
  const [studentForms, setStudentForms] = useState({});
  const [expanded, setExpanded] = useState({});
  const [search, setSearch] = useState("");
  const [notice, setNotice] = useState(null);
  const [busy, setBusy] = useState("");

  const showNotice = (message, type = "success") => {
    setNotice({ message, type });
    window.setTimeout(() => setNotice(null), 4200);
  };

  const loadWorkshops = useCallback(async () => {
    try {
      setLoading(true);
      setWorkshops(await request("/api/workshops"));
    } catch (error) {
      showNotice(error.message, "error");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadWorkshops();
  }, [loadWorkshops]);

  async function loadRegistrations(id) {
    try {
      const data = await request(`/api/workshops/${id}/registrations`);
      setRegistrations((current) => ({ ...current, [id]: data }));
    } catch (error) {
      showNotice(error.message, "error");
    }
  }

  async function addWorkshop(event) {
    event.preventDefault();
    setBusy("workshop");
    try {
      await request("/api/workshops", {
        method: "POST",
        body: JSON.stringify({ ...workshopForm, availableSeats: Number(workshopForm.availableSeats) }),
      });
      setWorkshopForm(emptyWorkshop);
      setFormOpen(false);
      showNotice("Workshop added. Ready for registration!");
      await loadWorkshops();
    } catch (error) {
      showNotice(error.message, "error");
    } finally {
      setBusy("");
    }
  }

  async function registerStudent(event, workshop) {
    event.preventDefault();
    const student = studentForms[workshop._id] || {};
    setBusy(workshop._id);
    try {
      await request("/api/registrations", {
        method: "POST",
        body: JSON.stringify({ ...student, workshopId: workshop._id }),
      });
      setStudentForms((current) => ({ ...current, [workshop._id]: { studentName: "", rollNumber: "" } }));
      showNotice(`${student.studentName} is registered for ${workshop.name}.`);
      await Promise.all([loadWorkshops(), loadRegistrations(workshop._id)]);
    } catch (error) {
      showNotice(error.message, "error");
      await loadWorkshops();
    } finally {
      setBusy("");
    }
  }

  async function deleteWorkshop(workshop) {
    if (!window.confirm(`Delete "${workshop.name}" and all of its registrations?`)) return;
    setBusy(workshop._id);
    try {
      await request(`/api/workshops/${workshop._id}`, { method: "DELETE" });
      setRegistrations((current) => {
        const next = { ...current };
        delete next[workshop._id];
        return next;
      });
      showNotice("Workshop and its registrations deleted.");
      await loadWorkshops();
    } catch (error) {
      showNotice(error.message, "error");
    } finally {
      setBusy("");
    }
  }

  const visibleWorkshops = workshops.filter((workshop) =>
    `${workshop.name} ${workshop.trainerName}`.toLowerCase().includes(search.toLowerCase())
  );
  const seatsLeft = workshops.reduce((sum, item) => sum + item.availableSeats, 0);

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="#" aria-label="Skillspace home">
          <span className="brand-mark"><Sparkles size={18} /></span>
          <span>skillspace<span className="brand-dot">.</span></span>
        </a>
        <div className="topbar-right">
          <span className="topbar-caption"><span className="live-dot" /> Student learning hub</span>
          <button className="avatar" aria-label="Student account">S</button>
        </div>
      </header>

      <main>
        <section className="hero">
          <div className="hero-copy">
            <div className="eyebrow"><span className="eyebrow-line" /> LEARN SOMETHING NEW</div>
            <h1>Your next skill<br />starts <span>here.</span></h1>
            <p>Small workshops. Big ideas. Find your people, learn by doing, and make something worth sharing.</p>
            <div className="hero-actions">
              <a className="button button-dark" href="#workshops">Explore workshops <ArrowUpRight size={16} /></a>
              <span className="hero-note"><span className="avatars"><i>A</i><i>R</i><i>M</i></span> made for curious minds</span>
            </div>
          </div>
          <div className="hero-art" aria-hidden="true">
            <div className="art-glow" />
            <div className="orbit orbit-one" /><div className="orbit orbit-two" />
            <div className="art-card art-card-main">
              <span className="art-icon"><GraduationCap size={24} /></span>
              <span className="art-card-label">YOUR NEXT CHAPTER</span>
              <strong>Curiosity<br />looks good<br />on you.</strong>
              <span className="art-card-bottom">LEARN · MAKE · GROW <ArrowUpRight size={14} /></span>
            </div>
            <div className="art-sticker"><Sparkles size={21} /><span>IDEAS<br />IN SESSION</span></div>
            <div className="art-sparkle sparkle-a">✳</div><div className="art-sparkle sparkle-b">✳</div>
          </div>
          <div className="hero-index">001 <span /> 004</div>
        </section>

        <section className="stats-strip" aria-label="Workshop summary">
          <div className="stat"><span className="stat-icon mint"><CalendarDays size={18} /></span><div><strong>{workshops.length.toString().padStart(2, "0")}</strong><span>workshops to explore</span></div></div>
          <span className="stat-divider" />
          <div className="stat"><span className="stat-icon lilac"><Users size={18} /></span><div><strong>{seatsLeft}</strong><span>open seats waiting</span></div></div>
          <span className="stat-divider" />
          <div className="stat"><span className="stat-icon peach"><Sparkles size={18} /></span><div><strong>100%</strong><span>curiosity encouraged</span></div></div>
          <span className="stats-aside">GOOD THINGS HAPPEN WHEN YOU SHOW UP <span>↗</span></span>
        </section>

        <section className="workshop-section" id="workshops">
          <div className="section-heading">
            <div>
              <div className="eyebrow"><span className="eyebrow-line" /> THE GOOD STUFF</div>
              <h2>Find your next <span>“aha.”</span></h2>
              <p>Pick a workshop, bring your questions, leave with a new skill.</p>
            </div>
            <button className="button button-accent" onClick={() => setFormOpen((open) => !open)}>
              {formOpen ? <X size={17} /> : <Plus size={17} />}{formOpen ? "Close form" : "Add a workshop"}
            </button>
          </div>

          {formOpen && (
            <form className="add-workshop-form" onSubmit={addWorkshop}>
              <div className="form-heading"><div><strong>Make room for a new idea.</strong><span>Share the details and invite students to join.</span></div><button type="button" className="icon-button" onClick={() => setFormOpen(false)} aria-label="Close form"><X size={18} /></button></div>
              <div className="form-grid workshop-fields">
                <label>Workshop name<input required maxLength="120" placeholder="e.g. Build your first website" value={workshopForm.name} onChange={(e) => setWorkshopForm({ ...workshopForm, name: e.target.value })} /></label>
                <label>Trainer name<input required maxLength="100" placeholder="e.g. Alex Morgan" value={workshopForm.trainerName} onChange={(e) => setWorkshopForm({ ...workshopForm, trainerName: e.target.value })} /></label>
                <label>Date<input required type="date" min={new Date().toISOString().slice(0, 10)} value={workshopForm.date} onChange={(e) => setWorkshopForm({ ...workshopForm, date: e.target.value })} /></label>
                <label>Available seats<input required type="number" min="1" step="1" placeholder="e.g. 24" value={workshopForm.availableSeats} onChange={(e) => setWorkshopForm({ ...workshopForm, availableSeats: e.target.value })} /></label>
              </div>
              <button className="button button-dark" disabled={busy === "workshop"}>{busy === "workshop" ? <LoaderCircle className="spin" size={16} /> : <Plus size={16} />} Publish workshop</button>
            </form>
          )}

          <div className="list-toolbar">
            <div className="list-label">UPCOMING WORKSHOPS <span>{workshops.length}</span></div>
            <label className="search-box"><Search size={16} /><input placeholder="Find a workshop..." value={search} onChange={(e) => setSearch(e.target.value)} /><kbd>⌘ K</kbd></label>
          </div>

          {loading ? (
            <div className="loading-state"><LoaderCircle className="spin" size={24} /><span>Finding good things for you...</span></div>
          ) : visibleWorkshops.length === 0 ? (
            <div className="empty-state"><span className="empty-icon"><Sparkles size={21} /></span><strong>{search ? "No workshops match that search." : "A little space for your next big idea."}</strong><p>{search ? "Try another name or trainer." : "There aren't any workshops yet. Add one to get things rolling."}</p>{!search && <button className="button button-dark" onClick={() => setFormOpen(true)}><Plus size={16} /> Add the first workshop</button>}</div>
          ) : (
            <div className="workshop-grid">
              {visibleWorkshops.map((workshop, index) => {
                const isFull = workshop.availableSeats === 0;
                const isExpanded = expanded[workshop._id];
                const count = registrations[workshop._id]?.length;
                const studentForm = studentForms[workshop._id] || { studentName: "", rollNumber: "" };
                return (
                  <article className={`workshop-card card-tone-${index % 4}`} key={workshop._id}>
                    <div className="card-topline"><span className="card-category"><span /> HANDS-ON SESSION</span><button className="delete-button" title="Delete workshop" aria-label={`Delete ${workshop.name}`} onClick={() => deleteWorkshop(workshop)} disabled={busy === workshop._id}><Trash2 size={16} /></button></div>
                    <h3>{workshop.name}</h3>
                    <div className="trainer-row"><span className="trainer-avatar">{workshop.trainerName.charAt(0).toUpperCase()}</span><div><small>YOUR GUIDE</small><span>{workshop.trainerName}</span></div></div>
                    <div className="card-meta"><span><CalendarDays size={15} />{formatDate(workshop.date)}</span><span className={isFull ? "seats-full" : ""}><Users size={15} />{isFull ? "Fully booked" : `${workshop.availableSeats} ${workshop.availableSeats === 1 ? "seat" : "seats"} left`}</span></div>
                    <form className="registration-form" onSubmit={(event) => registerStudent(event, workshop)}>
                      <div className="form-grid student-fields">
                        <label className="sr-only" htmlFor={`student-${workshop._id}`}>Student name</label>
                        <input id={`student-${workshop._id}`} required maxLength="100" placeholder="Your name" value={studentForm.studentName} onChange={(e) => setStudentForms({ ...studentForms, [workshop._id]: { ...studentForm, studentName: e.target.value } })} disabled={isFull} />
                        <label className="sr-only" htmlFor={`roll-${workshop._id}`}>Roll number</label>
                        <input id={`roll-${workshop._id}`} required maxLength="40" placeholder="Roll number" value={studentForm.rollNumber} onChange={(e) => setStudentForms({ ...studentForms, [workshop._id]: { ...studentForm, rollNumber: e.target.value } })} disabled={isFull} />
                      </div>
                      <button className={`register-button ${isFull ? "is-full" : ""}`} disabled={isFull || busy === workshop._id}>{busy === workshop._id ? <LoaderCircle className="spin" size={16} /> : isFull ? "No seats available" : <>Save your seat <ArrowUpRight size={15} /></>}</button>
                    </form>
                    <button className="registrations-toggle" onClick={() => {
                      setExpanded({ ...expanded, [workshop._id]: !isExpanded });
                      if (!isExpanded && !registrations[workshop._id]) loadRegistrations(workshop._id);
                    }}>
                      <span>{count === undefined ? "View registered students" : `${count} registered ${count === 1 ? "student" : "students"}`}</span><ChevronDown size={16} className={isExpanded ? "rotate" : ""} />
                    </button>
                    {isExpanded && <div className="registration-list">
                      {(registrations[workshop._id] || []).length === 0 ? <span className="no-registrations">No students registered yet.</span> : registrations[workshop._id].map((student) => <div className="student-row" key={student._id}><span className="student-check"><Check size={13} /></span><span>{student.studentName}</span><span className="roll-badge">{student.rollNumber}</span></div>)}
                    </div>}
                    <div className="card-foot"><span>MAKE SOMETHING CLICK</span><span>0{index + 1} <ArrowUpRight size={13} /></span></div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        <section className="bottom-note"><div className="note-icon"><Clock3 size={18} /></div><p><strong>A note for the curious:</strong> Seats are limited, but your questions aren't. Register early and show up ready to try something new.</p><span>YOU'VE GOT THIS <Sparkles size={15} /></span></section>
      </main>

      <footer><a className="brand footer-brand" href="#"><span className="brand-mark"><Sparkles size={15} /></span><span>skillspace<span className="brand-dot">.</span></span></a><span>BUILT FOR WHAT'S NEXT</span><span>LEARN A LITTLE. GROW A LOT. © 2025</span></footer>
      {notice && <div className={`toast ${notice.type}`} role="status"><span>{notice.type === "success" ? <Check size={16} /> : <X size={16} />}</span>{notice.message}<button onClick={() => setNotice(null)} aria-label="Dismiss notification"><X size={15} /></button></div>}
    </div>
  );
}

export default App;

"use client";
import { useState, useEffect, useCallback } from "react";

// ── Firebase SDK (loaded via CDN in index.html; here we use the compat globals)
// We'll use dynamic import for Firebase modules
const FIREBASE_CONFIG = {
  apiKey: "AIzaSyA51W5uaDyN9A3d0jARiQkfhp3b",
  authDomain: "nat-mek.firebaseapp.com",
  projectId: "nat-mek",
  storageBucket: "nat-mek.firebasestorage.app",
  messagingSenderId: "209086118548",
  appId: "1:209086118548:web:bd69a239c0f4b8",
};

// ── Design tokens
const NATE_COLOR = "#7C6FF7";   // Electric violet
const MEKLIT_COLOR = "#F5A623"; // Warm amber

const MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];
const DAYS = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];

function generateCode() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  return Array.from({length:6}, () => chars[Math.floor(Math.random()*chars.length)]).join("");
}

function getDaysInMonth(year, month) {
  return new Date(year, month + 1, 0).getDate();
}

function getFirstDayOfMonth(year, month) {
  return new Date(year, month, 1).getDay();
}

// ── Inline styles (no Tailwind dependency)
const css = {
  root: (dark) => ({
    minHeight: "100vh",
    background: dark
      ? "linear-gradient(135deg, #0d0f1a 0%, #111827 50%, #0d1117 100%)"
      : "linear-gradient(135deg, #f0f4ff 0%, #fafafa 50%, #f5f0ff 100%)",
    fontFamily: "'DM Sans', 'Segoe UI', sans-serif",
    color: dark ? "#e8eaf6" : "#1a1a2e",
    transition: "all 0.4s ease",
  }),
  glass: (dark) => ({
    background: dark ? "rgba(255,255,255,0.04)" : "rgba(255,255,255,0.75)",
    backdropFilter: "blur(20px)",
    border: `1px solid ${dark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.08)"}`,
    borderRadius: "20px",
    boxShadow: dark
      ? "0 8px 32px rgba(0,0,0,0.4)"
      : "0 8px 32px rgba(0,0,0,0.08)",
  }),
  btn: (color, outline=false, dark=true) => ({
    padding: "10px 22px",
    borderRadius: "12px",
    border: outline ? `1.5px solid ${color}` : "none",
    background: outline ? "transparent" : color,
    color: outline ? color : "#fff",
    fontWeight: "600",
    fontSize: "14px",
    cursor: "pointer",
    transition: "all 0.2s ease",
    letterSpacing: "0.02em",
  }),
  tag: (color) => ({
    display: "inline-block",
    padding: "2px 10px",
    borderRadius: "20px",
    background: color + "22",
    color: color,
    fontSize: "11px",
    fontWeight: "700",
    letterSpacing: "0.05em",
    border: `1px solid ${color}44`,
  }),
};

// ── Screens
function JoinScreen({ onJoin, dark }) {
  const [mode, setMode] = useState("create"); // create | join
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [joinCode, setJoinCode] = useState("");
  const [error, setError] = useState("");

  const inputStyle = {
    width: "100%",
    padding: "14px 18px",
    borderRadius: "14px",
    border: `1.5px solid ${dark ? "rgba(255,255,255,0.12)" : "rgba(0,0,0,0.12)"}`,
    background: dark ? "rgba(255,255,255,0.05)" : "rgba(255,255,255,0.9)",
    color: dark ? "#e8eaf6" : "#1a1a2e",
    fontSize: "15px",
    outline: "none",
    boxSizing: "border-box",
    fontFamily: "inherit",
    transition: "border 0.2s",
  };

  const generatedCode = generateCode();

  const handleCreate = () => {
    if (!name.trim()) { setError("Enter your name"); return; }
    const hCode = code || generatedCode;
    onJoin({ name: name.trim(), householdCode: hCode, color: NATE_COLOR });
  };

  const handleJoin = () => {
    if (!name.trim()) { setError("Enter your name"); return; }
    if (!joinCode.trim()) { setError("Enter the household code"); return; }
    onJoin({ name: name.trim(), householdCode: joinCode.trim().toUpperCase(), color: MEKLIT_COLOR });
  };

  return (
    <div style={{ minHeight:"100vh", display:"flex", alignItems:"center", justifyContent:"center", padding:"20px", ...css.root(dark) }}>
      <div style={{ width:"100%", maxWidth:"420px" }}>
        {/* Logo */}
        <div style={{ textAlign:"center", marginBottom:"40px" }}>
          <div style={{ fontSize:"36px", marginBottom:"8px" }}>🌙</div>
          <h1 style={{ margin:0, fontSize:"32px", fontWeight:"800", letterSpacing:"-0.03em", background:`linear-gradient(135deg, ${NATE_COLOR}, ${MEKLIT_COLOR})`, WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent" }}>
            Together
          </h1>
          <p style={{ margin:"6px 0 0", fontSize:"14px", opacity:0.5, fontWeight:"500" }}>Your shared calendar</p>
        </div>

        <div style={{ ...css.glass(dark), padding:"32px" }}>
          {/* Tabs */}
          <div style={{ display:"flex", gap:"8px", marginBottom:"28px", background: dark ? "rgba(0,0,0,0.3)" : "rgba(0,0,0,0.06)", borderRadius:"14px", padding:"4px" }}>
            {["create","join"].map(m => (
              <button key={m} onClick={() => { setMode(m); setError(""); }}
                style={{ flex:1, padding:"10px", borderRadius:"11px", border:"none", cursor:"pointer", fontWeight:"600", fontSize:"13px", transition:"all 0.2s",
                  background: mode===m ? (dark ? "rgba(124,111,247,0.3)" : "#fff") : "transparent",
                  color: mode===m ? NATE_COLOR : (dark ? "rgba(255,255,255,0.4)" : "rgba(0,0,0,0.4)"),
                  boxShadow: mode===m ? "0 2px 8px rgba(0,0,0,0.15)" : "none",
                }}>
                {m === "create" ? "Create Household" : "Join Household"}
              </button>
            ))}
          </div>

          <div style={{ display:"flex", flexDirection:"column", gap:"14px" }}>
            <input placeholder="Your name" value={name} onChange={e=>setName(e.target.value)} style={inputStyle} />

            {mode === "create" ? (
              <div>
                <p style={{ margin:"0 0 8px", fontSize:"12px", opacity:0.5, fontWeight:"600", letterSpacing:"0.06em", textTransform:"uppercase" }}>Your Household Code</p>
                <div style={{ ...css.glass(dark), padding:"16px 20px", borderRadius:"14px", textAlign:"center" }}>
                  <span style={{ fontSize:"28px", fontWeight:"800", letterSpacing:"0.15em", background:`linear-gradient(135deg, ${NATE_COLOR}, ${MEKLIT_COLOR})`, WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent" }}>
                    {generatedCode}
                  </span>
                  <p style={{ margin:"4px 0 0", fontSize:"11px", opacity:0.4 }}>Share this with your partner</p>
                </div>
                <input type="hidden" value={generatedCode} onChange={()=>{}} ref={el => { if(el) el.value = generatedCode; }} />
              </div>
            ) : (
              <input placeholder="Enter household code" value={joinCode} onChange={e=>setJoinCode(e.target.value.toUpperCase())}
                style={{ ...inputStyle, letterSpacing:"0.12em", fontWeight:"700", fontSize:"18px", textAlign:"center" }} />
            )}

            {error && <p style={{ margin:0, color:"#ff6b6b", fontSize:"13px", textAlign:"center" }}>{error}</p>}

            <button onClick={mode==="create" ? handleCreate : handleJoin}
              style={{ ...css.btn(NATE_COLOR), padding:"14px", fontSize:"15px", borderRadius:"14px", marginTop:"4px", background:`linear-gradient(135deg, ${NATE_COLOR}, ${MEKLIT_COLOR})` }}>
              {mode === "create" ? "Create & Enter →" : "Join Household →"}
            </button>
          </div>
        </div>

        <p style={{ textAlign:"center", marginTop:"20px", fontSize:"12px", opacity:0.3 }}>
          Built for the forgetful wife by the caring husband
        </p>
      </div>
    </div>
  );
}

function AddEventModal({ onClose, onSave, dark, userName, userColor }) {
  const [title, setTitle] = useState("");
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [time, setTime] = useState("");
  const [type, setType] = useState("event"); // event | reminder | appointment
  const [note, setNote] = useState("");

  const inputStyle = {
    width: "100%", padding: "12px 16px", borderRadius: "12px",
    border: `1.5px solid ${dark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.1)"}`,
    background: dark ? "rgba(255,255,255,0.05)" : "rgba(255,255,255,0.9)",
    color: dark ? "#e8eaf6" : "#1a1a2e", fontSize: "14px", outline: "none",
    boxSizing: "border-box", fontFamily: "inherit",
  };

  const typeColors = { event: NATE_COLOR, reminder: "#10b981", appointment: MEKLIT_COLOR };

  return (
    <div style={{ position:"fixed", inset:0, background:"rgba(0,0,0,0.6)", backdropFilter:"blur(8px)", display:"flex", alignItems:"center", justifyContent:"center", zIndex:1000, padding:"20px" }}>
      <div style={{ ...css.glass(dark), padding:"32px", width:"100%", maxWidth:"440px", borderRadius:"24px" }}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:"24px" }}>
          <h2 style={{ margin:0, fontSize:"20px", fontWeight:"800" }}>New Event</h2>
          <button onClick={onClose} style={{ background:"none", border:"none", color: dark ? "rgba(255,255,255,0.4)" : "rgba(0,0,0,0.3)", fontSize:"22px", cursor:"pointer", lineHeight:1 }}>×</button>
        </div>

        <div style={{ display:"flex", flexDirection:"column", gap:"14px" }}>
          {/* Type selector */}
          <div style={{ display:"flex", gap:"8px" }}>
            {["event","reminder","appointment"].map(t => (
              <button key={t} onClick={() => setType(t)}
                style={{ flex:1, padding:"8px", borderRadius:"10px", border:`1.5px solid ${type===t ? typeColors[t] : "transparent"}`, background: type===t ? typeColors[t]+"22" : (dark?"rgba(255,255,255,0.04)":"rgba(0,0,0,0.04)"), color: type===t ? typeColors[t] : (dark?"rgba(255,255,255,0.4)":"rgba(0,0,0,0.4)"), fontWeight:"600", fontSize:"12px", cursor:"pointer", textTransform:"capitalize", transition:"all 0.2s" }}>
                {t}
              </button>
            ))}
          </div>

          <input placeholder="Title *" value={title} onChange={e=>setTitle(e.target.value)} style={inputStyle} />
          <input type="date" value={date} onChange={e=>setDate(e.target.value)} style={inputStyle} />
          <input type="time" value={time} onChange={e=>setTime(e.target.value)} style={inputStyle} placeholder="Time (optional)" />
          <textarea placeholder="Note (optional)" value={note} onChange={e=>setNote(e.target.value)}
            style={{ ...inputStyle, resize:"vertical", minHeight:"80px" }} />

          <div style={{ display:"flex", gap:"10px", marginTop:"4px" }}>
            <button onClick={onClose} style={{ ...css.btn(dark?"rgba(255,255,255,0.1)":"rgba(0,0,0,0.1)", false, dark), flex:1, color: dark?"rgba(255,255,255,0.6)":"rgba(0,0,0,0.6)" }}>Cancel</button>
            <button onClick={() => {
              if (!title.trim() || !date) return;
              onSave({ id: Date.now().toString(), title: title.trim(), date, time, type, note: note.trim(), addedBy: userName, addedByColor: userColor, createdAt: new Date().toISOString() });
            }} style={{ ...css.btn(typeColors[type]), flex:2 }}>Save Event</button>
          </div>
        </div>
      </div>
    </div>
  );
}

function CalendarView({ events, currentMonth, currentYear, onMonthChange, onDayClick, dark, selectedDay }) {
  const daysInMonth = getDaysInMonth(currentYear, currentMonth);
  const firstDay = getFirstDayOfMonth(currentYear, currentMonth);
  const today = new Date();

  const eventsByDate = {};
  events.forEach(e => {
    if (!eventsByDate[e.date]) eventsByDate[e.date] = [];
    eventsByDate[e.date].push(e);
  });

  const cells = [];
  for (let i = 0; i < firstDay; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  return (
    <div>
      {/* Month nav */}
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:"20px" }}>
        <button onClick={() => onMonthChange(-1)}
          style={{ background:"none", border:`1px solid ${dark?"rgba(255,255,255,0.1)":"rgba(0,0,0,0.1)"}`, borderRadius:"10px", padding:"8px 14px", color: dark?"rgba(255,255,255,0.6)":"rgba(0,0,0,0.5)", cursor:"pointer", fontSize:"16px" }}>‹</button>
        <h2 style={{ margin:0, fontSize:"20px", fontWeight:"800", letterSpacing:"-0.02em" }}>
          {MONTHS[currentMonth]} {currentYear}
        </h2>
        <button onClick={() => onMonthChange(1)}
          style={{ background:"none", border:`1px solid ${dark?"rgba(255,255,255,0.1)":"rgba(0,0,0,0.1)"}`, borderRadius:"10px", padding:"8px 14px", color: dark?"rgba(255,255,255,0.6)":"rgba(0,0,0,0.5)", cursor:"pointer", fontSize:"16px" }}>›</button>
      </div>

      {/* Day headers */}
      <div style={{ display:"grid", gridTemplateColumns:"repeat(7,1fr)", gap:"4px", marginBottom:"8px" }}>
        {DAYS.map(d => (
          <div key={d} style={{ textAlign:"center", fontSize:"11px", fontWeight:"700", opacity:0.35, letterSpacing:"0.06em", padding:"4px 0" }}>{d}</div>
        ))}
      </div>

      {/* Calendar grid */}
      <div style={{ display:"grid", gridTemplateColumns:"repeat(7,1fr)", gap:"4px" }}>
        {cells.map((day, i) => {
          if (!day) return <div key={i} />;
          const dateStr = `${currentYear}-${String(currentMonth+1).padStart(2,"0")}-${String(day).padStart(2,"0")}`;
          const dayEvents = eventsByDate[dateStr] || [];
          const isToday = today.getDate()===day && today.getMonth()===currentMonth && today.getFullYear()===currentYear;
          const isSelected = selectedDay === dateStr;

          return (
            <div key={i} onClick={() => onDayClick(dateStr)}
              style={{ aspectRatio:"1", borderRadius:"12px", display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", cursor:"pointer", position:"relative", transition:"all 0.15s",
                background: isSelected ? `linear-gradient(135deg, ${NATE_COLOR}44, ${MEKLIT_COLOR}44)` : isToday ? (dark?"rgba(124,111,247,0.2)":"rgba(124,111,247,0.1)") : "transparent",
                border: isToday ? `1.5px solid ${NATE_COLOR}66` : isSelected ? `1.5px solid ${NATE_COLOR}` : "1.5px solid transparent",
              }}>
              <span style={{ fontSize:"13px", fontWeight: isToday||isSelected ? "800" : "500", color: isToday ? NATE_COLOR : "inherit" }}>{day}</span>
              {dayEvents.length > 0 && (
                <div style={{ display:"flex", gap:"2px", marginTop:"3px" }}>
                  {dayEvents.slice(0,3).map((e,idx) => (
                    <div key={idx} style={{ width:"5px", height:"5px", borderRadius:"50%", background: e.addedByColor }} />
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function EventCard({ event, dark }) {
  const typeEmoji = { event:"📅", reminder:"🔔", appointment:"🏥" };
  return (
    <div style={{ ...css.glass(dark), padding:"14px 18px", borderRadius:"16px", borderLeft:`3px solid ${event.addedByColor}` }}>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start" }}>
        <div style={{ flex:1 }}>
          <div style={{ display:"flex", alignItems:"center", gap:"8px", marginBottom:"4px" }}>
            <span style={{ fontSize:"14px" }}>{typeEmoji[event.type] || "📅"}</span>
            <span style={{ fontWeight:"700", fontSize:"14px" }}>{event.title}</span>
          </div>
          {event.time && <p style={{ margin:"0 0 4px", fontSize:"12px", opacity:0.5 }}>⏰ {event.time}</p>}
          {event.note && <p style={{ margin:"0 0 6px", fontSize:"12px", opacity:0.6 }}>{event.note}</p>}
          <span style={{ ...css.tag(event.addedByColor) }}>Added by {event.addedBy}</span>
        </div>
      </div>
    </div>
  );
}

// ── Main App
export default function TogetherApp() {
  const [dark, setDark] = useState(true);
  const [session, setSession] = useState(null); // { name, householdCode, color }
  const [events, setEvents] = useState([]);
  const [showAdd, setShowAdd] = useState(false);
  const [selectedDay, setSelectedDay] = useState(null);
  const [currentMonth, setCurrentMonth] = useState(new Date().getMonth());
  const [currentYear, setCurrentYear] = useState(new Date().getFullYear());
  const [newEventNotice, setNewEventNotice] = useState(null);
  const [firestore, setFirestore] = useState(null);

  // Load session from localStorage
  useEffect(() => {
    const saved = localStorage.getItem("together_session");
    if (saved) setSession(JSON.parse(saved));
  }, []);

  // Init Firebase
  useEffect(() => {
    if (!session) return;

    async function initFirebase() {
      try {
        const { initializeApp, getApps } = await import("https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js");
        const { getFirestore, collection, onSnapshot, addDoc, query, where } = await import("https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js");

        const app = getApps().length ? getApps()[0] : initializeApp(FIREBASE_CONFIG);
        const db = getFirestore(app);
        setFirestore({ db, collection, addDoc, query, where });

        // Real-time listener
        const q = query(collection(db, "events"), where("householdCode", "==", session.householdCode));
        const unsub = onSnapshot(q, (snap) => {
          const newEvents = snap.docs.map(d => ({ id: d.id, ...d.data() }));
          newEvents.sort((a,b) => new Date(a.date+' '+(a.time||'00:00')) - new Date(b.date+' '+(b.time||'00:00')));
          setEvents(prev => {
            // Detect new events from partner
            if (prev.length > 0) {
              const prevIds = new Set(prev.map(e => e.id));
              const added = newEvents.filter(e => !prevIds.has(e.id) && e.addedBy !== session.name);
              if (added.length > 0) setNewEventNotice(`${added[0].addedBy} added "${added[0].title}" 🎉`);
            }
            return newEvents;
          });
        });
        return unsub;
      } catch(err) {
        console.error("Firebase error:", err);
        // Fallback: local-only mode
        const saved = localStorage.getItem("together_events_" + session.householdCode);
        if (saved) setEvents(JSON.parse(saved));
      }
    }

    const cleanup = initFirebase();
    return () => { cleanup.then(unsub => unsub && unsub()); };
  }, [session]);

  const handleJoin = (sessionData) => {
    localStorage.setItem("together_session", JSON.stringify(sessionData));
    setSession(sessionData);
  };

  const handleSaveEvent = async (event) => {
    const eventWithCode = { ...event, householdCode: session.householdCode };

    if (firestore) {
      try {
        await firestore.addDoc(firestore.collection(firestore.db, "events"), eventWithCode);
      } catch(err) {
        console.error(err);
        // Fallback local
        const updated = [...events, eventWithCode];
        setEvents(updated);
        localStorage.setItem("together_events_" + session.householdCode, JSON.stringify(updated));
      }
    } else {
      const updated = [...events, { ...eventWithCode, id: Date.now().toString() }];
      setEvents(updated);
      localStorage.setItem("together_events_" + session.householdCode, JSON.stringify(updated));
    }
    setShowAdd(false);
  };

  const handleMonthChange = (dir) => {
    let m = currentMonth + dir;
    let y = currentYear;
    if (m > 11) { m = 0; y++; }
    if (m < 0) { m = 11; y--; }
    setCurrentMonth(m); setCurrentYear(y);
  };

  const selectedDayEvents = selectedDay ? events.filter(e => e.date === selectedDay) : [];
  const upcomingEvents = events.filter(e => new Date(e.date) >= new Date(new Date().toDateString())).slice(0, 5);

  if (!session) return <JoinScreen onJoin={handleJoin} dark={dark} />;

  return (
    <div style={{ ...css.root(dark), minHeight:"100vh" }}>
      {/* Toast notification */}
      {newEventNotice && (
        <div style={{ position:"fixed", top:"20px", left:"50%", transform:"translateX(-50%)", zIndex:2000,
          background:`linear-gradient(135deg, ${NATE_COLOR}, ${MEKLIT_COLOR})`, borderRadius:"50px", padding:"12px 24px",
          color:"#fff", fontWeight:"700", fontSize:"13px", boxShadow:"0 8px 32px rgba(0,0,0,0.3)", cursor:"pointer",
          animation:"slideDown 0.3s ease" }}
          onClick={() => setNewEventNotice(null)}>
          {newEventNotice} · tap to dismiss
        </div>
      )}

      {/* Header */}
      <div style={{ padding:"20px 24px 0", display:"flex", justifyContent:"space-between", alignItems:"center" }}>
        <div>
          <h1 style={{ margin:0, fontSize:"26px", fontWeight:"900", letterSpacing:"-0.03em",
            background:`linear-gradient(135deg, ${NATE_COLOR}, ${MEKLIT_COLOR})`, WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent" }}>
            Together ✦
          </h1>
          <p style={{ margin:"2px 0 0", fontSize:"12px", opacity:0.4, fontWeight:"500" }}>
            {session.householdCode} · Hi, {session.name}
          </p>
        </div>
        <div style={{ display:"flex", gap:"10px", alignItems:"center" }}>
          <button onClick={() => setDark(!dark)}
            style={{ background:"none", border:`1px solid ${dark?"rgba(255,255,255,0.1)":"rgba(0,0,0,0.1)"}`, borderRadius:"10px", padding:"8px 12px", cursor:"pointer", fontSize:"16px" }}>
            {dark ? "☀️" : "🌙"}
          </button>
          <button onClick={() => setShowAdd(true)}
            style={{ ...css.btn(NATE_COLOR), background:`linear-gradient(135deg, ${NATE_COLOR}, ${MEKLIT_COLOR})`, padding:"10px 18px", borderRadius:"12px" }}>
            + Add
          </button>
        </div>
      </div>

      {/* Main content */}
      <div style={{ padding:"20px 24px", display:"grid", gridTemplateColumns:"1fr", gap:"20px", maxWidth:"800px", margin:"0 auto" }}>

        {/* Legend */}
        <div style={{ display:"flex", gap:"16px" }}>
          <div style={{ display:"flex", alignItems:"center", gap:"6px" }}>
            <div style={{ width:"10px", height:"10px", borderRadius:"50%", background:NATE_COLOR }} />
            <span style={{ fontSize:"12px", opacity:0.6, fontWeight:"600" }}>Nate</span>
          </div>
          <div style={{ display:"flex", alignItems:"center", gap:"6px" }}>
            <div style={{ width:"10px", height:"10px", borderRadius:"50%", background:MEKLIT_COLOR }} />
            <span style={{ fontSize:"12px", opacity:0.6, fontWeight:"600" }}>Meklit</span>
          </div>
        </div>

        {/* Calendar */}
        <div style={{ ...css.glass(dark), padding:"24px" }}>
          <CalendarView
            events={events}
            currentMonth={currentMonth}
            currentYear={currentYear}
            onMonthChange={handleMonthChange}
            onDayClick={setSelectedDay}
            dark={dark}
            selectedDay={selectedDay}
          />
        </div>

        {/* Selected day events */}
        {selectedDay && (
          <div>
            <h3 style={{ margin:"0 0 12px", fontSize:"14px", fontWeight:"700", opacity:0.5, letterSpacing:"0.06em", textTransform:"uppercase" }}>
              {new Date(selectedDay + "T12:00:00").toLocaleDateString("en-US", { weekday:"long", month:"long", day:"numeric" })}
            </h3>
            {selectedDayEvents.length === 0 ? (
              <div style={{ ...css.glass(dark), padding:"20px", borderRadius:"16px", textAlign:"center", opacity:0.5, fontSize:"14px" }}>
                Nothing planned — <button onClick={() => setShowAdd(true)} style={{ background:"none", border:"none", color:NATE_COLOR, cursor:"pointer", fontWeight:"700", fontSize:"14px" }}>add something?</button>
              </div>
            ) : (
              <div style={{ display:"flex", flexDirection:"column", gap:"10px" }}>
                {selectedDayEvents.map(e => <EventCard key={e.id} event={e} dark={dark} />)}
              </div>
            )}
          </div>
        )}

        {/* Upcoming */}
        <div>
          <h3 style={{ margin:"0 0 12px", fontSize:"14px", fontWeight:"700", opacity:0.5, letterSpacing:"0.06em", textTransform:"uppercase" }}>Upcoming</h3>
          {upcomingEvents.length === 0 ? (
            <div style={{ ...css.glass(dark), padding:"20px", borderRadius:"16px", textAlign:"center", opacity:0.5, fontSize:"14px" }}>
              Your calendar is clear ✨
            </div>
          ) : (
            <div style={{ display:"flex", flexDirection:"column", gap:"10px" }}>
              {upcomingEvents.map(e => (
                <div key={e.id} style={{ ...css.glass(dark), padding:"14px 18px", borderRadius:"16px", borderLeft:`3px solid ${e.addedByColor}`, display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                  <div>
                    <p style={{ margin:0, fontWeight:"700", fontSize:"14px" }}>{e.title}</p>
                    <p style={{ margin:"3px 0 0", fontSize:"12px", opacity:0.4 }}>
                      {new Date(e.date + "T12:00:00").toLocaleDateString("en-US", { month:"short", day:"numeric" })}
                      {e.time && ` · ${e.time}`}
                    </p>
                  </div>
                  <span style={{ ...css.tag(e.addedByColor) }}>{e.addedBy}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <p style={{ textAlign:"center", fontSize:"11px", opacity:0.2, margin:"10px 0 30px", fontWeight:"500" }}>
          ✦ Together · For Nate & Meklit ✦
        </p>
      </div>

      {/* Add Modal */}
      {showAdd && (
        <AddEventModal
          onClose={() => setShowAdd(false)}
          onSave={handleSaveEvent}
          dark={dark}
          userName={session.name}
          userColor={session.color}
        />
      )}
    </div>
  );
}

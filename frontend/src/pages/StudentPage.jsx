import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Logo from "../components/Logo";
import BusArt from "../components/BusArt";
import Loader from "../components/Loader";
import SearchSelect from "../components/SearchSelect";
import "./StudentPage.css";

const SCHEDULE_API = "/api/schedules";

const toMinutes = (time24) => {
    const [hour, minute] = time24.split(":").map(Number);
    return hour * 60 + minute;
};

const splitTime = (time24) => {
    const [hour, minute] = time24.split(":").map(Number);
    return {
        clock: `${hour % 12 || 12}:${String(minute).padStart(2, "0")}`,
        period: hour >= 12 ? "PM" : "AM"
    };
};

const formatTime = (time24) => {
    const { clock, period } = splitTime(time24);
    return `${clock} ${period}`;
};

const formatWait = (minutes) => {
    if (minutes === 0) return "Now";
    const hours = Math.floor(minutes / 60);
    const rest = minutes % 60;
    if (!hours) return `${rest} min`;
    return rest ? `${hours} h ${rest} min` : `${hours} h`;
};

const skyFor = (hour) => {
    if (hour >= 5 && hour < 16) return "day";
    if (hour >= 16 && hour < 19) return "sunset";
    return "night";
};

function StudentPage() {
    const [schedules, setSchedules] = useState([]);
    const [status, setStatus] = useState("loading");
    const [to, setTo] = useState("");
    const [openId, setOpenId] = useState(null);
    const [showEarlier, setShowEarlier] = useState(false);
    const [now, setNow] = useState(new Date());

    useEffect(() => {
        const timer = setInterval(() => setNow(new Date()), 5000);
        return () => clearInterval(timer);
    }, []);

    useEffect(() => {
        fetch(SCHEDULE_API)
            .then((response) => {
                if (!response.ok) throw new Error("Request failed");
                return response.json();
            })
            .then((data) => {
                setSchedules(data);
                setStatus("ready");
            })
            .catch(() => setStatus("error"));
    }, []);

    const nowMinutes = now.getHours() * 60 + now.getMinutes();
    const departures = schedules
        .filter((s) => s.departureTime)
        .filter((s) => !to || s.destination === to)
        .map((s) => ({ ...s, wait: toMinutes(s.departureTime) - nowMinutes }))
        .sort((a, b) => a.departureTime.localeCompare(b.departureTime));

    const upcoming = departures.filter((s) => s.wait >= 0);
    const earlier = departures.filter((s) => s.wait < 0);
    const next = upcoming[0];

    // One menu entry per destination, with the next bus that goes there today.
    const destinations = [...new Set(schedules.map((s) => s.destination))].sort().map((name) => {
        const waits = schedules
            .filter((s) => s.destination === name && s.departureTime)
            .map((s) => ({ time: s.departureTime, wait: toMinutes(s.departureTime) - nowMinutes }))
            .filter((s) => s.wait >= 0)
            .sort((a, b) => a.wait - b.wait);
        return { name, next: waits[0], left: waits.length };
    });

    const destinationOptions = [
        { value: "", label: "All destinations", detail: "Show every bus" },
        ...destinations.map(({ name, next: soonest, left }) => ({
            value: name,
            label: name,
            detail: soonest ? `Next ${formatTime(soonest.time)} · ${left} left today` : "No more buses today",
            badge: soonest ? formatWait(soonest.wait) : undefined
        }))
    ];

    const pick = (name) => {
        setTo(name);
        setOpenId(null);
    };

    const greeting = now.getHours() < 12 ? "Good morning" : now.getHours() < 17 ? "Good afternoon" : "Good evening";

    const renderRow = (s, index) => {
        const open = openId === s.id;
        const left = s.wait < 0;
        const soon = !left && s.wait <= 30;
        const { clock, period } = splitTime(s.departureTime);
        const detailId = `departure-${s.id}`;

        return (
            <li
                key={s.id}
                className={`cl-row${open ? " is-open" : ""}${left ? " is-left" : ""}`}
                style={{ "--delay": `${Math.min(index, 8) * 60}ms` }}
            >
                <button
                    type="button"
                    className="cl-row-summary"
                    aria-expanded={open}
                    aria-controls={detailId}
                    onClick={() => setOpenId(open ? null : s.id)}
                >
                    <span className="cl-time">
                        {clock}
                        <small>{period}</small>
                    </span>

                    <span className="cl-info">
                        <span className="cl-destination">
                            <small>To</small> {s.destination}
                        </span>
                        <span className="cl-place">From {s.startLocation}</span>
                        <span className="cl-bus">{s.busNumber} · {s.busName}</span>
                    </span>

                    <span className="cl-side">
                        <span className={`cl-wait${soon ? " is-soon" : ""}`}>
                            {left ? "Left" : formatWait(s.wait)}
                        </span>
                        <span className="cl-more" aria-hidden="true">{open ? "▲" : "▼"}</span>
                    </span>
                </button>

                {open && (
                    <div className="cl-detail" id={detailId}>
                        <ol className="cl-line">
                            <li>
                                <span>From</span>
                                {s.startLocation}
                            </li>
                            <li>
                                <span>To</span>
                                {s.destination}
                            </li>
                        </ol>

                        <dl>
                            <div>
                                <dt>Route</dt>
                                <dd>{s.routeName}</dd>
                            </div>
                            <div>
                                <dt>Bus number</dt>
                                <dd>{s.busNumber}</dd>
                            </div>
                            <div>
                                <dt>Bus name</dt>
                                <dd>{s.busName}</dd>
                            </div>
                            <div>
                                <dt>Departs</dt>
                                <dd>{formatTime(s.departureTime)}</dd>
                            </div>
                        </dl>
                    </div>
                )}
            </li>
        );
    };

    return (
        <div className="cl">
            <div className={`cl-hero is-${skyFor(now.getHours())}`}>
                <header className="cl-header">
                    <div className="cl-brand">
                        <Logo />
                        <span>Campus Line</span>
                    </div>
                </header>

                <div className="cl-greeting">
                    <h1>{greeting}</h1>
                    <p>
                        {now.toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" })}
                        {" · "}
                        {now.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}
                    </p>
                </div>

                <BusArt />
            </div>

            <main className="cl-main">
                <section className="cl-planner" aria-label="Choose your trip">
                    <p className="cl-from">
                        From <strong>University Campus</strong>
                    </p>

                    <SearchSelect
                        label="Where do you want to go?"
                        value={to}
                        onChange={pick}
                        options={destinationOptions}
                    />

                    <div className={`cl-next${next ? "" : " is-info"}`} role="status" hidden={status === "loading"}>
                        {status === "error" && <p>The schedule could not be loaded. Please refresh the page.</p>}
                        {status === "ready" && !next && <p>No more departures today.</p>}
                        {status === "ready" && next && (
                            <>
                                <span>Next bus at <strong>{formatTime(next.departureTime)}</strong></span>
                                <strong className="cl-countdown" key={next.wait}>
                                    {next.wait === 0 ? "Now" : `in ${formatWait(next.wait)}`}
                                </strong>
                                {/* Fills up during the last hour before departure. */}
                                <span className="cl-track" aria-hidden="true">
                                    <span style={{ width: `${100 - (Math.min(next.wait, 60) / 60) * 100}%` }} />
                                </span>
                            </>
                        )}
                    </div>
                </section>

                {status === "loading" && <Loader />}

                {status === "ready" && (
                    <section>
                        <h2>Today’s buses</h2>
                        <p className="cl-hint">Tap a bus to see its details.</p>

                        {upcoming.length > 0 && <ul className="cl-board">{upcoming.map(renderRow)}</ul>}

                        {earlier.length > 0 && (
                            <>
                                <button
                                    type="button"
                                    className="cl-pill cl-earlier"
                                    aria-expanded={showEarlier}
                                    onClick={() => setShowEarlier(!showEarlier)}
                                >
                                    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                                        <path d="M3 12a9 9 0 1 0 3-6.7M3 4v4h4M12 8v4l3 2" />
                                    </svg>
                                    {showEarlier ? "Hide" : "Show"} earlier buses ({earlier.length})
                                </button>
                                {showEarlier && <ul className="cl-board">{earlier.map(renderRow)}</ul>}
                            </>
                        )}
                    </section>
                )}
            </main>

            <footer className="cl-footer">
                <div>
                    <div className="cl-brand">
                        <Logo />
                        <span>Campus Line</span>
                    </div>
                    <p>Unofficial schedule board for students. Times may change.</p>
                    <Link to="/login">Admin log in</Link>
                    <p className="cl-copy">© {now.getFullYear()} Campus Line</p>
                </div>
            </footer>
        </div>
    );
}

export default StudentPage;

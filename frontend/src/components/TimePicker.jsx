import { useEffect, useRef, useState } from "react";
import "./TimePicker.css";

const ITEM = 44; // height of one row, in pixels
const HOURS = Array.from({ length: 24 }, (_, i) => i);
const MINUTES = Array.from({ length: 60 }, (_, i) => i);

const pad = (n) => String(n).padStart(2, "0");

const parse = (time24) => {
    if (!time24) return { hour: null, minute: null };
    const [hour, minute] = time24.split(":").map(Number);
    return { hour, minute };
};

const readable = (hour, minute) => `${hour % 12 || 12}:${pad(minute)} ${hour >= 12 ? "PM" : "AM"}`;

// One scrolling column. Whatever row stops in the middle becomes the selection.
function Wheel({ title, values, selected, start, touchedRef, onPick }) {
    const box = useRef(null);
    const timer = useRef(null);

    // put the column at its starting row when it first appears
    useEffect(() => {
        box.current.scrollTop = (selected ?? start) * ITEM;
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    useEffect(() => () => clearTimeout(timer.current), []);

    const goTo = (index) => box.current.scrollTo({ top: index * ITEM, behavior: "smooth" });

    const choose = (value) => {
        touchedRef.current = true;
        onPick(value);
        goTo(value);
    };

    const onScroll = () => {
        if (!touchedRef.current) return; // ignore the scroll we did ourselves on start
        clearTimeout(timer.current);
        timer.current = setTimeout(() => {
            const index = Math.min(values.length - 1, Math.max(0, Math.round(box.current.scrollTop / ITEM)));
            if (index !== selected) onPick(index);
        }, 120);
    };

    const onKeyDown = (event) => {
        const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
        if (!step) return;
        event.preventDefault();
        choose(Math.min(values.length - 1, Math.max(0, (selected ?? start) + step)));
    };

    return (
        <div className="tp-col">
            <span className="tp-title">{title}</span>
            <div
                className="tp-wheel"
                ref={box}
                role="listbox"
                tabIndex={0}
                aria-label={title}
                onScroll={onScroll}
                onKeyDown={onKeyDown}
                onPointerDown={() => { touchedRef.current = true; }}
                onWheel={() => { touchedRef.current = true; }}
            >
                {values.map((value) => (
                    <div
                        key={value}
                        role="option"
                        aria-selected={value === selected}
                        className="tp-item"
                        onClick={() => choose(value)}
                    >
                        {pad(value)}
                    </div>
                ))}
            </div>
        </div>
    );
}

/*
 * Two scrolling columns for hour and minute. value and onChange use 24-hour "HH:MM".
 * Give it a new `key` to start over from a different value.
 */
function TimePicker({ label, value, onChange }) {
    const [time, setTime] = useState(() => parse(value));
    const [round, setRound] = useState(0); // remounts the columns after Now or Clear
    const touchedRef = useRef(false);

    const update = (part, v) => {
        const next = { ...time, [part]: v };
        setTime(next);
        onChange(next.hour === null || next.minute === null ? "" : `${pad(next.hour)}:${pad(next.minute)}`);
    };

    const now = () => {
        const d = new Date();
        const next = { hour: d.getHours(), minute: d.getMinutes() };
        touchedRef.current = false; // the columns jump there on their own
        setTime(next);
        setRound(round + 1);
        onChange(`${pad(next.hour)}:${pad(next.minute)}`);
    };

    const clear = () => {
        touchedRef.current = false;
        setTime({ hour: null, minute: null });
        setRound(round + 1);
        onChange("");
    };

    const complete = time.hour !== null && time.minute !== null;

    return (
        <div className="tp" role="group" aria-label={label}>
            <span className="tp-label">{label}</span>

            <div className="tp-box">
                <div className="tp-cols" key={round}>
                    <Wheel title="Hour" values={HOURS} selected={time.hour} start={8} touchedRef={touchedRef} onPick={(v) => update("hour", v)} />
                    <Wheel title="Minute" values={MINUTES} selected={time.minute} start={0} touchedRef={touchedRef} onPick={(v) => update("minute", v)} />
                </div>

                <div className="tp-foot">
                    <button type="button" onClick={now}>Now</button>
                    <button type="button" onClick={clear} className="tp-clear">Clear</button>
                </div>
            </div>

            <p className="tp-preview" aria-live="polite">
                {complete
                    ? <>Students will see <strong>{readable(time.hour, time.minute)}</strong> ({pad(time.hour)}:{pad(time.minute)})</>
                    : "Scroll or tap to set the hour and minute (24-hour clock)."}
            </p>
        </div>
    );
}

export default TimePicker;

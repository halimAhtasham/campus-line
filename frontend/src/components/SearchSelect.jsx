import { useEffect, useId, useRef, useState } from "react";
import "./SearchSelect.css";

/*
 * A dropdown with a search box (the idea behind Select2) that works by touch and keyboard.
 * options: [{ value, label, detail?, badge? }]
 */
function SearchSelect({ label, placeholder = "Choose…", value, onChange, options, emptyText = "Nothing matches" }) {
    const [open, setOpen] = useState(false);
    const [query, setQuery] = useState("");
    const [active, setActive] = useState(0);
    const root = useRef(null);
    const trigger = useRef(null);
    const search = useRef(null);
    const id = useId();

    const needle = query.trim().toLowerCase();
    const shown = options.filter((o) => `${o.label} ${o.detail ?? ""}`.toLowerCase().includes(needle));
    const selected = options.find((o) => String(o.value) === String(value));

    useEffect(() => {
        if (!open) return undefined;
        const close = (event) => {
            if (!root.current.contains(event.target)) setOpen(false);
        };
        document.addEventListener("mousedown", close);
        return () => document.removeEventListener("mousedown", close);
    }, [open]);

    useEffect(() => {
        if (open) search.current?.focus();
    }, [open]);

    useEffect(() => {
        if (open) document.getElementById(`${id}-${active}`)?.scrollIntoView({ block: "nearest" });
    }, [open, active, id]);

    const toggle = () => {
        if (!open) {
            setQuery("");
            setActive(Math.max(0, options.findIndex((o) => String(o.value) === String(value))));
        }
        setOpen(!open);
    };

    const choose = (option) => {
        onChange(option.value);
        setOpen(false);
        trigger.current?.focus();
    };

    const onKeyDown = (event) => {
        if (event.key === "ArrowDown") {
            event.preventDefault();
            setActive(Math.min(active + 1, shown.length - 1));
        } else if (event.key === "ArrowUp") {
            event.preventDefault();
            setActive(Math.max(active - 1, 0));
        } else if (event.key === "Enter") {
            event.preventDefault();
            if (shown[active]) choose(shown[active]);
        } else if (event.key === "Escape") {
            setOpen(false);
            trigger.current?.focus();
        }
    };

    return (
        <div className="ss" ref={root}>
            <button
                type="button"
                className="ss-trigger"
                ref={trigger}
                aria-haspopup="listbox"
                aria-expanded={open}
                onClick={toggle}
            >
                <span>
                    <small>{label}</small>
                    <strong className={selected ? "" : "ss-placeholder"}>{selected ? selected.label : placeholder}</strong>
                </span>
                <span className="ss-arrow" aria-hidden="true" />
            </button>

            {open && (
                <div className="ss-panel">
                    <input
                        ref={search}
                        className="ss-search"
                        type="search"
                        role="combobox"
                        aria-expanded="true"
                        aria-controls={`${id}-list`}
                        aria-activedescendant={shown[active] ? `${id}-${active}` : undefined}
                        aria-label={`Search ${label.toLowerCase()}`}
                        placeholder="Type to search…"
                        autoComplete="off"
                        value={query}
                        onChange={(event) => {
                            setQuery(event.target.value);
                            setActive(0);
                        }}
                        onKeyDown={onKeyDown}
                    />

                    <ul className="ss-list" role="listbox" id={`${id}-list`} aria-label={label}>
                        {shown.map((option, index) => (
                            <li
                                key={option.value}
                                id={`${id}-${index}`}
                                role="option"
                                aria-selected={String(option.value) === String(value)}
                                className={index === active ? "is-active" : ""}
                                onMouseEnter={() => setActive(index)}
                                onMouseDown={(event) => event.preventDefault()}
                                onClick={() => choose(option)}
                            >
                                <span>
                                    <strong>{option.label}</strong>
                                    {option.detail && <small>{option.detail}</small>}
                                </span>
                                {option.badge && <em>{option.badge}</em>}
                            </li>
                        ))}
                        {shown.length === 0 && <li className="ss-empty" role="presentation">{emptyText}</li>}
                    </ul>
                </div>
            )}
        </div>
    );
}

export default SearchSelect;

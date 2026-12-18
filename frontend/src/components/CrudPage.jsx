import { useCallback, useEffect, useState } from "react";
import AdminShell from "./AdminShell";
import { api } from "../api";
import SearchSelect from "./SearchSelect";
import TimePicker from "./TimePicker";

// Shared add / edit / delete screen for buses, routes and schedules.
function CrudPage({ title, subtitle, noun, path, fields, empty, toForm, toBody, describe }) {
    const [items, setItems] = useState([]);
    const [form, setForm] = useState(empty);
    const [editingId, setEditingId] = useState(null);
    // changes whenever the form is cleared or filled, so the time picker starts over
    const [formKey, setFormKey] = useState(0);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    const load = useCallback(
        () => api(path).then(setItems).catch((e) => setError(e.message)),
        [path]
    );

    useEffect(() => {
        load();
    }, [load]);

    const reset = () => {
        setForm(empty);
        setEditingId(null);
        setFormKey((k) => k + 1);
    };

    const run = async (action, success, failure) => {
        setMessage("");
        setError("");
        try {
            await action();
            setMessage(success);
            await load();
        } catch (e) {
            setError(`${failure} ${e.message}`);
        }
    };

    const submit = (event) => {
        event.preventDefault();

        const missing = fields.find(({ name }) => !form[name]);
        if (missing) {
            setMessage("");
            setError(`Please choose or fill in: ${missing.label}.`);
            return;
        }

        run(
            async () => {
                await api(editingId ? `${path}/${editingId}` : path, {
                    method: editingId ? "PUT" : "POST",
                    body: toBody ? toBody(form) : form
                });
                reset();
            },
            `${noun} ${editingId ? "updated" : "added"}.`,
            `Could not save the ${noun.toLowerCase()}.`
        );
    };

    const edit = (item) => {
        setEditingId(item.id);
        setForm(toForm(item));
        setFormKey((k) => k + 1);
        setMessage("");
        setError("");
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    const remove = (item) => {
        if (!window.confirm(`Delete this ${noun.toLowerCase()}?`)) return;
        run(
            async () => {
                await api(`${path}/${item.id}`, { method: "DELETE" });
                if (editingId === item.id) reset();
            },
            `${noun} deleted.`,
            `Could not delete the ${noun.toLowerCase()}.`
        );
    };

    return (
        <AdminShell title={title} subtitle={subtitle}>
            <section className="ad-card">
                <h2>{editingId ? `Edit ${noun.toLowerCase()}` : `Add a ${noun.toLowerCase()}`}</h2>

                <form className="ad-form" onSubmit={submit}>
                    {fields.map(({ name, label, options, type, ...input }) => {
                        const change = (value) => setForm({ ...form, [name]: value });

                        if (options) {
                            return (
                                <SearchSelect
                                    key={name}
                                    label={label}
                                    value={form[name]}
                                    onChange={change}
                                    options={options}
                                />
                            );
                        }
                        if (type === "time") {
                            return (
                                <TimePicker
                                    key={`${name}-${formKey}`}
                                    label={label}
                                    value={form[name]}
                                    onChange={change}
                                />
                            );
                        }
                        return (
                            <label key={name}>
                                {label}
                                <input
                                    {...input}
                                    type={type}
                                    required
                                    value={form[name]}
                                    onChange={(e) => change(e.target.value)}
                                />
                            </label>
                        );
                    })}

                    <div className="ad-actions">
                        <button type="submit" className="ad-primary">
                            {editingId ? "Save changes" : `Add ${noun.toLowerCase()}`}
                        </button>
                        {editingId && <button type="button" onClick={reset}>Cancel</button>}
                    </div>
                </form>

                {message && <p className="ad-ok" role="status">{message}</p>}
                {error && <p className="ad-error" role="alert">{error}</p>}
            </section>

            <h2 className="ad-heading">{title} ({items.length})</h2>
            <ul className="ad-list">
                {items.map((item) => {
                    const [main, detail] = describe(item);
                    return (
                        <li key={item.id}>
                            <div>
                                <strong>{main}</strong>
                                <span>{detail}</span>
                            </div>
                            <div className="ad-actions">
                                <button type="button" onClick={() => edit(item)}>Edit</button>
                                <button type="button" className="ad-danger" onClick={() => remove(item)}>Delete</button>
                            </div>
                        </li>
                    );
                })}
            </ul>
        </AdminShell>
    );
}

export default CrudPage;

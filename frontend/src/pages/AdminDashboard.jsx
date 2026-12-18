import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import AdminShell from "../components/AdminShell";
import { api } from "../api";

const sections = [
    ["/admin/buses", "/buses", "Buses"],
    ["/admin/routes", "/routes", "Routes"],
    ["/admin/schedules", "/schedules", "Schedules"]
];

const emptyPasswords = { currentPassword: "", newPassword: "", confirmPassword: "" };

function AdminDashboard() {
    const [counts, setCounts] = useState({});
    const [admins, setAdmins] = useState([]);
    const [passwords, setPasswords] = useState(emptyPasswords);
    const [resetId, setResetId] = useState(null);
    const [resetPassword, setResetPassword] = useState("");
    const [newAdmin, setNewAdmin] = useState({ username: "", password: "" });
    const [passwordNote, setPasswordNote] = useState(null);
    const [adminNote, setAdminNote] = useState(null);

    const loadAdmins = useCallback(
        () => api("/admin/users")
            .then(setAdmins)
            .catch((e) => setAdminNote({ error: true, text: e.message })),
        []
    );

    useEffect(() => {
        loadAdmins();
        sections.forEach(([, path]) => {
            api(path)
                .then((items) => setCounts((c) => ({ ...c, [path]: items.length })))
                .catch(() => {});
        });
    }, [loadAdmins]);

    const changePassword = async (event) => {
        event.preventDefault();
        const { currentPassword, newPassword, confirmPassword } = passwords;

        if (newPassword !== confirmPassword) {
            return setPasswordNote({ error: true, text: "New passwords do not match." });
        }
        if (newPassword.length < 10 || newPassword.length > 72) {
            return setPasswordNote({ error: true, text: "Use 10 to 72 characters." });
        }

        try {
            await api("/admin/password", { method: "PUT", body: { currentPassword, newPassword } });
            setPasswords(emptyPasswords);
            setPasswordNote({ text: "Password changed." });
        } catch (e) {
            setPasswordNote({ error: true, text: e.message });
        }
    };

    const submitReset = async (event) => {
        event.preventDefault();
        try {
            await api(`/admin/users/${resetId}/reset-password`, {
                method: "PUT",
                body: { newPassword: resetPassword }
            });
            setResetId(null);
            setResetPassword("");
            setAdminNote({ text: "Password reset." });
        } catch (e) {
            setAdminNote({ error: true, text: e.message });
        }
    };

    const removeAdmin = async (admin) => {
        if (!window.confirm(`Delete the admin "${admin.username}"?`)) return;
        try {
            await api(`/admin/users/${admin.id}`, { method: "DELETE" });
            setResetId(null);
            setAdminNote({ text: "Admin deleted." });
            loadAdmins();
        } catch (e) {
            setAdminNote({ error: true, text: e.message });
        }
    };

    const addAdmin = async (event) => {
        event.preventDefault();
        try {
            await api("/admin/users", { method: "POST", body: newAdmin });
            setNewAdmin({ username: "", password: "" });
            setAdminNote({ text: "Admin added." });
            loadAdmins();
        } catch (e) {
            setAdminNote({ error: true, text: e.message });
        }
    };

    const note = (value) =>
        value && <p className={value.error ? "ad-error" : "ad-ok"} role="status">{value.text}</p>;

    const passwordField = (name, label) => (
        <label>
            {label}
            <input
                type="password"
                required
                minLength={name === "currentPassword" ? undefined : 10}
                maxLength={72}
                autoComplete={name === "currentPassword" ? "current-password" : "new-password"}
                value={passwords[name]}
                onChange={(e) => setPasswords({ ...passwords, [name]: e.target.value })}
            />
        </label>
    );

    return (
        <AdminShell title="Dashboard" subtitle="Changes show on the student board when the page is reloaded.">
            <div className="ad-stats">
                {sections.map(([to, path, label]) => (
                    <Link key={to} to={to}>
                        <strong>{counts[path] ?? "–"}</strong>
                        {label}
                    </Link>
                ))}
            </div>

            <section className="ad-card">
                <h2>Change my password</h2>
                <form className="ad-form" onSubmit={changePassword}>
                    {passwordField("currentPassword", "Current password")}
                    {passwordField("newPassword", "New password")}
                    {passwordField("confirmPassword", "Confirm new password")}
                    <div className="ad-actions">
                        <button type="submit" className="ad-primary">Change password</button>
                    </div>
                </form>
                {note(passwordNote)}
            </section>

            <h2 className="ad-heading">Admins ({admins.length})</h2>
            <ul className="ad-list">
                {admins.map((admin) => (
                    <li key={admin.id}>
                        <div>
                            <strong>{admin.username}</strong>
                        </div>
                        {sessionStorage.getItem("adminUser") === admin.username ? (
                            <span>You</span>
                        ) : (
                            <div className="ad-actions">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setResetId(admin.id);
                                        setResetPassword("");
                                        setAdminNote(null);
                                    }}
                                >
                                    Reset password
                                </button>
                                <button type="button" className="ad-danger" onClick={() => removeAdmin(admin)}>
                                    Delete
                                </button>
                            </div>
                        )}
                        {resetId === admin.id && (
                            <form className="ad-form ad-reset" onSubmit={submitReset}>
                                <label>
                                    New password for {admin.username}
                                    <input
                                        type="password"
                                        required
                                        minLength={10} maxLength={72}
                                        value={resetPassword}
                                        onChange={(e) => setResetPassword(e.target.value)}
                                    />
                                </label>
                                <div className="ad-actions">
                                    <button type="submit" className="ad-primary">Save</button>
                                    <button type="button" onClick={() => setResetId(null)}>Cancel</button>
                                </div>
                            </form>
                        )}
                    </li>
                ))}
            </ul>
            {note(adminNote)}

            <details className="ad-card">
                <summary>Add an admin</summary>
                <form className="ad-form" onSubmit={addAdmin}>
                    <label>
                        Username
                        <input
                            required
                            pattern="[A-Za-z0-9._\-]{3,40}"
                            title="3-40 letters, numbers, dots, dashes or underscores"
                            value={newAdmin.username}
                            onChange={(e) => setNewAdmin({ ...newAdmin, username: e.target.value })}
                        />
                    </label>
                    <label>
                        Password
                        <input
                            type="password"
                            required
                            minLength={10} maxLength={72}
                            value={newAdmin.password}
                            onChange={(e) => setNewAdmin({ ...newAdmin, password: e.target.value })}
                        />
                    </label>
                    <div className="ad-actions">
                        <button type="submit" className="ad-primary">Add admin</button>
                    </div>
                </form>
            </details>
        </AdminShell>
    );
}

export default AdminDashboard;

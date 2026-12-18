import { Link, Navigate, NavLink, useNavigate } from "react-router-dom";
import Logo from "./Logo";
import { api } from "../api";
import "../pages/Admin.css";

const tabs = [
    ["/admin", "Home"],
    ["/admin/buses", "Buses"],
    ["/admin/routes", "Routes"],
    ["/admin/schedules", "Schedules"]
];

function AdminShell({ title, subtitle, children }) {
    const navigate = useNavigate();

    if (!sessionStorage.getItem("adminUser")) {
        return <Navigate to="/login" replace />;
    }

    const logout = async () => {
        try {
            await api("/auth/logout", { method: "POST" });
        } catch {
            // leave anyway
        }
        sessionStorage.removeItem("adminUser");
        navigate("/login");
    };

    return (
        <div className="ad">
            <div className="ad-top">
                <header className="ad-wrap ad-header">
                    <Link to="/" className="ad-brand">
                        <Logo />
                        <span>Campus Line</span>
                    </Link>
                    <button type="button" className="ad-logout" onClick={logout}>Log out</button>
                </header>

                <div className="ad-wrap ad-title">
                    <h1>{title}</h1>
                    <p>{subtitle}</p>
                </div>
            </div>

            <main className="ad-wrap ad-main">
                <nav className="ad-tabs" aria-label="Admin sections">
                    {tabs.map(([to, label]) => (
                        <NavLink key={to} to={to} end>{label}</NavLink>
                    ))}
                </nav>
                {children}
            </main>
        </div>
    );
}

export default AdminShell;

import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Logo from "../components/Logo";
import { api } from "../api";
import "./Admin.css";

function LoginPage() {
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const navigate = useNavigate();

    const handleLogin = async (event) => {
        event.preventDefault();
        setError("");

        try {
            const { username: name } = await api("/auth/login", { method: "POST", body: { username, password } });
            sessionStorage.setItem("adminUser", name);
            navigate("/admin");
        } catch (e) {
            setError(e instanceof TypeError ? "Cannot reach the server." : e.message);
        }
    };

    return (
        <div className="ad ad-login">
            <section className="ad-card">
                <Logo />
                <h1>Admin log in</h1>
                <p>Campus Line schedule board</p>

                <form className="ad-form" onSubmit={handleLogin}>
                    <label>
                        Username
                        <input autoComplete="username" required value={username} onChange={(e) => setUsername(e.target.value)} />
                    </label>
                    <label>
                        Password
                        <input type="password" autoComplete="current-password" maxLength={100} required value={password} onChange={(e) => setPassword(e.target.value)} />
                    </label>
                    <div className="ad-actions">
                        <button type="submit" className="ad-primary">Log in</button>
                    </div>
                </form>

                {error && <p className="ad-error" role="alert">{error}</p>}
                <Link to="/">← Back to the schedule</Link>
            </section>
        </div>
    );
}

export default LoginPage;

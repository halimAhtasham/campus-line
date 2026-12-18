import { BrowserRouter, Routes, Route } from "react-router-dom";

import StudentPage from "./pages/StudentPage";
import LoginPage from "./pages/LoginPage";
import AdminDashboard from "./pages/AdminDashboard";
import BusManagement from "./pages/BusManagement";
import RouteManagement from "./pages/RouteManagement";
import ScheduleManagement from "./pages/ScheduleManagement";
function App() {
    return (
        <BrowserRouter>

            <Routes>

                {/* Student page */}
                <Route
                    path="/"
                    element={<StudentPage />}
                />

                {/* Admin login */}
                <Route
                    path="/login"
                    element={<LoginPage />}
                />

                {/* Admin dashboard */}
                <Route
                    path="/admin"
                    element={<AdminDashboard />}
                />

                {/* Admin management pages */}
                <Route
                    path="/admin/buses"
                    element={<BusManagement />}
                />

                <Route
                    path="/admin/routes"
                    element={<RouteManagement />}
                />

                <Route
                    path="/admin/schedules"
                    element={<ScheduleManagement />}
                />

            </Routes>

        </BrowserRouter>
    );
}

export default App;
import { useEffect, useState } from "react";
import CrudPage from "../components/CrudPage";
import { api } from "../api";

const empty = { busId: "", routeId: "", departureTime: "" };

const formatTime = (time24) => {
    const [hour, minute] = time24.split(":").map(Number);
    return `${hour % 12 || 12}:${String(minute).padStart(2, "0")} ${hour >= 12 ? "PM" : "AM"}`;
};

function ScheduleManagement() {
    const [buses, setBuses] = useState([]);
    const [routes, setRoutes] = useState([]);

    useEffect(() => {
        api("/buses").then(setBuses).catch(() => setBuses([]));
        api("/routes").then(setRoutes).catch(() => setRoutes([]));
    }, []);

    const fields = [
        {
            name: "busId",
            label: "Bus",
            options: buses.map((b) => ({ value: String(b.id), label: b.busName, detail: b.busNumber }))
        },
        {
            name: "routeId",
            label: "Route",
            options: routes.map((r) => ({
                value: String(r.id),
                label: r.routeName,
                detail: `${r.startLocation} → ${r.destination}`
            }))
        },
        { name: "departureTime", label: "Departure time", type: "time" }
    ];

    const toForm = (schedule) => ({
        busId: String(buses.find((b) => b.busNumber === schedule.busNumber)?.id ?? ""),
        routeId: String(routes.find((r) => r.routeName === schedule.routeName)?.id ?? ""),
        departureTime: schedule.departureTime.slice(0, 5)
    });

    return (
        <CrudPage
            title="Schedules"
            subtitle="Set which bus leaves on which route, and when."
            noun="Schedule"
            path="/schedules"
            fields={fields}
            empty={empty}
            toForm={toForm}
            toBody={(form) => ({ ...form, busId: Number(form.busId), routeId: Number(form.routeId) })}
            describe={(s) => [
                `${formatTime(s.departureTime)} · ${s.routeName}`,
                `${s.startLocation} → ${s.destination} · ${s.busName} (${s.busNumber})`
            ]}
        />
    );
}

export default ScheduleManagement;

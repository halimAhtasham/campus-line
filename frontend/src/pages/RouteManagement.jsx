import CrudPage from "../components/CrudPage";

const empty = { routeName: "", startLocation: "", destination: "" };

const fields = [
    { name: "routeName", label: "Route name", placeholder: "Mirpur Route" },
    { name: "startLocation", label: "Start location", placeholder: "University Campus" },
    { name: "destination", label: "Destination", placeholder: "Mirpur" }
];

function RouteManagement() {
    return (
        <CrudPage
            title="Routes"
            subtitle="Set where each route starts and ends."
            noun="Route"
            path="/routes"
            fields={fields}
            empty={empty}
            toForm={({ routeName, startLocation, destination }) => ({ routeName, startLocation, destination })}
            describe={(route) => [route.routeName, `${route.startLocation} → ${route.destination}`]}
        />
    );
}

export default RouteManagement;

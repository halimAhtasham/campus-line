import CrudPage from "../components/CrudPage";

const empty = { busNumber: "", busName: "" };

const fields = [
    { name: "busNumber", label: "Bus number", placeholder: "BUS-01" },
    { name: "busName", label: "Bus name", placeholder: "Ranjana" }
];

function BusManagement() {
    return (
        <CrudPage
            title="Buses"
            subtitle="Add, rename or remove buses."
            noun="Bus"
            path="/buses"
            fields={fields}
            empty={empty}
            toForm={({ busNumber, busName }) => ({ busNumber, busName })}
            describe={(bus) => [bus.busName, bus.busNumber]}
        />
    );
}

export default BusManagement;

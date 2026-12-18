import CrashBubble from "./CrashBubble";

// Street life for the header drawing. Every vehicle is drawn facing right with its wheels on y = 0.

const wheels = (...xs) =>
    xs.map((x) => <circle key={x} cx={x} cy="-5" r="5" fill="#1b2744" stroke="#fff" strokeWidth="1.5" />);

const person = (x, y, colour = "#24324d") => (
    <g fill={colour}>
        <circle cx={x} cy={y} r="4" />
        <path d={`M${x - 4} ${y + 13}q0 -9 4 -9t4 9z`} />
    </g>
);

const cng = (
    <>
        <path d="M2 -6v-18q0 -9 11 -9h17q9 0 12 12l3 15z" fill="#5fa98c" />
        <path d="M9 -28h9v11H9zM22 -28h8l5 11H22z" fill="#eaf4ff" />
        <path d="M2 -13h41" stroke="#f8d98a" strokeWidth="2" />
        {wheels(11, 37)}
    </>
);

// battery-run auto rickshaw: open sides, canopy, driver and a passenger
const eRickshaw = (
    <>
        <path d="M1 -35q21 -13 42 0z" fill="#f6c453" />
        <path d="M5 -36v24M39 -36l1 24" stroke="#fff" strokeWidth="2" />
        <path d="M2 -16h24v6h15l5 4H2z" fill="#4f9bd1" />
        {person(14, -29, "#fff")}
        {person(31, -29, "#f6c453")}
        {wheels(10, 40)}
    </>
);

const car = (
    <>
        <path d="M0 -6v-9q0 -3 4 -4l9 -1 8 -9h19l10 10 6 2v11z" fill="#e88f7d" />
        <path d="M23 -26h7v7h-13zM33 -26h6l7 7H33z" fill="#eaf4ff" />
        {wheels(12, 44)}
    </>
);

const rickshaw = (
    <>
        <path d="M2 -16q-3 -20 18 -19l2 19z" fill="#d9828f" />
        <path d="M2 -16h24l12 8M26 -16l6 -10M38 -8l8 -14h5" fill="none" stroke="#24324d" strokeWidth="2.5" />
        {person(32, -34)}
        {wheels(10, 46)}
    </>
);

const bike = (
    <>
        <path d="M5 -8h9l5 -7h8l4 7M27 -15l3 -8" fill="none" stroke="#24324d" strokeWidth="3" />
        {person(17, -29)}
        {wheels(6, 30)}
    </>
);

// Everyone is drawn a bit bigger than life so they hold their own next to the bus.
const sized = (drawing) => <g transform="scale(1.15)">{drawing}</g>;

// These pass in the far lane, behind the bus, and never crash.
export function FarTraffic() {
    return (
        <>
            <g transform="translate(0 156)">
                <g className="cl-rickshaw">{sized(rickshaw)}</g>
                <g className="cl-cng">{sized(cng)}</g>
            </g>
            <g transform="translate(0 164)">
                <g className="cl-bike">{sized(bike)}</g>
            </g>
        </>
    );
}

// The near lane: the e-rickshaw runs into a car, every time.
export function NearTraffic() {
    return (
        <>
            <g transform="translate(0 190)">
                <g className="cl-erickshaw">{sized(eRickshaw)}</g>
                <g className="cl-car">
                    {/* mirrored so it faces the e-rickshaw */}
                    {sized(<g transform="translate(56 0) scale(-1 1)">{car}</g>)}
                </g>
                <path className="cl-bang" d="M265 -44l4 10 11 -5 -5 11 11 4 -12 3 5 10 -11 -5 -4 10 -3 -11 -11 4 7 -10 -9 -6 12 -1z" fill="#f6c453" />
            </g>
            <CrashBubble />
        </>
    );
}

// Poles and their tangle of wires, one 360-unit stretch.
export function Poles() {
    return (
    <g fill="none" stroke="#1f2d55">
        <path strokeWidth="4" d="M70 130V44M250 130V52" />
        <path strokeWidth="2.5" d="M58 50h24M60 60h20M238 58h24M240 68h20" />
        <path strokeWidth="1" d="M70 50Q160 78 250 58T430 50M70 60Q150 96 250 68T430 60M60 50Q170 62 262 68M82 60Q200 100 238 58M250 68Q330 98 430 60" />
        <path strokeWidth="1" d="M70 64c14 4 8 20 -4 14s2 -18 10 -10-2 16 -8 8M250 72c12 6 4 18 -6 12s4 -16 10 -8" />
    </g>
    );
}

export function Plane() {
    return (
    <g className="cl-plane" fill="#fff">
        <path d="M0 14h30q8 0 8 4t-8 4H6L0 12zM16 18L6 30h6l16 -12zM18 16l-8 -8h5l13 9z" />
        <path d="M-40 19H-6" stroke="#fff" strokeWidth="1.5" strokeDasharray="6 4" opacity=".6" />
    </g>
    );
}

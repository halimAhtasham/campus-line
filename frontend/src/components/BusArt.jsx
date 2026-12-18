import { FarTraffic, NearTraffic, Plane, Poles } from "./Traffic";

const wheel = (cx) => (
    <g className="cl-wheel">
        <circle cx={cx} cy="128" r="16" fill="#0d1f3d" stroke="#fff" strokeWidth="5" />
        <path d={`M${cx - 10} 128h20M${cx} 118v20`} stroke="#9db8e8" strokeWidth="3" strokeLinecap="round" />
    </g>
);

// [x, width, height, colour] of one stretch of city; it repeats every 360 units.
const buildings = [
    [6, 34, 52, "#a9c4f5"], [46, 40, 74, "#c7d9fa"], [92, 30, 44, "#93b4ef"], [128, 44, 62, "#c7d9fa"],
    [178, 32, 82, "#a9c4f5"], [216, 42, 50, "#93b4ef"], [264, 36, 68, "#c7d9fa"], [306, 46, 46, "#a9c4f5"]
];
const trees = [30, 112, 196, 300];
const copies = [-720, -360, 0, 360, 720, 1080];
const confetti = ["#f6c453", "#ffffff", "#a9c4f5"];

const cloud = "M10 20a10 10 0 0 1 4-19 14 14 0 0 1 26 2 9 9 0 0 1 2 17z";

// Tapping the bus makes it hop and honk.
const honk = (event) => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const button = event.currentTarget;
    button.querySelector(".cl-hop").animate(
        [{ translate: "0 0" }, { translate: "0 -18px" }, { translate: "0 0" }, { translate: "0 -7px" }, { translate: "0 0" }],
        { duration: 650, easing: "ease-out" }
    );
    button.querySelector(".cl-beep").animate(
        [{ opacity: 0, translate: "0 8px" }, { opacity: 1, translate: "0 0", offset: 0.25 }, { opacity: 0, translate: "0 -14px" }],
        { duration: 900 }
    );
    button.querySelectorAll(".cl-confetti").forEach((piece, i) => {
        const angle = (Math.PI * i) / 17 + Math.PI;
        const reach = 70 + (i % 3) * 30;
        piece.animate(
            [
                { opacity: 1, translate: "0 0" },
                { opacity: 1, translate: `${Math.cos(angle) * reach}px ${Math.sin(angle) * reach}px`, offset: 0.6 },
                { opacity: 0, translate: `${Math.cos(angle) * reach * 1.2}px ${Math.sin(angle) * reach + 60}px` }
            ],
            { duration: 1100, easing: "ease-out" }
        );
    });
};

function BusArt() {
    return (
        <button type="button" className="cl-stage" onClick={honk} aria-label="Honk the bus horn">
            <svg className="cl-art" viewBox="0 0 360 196" aria-hidden="true">
                <g className="cl-stars" fill="#fff">
                    <circle cx="40" cy="20" r="2" />
                    <circle cx="96" cy="44" r="1.5" />
                    <circle cx="170" cy="14" r="2" />
                    <circle cx="232" cy="38" r="1.5" />
                    <circle cx="342" cy="66" r="2" />
                </g>
                <circle className="cl-sun" cx="296" cy="34" r="20" fill="#f8d98a" />
                <g fill="#fff" opacity=".75">
                    <path className="cl-cloud" d={cloud} transform="translate(0 14)" />
                    <path className="cl-cloud cl-cloud-slow" d={cloud} transform="translate(0 40) scale(.65)" />
                </g>
                <Plane />
                <g className="cl-city">
                    {copies.map((shift) => (
                        <g key={shift} transform={`translate(${shift} 0)`}>
                            {buildings.map(([x, width, height, colour]) => (
                                <g key={x}>
                                    <rect x={x} y={130 - height} width={width} height={height} rx="5" fill={colour} opacity=".85" />
                                    <path className="cl-windows" d={`M${x + 8} ${142 - height}h${width - 16}M${x + 8} ${156 - height}h${width - 16}`} stroke="#fff" strokeWidth="5" strokeDasharray="5 6" />
                                </g>
                            ))}
                        </g>
                    ))}
                </g>
                <g className="cl-balloon">
                    <path d="M44 34q6 14 0 24" fill="none" stroke="#fff" strokeWidth="1.5" />
                    <ellipse cx="44" cy="20" rx="12" ry="15" fill="#f6c453" />
                </g>
                <g className="cl-trees">
                    {copies.map((shift) => (
                        <g key={shift} transform={`translate(${shift} 0)`}>
                            {trees.map((x) => (
                                <g key={x}>
                                    <rect x={x - 2} y="114" width="4" height="16" fill="#4a6499" />
                                    <circle cx={x} cy="108" r="11" fill="#6f98e6" />
                                </g>
                            ))}
                        </g>
                    ))}
                </g>
                <g className="cl-trees">
                    {copies.map((shift) => (
                        <g key={shift} transform={`translate(${shift} 0)`}><Poles /></g>
                    ))}
                </g>
                <rect x="-2000" y="130" width="4360" height="66" fill="#16407f" />
                <path className="cl-road" d="M-2000 146H2360" stroke="#fff" strokeWidth="3" strokeDasharray="40 40" opacity=".55" />
                <path d="M-2000 164H2360" stroke="#f6c453" strokeWidth="1.5" opacity=".6" />
                <FarTraffic />
                <ellipse cx="180" cy="146" rx="72" ry="4" fill="#000" opacity=".3" />
                <g fill="#fff">
                    <circle className="cl-puff" cx="108" cy="134" r="5" />
                    <circle className="cl-puff" cx="108" cy="134" r="5" />
                    <circle className="cl-puff" cx="108" cy="134" r="5" />
                </g>
                {/* the bus is scaled around the point where it meets the road */}
                <g transform="translate(180 146) scale(.64) translate(-180 -146)">
                <g className="cl-hop">
                    <g className="cl-bounce">
                        <rect x="66" y="56" width="228" height="72" rx="18" fill="#f6c453" />
                        <path d="M66 100h228v12a16 16 0 0 1-16 16H82a16 16 0 0 1-16-16z" fill="#14315f" />
                        <g fill="#dcebff">
                            <rect x="80" y="67" width="36" height="27" rx="6" />
                            <rect x="122" y="67" width="36" height="27" rx="6" />
                            <rect x="164" y="67" width="36" height="27" rx="6" />
                            <rect x="206" y="67" width="36" height="27" rx="6" />
                            <path d="M250 67h24a12 12 0 0 1 12 12v19h-36z" />
                        </g>
                        <g fill="#14315f">
                            <circle cx="98" cy="87" r="7" />
                            <circle cx="182" cy="87" r="7" />
                            <circle cx="266" cy="85" r="7" />
                        </g>
                        <rect x="284" y="108" width="10" height="7" rx="3" fill="#fff" />
                    </g>
                    {wheel(112)}
                    {wheel(250)}
                </g>
                </g>
                {Array.from({ length: 18 }, (_, i) => (
                    <rect key={i} className="cl-confetti" x="178" y="100" width="7" height="7" rx="2" fill={confetti[i % confetti.length]} opacity="0" />
                ))}
                <NearTraffic />
                <text className="cl-beep" x="246" y="104" fill="#fff" fontSize="16" fontWeight="800" opacity="0">beep!</text>
            </svg>
        </button>
    );
}

export default BusArt;

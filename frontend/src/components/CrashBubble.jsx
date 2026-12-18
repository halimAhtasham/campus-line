import { useState } from "react";

const LINES = [
    "গরিব মানুষ ছাইড়া দেন",
    "প্লাষ্টিক, প্লাষ্টিক",
    "ডানে ঢুকাইয়া বামে টান",
    "উন্নয়ন, উন্নয়ন"
];

// Every line in random order. A new round never starts with the line just shown.
const shuffle = (lastShown) => {
    const order = [...LINES];
    for (let i = order.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [order[i], order[j]] = [order[j], order[i]];
    }
    if (order[0] === lastShown) order.push(order.shift());
    return order;
};

function CrashBubble() {
    const [queue, setQueue] = useState(() => shuffle());

    // The CSS animation repeats once per crash, so each repeat takes the next line.
    const nextLine = () =>
        setQueue((current) => (current.length > 1 ? current.slice(1) : shuffle(current[0])));

    return (
        <g className="cl-sorry" onAnimationIteration={nextLine}>
            <path d="M160 66h172a9 9 0 0 1 9 9v10a9 9 0 0 1 -9 9h-78l-6 12 -6 -12h-82a9 9 0 0 1 -9 -9v-10a9 9 0 0 1 9 -9z" fill="#fff" />
            <text x="246" y="85" textAnchor="middle" fill="#24324d">{queue[0]}</text>
        </g>
    );
}

export default CrashBubble;

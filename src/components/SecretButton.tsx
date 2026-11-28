import { useEffect, useRef } from "react";
import type { PointerEvent } from "react";

import { Check, Sparkles } from "lucide-react";
import gsap from "gsap";

interface SecretButtonProps {
    found: boolean;
    label: string;
    className?: string;
    evasive?: boolean;
    onDiscover: () => void;
}

export default function SecretButton({
    found,
    label,
    className = "",
    evasive = true,
    onDiscover,
}: SecretButtonProps) {
    const buttonRef = useRef<HTMLButtonElement>(null);
    const attempts = useRef(0);

    function escape(event: PointerEvent<HTMLButtonElement>) {
        const button = buttonRef.current;

        const reducedMotion = window.matchMedia(
            "(prefers-reduced-motion: reduce)",
        ).matches;

        if (
            !button || 
            found || 
            !evasive ||
            reducedMotion ||
            event.pointerType !== "mouse" ||
            attempts.current >= 2
        ) {
            return;
        }

        attempts.current++;

        const direction = attempts.current % 2 === 0 ? -1 : 1;

        gsap.to(button, {
            x: direction * 26,
            y: -direction * 22,
            rotation: direction * 18,
            duration: 0.32,
            ease: "back.out(2)",
            overwrite: true,
        });
    }

    function discover() {
        if (buttonRef.current) {
            gsap.killTweensOf(buttonRef.current);

            gsap.set(buttonRef.current, {
                x: 0,
                y: 0,
                rotation: 0,
            });
        }

        onDiscover();
    }

    useEffect(() => {
        const button = buttonRef.current;

        return () => {
            if (button) gsap.killTweensOf(button);
        };
    }, []);

    return (
        <button
            ref={buttonRef}
            type="button"
            aria-label={label}
            className={[
                "secret-button",
                className,
                found ? "secret-found" : "",
            ].join(" ")}
            onPointerEnter={escape}
            onClick={discover}
        >
            {found ? (
                <Check size={17} />
            ): (
                <Sparkles size={19} />
            )}
        </button>
    );
}
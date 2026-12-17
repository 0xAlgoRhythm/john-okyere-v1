"use client";
import { useTheme } from "next-themes";
import { useState, useEffect } from "react";
import Dither from "./dither";

const ClientDither = () => {
  const { resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Don't render anything until mounted — avoids hydration mismatch (React #418)
  // because next-themes returns undefined for theme on the server.
  if (!mounted) return null;

  // Theme-aware colors
	const waveColor =
		resolvedTheme === "dark"
			? ([0.42, 0.36, 0.78] as [number, number, number]) // iris
			: ([0.55, 0.52, 0.8] as [number, number, number]) // soft iris

	const backgroundColor =
		resolvedTheme === "dark"
			? ([0.06, 0.06, 0.12] as [number, number, number]) // ink indigo
			: ([0.96, 0.96, 0.99] as [number, number, number]) // lavender paper

	return (
		<div
			className="fixed left-0 top-0 h-screen w-full pointer-events-none opacity-25 dark:opacity-20"
			style={{ zIndex: -1 }}
		>
			<Dither
				waveColor={waveColor}
        backgroundColor={backgroundColor}
        disableAnimation={false}
        enableMouseInteraction={true}
        mouseRadius={0.15}
        colorNum={3}
        waveAmplitude={0.3}
        waveFrequency={1}
        waveSpeed={0.06}
      />
    </div>
  );
};

export default ClientDither;

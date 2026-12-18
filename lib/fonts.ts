import { Inter, JetBrains_Mono, Space_Grotesk } from "next/font/google";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
const mono = JetBrains_Mono({ variable: "--font-mono", subsets: ["latin"] });
const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
});

/** Font variables and base classes for every root layout (site, admin, 404). */
export const bodyClassName = `${inter.variable} ${mono.variable} ${spaceGrotesk.variable} min-h-screen antialiased font-sans selection:bg-sea/20`;

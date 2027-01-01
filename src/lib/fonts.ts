import { Inter, JetBrains_Mono, Space_Grotesk } from "next/font/google";

/** Body text everywhere. */
export const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
/** Titles (h1–h3 pick it up from globals.css). */
export const display = Space_Grotesk({ subsets: ["latin"], weight: ["500", "600", "700"], variable: "--font-space", display: "swap" });
/** Code and command lines. */
export const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-jetbrains", preload: false, display: "swap" });

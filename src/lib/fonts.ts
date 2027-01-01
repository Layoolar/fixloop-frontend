import { Instrument_Sans, JetBrains_Mono } from "next/font/google";

/** Fonts for the public pages (the app uses the system font). */
export const sans = Instrument_Sans({ subsets: ["latin"] });
export const mono = JetBrains_Mono({ subsets: ["latin"], preload: false });

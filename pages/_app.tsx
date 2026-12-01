import "@/styles/globals.css";
import type { AppProps } from "next/app";
import { Bricolage_Grotesque, IBM_Plex_Mono } from "next/font/google";

const bricolage = Bricolage_Grotesque({
    variable: "--font-bricolage",
    subsets: ["latin"],
});

const plexMono = IBM_Plex_Mono({
    variable: "--font-plex-mono",
    subsets: ["latin"],
    weight: ["400", "500"],
});

export default function App({ Component, pageProps }: AppProps) {
    return (
        <div className={`${bricolage.variable} ${plexMono.variable}`}>
            <Component {...pageProps} />
        </div>
    );
}

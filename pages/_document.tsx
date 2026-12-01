import { Head, Html, Main, NextScript } from "next/document";
import Script from "next/script";

export default function Document() {
    return (
        <Html lang="en">
            <Head />
            <body className="antialiased">
                <Main />
                <NextScript />
                <Script id="theme" strategy="beforeInteractive">
                    {`try{if(localStorage.getItem("theme")==="light")document.documentElement.dataset.theme="light"}catch{}`}
                </Script>
            </body>
        </Html>
    );
}

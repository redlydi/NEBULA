import "@fontsource-variable/inter";
import type { Metadata, Viewport } from "next";
import "./globals.css";

const localeBoot = `(()=>{try{var p=JSON.parse(localStorage.getItem("nebula.preferences.v1")||"null");var root=document.documentElement;if(p&&(p.locale==="en"||p.locale==="ru"))root.lang=p.locale;}catch(e){}})();`;

export const metadata: Metadata = {
  title: "NEBULA",
  description: "NEBULA VPN — приватный доступ.",
  applicationName: "NEBULA",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#08080C",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="ru"
      className="dark h-full antialiased"
      suppressHydrationWarning
    >
      <body className="min-h-full" suppressHydrationWarning>
        <script dangerouslySetInnerHTML={{ __html: localeBoot }} />
        {children}
      </body>
    </html>
  );
}

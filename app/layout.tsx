import type { Metadata, Viewport } from "next";
import "./globals.css";

const themeBoot = `(()=>{try{var p=JSON.parse(localStorage.getItem("nebula.preferences.v1")||"null");var mode=(p&&p.theme)||"dark";var dark=mode==="system"?matchMedia("(prefers-color-scheme: dark)").matches:mode!=="light";var root=document.documentElement;root.dataset.theme=dark?"dark":"light";root.classList.toggle("dark",dark);root.style.colorScheme=dark?"dark":"light";if(p&&(p.locale==="en"||p.locale==="ru"))root.lang=p.locale;}catch(e){}})();`;

export const metadata: Metadata = {
  title: "NEBULA",
  description: "NEBULA VPN — приватный доступ.",
  applicationName: "NEBULA",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#090B13",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="ru"
      className="dark h-full antialiased"
      suppressHydrationWarning
    >
      <body className="min-h-full" suppressHydrationWarning>
        <script dangerouslySetInnerHTML={{ __html: themeBoot }} />
        {children}
      </body>
    </html>
  );
}

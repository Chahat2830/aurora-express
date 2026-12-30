import type {Metadata} from "next";
import "./globals.css";
export const metadata:Metadata={title:"The Aurora Express • Chahat & Ritika",description:"A winter dream, from Paris to the northern lights. Happy New Year 2027."};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en" suppressHydrationWarning><body>{children}</body></html>}

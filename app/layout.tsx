import type {Metadata} from "next";
import "./globals.css";
export const metadata: Metadata = {title:"War Room | Western Paradise", description:"Albion Online ZvZ party and build planner"};
export default function RootLayout({children}:{children:React.ReactNode}) {
 return <html lang="zh-CN"><body>{children}</body></html>;
}

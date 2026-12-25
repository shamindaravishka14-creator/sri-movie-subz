import type { Metadata } from "next";
import Link from "next/link";
import { AuthForm } from "@/components/auth-form";
export const metadata:Metadata={title:"Sign in"};
export default function LoginPage(){return <div className="auth-page"><div className="auth-card"><span className="eyebrow">WELCOME BACK</span><h1>Sign in</h1><p>Access your saved titles and ratings.</p><AuthForm mode="login"/><Link href="/" className="back-home">← Back to SRI MOVIE CAFE</Link></div></div>}

import type { Metadata } from "next";
import Link from "next/link";
import { AuthForm } from "@/components/auth-form";
export const metadata:Metadata={title:"Create account"};
export default function RegisterPage(){return <div className="auth-page"><div className="auth-card"><span className="eyebrow">JOIN THE COMMUNITY</span><h1>Create account</h1><p>Save your favourite titles and rate the movies you watch.</p><AuthForm mode="register"/><Link href="/" className="back-home">← Back to SRI MOVIE CAFE</Link></div></div>}

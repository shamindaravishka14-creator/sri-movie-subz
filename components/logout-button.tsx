"use client";
import { useRouter } from "next/navigation";
export function LogoutButton(){const router=useRouter();async function signOut(){await fetch("/api/auth/logout",{method:"POST"});router.replace("/");router.refresh();}return <button className="button button-outline" onClick={signOut}>Sign out</button>}

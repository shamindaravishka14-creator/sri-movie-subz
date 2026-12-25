import { redirect } from "next/navigation";

export default function LegacyAdminLoginRoute(): never {
  redirect("/admin");
}

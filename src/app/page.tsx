import { redirect } from "next/navigation";

export default function Home() {
  // The overview decides: signed-in users see it, everyone else is sent to /login.
  redirect("/overview");
}

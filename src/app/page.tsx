import { redirect } from "next/navigation";

export default function Home() {
  // The inbox decides: signed-in users see it, everyone else is sent to /login.
  redirect("/inbox");
}

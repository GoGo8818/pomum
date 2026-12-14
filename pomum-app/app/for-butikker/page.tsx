import { redirect } from "next/navigation";

// Siden har flyttet til /bedrift.
export default function OldRetailerPage() {
  redirect("/bedrift");
}

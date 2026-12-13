import type { Metadata } from "next";
import { requireUser } from "@/lib/auth";
import { listUsers } from "@/lib/users";
import { PageHeader } from "@/components/PageHeader";
import { AccountClient } from "./AccountClient";
import { UsersClient } from "./UsersClient";
import { DeleteAccount } from "./DeleteAccount";

export const metadata: Metadata = { title: "حسابي" };

export default async function AccountPage() {
  const me = await requireUser();
  const users = me.role === "admin" ? await listUsers() : null;
  return (
    <>
      <PageHeader title="حسابي" subtitle={me.email} account={false} />
      <AccountClient me={me} />
      {users && <UsersClient users={users} meId={me.id} />}
      <DeleteAccount />
    </>
  );
}

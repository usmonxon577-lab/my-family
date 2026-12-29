import { Suspense } from "react";
import { notFound } from "next/navigation";
import { MemberDashboardWorkspace } from "@/components/profile/MemberDashboardWorkspace";

const VALID_MEMBER_IDS = [
  "baxodirxon",
  "kamolaxon",
  "saidaxon",
  "abduraxmon",
  "usmonxon",
  "xadichaxon",
] as const;

export function generateStaticParams() {
  return VALID_MEMBER_IDS.map((memberId) => ({ memberId }));
}

async function MemberContent({
  params,
}: {
  params: Promise<{ memberId: string }>;
}) {
  const { memberId } = await params;
  if (!(VALID_MEMBER_IDS as readonly string[]).includes(memberId)) {
    notFound();
  }
  return <MemberDashboardWorkspace memberId={memberId} />;
}

export default function MemberProfilePage({
  params,
}: {
  params: Promise<{ memberId: string }>;
}) {
  return (
    <Suspense fallback={null}>
      <MemberContent params={params} />
    </Suspense>
  );
}

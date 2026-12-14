import { InviteStage } from "@/components/invite/InviteStage";
import { db } from "@/lib/db";
import { publicInviteShape } from "@/lib/invite";

export const dynamic = "force-dynamic";

/**
 * Personal invite. Same scene as `/`, with this party's ticket open.
 * The token in the URL is the credential.
 */

export default async function InviteTokenPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  try {
    const party = await db.inviteParty.findUnique({ where: { token } });
    if (!party) {
      return <InviteStage missing autoOpenTicket />;
    }
    return <InviteStage initialInvite={publicInviteShape(party)} autoOpenTicket />;
  } catch (error) {
    console.error("[invite/page]", error);
    return <InviteStage loadError autoOpenTicket />;
  }
}

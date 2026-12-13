import type { Pridebot } from "./index";
import { osmium } from "./proto";

const { ADMINISTRATOR, MODIFY_ROLES } = osmium.client.types.CommunityPermission;

/**
 * Returns true if the user can manage roles in the community, i.e. the
 * community's default permissions plus their roles' permissions include
 * ADMINISTRATOR or MODIFY_ROLES.
 */
export async function canManageRoles(
  bot: Pridebot,
  communityId: bigint,
  userId: bigint,
): Promise<boolean> {
  const [membersResult, rolesResult] = await Promise.all([
    bot.client.send(
      osmium.client.communities.GetMembers.create({
        communityId,
        memberIds: [userId],
      }),
    ),
    bot.client.send(osmium.client.communities.GetRoles.create({ communityId })),
  ]);

  const member = membersResult.members?.members?.find((m) => m.id === userId);
  if (!member) return false;

  const memberRoleIds = new Set(member.roleIds.map((id) => id.toString()));
  let permissions = BigInt(rolesResult.communityRoles?.defaultPermissions ?? 0);
  for (const role of rolesResult.communityRoles?.roles ?? []) {
    if (memberRoleIds.has(role.id.toString())) {
      permissions |= BigInt(role.permissions);
    }
  }

  return (permissions & BigInt(ADMINISTRATOR | MODIFY_ROLES)) !== 0n;
}

/**
 * Replies with an error and returns false if the message author can't manage
 * roles. Use as a guard at the top of admin-only commands.
 */
export async function requireManageRoles(
  bot: Pridebot,
  message: osmium.client.types.Message,
  communityId: bigint,
): Promise<boolean> {
  let allowed = false;
  try {
    allowed = await canManageRoles(bot, communityId, message.authorId);
  } catch (err) {
    console.error("Failed to check permissions:", err);
    await bot.reply(message, "Couldn't verify your permissions. Please try again later.");
    return false;
  }
  if (!allowed) {
    await bot.reply(
      message,
      "You need the Administrator or Modify Roles permission to use this command.",
    );
  }
  return allowed;
}

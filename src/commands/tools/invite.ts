import type { Command } from "../types";
import { osmium } from "../../proto";
import { RichText } from "../../richText";
import { SUPPORT_SERVER } from "../../links";

const INVITE_REGEX =
  /https?:\/\/(?:(?:beta|dev|web)\.osmium\.chat\/invite\/|osm\.pm\/i\/)([A-Za-z0-9]+)/;

export const invite: Command = {
  name: "invite",
  description: "Invite the bot to your server.",
  usage: "!invite <invite link>",
  async execute(bot, message, args) {
    const match = message.message.match(INVITE_REGEX);
    if (!match) {
      await bot.reply(
        message,
        new RichText()
          .text("Please provide a valid invite link, like ")
          .code("!invite https://osm.pm/i/abc123")
          .text(".")
          .buttons(SUPPORT_SERVER)
          .build(),
      );
      return;
    }

    const code = match[1];
    try {
      await bot.client.send(osmium.client.auth.UseInvite.create({ code }));
      await bot.reply(message, "Joined the server! Use !help to see what I can do.");
    } catch (err: any) {
      const reason = err?.errorMessage ?? err?.message ?? "Unknown error";
      await bot.reply(
        message,
        new RichText()
          .bold("Couldn't join that server.").nl()
          .text(`Reason: ${reason}`)
          .buttons(SUPPORT_SERVER)
          .build(),
      );
    }
  },
};

import type { Command } from "../types";
import { commands } from "../index";
import { RichText } from "../../richText";
import { GITHUB, PREMIUM, SUPPORT_SERVER } from "../../links";

const CATEGORIES: Array<[string, string[]]> = [
  ["Fun", ["gaydar", "bidar", "lesdar", "transdar", "queerdar", "match", "nametester", "pronountester"]],
  ["Learn", ["term", "flag"]],
  ["Roles", ["rolesetup", "rolegive", "roleremove", "roleremoveall", "roleglobal", "rolelist", "roledelete"]],
  ["Support", ["comingout", "mentalhealth", "transresources"]],
  ["Tools", ["help", "invite", "ping"]],
];

export const help: Command = {
  name: "help",
  description: "Shows a list of commands, or info about a specific command.",
  usage: "!help [command]",
  async execute(bot, message, args) {
    const query = args[0]?.replace(/^!/, "").toLowerCase();
    if (query) {
      const cmd = commands.get(query);
      if (!cmd) {
        await bot.reply(message, `Unknown command: ${query}. Use !help to see all commands.`);
        return;
      }
      const msg = new RichText()
        .bold(`!${cmd.name}`).nl()
        .text(cmd.description).nl(2)
        .text("Usage: ").code(cmd.usage)
        .build();
      await bot.reply(message, msg);
      return;
    }

    const msg = new RichText().bold("Pridebot Commands").nl(2);
    for (const [category, names] of CATEGORIES) {
      msg.heading(category);
      names.forEach((name, i) => {
        if (i > 0) msg.text("  ");
        msg.code(`!${name}`);
      });
      msg.nl(2);
    }
    msg
      .text("Use ").code("!help <command>").text(" for details on a command.")
      .buttons(SUPPORT_SERVER, GITHUB, PREMIUM);
    await bot.reply(message, msg.build());
  },
};

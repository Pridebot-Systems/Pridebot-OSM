import type { Command } from "../types";
import { RichText } from "../../richText";
import { uploadImage } from "../../media";
import { FLAGS, FLAG_HEIGHT, FLAG_WIDTH, findFlag, normalizeKey, renderFlag } from "../../data/flags";
import { suggest } from "../../data/terms";

export const flag: Command = {
  name: "flag",
  description: "Show a pride flag and what it means.",
  usage: "!flag <identity>",
  async execute(bot, message, args) {
    const query = args.join(" ").trim();

    if (!query) {
      const msg = new RichText()
        .bold("Pride Flags").nl()
        .text("Show a flag with ").code("!flag <name>").text(". Available flags:").nl(2)
        .text(FLAGS.map((f) => f.names[0]!).join(", "))
        .build();
      await bot.reply(message, msg);
      return;
    }

    const def = findFlag(query);
    if (!def) {
      const keys = FLAGS.flatMap((f) => f.names.map(normalizeKey));
      const matches = [...new Set(suggest(query, keys).map((k) => findFlag(k)!.names[0]!))];
      const msg = new RichText().text(`I don't have a flag for "${query}" yet.`);
      if (matches.length > 0) {
        msg.text(" Did you mean ");
        matches.forEach((m, i) => {
          if (i > 0) msg.text(i === matches.length - 1 ? " or " : ", ");
          msg.code(m);
        });
        msg.text("?");
      } else {
        msg.text(" Use ").code("!flag").text(" to see all flags.");
      }
      await bot.reply(message, msg.build());
      return;
    }

    const msg = new RichText().bold(def.title).nl().text(def.about);
    if (def.term) {
      msg.nl(2).italic("Learn more:").text(" ").code(`!term ${def.term}`);
    }

    try {
      const media = await uploadImage(
        bot,
        renderFlag(def),
        `${def.names[0]}-flag.png`,
        FLAG_WIDTH,
        FLAG_HEIGHT,
      );
      await bot.reply(message, msg.build(), [media]);
    } catch (err) {
      // Still send the description if the image upload fails
      console.error(`Failed to upload flag image for ${def.names[0]}:`, err);
      await bot.reply(message, msg.build());
    }
  },
};

import type { Command } from "../types";
import { RichText } from "../../richText";
import { TERMS, TERM_KEYS, findTerm, suggest } from "../../data/terms";

export const term: Command = {
  name: "term",
  description: "Look up an LGBTQIA+ term in the glossary.",
  usage: "!term <word>",
  async execute(bot, message, args) {
    const query = args.join(" ").trim();

    if (!query) {
      const names = TERMS.map((t) => t.names[0]!).sort();
      const msg = new RichText()
        .bold("Pridebot Glossary").nl()
        .text("Look up a term with ").code("!term <word>").text(". Available terms:").nl(2)
        .text(names.join(", "))
        .build();
      await bot.reply(message, msg);
      return;
    }

    const def = findTerm(query);
    if (!def) {
      const matches = [...new Set(suggest(query, TERM_KEYS()).map((k) => findTerm(k)!.names[0]!))];
      const msg = new RichText().text(`I don't have "${query}" in the glossary yet.`);
      if (matches.length > 0) {
        msg.text(" Did you mean ");
        matches.forEach((m, i) => {
          if (i > 0) msg.text(i === matches.length - 1 ? " or " : ", ");
          msg.code(m);
        });
        msg.text("?");
      } else {
        msg.text(" Use ").code("!term").text(" to see all terms.");
      }
      await bot.reply(message, msg.build());
      return;
    }

    const msg = new RichText().bold(def.title).nl().text(def.definition);
    if (def.related?.length) {
      msg.nl(2).italic("Related:").text(" ");
      def.related.forEach((r, i) => {
        if (i > 0) msg.text(", ");
        msg.code(r);
      });
    }
    if (def.flag) {
      msg.nl().italic("See the flag:").text(" ").code(`!flag ${def.flag}`);
    }
    await bot.reply(message, msg.build());
  },
};

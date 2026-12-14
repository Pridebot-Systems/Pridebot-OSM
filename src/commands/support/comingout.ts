import type { Command } from "../types";
import { RichText } from "../../richText";

export const comingout: Command = {
  name: "comingout",
  description: "Provides resources and advice for coming out.",
  usage: "!comingout",
  async execute(bot, message) {
    const msg = new RichText()
      .bold("Coming Out Resources").text(" 🏳️‍🌈").nl(2)
      .text("Coming out is personal, and there's no right way or timeline to do it. These might help:").nl(2)
      .heading("Guides")
      .item("Human Rights Campaign", "https://www.hrc.org/resources/coming-out", "a guide to coming out")
      .item("GLAAD", "https://www.glaad.org/comingout", "tips for coming out")
      .item("PFLAG", "https://pflag.org/needsupport", "support for you and your family")
      .nl()
      .heading("For Teens")
      .item("The Trevor Project", "https://www.thetrevorproject.org/resources/guide/the-coming-out-handbook/", "the Coming Out Handbook")
      .item("Planned Parenthood", "https://www.plannedparenthood.org/learn/teens/lgbtq/coming-out", "coming out as a teen")
      .nl()
      .heading("For Adults")
      .item("Stony Brook Medicine", "https://www.stonybrookmedicine.edu/LGBTQ/tips-for-coming-out", "tips for coming out")
      .item("Switchboard LGBT+", "https://switchboard.lgbt/", "someone to talk to (UK)")
      .nl()
      .italic("Your journey is yours, and you're not alone.").text(" 💜")
      .buttons(
        { label: "Coming Out Handbook", url: "https://www.thetrevorproject.org/resources/guide/the-coming-out-handbook/" },
        { label: "Talk to Someone", url: "https://www.thetrevorproject.org/get-help/" },
      )
      .build();
    await bot.reply(message, msg);
  },
};

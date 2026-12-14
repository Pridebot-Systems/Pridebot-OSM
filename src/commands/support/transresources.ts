import type { Command } from "../types";
import { RichText } from "../../richText";

export const transresources: Command = {
  name: "transresources",
  description: "Provides resources and support for transgender individuals.",
  usage: "!transresources",
  async execute(bot, message) {
    const msg = new RichText()
      .bold("Transgender Resources").text(" 🏳️‍⚧️").nl(2)
      .heading("Support Lines")
      .item("Trans Lifeline", "https://translifeline.org/", "peer support run by trans people (US/Canada)")
      .item("Mermaids", "https://mermaidsuk.org.uk/", "support for trans youth and families (UK)")
      .item("TransActual", "https://www.transactual.org.uk/", "advice and resources (UK)")
      .nl()
      .heading("Transitioning & Healthcare")
      .item("GLAAD", "https://www.glaad.org/transgender/resources", "transgender resources")
      .item("Planned Parenthood", "https://www.plannedparenthood.org/learn/gender-identity/transgender", "transgender healthcare")
      .nl()
      .heading("Free Binders")
      .item("Point of Pride", "https://www.pointofpride.org/free-chest-binders", "free chest binder program")
      .nl()
      .heading("Understanding Dysphoria")
      .item("The Gender Dysphoria Bible", "https://genderdysphoria.fyi/en/", "what dysphoria and euphoria can feel like")
      .item("The Trevor Project", "https://www.thetrevorproject.org/resources/guide/a-guide-to-being-an-ally-to-transgender-and-nonbinary-youth/", "a guide for allies")
      .nl()
      .heading("Trans-Friendly Clothing")
      .item("Point5cc", "https://point5cc.com/")
      .item("gc2b", "https://www.gc2b.co/")
      .item("The Phluid Project", "https://thephluidproject.com/")
      .nl()
      .italic("You are valid, and you are loved.").text(" 💜")
      .buttons(
        { label: "Trans Lifeline", url: "https://translifeline.org/" },
        { label: "Free Binders", url: "https://www.pointofpride.org/free-chest-binders" },
        { label: "Gender Dysphoria Bible", url: "https://genderdysphoria.fyi/en/" },
      )
      .build();
    await bot.reply(message, msg);
  },
};

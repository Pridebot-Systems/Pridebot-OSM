import type { Command } from "../types";
import { RichText } from "../../richText";

export const mentalhealth: Command = {
  name: "mentalhealth",
  description: "Provides mental health and crisis resources.",
  usage: "!mentalhealth",
  async execute(bot, message) {
    const msg = new RichText()
      .bold("Mental Health & Crisis Resources").text(" 💙").nl(2)
      .text("If you're in immediate danger, call your local emergency number.").nl(2)
      .heading("Call (U.S.)")
      .item("988 Suicide & Crisis Lifeline", "https://988lifeline.org/", "call or text 988")
      .item("The Trevor Project", "https://www.thetrevorproject.org/get-help/", "1-866-488-7386")
      .item("Trans Lifeline", "https://translifeline.org/", "1-877-565-8860")
      .item("SAMHSA Helpline", "https://www.samhsa.gov/", "1-800-662-4357")
      .item("Domestic Violence Hotline", "https://www.thehotline.org/", "1-800-799-7233")
      .item("RAINN Sexual Assault Hotline", "https://hotline.rainn.org/online", "1-800-656-4673")
      .item("NEDA Eating Disorders", "https://www.nationaleatingdisorders.org/", "help and support")
      .nl()
      .heading("Text (U.S.)")
      .item("The Trevor Project", "https://www.thetrevorproject.org/get-help/", "text START to 678-678")
      .item("Crisis Text Line", "https://www.crisistextline.org/", "text HOME to 741741")
      .nl()
      .heading("Outside the U.S.")
      .item("Switchboard LGBT+ (UK)", "https://switchboard.lgbt/", "0800 0119 100")
      .item("Find A Helpline", "https://findahelpline.com/", "free helplines in your country")
      .nl()
      .italic("You are not alone, and you are loved.")
      .buttons(
        { label: "988 Lifeline", url: "https://988lifeline.org/" },
        { label: "Trevor Project", url: "https://www.thetrevorproject.org/get-help/" },
        { label: "Trans Lifeline", url: "https://translifeline.org/" },
      )
      .buttons({ label: "Helplines Worldwide", url: "https://findahelpline.com/" })
      .build();
    await bot.reply(message, msg);
  },
};

import { osmium } from "./proto";

export type LinkButton = { label: string; url: string };

export type RichMessage = {
  text: string;
  entities: osmium.client.types.IMessageEntity[];
  buttons?: LinkButton[][] | undefined;
};

export class RichText {
  private out = "";
  private entities: osmium.client.types.IMessageEntity[] = [];
  private buttonRows: LinkButton[][] = [];

  private styled(
    s: string,
    entity: Omit<osmium.client.types.IMessageEntity, "startIndex" | "length">,
  ): this {
    if (s.length > 0) {
      this.entities.push({ startIndex: this.out.length, length: s.length, ...entity });
    }
    this.out += s;
    return this;
  }

  text(s: string): this {
    this.out += s;
    return this;
  }

  bold(s: string): this {
    return this.styled(s, { bold: true });
  }

  italic(s: string): this {
    return this.styled(s, { italic: true });
  }

  code(s: string): this {
    return this.styled(s, { code: true });
  }

  link(label: string, url: string): this {
    return this.styled(label, { textUrl: { url } });
  }

  nl(count = 1): this {
    this.out += "\n".repeat(count);
    return this;
  }

  heading(s: string): this {
    return this.bold(s).nl();
  }

  item(label: string, url?: string, note?: string): this {
    this.text("• ");
    if (url) this.link(label, url);
    else this.bold(label);
    if (note) this.text(` – ${note}`);
    return this.nl();
  }

  buttons(...row: LinkButton[]): this {
    if (row.length > 0) this.buttonRows.push(row);
    return this;
  }

  build(): RichMessage {
    return {
      text: this.out.trimEnd(),
      entities: this.entities,
      buttons: this.buttonRows.length > 0 ? this.buttonRows : undefined,
    };
  }
}

export function buttonsAsLinks(msg: RichMessage): RichMessage {
  if (!msg.buttons) return msg;
  const out = new RichText().text(msg.text).nl(2);
  msg.buttons.flat().forEach((b, i) => {
    if (i > 0) out.text("  ·  ");
    out.link(b.label, b.url);
  });
  const built = out.build();
  return { text: built.text, entities: [...msg.entities, ...built.entities] };
}

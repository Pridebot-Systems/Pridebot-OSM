import EventEmitter from "node:events";
import { Client, ClientOptions } from "./Client";
import { osmium } from "./proto";
import { commands } from "./commands";
import { startServerCountUpdater } from "./Events/serverupdate";
import { applyGlobalRolesToUser } from "./globalSync";
import dotenv from "dotenv";
import { buttonsAsLinks, type RichMessage } from "./richText";

interface BotEvents {
  connected: [];
  ready: [user: osmium.client.types.User];
  error: [error: Error];
  disconnected: [];

  messageCreated: [messageUpdate: osmium.client.updates.UpdateMessageCreated];
  communityMemberCreated: [event: osmium.client.updates.UpdateCommunityMemberCreated];
}

export class Pridebot extends EventEmitter<BotEvents> {
  client: Client;

  constructor(options: Partial<ClientOptions>) {
    super();
    this.client = new Client(options);
    this.setupEventHandlers();
  }

  setupEventHandlers(): void {
    this.client.on("connected", () => {
      console.log("Connected");
      this.emit("connected");
    });

    this.client.on("ready", (user) => {
      console.log(`Ready! Authenticated as ${user.username} (bot account: ${user.bot})`);
      this.emit("ready", user);
    });

    this.client.on("error", (error) => {
      console.error("Bot error:", error);
      this.emit("error", error);
    });

    this.client.on("disconnected", (code, reason) => {
      console.log("Disconnected", { code, reason });
      this.emit("disconnected");
    });

    this.client.on("update", (update) => {
      if (update.messageCreated) {
        this.emit("messageCreated", update.messageCreated);
      }
      if (update.communityMemberCreated) {
        this.emit("communityMemberCreated", update.communityMemberCreated);
      }
    });
  }

  buttonsSupported = true;

  async reply(
    message: osmium.client.types.Message,
    content: string | RichMessage,
    media?: osmium.client.media.IMediaRef[],
  ): Promise<osmium.client.core.RPCResult> {
    let rich = typeof content === "string" ? undefined : content;
    if (rich?.buttons && !this.buttonsSupported) rich = buttonsAsLinks(rich);

    const send = (r: RichMessage | undefined) =>
      this.client.send(
        osmium.client.messages.SendMessage.create({
          message: r ? r.text : (content as string),
          chatRef: message.chatRef,
          entities: r?.entities ?? [],
          media: media ?? [],
          suppressEmbeds: !!r?.entities.some((e) => e.textUrl),
          botInfo: r?.buttons
            ? {
                buttons: {
                  rows: r.buttons.map((row) => ({
                    buttons: row.map((b) => ({ label: b.label, url: { url: b.url } })),
                  })),
                },
              }
            : undefined,
        }),
      );

    try {
      return await send(rich);
    } catch (err: any) {
      if (rich?.buttons && String(err?.errorMessage).includes("bot_info")) {
        console.warn("Buttons rejected by server, falling back to links:", err.errorMessage);
        this.buttonsSupported = false;
        return await send(buttonsAsLinks(rich));
      }
      throw err;
    }
  }

  async editMessage(
    message: osmium.client.types.Message,
    messageId: bigint,
    content: string,
  ): Promise<osmium.client.core.RPCResult> {
    const msg = osmium.client.messages.EditMessage.create({
      chatRef: message.chatRef,
      messageId,
      message: content,
    });
    return await this.client.send(msg);
  }

  async start(): Promise<void> {
    console.log("Starting bot...");
    await this.client.connect();
  }

  stop(): void {
    console.log("Stopping bot...");
    this.client.disconnect();
  }
}

import { pathToFileURL } from "node:url";

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  dotenv.config();

  const bot = new Pridebot({
    serverUrl: process.env.SERVER_URL ?? "ws://localhost:8080",
    token: process.env.BOT_TOKEN ?? "",
    clientOptions: {
      clientId: parseInt(process.env.CLIENT_ID ?? "0", 10),
      appVersion: process.env.APP_VERSION ?? "1.0.0",
      deviceType: process.env.DEVICE_TYPE ?? "nodejs",
      deviceVersion: process.env.DEVICE_VERSION ?? "1.0.0",
    },
  });

  bot.on("messageCreated", (messageCreated) => {
    if (messageCreated.message.authorId === bot.client.user?.id) return;
    if (!messageCreated.message.message.startsWith("!")) return;

    const msg = messageCreated.message.message.slice(1).trim();
    const command = msg.split(" ")[0]?.toLowerCase();
    const args = msg.split(" ").slice(1);
    console.log("Command received:", command, args);

    const cmd = command ? commands.get(command) : undefined;
    if (cmd) {
      Promise.resolve()
        .then(() => cmd.execute(bot, messageCreated.message, args))
        .catch((err) => {
          console.error(`Command "${cmd.name}" failed:`, err);
          bot.reply(messageCreated.message, "Something went wrong running that command.").catch(() => {});
        });
    }
  });

  bot.on("communityMemberCreated", (event) => {
    const userId = event.memberId.toString();
    const communityId = event.communityId;
    applyGlobalRolesToUser(bot, userId, communityId).catch((err) => {
      console.error("Failed to apply global roles on member join:", err);
    });
  });

  // "ready" fires again after every reconnect, so only start the updater once
  bot.once("ready", () => {
    const communityId = BigInt(process.env.STATUS_COMMUNITY_ID ?? "0");
    const channelId = BigInt(process.env.STATUS_CHANNEL_ID ?? "0");
    if (communityId && channelId) {
      startServerCountUpdater(bot, communityId, channelId);
    }
  });

  process.on("unhandledRejection", (reason) => {
    console.error("Unhandled promise rejection:", reason);
  });

  process.on("SIGINT", () => {
    bot.stop();
    process.exit(0);
  });

  process.on("SIGTERM", () => {
    bot.stop();
    process.exit(0);
  });

  bot.start().catch((error) => {
    console.error("Failed to start bot:", error);
    process.exit(1);
  });
}

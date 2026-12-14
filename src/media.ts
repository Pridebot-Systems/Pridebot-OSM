import { randomBytes } from "node:crypto";
import type { Pridebot } from "./index";
import { osmium } from "./proto";

const PART_SIZE = 512 * 1024;

export async function uploadImage(
  bot: Pridebot,
  data: Uint8Array,
  filename: string,
  width: number,
  height: number,
): Promise<osmium.client.media.IMediaRef> {
  const uploadId = randomBytes(8).readBigUInt64BE() >> 1n;
  const partCount = Math.ceil(data.length / PART_SIZE);

  for (let part = 0; part < partCount; part++) {
    await bot.client.send(
      osmium.client.media.UploadFilePart.create({
        uploadId,
        part,
        data: data.subarray(part * PART_SIZE, (part + 1) * PART_SIZE),
      }),
    );
  }

  return {
    uploaded: {
      file: { id: uploadId, name: filename, partCount },
      filename,
      mimetype: "image/png",
      metadata: { image: { width, height, animated: false } },
    },
  };
}

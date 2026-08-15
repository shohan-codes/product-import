import { mkdtemp, rm } from "node:fs/promises"
import { tmpdir } from "node:os"
import path from "node:path"
import { afterEach, beforeEach, describe, expect, it } from "vitest"

import { ValidationException } from "../http/validation.exception.js"
import { LocalImageStorageService } from "./local-image-storage.service.js"

describe("LocalImageStorageService", () => {
  const service = new LocalImageStorageService()
  let uploadDirectory: string

  beforeEach(async () => {
    uploadDirectory = await mkdtemp(path.join(tmpdir(), "shared-image-storage-"))
    process.env.UPLOAD_DIR = uploadDirectory
  })

  afterEach(async () => {
    delete process.env.UPLOAD_DIR
    await rm(uploadDirectory, { recursive: true, force: true })
  })

  it("stores and resolves supported image files", async () => {
    const result = await service.saveImage(
      { buffer: Buffer.from("image"), mimetype: "image/png", size: 5 },
      { publicPathPrefix: "/media/images" },
    )

    expect(result.url).toMatch(/^\/media\/images\/[0-9a-f-]+\.png$/i)
    await expect(service.resolveImagePath(result.url.split("/").at(-1)!)).resolves.toMatch(
      /\.png$/,
    )
  })

  it("rejects unsupported image formats", async () => {
    await expect(
      service.saveImage(
        { buffer: Buffer.from("image"), mimetype: "image/gif", size: 5 },
        { publicPathPrefix: "/media/images" },
      ),
    ).rejects.toBeInstanceOf(ValidationException)
  })
})

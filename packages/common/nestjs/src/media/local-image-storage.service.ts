import { Injectable, NotFoundException } from "@nestjs/common"
import { randomUUID } from "node:crypto"
import { mkdir, stat, writeFile } from "node:fs/promises"
import path from "node:path"

import { ValidationException } from "../http/validation.exception.js"

export const DEFAULT_MAX_IMAGE_BYTES = 5_000_000

const IMAGE_EXTENSIONS: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
}
const SAFE_IMAGE_FILE_NAME = /^[0-9a-f-]+\.(?:jpg|png|webp)$/i

export type UploadedImage = {
  buffer: Buffer
  mimetype: string
  size: number
}

export type SaveImageOptions = {
  publicPathPrefix: string
  maxBytes?: number
}

@Injectable()
export class LocalImageStorageService {
  async saveImage(
    file: UploadedImage | undefined,
    { publicPathPrefix, maxBytes = DEFAULT_MAX_IMAGE_BYTES }: SaveImageOptions,
  ) {
    if (!file?.buffer?.length) throw fileValidationError("An image file is required")
    if (file.size > maxBytes) {
      throw fileValidationError(`Image files must be ${formatBytes(maxBytes)} or smaller`)
    }

    const extension = IMAGE_EXTENSIONS[file.mimetype]
    if (!extension) {
      throw fileValidationError("Only JPEG, PNG, and WebP images are supported")
    }

    const fileName = `${randomUUID()}.${extension}`
    const uploadDirectory = this.getUploadDirectory()
    await mkdir(uploadDirectory, { recursive: true })
    await writeFile(path.join(uploadDirectory, fileName), file.buffer, { flag: "wx" })

    return {
      url: `${publicPathPrefix.replace(/\/$/, "")}/${fileName}`,
    }
  }

  async resolveImagePath(fileName: string) {
    if (!SAFE_IMAGE_FILE_NAME.test(fileName)) {
      throw new NotFoundException("Image was not found")
    }

    const filePath = path.join(this.getUploadDirectory(), fileName)

    try {
      const details = await stat(filePath)
      if (!details.isFile()) throw new Error("Not a file")
    } catch {
      throw new NotFoundException("Image was not found")
    }

    return filePath
  }

  private getUploadDirectory() {
    return path.resolve(process.cwd(), process.env.UPLOAD_DIR?.trim() || "uploads")
  }
}

function fileValidationError(message: string) {
  return new ValidationException({ file: message })
}

function formatBytes(bytes: number) {
  return bytes % 1_000_000 === 0 ? `${bytes / 1_000_000} MB` : `${bytes} bytes`
}

import { Jimp, JimpMime } from 'jimp'
import { randomBytes } from 'node:crypto'
import { mkdir, readFile, readdir, rm, stat } from 'node:fs/promises'
import { join } from 'node:path'
import { T } from '@start9labs/start-sdk'
import { sdk } from './sdk'

/**
 * The profile picture: receiving the file the operator uploads in Configure
 * Client, and turning it into a SimpleX-ready avatar data URL.
 *
 * SimpleX embeds the avatar in the profile "info" sent to every contact and
 * rejects oversized profiles ("large info"), so the picture must be tiny. We
 * center-crop to a square (SimpleX renders avatars square, so a non-square
 * source would otherwise be stretched) and step the dimensions/quality down
 * until the JPEG fits under the byte cap — mirroring the openclaw-simplex
 * plugin's avatar handling.
 */

/** Largest picture StartOS accepts for the upload, in bytes. */
export const MAX_PICTURE_BYTES = 8 * 1024 * 1024

/**
 * Filename suffixes the picker accepts: the formats jimp decodes. The suffix
 * is only a hint — jimp goes by the bytes, so a mislabeled file is caught when
 * it is decoded.
 */
export const PICTURE_EXTENSIONS = [
  '.jpg',
  '.jpeg',
  '.png',
  '.gif',
  '.bmp',
  '.tif',
  '.tiff',
]

/**
 * Where an upload lands: `upload/` on the `startos` volume, which no
 * container mounts. A picture stays there only between the upload and the
 * action that reads it.
 */
const uploadSubpath = 'upload'
const uploadDir = () => sdk.volumes.startos.subpath(`./${uploadSubpath}`)

/** An upload is `upload/picture-<16 hex>`; anything else is not ours. */
const uploadName = /(?:^|\/)upload\/(picture-[0-9a-f]{16})$/

/**
 * Prepares the upload behind one Configure Client form and returns its id.
 * StartOS needs the destination's parent to exist. A prepared upload lives 30
 * minutes and a transfer at most an hour, so anything older than two hours
 * was abandoned and is deleted here.
 */
export async function preparePictureUpload(
  effects: T.Effects,
): Promise<string> {
  await mkdir(uploadDir(), { recursive: true, mode: 0o700 })
  const cutoff = Date.now() - 2 * 60 * 60 * 1000
  for (const name of await readdir(uploadDir())) {
    const file = join(uploadDir(), name)
    const st = await stat(file).catch(() => null)
    if (st && st.mtimeMs < cutoff)
      await rm(file, { recursive: true, force: true })
  }
  return sdk.prepareUpload(effects, {
    volume: 'startos',
    path: `${uploadSubpath}/picture-${randomBytes(8).toString('hex')}`,
    maxSize: MAX_PICTURE_BYTES,
    mode: 0o600,
    uid: 0,
    gid: 0,
  })
}

/** The uploaded file's path, from the destination StartOS reports back. */
function uploadedFile(volumePath: string): string | null {
  const name = uploadName.exec(volumePath)?.[1]
  return name ? join(uploadDir(), name) : null
}

/** Deletes an uploaded picture that will not be used. */
export async function discardUploadedPicture(
  volumePath: string,
): Promise<void> {
  const file = uploadedFile(volumePath)
  if (file) await rm(file, { force: true })
}

/**
 * Turns an uploaded picture into the avatar data URL and deletes the upload,
 * whether or not it could be used. Throws if the file is not a readable image
 * or cannot be brought under the avatar size limit.
 */
export async function uploadedPictureToAvatarDataUrl(
  volumePath: string,
): Promise<string> {
  const file = uploadedFile(volumePath)
  if (!file) throw new Error('The uploaded file is not where it was expected.')
  try {
    return await bufferToAvatarDataUrl(await readFile(file))
  } finally {
    await rm(file, { force: true })
  }
}

const MAX_AVATAR_BYTES = 12 * 1024

// [maxSide, jpegQuality] tiers, largest/highest first.
const STEPS: ReadonlyArray<readonly [number, number]> = [
  [192, 70],
  [128, 60],
  [96, 50],
]

/**
 * Returns a `data:image/jpg;base64,...` URL. SimpleX clients expect the
 * "image/jpg" media type specifically (not "image/jpeg").
 */
export async function bufferToAvatarDataUrl(source: Buffer): Promise<string> {
  if (source.length === 0) throw new Error('The uploaded file is empty.')
  for (const [size, quality] of STEPS) {
    // Re-decode from the original each step: cover() mutates the instance, so
    // we always crop/scale from full resolution rather than a prior downscale.
    let image
    try {
      image = await Jimp.read(source)
    } catch {
      throw new Error(
        'The file is not an image this service can read. Upload a JPEG, PNG, GIF, BMP or TIFF.',
      )
    }
    image.cover({ w: size, h: size }) // center-crop + scale to fill the square
    const jpeg = await image.getBuffer(JimpMime.jpeg, { quality })
    if (jpeg.length <= MAX_AVATAR_BYTES) {
      return `data:image/jpg;base64,${jpeg.toString('base64')}`
    }
  }

  throw new Error(
    'Image is too detailed to fit the SimpleX avatar size limit even after downscaling. Try a simpler or lower-resolution image.',
  )
}

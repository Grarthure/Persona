
"use client"

import { useCallback, useState } from "react"
import Cropper from "react-easy-crop"

function createImage(url) {
  return new Promise((resolve, reject) => {
    const image = new Image()
    image.addEventListener("load", () => resolve(image))
    image.addEventListener("error", reject)
    image.src = url
  })
}

async function getCroppedImage(src, pixels, outW, round) {
  const image = await createImage(src)
  const canvas = document.createElement("canvas")
  const ctx = canvas.getContext("2d")

  const scale = outW / pixels.width
  canvas.width = outW
  canvas.height = Math.round(pixels.height * scale)

  ctx.drawImage(
    image,
    pixels.x,
    pixels.y,
    pixels.width,
    pixels.height,
    0,
    0,
    canvas.width,
    canvas.height
  )

  if (round) {
    const rounded = document.createElement("canvas")
    rounded.width = canvas.width
    rounded.height = canvas.height

    const roundedCtx = rounded.getContext("2d")
    roundedCtx.beginPath()
    roundedCtx.arc(
      canvas.width / 2,
      canvas.height / 2,
      Math.min(canvas.width, canvas.height) / 2,
      0,
      Math.PI * 2
    )
    roundedCtx.closePath()
    roundedCtx.clip()
    roundedCtx.drawImage(canvas, 0, 0)

    return rounded.toDataURL("image/jpeg", 0.9)
  }

  return canvas.toDataURL("image/jpeg", 0.9)
}

export default function ImageCropper({
  src,
  aspect = 1,
  outW = 800,
  round = false,
  onCancel,
  onSave,
}) {
  const [crop, setCrop] = useState({ x: 0, y: 0 })
  const [zoom, setZoom] = useState(1)
  const [croppedPixels, setCroppedPixels] = useState(null)
  const [busy, setBusy] = useState(false)

  const onCropComplete = useCallback((_, pixels) => {
    setCroppedPixels(pixels)
  }, [])

  const save = async () => {
    if (!croppedPixels) return

    setBusy(true)
    try {
      const image = await getCroppedImage(src, croppedPixels, outW, round)
      await onSave(image)
    } catch (error) {
      console.error("Crop failed:", error)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="space-y-4">
      <div className="relative h-[300px] w-full overflow-hidden rounded-xl bg-black">
        <Cropper
          image={src}
          crop={crop}
          zoom={zoom}
          aspect={aspect}
          cropShape={round ? "round" : "rect"}
          onCropChange={setCrop}
          onZoomChange={setZoom}
          onCropComplete={onCropComplete}
        />
      </div>

      <div className="flex items-center gap-3">
        <span className="text-xs text-muted-foreground">Zoom</span>
        <input
          type="range"
          min={1}
          max={3}
          step={0.01}
          value={zoom}
          onChange={(e) => setZoom(Number(e.target.value))}
          className="flex-1"
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={onCancel}
          className="rounded-xl border px-4 py-2.5 text-sm"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={save}
          disabled={busy || !croppedPixels}
          className="rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-medium text-white disabled:opacity-50"
        >
          {busy ? "Saving..." : "Apply crop"}
        </button>
      </div>
    </div>
  )
}

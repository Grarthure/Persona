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
    <div className="space-y-4" onWheel={(e) => e.stopPropagation()}>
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
          zoomWithScroll={true}
        />
      </div>

      <div className="flex items-center gap-4 px-1">
        <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Zoom</span>
        <input
          type="range"
          min={1}
          max={3}
          step={0.01}
          value={zoom}
          onChange={(e) => setZoom(Number(e.target.value))}
          className="flex-1 accent-brand-violet h-1.5 bg-brand-violet/20 rounded-lg cursor-pointer"
        />
        <span className="text-xs font-mono text-muted-foreground min-w-[36px] text-right">{zoom.toFixed(1)}x</span>
      </div>

      <div className="grid grid-cols-2 gap-3 pt-2">
        <button
          type="button"
          onClick={onCancel}
          className="inline-flex cursor-pointer items-center justify-center rounded-xl border border-brand-violet/30 bg-brand-violet/5 px-4 py-2.5 text-sm font-semibold transition-[transform,background-color,opacity] hover:bg-brand-violet/10 dark:border-white/15 dark:bg-white/5 dark:hover:bg-white/10 active:scale-[0.98]"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={save}
          disabled={busy || !croppedPixels}
          className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-linear-to-r from-brand-rose via-brand-violet to-brand-blue px-4 py-2.5 text-sm font-semibold text-white transition-[transform,background-color,opacity] hover:opacity-90 disabled:opacity-50 active:scale-[0.98]"
        >
          {busy ? (
            <>
              <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Uploading...
            </>
          ) : (
            "Apply crop"
          )}
        </button>
      </div>
    </div>
  )
}

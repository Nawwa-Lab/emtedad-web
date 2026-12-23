'use client'
import { Card } from '@/components/ui/card'
import Image from 'next/image'
import { useState } from 'react'
import orgCover from '@/icons/org-cover.svg'
import circles from '@/icons/circles.svg'

type Img = { src: string; alt: string; width?: number; height?: number }

export function ResourceGallery({
  images,
  photoLabel,
  fromLabel,
}: {
  images: Img[]
  photoLabel: string
  fromLabel: string
}) {
  const [active, setActive] = useState(0)
  const resolved: Img[] = images.length > 0 ? images : [{ src: circles, alt: '' }]

  return (
    <>
      <Card
        effect="flat"
        className="relative aspect-16/10 overflow-hidden rounded-3xl border-2 border-black bg-[#ece2cb] shadow-[4px_4px_0_0_#000] p-0 mb-4"
      >
        <Image
          src={orgCover}
          alt=""
          priority
          className="absolute inset-0 w-full h-full object-cover pointer-events-none select-none brightness-0 opacity-20"
        />
        <div className="absolute inset-0 flex items-center justify-center p-6">
          <Image
            key={active}
            src={resolved[active].src}
            alt={resolved[active].alt}
            width={300}
            height={300}
            className="size-20 sm:size-24 md:size-26 object-contain animate-in fade-in duration-200"
            priority
          />
        </div>
        <span className="absolute bottom-4 right-4 rounded-full border-2 border-black bg-[#f6f1e3] px-4 py-1.5 font-bold font-body text-[13.5px] text-ink shadow-sm">
          {photoLabel} {(active + 1).toLocaleString('ar-EG')} {fromLabel}{' '}
          {resolved.length.toLocaleString('ar-EG')}
        </span>
      </Card>

      <div className="grid grid-cols-4 gap-3 sm:gap-4">
        {resolved.map((img, i) => (
          <button
            key={i}
            type="button"
            onClick={() => setActive(i)}
            aria-label={img.alt}
            aria-pressed={i === active}
            className={`relative aspect-square rounded-2xl border-2 bg-paper transition-all cursor-pointer
                  ${
                    i === active
                      ? 'border-[#d9482b] shadow-none'
                      : 'border-black shadow-[4px_4px_0_0_#000] hover:-translate-y-0.5'
                  }`}
          >
            <span className="absolute inset-[35%]">
              <Image src={img.src} alt={img.alt} fill className="object-contain opacity-75" />
            </span>
          </button>
        ))}
      </div>
    </>
  )
}

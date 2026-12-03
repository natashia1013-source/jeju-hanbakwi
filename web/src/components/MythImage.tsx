"use client";

// 신화 화면의 그림 한 장. 주소가 없거나(null) 불러오지 못하면 단색 "사진 자리"(PhotoSlot)로 바꿔서,
// 그림 하나 때문에 화면이 깨지지 않게 합니다. 크기·모서리·위치는 부르는 쪽 className 이 정합니다.
import { useState } from "react";
import { PhotoSlot } from "@/components/PhotoSlot";

type Props = {
  src: string | null;
  alt: string;
  /** 그림이 없을 때 사진 자리에 적을 이름 */
  label: string;
  tone?: "light" | "dark" | "brand";
  labelAt?: "top" | "bottom";
  className?: string;
  /** 첫 화면처럼 바로 보이는 그림은 false(미리 불러옴) */
  lazy?: boolean;
};

export function MythImage({ src, alt, label, tone = "light", labelAt = "bottom", className = "", lazy = true }: Props) {
  // "어떤 주소가 실패했는지"를 기억해 두면, 주소가 바뀔 때 따로 초기화하지 않아도 됩니다.
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  if (!src || failedSrc === src) {
    return <PhotoSlot label={label} tone={tone} labelAt={labelAt} className={className} />;
  }
  return (
    <img
      src={src}
      alt={alt}
      loading={lazy ? "lazy" : "eager"}
      onError={() => setFailedSrc(src)}
      className={`object-cover ${className}`}
    />
  );
}

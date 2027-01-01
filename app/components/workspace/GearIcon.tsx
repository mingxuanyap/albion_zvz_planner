"use client";

import { useEffect, useState } from "react";
import { ImageOff } from "lucide-react";
import { imageUrl, type Item } from "@/lib/data";

export default function GearIcon({
  item,
  small = false,
}: {
  item?: Item;
  small?: boolean;
}) {
  const [failed, setFailed] = useState(false);

  const url = item ? imageUrl(item, small ? 64 : 128) : "";

  useEffect(() => {
    setFailed(false);
  }, [url]);

  return (
    <div
      className={"gear-icon " + (small ? "small" : "")}
      title={item ? item.name : "无副手"}
    >
      {item && !failed ? (
        <img
          src={url}
          alt={item.name}
          loading="lazy"
          onError={() => setFailed(true)}
        />
      ) : (
        <ImageOff size={small ? 14 : 22} />
      )}

      {item && !small && (
        <span className="tier">
          {item.tier}.{item.enchant}
        </span>
      )}
    </div>
  );
}

"use client";
import { useEffect, useState } from "react";
import { getFooterCategories } from "@/actions/categories";
import { FooterClient } from "./FooterClient";

type FooterData = {
  tourCategories: { id?: string; name: string; slug: string }[];
  resortCategories: { id?: string; name: string; slug: string }[];
};

let cachedFooterData: FooterData | null = null;
let inflightFooterRequest: Promise<FooterData> | null = null;

export function Footer() {
  const [data, setData] = useState<FooterData>(
    () => cachedFooterData ?? { tourCategories: [], resortCategories: [] }
  );

  useEffect(() => {
    if (cachedFooterData) return;

    let active = true;
    if (!inflightFooterRequest) {
      inflightFooterRequest = getFooterCategories()
        .then((res) => {
          if (res.tourCategories.length > 0 || res.resortCategories.length > 0) {
            cachedFooterData = res;
          }
          return res;
        })
        .finally(() => {
          inflightFooterRequest = null;
        });
    }

    inflightFooterRequest.then((res) => {
      if (active) setData(res);
    });

    return () => {
      active = false;
    };
  }, []);

  return (
    <FooterClient
      tourCategories={data.tourCategories}
      resortCategories={data.resortCategories}
    />
  );
}

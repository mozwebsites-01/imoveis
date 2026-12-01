"use client";
import dynamic from "next/dynamic";
const loading = () => <div className="skeleton h-[380px] w-full" />;
export const MapView = dynamic(() => import("./MapView"), { ssr: false, loading });
export const PropertyMap = dynamic(() => import("./MapView").then((m) => m.PropertyMap), { ssr: false, loading });

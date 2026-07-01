import { NextResponse } from "next/server";

export async function GET() {
    const key = "817211885598398";
    const secret = "4KM10--igyvneF2vtoMccavkTvU";
    const cloud = "dra1dqapd";

    const credentials = Buffer.from(`${key}:${secret}`).toString("base64");
    const res = await fetch(
        `https://api.cloudinary.com/v1_1/${cloud}/resources/image?max_results=500`,
        { headers: { Authorization: `Basic ${credentials}` }, cache: "no-store" }
    );

    if (!res.ok) return NextResponse.json({ error: "Cloudinary fetch failed" }, { status: 502 });

    const data = await res.json();
    return NextResponse.json({ resources: data.resources ?? [] });
}

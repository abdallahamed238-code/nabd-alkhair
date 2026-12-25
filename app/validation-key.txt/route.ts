import { NextResponse } from "next/server";

export async function GET() {
  return new NextResponse(
    "2216a549143be5edd0d582b5080a3826569eb945aeb5f5dc564f118fe8535067c4fc27af7b9906170384476c1080905dc34599d61218bb75ac894c8b528bb7d6",
    {
      status: 200,
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
      },
    }
  );
}



import { NextRequest, NextResponse } from "next/server";

import { getCurrentUser } from "@/lib/auth";
import { detectIntent } from "@/lib/ai/question-router";
import { generateAcademicAnswer } from "@/lib/ai/academic-chain";
import { getAcademicAnswer } from "@/lib/services/chatbot.service";

export const runtime = "nodejs";

type ChatMessage = {
  role: "user" | "assistant";
  content: string;
};

export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { success: false, message: "Please log in." },
        { status: 401 }
      );
    }

    if (
      user.role !== "STUDENT" ||
      user.student?.status !== "APPROVED"
    ) {
      return NextResponse.json(
        { success: false, message: "Access denied." },
        { status: 403 }
      );
    }

    const rawBody = await request.text();

    if (rawBody.length > 30000) {
      return NextResponse.json(
        { success: false, message: "Request too large." },
        { status: 413 }
      );
    }

    const body = JSON.parse(rawBody);

    const question = body?.question;

    if (
      typeof question !== "string" ||
      !question.trim() ||
      question.length > 1000
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Please enter a valid question.",
        },
        { status: 400 }
      );
    }

    const intent = detectIntent(question);

    // Handle personal academic queries locally.
    if (intent !== "GENERAL") {
      const answer = await getAcademicAnswer(intent);

      return NextResponse.json({
        success: true,
        answer,
        source: "DATABASE",
      });
    }

    // Only general academic conversation is sent to Gemini.
    const history: ChatMessage[] = [];

    if (Array.isArray(body.history)) {
      for (const item of body.history.slice(-6)) {
        if (
          (item?.role === "user" ||
            item?.role === "assistant") &&
          typeof item.content === "string" &&
          item.content.length <= 2000
        ) {
          history.push({
            role: item.role,
            content: item.content,
          });
        }
      }
    }

    const answer = await generateAcademicAnswer(
      question.trim(),
      history
    );

    return NextResponse.json({
      success: true,
      answer,
      source: "AI",
    });

  } catch (error) {
    console.error(
      "Chatbot error:",
      error instanceof Error ? error.name : "Unknown error"
    );

    if (error instanceof SyntaxError) {
      return NextResponse.json(
        { success: false, message: "Invalid request." },
        { status: 400 }
      );
    }

    return NextResponse.json(
      {
        success: false,
        message: "Unable to generate a response. Please try again.",
      },
      { status: 500 }
    );
  }
}

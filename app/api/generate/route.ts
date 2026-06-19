import { NextResponse } from 'next/server';
import Groq from 'groq-sdk';

export async function POST(req: Request) {
  try {
    
    if (!process.env.GROQ_API_KEY) {
      console.error("CRITICAL: GROQ_API_KEY is missing from environment variables!");
      return NextResponse.json({ error: 'Server configuration error: Missing API Key' }, { status: 500 });
    }

    const { subject, topics, examDate } = await req.json();

    const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

    const prompt = `You are an expert academic advisor. Generate a highly structured, personalized study plan for the subject "${subject}". 
    The student needs to cover these specific topics: "${topics}". 
    The absolute deadline/exam date is scheduled on ${examDate}. 
    Break down the preparation timeline into sequential, clear milestones leading up to the test date. Provide actionable tasks.`;

    const chatCompletion = await groq.chat.completions.create({
      messages: [{ role: 'user', content: prompt }],
       model: 'llama-3.3-70b-versatile',
    });

    const planText = chatCompletion.choices[0]?.message?.content || 'No study plan was generated.';

    return NextResponse.json({ plan: planText });
  } catch (error: any) {

    console.error('--- DETAILED BACKEND API ERROR LOG ---');
    console.error(error);
    console.error('--------------------------------------');
    
    return NextResponse.json({ error: error.message || 'Failed to generate study plan' }, { status: 500 });
  }
}
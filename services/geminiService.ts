
import { GoogleGenAI } from "@google/genai";
import { Match, Team } from "../types";

const getClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) return null;
  return new GoogleGenAI({ apiKey });
};

export const generateMatchCommentary = async (match: Match, teamA?: Team, teamB?: Team): Promise<string> => {
  const client = getClient();
  if (!client) return "AI Analysis unavailable (API Key missing).";

  const teamAName = teamA?.name || "Team A";
  const teamBName = teamB?.name || "Team B";
  
  let resultContext = "";
  if (match.status === 'COMPLETED') {
    if (match.winnerId) {
      const winnerName = match.winnerId === match.teamAId ? teamAName : teamBName;
      resultContext = `${winnerName} won the match.`;
      if (match.winType === 'PENALTY') {
        resultContext += ` Victory came via Penalty Shootout (${match.penaltyScoreA}-${match.penaltyScoreB}).`;
      } else if (match.winType === 'TOSS') {
        resultContext += ` Victory was decided by Toss.`;
      }
    } else {
      resultContext = "Match ended in a Draw.";
    }
  }

  const prompt = `
    You are a professional, energetic football commentator.
    Analyze this match state and provide a short, exciting summary (max 2 sentences).
    
    Match: ${teamAName} vs ${teamBName}
    Current Score: ${match.scoreA} - ${match.scoreB}
    Status: ${match.status}
    Context: ${resultContext}
    Events: ${match.events.map(e => `${e.minute}' ${e.type}`).join(', ')}
    
    If the match is LIVE, hype up the action. If COMPLETED, summarize the result and how it was won (especially if penalties/toss).
  `;

  try {
    const response = await client.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    return response.text || "No commentary generated.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Unable to generate analysis at this time.";
  }
};

export const predictMatchOutcome = async (teamA: Team, teamB: Team): Promise<string> => {
  const client = getClient();
  if (!client) return "Prediction unavailable.";

  const prompt = `
    Predict the winner between ${teamA.name} (Village: ${teamA.area}) and ${teamB.name} (Village: ${teamB.area}).
    Make up a fun, statistical reason based on their "past performance" (invent believable fictional stats for a village tournament context).
    Keep it lighthearted and under 40 words.
  `;

  try {
     const response = await client.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    return response.text || "Prediction unclear.";
  } catch (error) {
    return "Prediction failed.";
  }
};

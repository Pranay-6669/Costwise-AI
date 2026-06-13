const { GoogleGenerativeAI } = require('@google/generative-ai');

// Fallback rule-based matching if Gemini API fails or is not provided
function keywordFallbackMatcher(meeting, projects) {
  const textToAnalyze = `${meeting.title} ${meeting.description || ''}`.toLowerCase();
  
  let bestMatch = null;
  let maxScore = 0;

  for (const project of projects) {
    const projName = project.name.toLowerCase();
    const projDesc = (project.description || '').toLowerCase();
    
    let score = 0;
    // Direct name match
    if (textToAnalyze.includes(projName)) {
      score += 0.8;
    } else {
      // Split name keywords
      const keywords = projName.split(/[\s-_]+/);
      const matchingKeywords = keywords.filter(kw => kw.length > 2 && textToAnalyze.includes(kw));
      if (matchingKeywords.length > 0) {
        score += 0.4 * (matchingKeywords.length / keywords.length);
      }
    }

    // Description match
    if (projDesc) {
      const descKeywords = projDesc.split(/[\s-_]+/);
      const matchingDescKws = descKeywords.filter(kw => kw.length > 3 && textToAnalyze.includes(kw));
      if (matchingDescKws.length > 0) {
        score += 0.2 * (matchingDescKws.length / descKeywords.length);
      }
    }

    if (score > maxScore) {
      maxScore = score;
      bestMatch = project;
    }
  }

  if (maxScore >= 0.3 && bestMatch) {
    return {
      projectId: bestMatch._id.toString(),
      confidence: Math.min(maxScore, 0.95),
      reasoning: `Matched via keyword overlap matching score: ${(maxScore * 100).toFixed(0)}%.`
    };
  }

  return {
    projectId: 'UNATTRIBUTED',
    confidence: 0.2,
    reasoning: 'No clear keyword matches found in meeting title or description.'
  };
}

async function attributeMeetingToProject(meeting, projects) {
  const apiKey = process.env.GEMINI_API_KEY;
  
  if (!apiKey || apiKey === 'YOUR_GEMINI_API_KEY' || apiKey.trim() === '') {
    console.log('[GeminiService] API key not found. Using local keyword fallback.');
    return keywordFallbackMatcher(meeting, projects);
  }

  try {
    const genAI = new GoogleGenerativeAI(apiKey);
    // Use gemini-1.5-flash as default fast model
    const model = genAI.getGenerativeModel({ 
      model: "gemini-1.5-flash",
      generationConfig: {
        responseMimeType: "application/json"
      }
    });

    const projectList = projects.map(p => ({
      id: p._id.toString(),
      name: p.name,
      description: p.description
    }));

    const systemPrompt = `You are an HR Cost Intelligence Assistant. Categorize the meeting into the correct project.
Active projects list:
${JSON.stringify(projectList, null, 2)}

Meeting details to attribute:
- Title: "${meeting.title}"
- Description: "${meeting.description || 'No description provided'}"
- Organizer: "${meeting.organizer}"
- Attendees: "${meeting.attendees.map(a => a.email).join(', ')}"

Select the project ID that most logically fits this meeting. 
Output a JSON object exactly with these properties:
{
  "projectId": "string representing the matching project _id from the active projects list. Return 'UNATTRIBUTED' if no match fits with confidence.",
  "confidence": number from 0.0 to 1.0 indicating your confidence in the match,
  "reasoning": "string with a short description explaining why this project matches this meeting."
}`;

    const result = await model.generateContent(systemPrompt);
    const response = await result.response;
    const text = response.text().trim();
    
    const parsed = JSON.parse(text);
    
    // Validate that the project returned exists in our list
    if (parsed.projectId !== 'UNATTRIBUTED' && !projects.some(p => p._id.toString() === parsed.projectId)) {
      console.warn(`[GeminiService] AI returned non-existent projectId: ${parsed.projectId}. Falling back to UNATTRIBUTED.`);
      parsed.projectId = 'UNATTRIBUTED';
      parsed.confidence = 0.3;
    }

    return {
      projectId: parsed.projectId,
      confidence: parsed.confidence,
      reasoning: parsed.reasoning
    };
  } catch (error) {
    console.error('[GeminiService] Error calling Gemini API. Falling back to keyword matcher.', error);
    return keywordFallbackMatcher(meeting, projects);
  }
}

module.exports = {
  attributeMeetingToProject,
  keywordFallbackMatcher
};

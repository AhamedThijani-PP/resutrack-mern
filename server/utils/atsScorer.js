const STOP_WORDS = new Set([
  'the', 'and', 'for', 'with', 'that', 'this', 'from', 'are', 'will', 'your',
  'have', 'has', 'our', 'you', 'not', 'but', 'all', 'can', 'their', 'about',
  'into', 'more', 'other', 'such', 'when', 'who', 'would', 'they', 'been',
  'being', 'there', 'which', 'should', 'could', 'also', 'work', 'working',
  'experience', 'team', 'strong', 'skills', 'skill', 'ability', 'knowledge',
  'role', 'job', 'company', 'years', 'year', 'using', 'used', 'including',
  'must', 'preferred', 'required', 'plus', 'good', 'great', 'build', 'develop'
]);

const extractKeywords = (text) => {
  const cleaned = text
    .toLowerCase()
    .replace(/[^a-z0-9+#.\s-]/g, ' ');

  const freq = {};
  for (const raw of cleaned.split(/\s+/)) {
    const token = raw.replace(/^[.-]+|[.-]+$/g, '');
    if (token.length < 2 || STOP_WORDS.has(token) || /^\d+$/.test(token)) continue;
    freq[token] = (freq[token] || 0) + 1;
  }

  return Object.entries(freq)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 30)
    .map(([word]) => word);
};

const analyzeResumeAgainstJD = (resumeText, jobDescription) => {
  const jdKeywords = extractKeywords(jobDescription);
  const resumeLower = resumeText.toLowerCase();

  const matchedKeywords = [];
  const missingKeywords = [];

  for (const kw of jdKeywords) {
    const escaped = kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`(^|[^a-z0-9])${escaped}([^a-z0-9]|$)`, 'i');
    if (regex.test(resumeLower)) {
      matchedKeywords.push(kw);
    } else {
      missingKeywords.push(kw);
    }
  }

  const total = jdKeywords.length || 1;
  const matchScore = Math.min(100, Math.round((matchedKeywords.length / total) * 100));

  const suggestions = [];
  if (missingKeywords.length > 0) {
    suggestions.push(
      `Consider adding concrete experience with: ${missingKeywords.slice(0, 6).join(', ')}.`
    );
  }
  if (!/\d+%|\d+\+/.test(resumeText)) {
    suggestions.push('Add measurable impact metrics (percentages, latency reductions, or numbers).');
  }
  if (resumeText.split(/\s+/).length < 150) {
    suggestions.push('Your resume text looks short—ensure key project descriptions and skills are detailed.');
  }
  if (suggestions.length === 0) {
    suggestions.push('Strong alignment! Tailor your top 2 bullet points directly to the role headline.');
  }

  const summary =
    matchScore >= 75
      ? `Strong match (${matchScore}%). Your resume covers most core terms in the job description.`
      : matchScore >= 50
      ? `Moderate match (${matchScore}%). Adding the missing keywords below can lift ATS screening odds.`
      : `Low match (${matchScore}%). Consider tailoring your summary and skills section to this specific JD.`;

  return {
    matchScore,
    matchedKeywords: matchedKeywords.slice(0, 20),
    missingKeywords: missingKeywords.slice(0, 20),
    suggestions,
    summary,
    engine: 'local-keyword-matcher',
    analyzedAt: new Date()
  };
};

module.exports = { analyzeResumeAgainstJD };

/**
 * Strip answer-revealing fields before sending a question to a student
 * mid-attempt. Keeps only what's needed to render and answer.
 */
export function sanitizeForStudent(question, locale = 'kk') {
  const q = question.toObject ? question.toObject() : question;
  const content = q.content?.[locale] && Object.keys(q.content[locale]).length ? q.content[locale] : q.content?.kk;
  return {
    _id: q._id,
    type: q.type,
    difficulty: q.difficulty,
    topicId: q.topicId,
    subtopicId: q.subtopicId,
    content,
    image: q.image,
    hintCount: q.hints?.length ?? 0,
    allLocales: q.content, // client may switch language during the test
  };
}

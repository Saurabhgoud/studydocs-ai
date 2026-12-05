import AppShell from '../components/AppShell.jsx';
import { GeneratedSection } from '../components/study.jsx';

export default function Quizzes() {
  return (
    <AppShell active="quizzes">
      <GeneratedSection
        kind="mcqs"
        title="Quizzes & MCQs"
        description="Practice with 10 AI-generated multiple-choice questions per document, with answers and explanations."
        emptyText="No quiz yet for this document. Generate 10 practice questions with an answer key."
        generateLabel="Generate Quiz"
      />
    </AppShell>
  );
}

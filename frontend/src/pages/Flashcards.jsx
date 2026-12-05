import AppShell from '../components/AppShell.jsx';
import { GeneratedSection } from '../components/study.jsx';

export default function Flashcards() {
  return (
    <AppShell active="flashcards">
      <GeneratedSection
        kind="flashcards"
        title="Flashcards"
        description="Revise faster with AI-generated flashcard decks from your documents. Tap a card to flip it."
        emptyText="No flashcards yet for this document. Generate a revision deck from it."
        generateLabel="Generate Flashcards"
      />
    </AppShell>
  );
}

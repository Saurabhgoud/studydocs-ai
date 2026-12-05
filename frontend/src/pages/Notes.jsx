import AppShell from '../components/AppShell.jsx';
import { GeneratedSection } from '../components/study.jsx';

export default function Notes() {
  return (
    <AppShell active="notes">
      <GeneratedSection
        kind="notes"
        title="My Notes"
        description="AI-generated study notes from your documents — headings, key definitions and a quick revision section."
        emptyText="No notes yet for this document. Generate organised study notes from it."
        generateLabel="Generate Notes"
      />
    </AppShell>
  );
}

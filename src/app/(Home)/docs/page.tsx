'use client';
import PageSection from '@/components/page-section/page-section';
import { markdownGuide } from '@/views/docs/markdown';
import Markdown from '@/views/shared/markdown/markdown';

export default function DocsPage() {
  return (
    <PageSection>
      <Markdown markdown={markdownGuide} />
    </PageSection>
  );
}

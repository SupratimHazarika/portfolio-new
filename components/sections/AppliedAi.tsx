import type { ReactNode } from 'react';
import AskAi from '@/components/lab/AskAi';
import EvalLab from '@/components/lab/EvalLab';
import MlLab from '@/components/lab/MlLab';
import RagLab from '@/components/lab/RagLab';
import Flow from '@/components/ui/Flow';
import SectionHead from '@/components/ui/SectionHead';
import { getProject } from '@/content/projects';
import { levels } from '@/content/site';

const Block = ({ title, intro, children }: { title: string; intro: string; children: ReactNode }) => (
  <div className="mt-24">
    <h3 className="text-[clamp(32px,5vw,72px)] italic" data-reveal>{title}</h3>
    <p className="sec-intro !mb-8 !mt-4" data-reveal>{intro}</p>
    {children}
  </div>
);

export default function AppliedAi() {
  const l = levels[2];
  const flow = getProject('ask-ai')!.flow!;
  return (
    <section id="ai" className="section">
      <div className="shell">
        <SectionHead n={l.n} color={l.color} kicker={l.kicker} title={l.title} intro={l.intro} />
        <div className="mt-12"><AskAi /></div>
        <Block title="Inside a RAG system" intro="Follow a PDF until it becomes an answer. Then take the controls and tune the retrieval yourself.">
          <div className="grid gap-6"><Flow id="rag-home" title={flow.title} nodes={flow.nodes} /><RagLab /></div>
        </Block>
        <Block title="Is the answer any good?" intro="The hard part of LLM work is knowing when it’s wrong. These are the methods I’m learning, and where each one breaks."><EvalLab /></Block>
        <Block title="Machine learning, hands on" intro="Ideas from my IIIT Bangalore programme, small enough to play with."><MlLab /></Block>
      </div>
    </section>
  );
}

const PROMPTS = [
  "Help me plan my day",
  "I need advice on a tough decision",
  "Help me think through a problem",
  "Give me a pep talk",
];

export default function SuggestedPrompts({ onSelect }: { onSelect: (text: string) => void }) {
  return (
    <div className="flex flex-wrap gap-2 justify-center px-4 mt-4">
      {PROMPTS.map((prompt) => (
        <button
          key={prompt}
          onClick={() => onSelect(prompt)}
          className="text-sm bg-paper-dim border border-line rounded-full px-4 py-2 hover:border-coral hover:text-coral transition-colors"
        >
          {prompt}
        </button>
      ))}
    </div>
  );
}

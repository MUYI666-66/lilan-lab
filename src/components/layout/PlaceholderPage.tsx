import { Construction } from 'lucide-react';

interface Props {
  title: string;
  description?: string;
}

export function PlaceholderPage({ title, description }: Props) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] p-8">
      <div className="size-16 rounded-2xl bg-muted flex items-center justify-center mb-4">
        <Construction className="size-8 text-muted-foreground" />
      </div>
      <h2 className="text-xl font-semibold mb-2">{title}</h2>
      <p className="text-muted-foreground text-sm text-center max-w-md">
        {description || `${title}模块正在建设中，该页面将通过子提示词逐步实现完整的交互功能。`}
      </p>
      <div className="mt-6 px-4 py-2 rounded-lg bg-primary/5 text-primary text-xs font-medium">
        P0 优先级 — 即将实现
      </div>
    </div>
  );
}

import { useState } from 'react';
import { cn } from '@/lib/utils';
import { GitBranch, Play, Plus, X, ArrowRight, Save, RotateCw } from 'lucide-react';

type NodeType = 'filter' | 'aggregate' | 'compare' | 'regression' | 'export';

interface PipelineNode {
  id: string;
  type: NodeType;
  label: string;
}

const defaultNodes: PipelineNode[] = [
  { id: 'n-1', type: 'filter', label: '数据筛选 (华东+华南)' },
  { id: 'n-2', type: 'aggregate', label: '按渠道聚合' },
  { id: 'n-3', type: 'compare', label: '环比对比 (上周)' },
  { id: 'n-4', type: 'export', label: '输出结果集' },
];

const typeMeta: Record<NodeType, { color: string; label: string }> = {
  filter: { color: 'border-blue-300 bg-blue-50 text-blue-700', label: '筛选' },
  aggregate: { color: 'border-purple-300 bg-purple-50 text-purple-700', label: '聚合' },
  compare: { color: 'border-orange-300 bg-orange-50 text-orange-700', label: '对比' },
  regression: { color: 'border-green-300 bg-green-50 text-green-700', label: '回归' },
  export: { color: 'border-gray-300 bg-gray-50 text-gray-700', label: '输出' },
};

export function AnalysisPipelinePage() {
  const [nodes, setNodes] = useState<PipelineNode[]>(defaultNodes);

  function addNode(type: NodeType) {
    setNodes([...nodes, { id: `n-${nodes.length + 1}`, type, label: typeMeta[type].label }]);
  }

  function removeNode(id: string) {
    setNodes(nodes.filter((n) => n.id !== id));
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">分析管线</h1>
          <p className="text-sm text-muted-foreground mt-1">节点式统计管线配置：聚合、对比、回归模型编排</p>
        </div>
        <div className="flex items-center gap-2">
          <button className="flex items-center gap-2 px-3 py-2 text-sm border border-border rounded-lg hover:bg-muted">
            <RotateCw className="size-4" /> 重置
          </button>
          <button className="flex items-center gap-2 px-3 py-2 text-sm bg-primary text-primary-foreground rounded-lg">
            <Save className="size-4" /> 保存管线
          </button>
        </div>
      </div>

      {/* Node palette */}
      <div className="flex items-center gap-2">
        <span className="text-xs text-muted-foreground mr-2">添加节点：</span>
        {(Object.entries(typeMeta) as [NodeType, typeof typeMeta['filter']][])
          .filter(([type]) => type !== 'export')
          .map(([type, meta]) => (
            <button
              key={type}
              onClick={() => addNode(type)}
              className={cn('px-3 py-1.5 text-xs rounded-lg border transition-colors hover:shadow-sm', meta.color)}
            >+ {meta.label}</button>
          ))}
      </div>

      {/* Pipeline canvas */}
      <div className="bg-card border border-border rounded-xl p-6">
        <div className="flex items-center gap-3 flex-wrap">
          {nodes.map((node, idx) => {
            const meta = typeMeta[node.type];
            return (
              <div key={node.id} className="flex items-center gap-2">
                <div className={cn('px-4 py-3 rounded-xl border-2 shadow-sm min-w-[140px] relative group', meta.color)}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[10px] font-bold uppercase opacity-60">{meta.label}</span>
                    <button onClick={() => removeNode(node.id)}
                      className="opacity-0 group-hover:opacity-100 transition-opacity p-0.5 rounded hover:bg-black/10">
                      <X className="size-3" />
                    </button>
                  </div>
                  <p className="text-sm font-medium">{node.label}</p>
                  <div className="mt-2 flex items-center gap-1 text-[10px] opacity-60">
                    <GitBranch className="size-3" /> 配置
                  </div>
                </div>
                {idx < nodes.length - 1 && (
                  <ArrowRight className="size-5 text-muted-foreground shrink-0" />
                )}
              </div>
            );
          })}
        </div>

        {nodes.length === 0 && (
          <div className="text-center py-12 text-muted-foreground text-sm">
            从上方添加节点开始构建分析管线
          </div>
        )}
      </div>

      {/* Run button */}
      <div className="flex items-center gap-3 px-4 py-3 rounded-lg bg-primary/5 border border-primary/20">
        <Play className="size-4 text-primary" />
        <span className="text-sm">管线配置完成，共 {nodes.length} 个节点</span>
        <button className="ml-auto px-4 py-2 text-sm bg-primary text-primary-foreground rounded-lg">执行管线</button>
      </div>
    </div>
  );
}

import React, { useState } from 'react';
import { Box, Flex } from '@chakra-ui/react';
import TaskNodeLibrary from './components/TaskNodeLibrary';
import DagCanvas from './components/DagCanvas';
import ParameterForm from './components/ParameterForm';
import CodeGenerator from './components/CodeGenerator';
import TemplateLibrary from './components/TemplateLibrary';

// 定义任务节点类型
export interface TaskNode {
  id: string;
  type: string;
  label: string;
  x: number;
  y: number;
  params: Record<string, any>;
}

// 定义DAG数据类型
export interface DagData {
  nodes: TaskNode[];
  edges: Array<{ source: string; target: string }>;
  params: { [key: string]: any };
}

const LowCodeDagEditor: React.FC = () => {
  const [dagData, setDagData] = useState<DagData>({
    nodes: [],
    edges: [],
    params: {
      dagId: 'new_dag',
      scheduleInterval: '@daily',
      startDate: new Date().toISOString().split('T')[0],
    },
  });

  const [selectedNode, setSelectedNode] = useState<TaskNode | null>(null);

  const handleAddNode = (nodeType: string, label: string) => {
    const newNode: TaskNode = {
      id: `task_${Date.now()}`,
      type: nodeType,
      label,
      x: 100,
      y: 100,
      params: {},
    };
    setDagData(prev => ({ ...prev, nodes: [...prev.nodes, newNode] }));
    setSelectedNode(newNode);
  };

  const handleUpdateNode = (nodeId: string, updates: Partial<TaskNode>) => {
    setDagData(prev => ({
      ...prev,
      nodes: prev.nodes.map(node => 
        node.id === nodeId ? { ...node, ...updates } : node
      ),
    }));
    setSelectedNode(prev => 
      prev && prev.id === nodeId ? { ...prev, ...updates } : prev
    );
  };

  const handleDeleteNode = (nodeId: string) => {
    setDagData(prev => ({
      ...prev,
      nodes: prev.nodes.filter(node => node.id !== nodeId),
      edges: prev.edges.filter(edge => edge.source !== nodeId && edge.target !== nodeId),
    }));
    if (selectedNode?.id === nodeId) {
      setSelectedNode(null);
    }
  };

  const handleAddEdge = (source: string, target: string) => {
    const existingEdge = dagData.edges.find(
      edge => edge.source === source && edge.target === target
    );
    if (!existingEdge) {
      setDagData(prev => ({
        ...prev,
        edges: [...prev.edges, { source, target }],
      }));
    }
  };

  const handleUpdateDagParams = (params: Record<string, any>) => {
    setDagData(prev => ({ ...prev, params: { ...prev.params, ...params } }));
  };

  return (
    <Box w="100%" h="100vh" p={4} overflow="hidden">
      <Flex h="100%" gap={4}>
        {/* 左侧：任务节点库和模板库 */}
        <Box w="280px" h="100%" overflowY="auto">
          <TaskNodeLibrary onAddNode={handleAddNode} />
          <Box mt={4}>
            <TemplateLibrary 
              onImportTemplate={(template) => {
                setDagData(template);
              }}
            />
          </Box>
        </Box>

        {/* 中间：DAG画布 */}
        <Box flex={1} h="100%" overflow="hidden">
          <DagCanvas
            dagData={dagData}
            onNodeSelect={setSelectedNode}
            onNodeUpdate={handleUpdateNode}
            onNodeDelete={handleDeleteNode}
            onEdgeAdd={handleAddEdge}
          />
        </Box>

        {/* 右侧：参数配置和代码预览 */}
        <Box w="380px" h="100%" overflowY="auto">
          {selectedNode ? (
            <ParameterForm
              node={selectedNode}
              onUpdateNode={handleUpdateNode}
              onDeleteNode={handleDeleteNode}
            />
          ) : (
            <CodeGenerator dagData={dagData} />
          )}
        </Box>
      </Flex>
    </Box>
  );
};

export default LowCodeDagEditor;
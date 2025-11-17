import React, { useState, useRef, useEffect } from 'react';
import { Box, Text, VStack, HStack, Button, IconButton, useDisclosure } from '@chakra-ui/react';
import { DeleteIcon, EditIcon, GripVerticalIcon } from '@chakra-ui/icons';
import { DagData, TaskNode } from '../LowCodeDagEditor';

interface DagCanvasProps {
  dagData: DagData;
  onNodeSelect: (node: TaskNode | null) => void;
  onNodeUpdate: (nodeId: string, updates: Partial<TaskNode>) => void;
  onNodeDelete: (nodeId: string) => void;
  onEdgeAdd: (source: string, target: string) => void;
}

const DagCanvas: React.FC<DagCanvasProps> = ({ 
  dagData, 
  onNodeSelect, 
  onNodeUpdate, 
  onNodeDelete, 
  onEdgeAdd 
}) => {
  const [draggedNode, setDraggedNode] = useState<string | null>(null);
  const [tempEdge, setTempEdge] = useState<{ source: string; targetX: number; targetY: number } | null>(null);
  const canvasRef = useRef<HTMLDivElement>(null);
  const [canvasOffset, setCanvasOffset] = useState({ x: 0, y: 0 });

  // 处理节点拖拽开始
  const handleNodeDragStart = (e: React.DragEvent, nodeId: string) => {
    setDraggedNode(nodeId);
  };

  // 处理节点拖拽结束
  const handleNodeDragEnd = (e: React.DragEvent) => {
    const node = draggedNode;
    setDraggedNode(null);
    setTempEdge(null);
    
    if (node && canvasRef.current) {
      const rect = canvasRef.current.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      
      onNodeUpdate(node, { x, y });
    }
  };

  // 处理连接点拖拽开始
  const handleHandleDragStart = (e: React.DragEvent, nodeId: string) => {
    e.stopPropagation();
    setDraggedNode(nodeId);
  };

  // 处理连接点拖拽
  const handleHandleDrag = (e: React.DragEvent) => {
    if (draggedNode && canvasRef.current) {
      const rect = canvasRef.current.getBoundingClientRect();
      const targetX = e.clientX - rect.left;
      const targetY = e.clientY - rect.top;
      setTempEdge({ source: draggedNode, targetX, targetY });
    }
  };

  // 处理连接点拖拽结束
  const handleHandleDragEnd = (e: React.DragEvent, targetNodeId: string) => {
    if (draggedNode && targetNodeId && draggedNode !== targetNodeId) {
      onEdgeAdd(draggedNode, targetNodeId);
    }
    setDraggedNode(null);
    setTempEdge(null);
  };

  // 绘制连接线
  const drawEdges = () => {
    return (
      <svg style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', pointerEvents: 'none' }}>
        {/* 实际连接 */}
        {dagData.edges.map((edge, index) => {
          const sourceNode = dagData.nodes.find(n => n.id === edge.source);
          const targetNode = dagData.nodes.find(n => n.id === edge.target);
          
          if (!sourceNode || !targetNode) return null;
          
          return (
            <line
              key={`edge-${index}`}
              x1={sourceNode.x + 150}
              y1={sourceNode.y + 50}
              x2={targetNode.x}
              y2={targetNode.y + 50}
              stroke="#94a3b8"
              strokeWidth="2"
              strokeDasharray="5,5"
            />
          );
        })}
        
        {/* 临时连接 */}
        {tempEdge && (
          <line
            x1={dagData.nodes.find(n => n.id === tempEdge.source)?.x + 150 || 0}
            y1={dagData.nodes.find(n => n.id === tempEdge.source)?.y + 50 || 0}
            x2={tempEdge.targetX}
            y2={tempEdge.targetY}
            stroke="#3b82f6"
            strokeWidth="2"
            strokeDasharray="5,5"
          />
        )}
      </svg>
    );
  };

  return (
    <Box
      ref={canvasRef}
      w="100%"
      h="100%"
      bg="gray.50"
      borderRadius="md"
      borderWidth="1px"
      position="relative"
      overflow="hidden"
    >
      {/* 网格背景 */}
      <Box
        position="absolute"
        top={0}
        left={0}
        right={0}
        bottom={0}
        backgroundImage="radial-gradient(circle, #cbd5e1 1px, transparent 1px)"
        backgroundSize="20px 20px"
      />

      {/* DAG参数配置区 */}
      <Box
        position="absolute"
        top={4}
        left={4}
        bg="white"
        p={4}
        borderRadius="md"
        boxShadow="sm"
        maxW="300px"
        zIndex={10}
      >
        <Text fontSize="lg" fontWeight="bold" mb={2}>DAG 配置</Text>
        <VStack spacing={2} align="stretch" fontSize="sm">
          <Text>ID: {dagData.params.dagId || '未设置'}</Text>
          <Text>调度: {dagData.params.scheduleInterval || '未设置'}</Text>
          <Text>开始: {dagData.params.startDate || '未设置'}</Text>
          <Text>任务数: {dagData.nodes.length}</Text>
          <Text>连接数: {dagData.edges.length}</Text>
        </VStack>
      </Box>

      {/* 连接线 */}
      {drawEdges()}

      {/* 任务节点 */}
      {dagData.nodes.map(node => (
        <Box
          key={node.id}
          position="absolute"
          x={node.x}
          y={node.y}
          width="150px"
          bg="white"
          borderRadius="md"
          boxShadow="md"
          padding={3}
          cursor="move"
          draggable
          onDragStart={(e) => handleNodeDragStart(e, node.id)}
          onDragEnd={handleNodeDragEnd}
          onClick={() => onNodeSelect(node)}
          _hover={{ boxShadow: 'lg', borderColor: '#3b82f6', borderWidth: '1px' }}
          zIndex={20}
        >
          <HStack justifyContent="space-between" alignItems="start" mb={2}>
            <Box>
              <HStack spacing={2} alignItems="center">
                <GripVerticalIcon fontSize="sm" color="gray.400" />
                <Text fontSize="sm" fontWeight="bold">{node.label}</Text>
              </HStack>
              <Box
              as="span"
              fontSize="xs"
              bg="gray.100"
              color="gray.800"
              px={2}
              py={1}
              borderRadius="full"
              mt={1}
              display="inline-block"
            >
              {node.type}
            </Box>
            </Box>
            <IconButton
              size="xs"
              aria-label="删除节点"
              _icon={<DeleteIcon />}
              variant="ghost"
              colorScheme="red"
              onClick={(e) => {
                e.stopPropagation();
                onNodeDelete(node.id);
              }}
            />
          </HStack>

          {/* 输出连接点 */}
          <Box
            position="absolute"
            right="-8px"
            top="50%"
            width="16px"
            height="16px"
            bg="#3b82f6"
            borderRadius="50%"
            border="2px solid white"
            cursor="pointer"
            draggable
            onDragStart={(e) => handleHandleDragStart(e, node.id)}
            onDrag={handleHandleDrag}
            onDragEnd={handleHandleDragEnd as any}
            style={{ transform: 'translateY(-50%)' }}
            _hover={{ bg: '#2563eb', boxShadow: '0 0 0 3px rgba(59, 130, 246, 0.3)' }}
          />

          {/* 输入连接点 */}
          <Box
            position="absolute"
            left="-8px"
            top="50%"
            width="16px"
            height="16px"
            bg="#10b981"
            borderRadius="50%"
            border="2px solid white"
            cursor="pointer"
            draggable
            onDragStart={(e) => handleHandleDragStart(e, node.id)}
            onDrag={handleHandleDrag}
            onDragEnd={(e) => handleHandleDragEnd(e, node.id)}
            style={{ transform: 'translateY(-50%)' }}
            _hover={{ bg: '#059669', boxShadow: '0 0 0 3px rgba(16, 185, 129, 0.3)' }}
          />
        </Box>
      ))}
    </Box>
  );
};

export default DagCanvas;
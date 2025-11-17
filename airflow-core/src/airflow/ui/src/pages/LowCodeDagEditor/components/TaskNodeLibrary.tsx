import React, { useState } from 'react';
import { Box, Text, VStack, HStack, IconButton } from '@chakra-ui/react';
import { AddIcon, ChevronDownIcon, ChevronRightIcon } from '@chakra-ui/icons';

// 定义任务节点类型
export interface TaskNodeType {
  type: string;
  label: string;
  description: string;
  icon?: React.ReactNode;
}

// 定义任务节点分类
export interface TaskCategory {
  id: string;
  name: string;
  nodes: TaskNodeType[];
}

interface TaskNodeLibraryProps {
  onAddNode: (nodeType: string, label: string) => void;
}

const TaskNodeLibrary: React.FC<TaskNodeLibraryProps> = ({ onAddNode }) => {
  // 任务节点分类和节点定义
  const taskCategories: TaskCategory[] = [
    {
      id: 'core',
      name: '核心任务',
      nodes: [
        { type: 'bash', label: 'Bash 命令', description: '执行 Bash 命令' },
        { type: 'python', label: 'Python 函数', description: '执行 Python 函数' },
        { type: 'email', label: '发送邮件', description: '发送电子邮件通知' },
        { type: 'dummy', label: '虚拟任务', description: '仅用于流程控制' },
      ],
    },
    {
      id: 'operators',
      name: '操作符',
      nodes: [
        { type: 'branch', label: '分支任务', description: '条件分支执行' },
        { type: 'join', label: '合并任务', description: '合并多个分支' },
        { type: 'subdag', label: '子DAG', description: '嵌套子DAG' },
        { type: 'trigger_dag', label: '触发DAG', description: '触发其他DAG' },
      ],
    },
    {
      id: 'data',
      name: '数据处理',
      nodes: [
        { type: 'sql', label: 'SQL 执行', description: '执行 SQL 语句' },
        { type: 'python_operator', label: 'Python 操作符', description: '自定义 Python 操作符' },
        { type: 'file_transfer', label: '文件传输', description: '文件上传下载' },
      ],
    },
    {
      id: 'third_party',
      name: '第三方集成',
      nodes: [
        { type: 'spark', label: 'Spark 任务', description: '执行 Spark 作业' },
        { type: 'hive', label: 'Hive 任务', description: '执行 Hive 查询' },
        { type: 'docker', label: 'Docker 任务', description: '在 Docker 容器中执行' },
        { type: 'kubernetes', label: 'Kubernetes', description: '在 K8s 中执行' },
      ],
    },
  ];

  const [expandedCategories, setExpandedCategories] = useState<string[]>(['core']);

  const toggleCategory = (categoryId: string) => {
    setExpandedCategories(prev => {
      if (prev.includes(categoryId)) {
        return prev.filter(id => id !== categoryId);
      } else {
        return [...prev, categoryId];
      }
    });
  };

  return (
    <Box p={3}>
      <Text fontSize="xl" fontWeight="bold" mb={4}>任务节点库</Text>
      <Text fontSize="sm" color="gray.500" mb={4}>拖拽节点到画布创建DAG</Text>

      <VStack gap={3} align="stretch">
        {taskCategories.map(category => {
          const isExpanded = expandedCategories.includes(category.id);
          return (
            <Box key={category.id} borderWidth="1px" borderRadius="md" p={2} bg="white" shadow="sm">
              <HStack justifyContent="space-between" alignItems="center" mb={2}>
                <HStack spacing={2}>
                  <IconButton
                    aria-label={isExpanded ? '收起' : '展开'}
                    _icon={isExpanded ? <ChevronDownIcon /> : <ChevronRightIcon />}
                    size="xs"
                    variant="ghost"
                    onClick={() => toggleCategory(category.id)}
                  />
                  <Text fontWeight="semibold">{category.name}</Text>
                  <Box
                    as="span"
                    fontSize="xs"
                    bg="blue.100"
                    color="blue.800"
                    px={2}
                    py={1}
                    borderRadius="full"
                  >
                    {category.nodes.length}
                  </Box>
                </HStack>
              </HStack>

              {isExpanded && (
                <VStack gap={2} align="stretch">
                  {category.nodes.map(node => (
                    <Box
                      key={node.type}
                      p={3}
                      bg="gray.50"
                      borderRadius="sm"
                      cursor="pointer"
                      _hover={{ bg: 'gray.100', shadow: 'md' }}
                      onClick={() => onAddNode(node.type, node.label)}
                    >
                      <HStack justifyContent="space-between" alignItems="start">
                        <Box>
                          <Text fontWeight="medium">{node.label}</Text>
                          <Text fontSize="xs" color="gray.500" mt={1}>
                            {node.description}
                          </Text>
                        </Box>
                        <IconButton
                            aria-label="添加节点"
                            _icon={<AddIcon />}
                            size="xs"
                            variant="solid"
                            colorScheme="blue"
                            onClick={(e) => {
                              e.stopPropagation();
                              onAddNode(node.type, node.label);
                            }}
                          />
                      </HStack>
                    </Box>
                  ))}
                </VStack>
              )}
            </Box>
          );
        })}
      </VStack>
    </Box>
  );
};

export default TaskNodeLibrary;
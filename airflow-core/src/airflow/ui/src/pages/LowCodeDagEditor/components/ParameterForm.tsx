import React, { useState, useEffect } from 'react';
import { Box, Text, VStack, HStack, Button, IconButton, Input, Select, Textarea, Switch, FormControl, FormLabel } from '@chakra-ui/react';
import { DeleteIcon, SaveIcon } from '@chakra-ui/icons';
import { TaskNode } from '../LowCodeDagEditor';

interface ParameterFormProps {
  node: TaskNode;
  onUpdateNode: (nodeId: string, updates: Partial<TaskNode>) => void;
  onDeleteNode: (nodeId: string) => void;
}

const ParameterForm: React.FC<ParameterFormProps> = ({ node, onUpdateNode, onDeleteNode }) => {
  const [formValues, setFormValues] = useState<Record<string, any>>({ ...node.params });
  const [nodeLabel, setNodeLabel] = useState(node.label);

  useEffect(() => {
    setFormValues({ ...node.params });
    setNodeLabel(node.label);
  }, [node]);

  const handleInputChange = (field: string, value: any) => {
    setFormValues(prev => ({ ...prev, [field]: value }));
  };

  const handleSave = () => {
    onUpdateNode(node.id, { label: nodeLabel, params: formValues });
  };

  // 根据任务类型动态生成表单字段
  const renderDynamicFields = () => {
    switch (node.type) {
      case 'bash':
        return (
          <>
            <FormControl>
              <FormLabel>命令</FormLabel>
              <Textarea
                value={formValues.bash_command || ''}
                onChange={(e) => handleInputChange('bash_command', e.target.value)}
                placeholder="echo 'Hello World'"
                rows={3}
              />
            </FormControl>
            <FormControl>
              <FormLabel>工作目录</FormLabel>
              <Input
                value={formValues.cwd || ''}
                onChange={(e) => handleInputChange('cwd', e.target.value)}
                placeholder="/tmp"
              />
            </FormControl>
          </>
        );
      
      case 'python':
        return (
          <>
            <FormControl>
              <FormLabel>Python 函数</FormLabel>
              <Textarea
                value={formValues.python_callable || ''}
                onChange={(e) => handleInputChange('python_callable', e.target.value)}
                placeholder="def my_func():
    return 'result'"
                rows={5}
              />
            </FormControl>
            <FormControl>
              <FormLabel>参数</FormLabel>
              <Input
                value={formValues.op_kwargs || ''}
                onChange={(e) => handleInputChange('op_kwargs', e.target.value)}
                placeholder="{ 'param1': 'value1', 'param2': 2 }"
              />
            </FormControl>
          </>
        );
      
      case 'email':
        return (
          <>
            <FormControl>
              <FormLabel>发件人</FormLabel>
              <Input
                value={formValues.from_email || ''}
                onChange={(e) => handleInputChange('from_email', e.target.value)}
                placeholder="airflow@example.com"
              />
            </FormControl>
            <FormControl>
              <FormLabel>收件人</FormLabel>
              <Input
                value={formValues.to || ''}
                onChange={(e) => handleInputChange('to', e.target.value)}
                placeholder="user@example.com"
              />
            </FormControl>
            <FormControl>
              <FormLabel>主题</FormLabel>
              <Input
                value={formValues.subject || ''}
                onChange={(e) => handleInputChange('subject', e.target.value)}
                placeholder="DAG 执行通知"
              />
            </FormControl>
            <FormControl>
              <FormLabel>内容</FormLabel>
              <Textarea
                value={formValues.html_content || ''}
                onChange={(e) => handleInputChange('html_content', e.target.value)}
                placeholder="<p>DAG 执行完成</p>"
                rows={4}
              />
            </FormControl>
          </>
        );
      
      case 'sql':
        return (
          <>
            <FormControl>
              <FormLabel>SQL 查询</FormLabel>
              <Textarea
                value={formValues.sql || ''}
                onChange={(e) => handleInputChange('sql', e.target.value)}
                placeholder="SELECT * FROM table"
                rows={5}
              />
            </FormControl>
            <FormControl>
              <FormLabel>连接 ID</FormLabel>
              <Input
                value={formValues.conn_id || ''}
                onChange={(e) => handleInputChange('conn_id', e.target.value)}
                placeholder="postgres_default"
              />
            </FormControl>
            <FormControl>
              <FormLabel>参数</FormLabel>
              <Input
                value={formValues.parameters || ''}
                onChange={(e) => handleInputChange('parameters', e.target.value)}
                placeholder="{ 'param': 'value' }"
              />
            </FormControl>
          </>
        );
      
      case 'branch':
        return (
          <>
            <FormControl>
              <FormLabel>分支函数</FormLabel>
              <Textarea
                value={formValues.branches || ''}
                onChange={(e) => handleInputChange('branches', e.target.value)}
                placeholder="def branch_func(**kwargs):
    return 'task_id'"
                rows={5}
              />
            </FormControl>
          </>
        );
      
      default:
        return (
          <FormControl>
            <FormLabel>自定义参数</FormLabel>
            <Textarea
              value={JSON.stringify(formValues, null, 2)}
              onChange={(e) => {
                try {
                  const value = JSON.parse(e.target.value);
                  handleInputChange('', value);
                } catch (error) {
                  // 忽略无效 JSON
                }
              }}
              placeholder="{}\n\n输入 JSON 格式的参数"
              rows={8}
              fontFamily="monospace"
              fontSize="sm"
            />
          </FormControl>
        );
    }
  };

  return (
    <Box p={3}>
      <VStack gap={4} align="stretch">
        <Box>
          <Text fontSize="xl" fontWeight="bold">参数配置</Text>
        </Box>

        <HStack justifyContent="space-between" alignItems="center">
          <Text fontSize="md" fontWeight="semibold">任务名称</Text>
          <IconButton
            aria-label="删除任务"
            icon={<DeleteIcon />}
            size="sm"
            variant="solid"
            colorScheme="red"
            onClick={() => onDeleteNode(node.id)}
          />
        </HStack>

        <Input
          value={nodeLabel}
          onChange={(e) => setNodeLabel(e.target.value)}
          placeholder="任务名称"
        />

        <Box h="1px" bg="gray.200" w="full" />

        <Text fontSize="md" fontWeight="semibold">任务类型</Text>
        <Text fontSize="sm" color="gray.500">{node.type}</Text>

        <Box h="1px" bg="gray.200" w="full" />

        <Text fontWeight="semibold" fontSize="md">任务参数</Text>
        {renderDynamicFields()}

        <Box h="1px" bg="gray.200" w="full" />

        <Box mt={4}>
          <Button
            leftIcon={<SaveIcon />}
            colorScheme="blue"
            width="full"
            onClick={handleSave}
          >
            保存配置
          </Button>
        </Box>
      </VStack>
    </Box>
  );
};

export default ParameterForm;
import React, { useState } from 'react';
import { Box, Text, VStack, HStack, Button, IconButton } from '@chakra-ui/react';
import { ChevronDownIcon, ChevronUpIcon, CopyIcon, ImportIcon } from '@chakra-ui/icons';
import { DagData } from '../LowCodeDagEditor';

// 定义模板类型
export interface Template {
  id: string;
  name: string;
  description: string;
  category: string;
  dagData: DagData;
  codeSnippet?: string;
}

interface TemplateLibraryProps {
  onImportTemplate: (template: DagData) => void;
}

const TemplateLibrary: React.FC<TemplateLibraryProps> = ({ onImportTemplate }) => {
  // 预设模板
  const templates: Template[] = [
    {
      id: 'basic-dag',
      name: '基础DAG模板',
      description: '包含基本任务和依赖的DAG示例',
      category: '基础',
      dagData: {
        nodes: [
          { id: 'task_1', type: 'bash', label: '开始任务', x: 100, y: 100, params: { bash_command: 'echo "Start"' } },
          { id: 'task_2', type: 'python', label: '处理任务', x: 300, y: 100, params: { python_callable: 'def process_data():\n    return "processed"' } },
          { id: 'task_3', type: 'email', label: '通知任务', x: 500, y: 100, params: { subject: '任务完成', to: 'user@example.com' } },
        ],
        edges: [
          { source: 'task_1', target: 'task_2' },
          { source: 'task_2', target: 'task_3' },
        ],
        params: {
          dagId: 'basic_dag',
          scheduleInterval: '@daily',
          startDate: new Date().toISOString().split('T')[0],
        },
      },
    },
    {
      id: 'branch-dag',
      name: '分支DAG模板',
      description: '包含条件分支的DAG示例',
      category: '高级',
      dagData: {
        nodes: [
          { id: 'start', type: 'dummy', label: '开始', x: 100, y: 100, params: {} },
          { id: 'branch', type: 'branch', label: '分支判断', x: 300, y: 100, params: { branches: 'def branch_func(**kwargs):\n    import random\n    return random.choice([\'task_a\', \'task_b\'])' } },
          { id: 'task_a', type: 'bash', label: '任务A', x: 500, y: 50, params: { bash_command: 'echo "Task A"' } },
          { id: 'task_b', type: 'bash', label: '任务B', x: 500, y: 150, params: { bash_command: 'echo "Task B"' } },
          { id: 'join', type: 'dummy', label: '合并', x: 700, y: 100, params: {} },
        ],
        edges: [
          { source: 'start', target: 'branch' },
          { source: 'branch', target: 'task_a' },
          { source: 'branch', target: 'task_b' },
          { source: 'task_a', target: 'join' },
          { source: 'task_b', target: 'join' },
        ],
        params: {
          dagId: 'branch_dag',
          scheduleInterval: '@hourly',
          startDate: new Date().toISOString().split('T')[0],
        },
      },
    },
    {
      id: 'data-pipeline',
      name: '数据管道模板',
      description: '包含数据提取、转换、加载的完整管道',
      category: '数据处理',
      dagData: {
        nodes: [
          { id: 'extract', type: 'sql', label: '提取数据', x: 100, y: 100, params: { sql: 'SELECT * FROM source_table', conn_id: 'postgres_default' } },
          { id: 'transform', type: 'python', label: '转换数据', x: 300, y: 100, params: { python_callable: 'def transform_data():\n    # 数据转换逻辑\n    return transformed_data' } },
          { id: 'load', type: 'sql', label: '加载数据', x: 500, y: 100, params: { sql: 'INSERT INTO target_table VALUES %s', conn_id: 'postgres_default' } },
          { id: 'validate', type: 'python', label: '验证数据', x: 700, y: 100, params: { python_callable: 'def validate_data():\n    # 数据验证逻辑\n    return True' } },
        ],
        edges: [
          { source: 'extract', target: 'transform' },
          { source: 'transform', target: 'load' },
          { source: 'load', target: 'validate' },
        ],
        params: {
          dagId: 'data_pipeline',
          scheduleInterval: '@daily',
          startDate: new Date().toISOString().split('T')[0],
        },
      },
    },
  ];

  // 代码片段
  const codeSnippets = [
    {
      id: 'bash-command',
      name: 'Bash命令示例',
      description: '常用的Bash命令模板',
      category: 'Bash',
      code: `# 执行Shell脚本
bash_command="sh /path/to/script.sh"

# 执行多个命令
bash_command="echo \"Step 1\"; echo \"Step 2\""

# 使用变量
bash_command="echo \"Today is $(date)\""`,
    },
    {
      id: 'python-function',
      name: 'Python函数示例',
      description: '常用的Python函数模板',
      category: 'Python',
      code: `# 简单函数
def my_function():
    return "Hello"

# 带参数的函数
def process_data(input_data, param1, param2=None):
    # 处理逻辑
    return result

# 使用kwargs
def task_function(**kwargs):
    ti = kwargs['ti']
    data = ti.xcom_pull(task_ids='previous_task')
    return data`,
    },
    {
      id: 'sql-query',
      name: 'SQL查询示例',
      description: '常用的SQL查询模板',
      category: 'SQL',
      code: `-- 选择数据
SELECT * FROM table WHERE status = 'active'

-- 插入数据
INSERT INTO table (column1, column2) VALUES (%s, %s)

-- 更新数据
UPDATE table SET column1 = 'value' WHERE id = %s

-- 删除数据
DELETE FROM table WHERE id = %s`,
    },
  ];

  const [expandedTemplates, setExpandedTemplates] = useState<string[]>([]);
  const [expandedSnippets, setExpandedSnippets] = useState<string[]>([]);

  const toggleTemplate = (templateId: string) => {
    setExpandedTemplates(prev => {
      return prev.includes(templateId) 
        ? prev.filter(id => id !== templateId)
        : [...prev, templateId];
    });
  };

  const toggleSnippet = (snippetId: string) => {
    setExpandedSnippets(prev => {
      return prev.includes(snippetId) 
        ? prev.filter(id => id !== snippetId)
        : [...prev, snippetId];
    });
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  const [isTemplatesOpen, setIsTemplatesOpen] = useState(true);
  const [isSnippetsOpen, setIsSnippetsOpen] = useState(true);

  const handleCopyTemplate = (template: any) => {
    navigator.clipboard.writeText(JSON.stringify(template.dagData, null, 2));
  };

  const handleImportTemplate = (template: any) => {
    onImportTemplate(template.dagData);
  };

  const handleCopySnippet = (snippet: any) => {
    navigator.clipboard.writeText(snippet.code);
  };

  return (
    <Box p={3}>
      <Text fontSize="xl" fontWeight="bold" mb={4}>模板库</Text>
      <Text fontSize="sm" color="gray.500" mb={4}>快速创建常用DAG结构和代码片段</Text>

      <VStack gap={4} align="stretch">
        {/* DAG模板 */}
        <Box>
          <HStack justify="space-between" align="center" mb={2}>
            <Text fontSize="lg" fontWeight="semibold">DAG模板</Text>
            <IconButton
              aria-label="展开/收起"
              _icon={isTemplatesOpen ? <ChevronUpIcon /> : <ChevronDownIcon />}
              size="sm"
              variant="ghost"
              onClick={() => setIsTemplatesOpen(!isTemplatesOpen)}
            />
          </HStack>

          {isTemplatesOpen && (
            <VStack gap={3} align="stretch">
              {templates.map(template => (
                <Box key={template.id} borderWidth="1px" borderRadius="md" p={2} bg="white" shadow="sm">
                  <Box p={2}>
                    <HStack justify="space-between" align="start">
                      <Box>
                        <Text fontWeight="bold">{template.name}</Text>
                        <Text fontSize="xs" color="gray.500">{template.description}</Text>
                      </Box>
                      <HStack spacing={1}>
                        <IconButton
                          aria-label="复制模板代码"
                          _icon={<CopyIcon />}
                          size="xs"
                          variant="ghost"
                          onClick={() => handleCopyTemplate(template)}
                        />
                        <IconButton
                          aria-label="导入模板"
                          _icon={<ImportIcon />}
                          size="xs"
                          variant="solid"
                          colorScheme="blue"
                          onClick={() => handleImportTemplate(template)}
                        />
                      </HStack>
                    </HStack>
                  </Box>
                  <Box p={2}>
                    <Box h="120px" overflowY="auto" bg="gray.50" p={2} borderRadius="sm">
                      <pre><code>{JSON.stringify(template.dagData, null, 2)}</code></pre>
                    </Box>
                  </Box>
                  <Box p={2}>
                    <HStack spacing={1} wrap="wrap">
                      <Box
                        fontSize="xs"
                        bg="gray.100"
                        color="gray.800"
                        px={2}
                        py={1}
                        borderRadius="full"
                        display="inline-block"
                      >
                        {template.category}
                      </Box>
                    </HStack>
                  </Box>
                </Box>
              ))}
            </VStack>
          )}
        </Box>

        {/* 代码片段 */}
        <Box>
          <HStack justify="space-between" align="center" mb={2}>
            <Text fontSize="lg" fontWeight="semibold">代码片段</Text>
            <IconButton
              aria-label="展开/收起"
              _icon={isSnippetsOpen ? <ChevronUpIcon /> : <ChevronDownIcon />}
              size="sm"
              variant="ghost"
              onClick={() => setIsSnippetsOpen(!isSnippetsOpen)}
            />
          </HStack>

          {isSnippetsOpen && (
            <VStack gap={3} align="stretch">
              {codeSnippets.map(snippet => (
                <Box key={snippet.id} borderWidth="1px" borderRadius="md" p={2} bg="white" shadow="sm">
                  <Box p={2}>
                    <HStack justify="space-between" align="start">
                      <Box>
                        <Text fontWeight="bold">{snippet.name}</Text>
                        <Text fontSize="xs" color="gray.500">{snippet.description}</Text>
                      </Box>
                      <IconButton
                        aria-label="复制代码片段"
                        _icon={<CopyIcon />}
                        size="xs"
                        variant="ghost"
                        onClick={() => handleCopySnippet(snippet)}
                      />
                    </HStack>
                  </Box>
                  <Box p={2}>
                    <Box h="80px" overflowY="auto" bg="gray.50" p={2} borderRadius="sm">
                      <pre><code>{snippet.code}</code></pre>
                    </Box>
                  </Box>
                  <Box p={2}>
                    <HStack spacing={1} wrap="wrap">
                      <Box
                        fontSize="xs"
                        bg="gray.100"
                        color="gray.800"
                        px={2}
                        py={1}
                        borderRadius="full"
                        display="inline-block"
                      >
                        {snippet.category}
                      </Box>
                    </HStack>
                  </Box>
                </Box>
              ))}
            </VStack>
          )}
        </Box>
      </VStack>
    </Box>
  );
};

export default TemplateLibrary;
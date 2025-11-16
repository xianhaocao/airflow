import React, { useState } from 'react';
import { Box, Text, Button, HStack, VStack, Textarea, Box as Tag } from '@chakra-ui/react';
import { DownloadIcon, CheckIcon, WarningIcon } from '@chakra-ui/icons';
import { DagData } from '../LowCodeDagEditor';

interface CodeGeneratorProps {
  dagData: DagData;
}

const CodeGenerator: React.FC<CodeGeneratorProps> = ({ dagData }) => {
  const [generatedCode, setGeneratedCode] = useState<string>('');
  const [errors, setErrors] = useState<string[]>([]);
  const [isValid, setIsValid] = useState<boolean>(true);

  // 生成 Airflow DAG 代码
  const generateCode = () => {
    const errors: string[] = [];
    
    // 验证DAG配置
    if (!dagData.params.dagId) {
      errors.push('DAG ID 不能为空');
    }
    
    if (!dagData.params.scheduleInterval) {
      errors.push('调度间隔不能为空');
    }
    
    if (!dagData.params.startDate) {
      errors.push('开始日期不能为空');
    }
    
    if (dagData.nodes.length === 0) {
      errors.push('至少需要一个任务节点');
    }
    
    setErrors(errors);
    setIsValid(errors.length === 0);
    
    if (errors.length > 0) {
      return;
    }
    
    // 生成导入语句
    let imports = `from airflow import DAG
from airflow.operators.bash import BashOperator
from airflow.operators.python import PythonOperator
from airflow.operators.email import EmailOperator
from airflow.operators.dummy import DummyOperator
from airflow.operators.python import BranchPythonOperator
from airflow.operators.sql import SQLExecuteQueryOperator
from datetime import datetime
`;
    
    // 生成DAG定义
    let dagDef = `
# DAG 定义
default_args = {
    'owner': 'airflow',
    'depends_on_past': False,
    'email_on_failure': False,
    'email_on_retry': False,
    'retries': 1,
}

dag = DAG(
    dag_id='${dagData.params.dagId}',
    default_args=default_args,
    description='Generated DAG',
    schedule_interval='${dagData.params.scheduleInterval}',
    start_date=datetime(${new Date(dagData.params.startDate).getFullYear()}, ${new Date(dagData.params.startDate).getMonth() + 1}, ${new Date(dagData.params.startDate).getDate()}),
    catchup=False,
    tags=['generated'],
)
`;
    
    // 生成任务定义
    let tasks = '';
    const taskMap: Record<string, string> = {};
    
    dagData.nodes.forEach((node, index) => {
      const taskVarName = `task_${index}`;
      taskMap[node.id] = taskVarName;
      
      switch (node.type) {
        case 'bash':
          const bashCommand = node.params.bash_command || 'echo "Hello World"';
          tasks += `
# ${node.label}
${taskVarName} = BashOperator(
    task_id='${node.id}',
    bash_command="""${bashCommand}""",
    cwd='${node.params.cwd || ''}',
    dag=dag,
)
`;
          break;
        
        case 'python':
          const pythonCallable = node.params.python_callable || 'def my_func():\n    return None';
          tasks += `
# ${node.label}
${pythonCallable}

${taskVarName} = PythonOperator(
    task_id='${node.id}',
    python_callable=${pythonCallable.split('(')[0].split('def ')[1].trim()},
    op_kwargs=${node.params.op_kwargs || '{}'},
    dag=dag,
)
`;
          break;
        
        case 'email':
          tasks += `
# ${node.label}
${taskVarName} = EmailOperator(
    task_id='${node.id}',
    to='${node.params.to || ''}',
    subject='${node.params.subject || ''}',
    html_content='${node.params.html_content || ''}',
    from_email='${node.params.from_email || ''}',
    dag=dag,
)
`;
          break;
        
        case 'dummy':
          tasks += `
# ${node.label}
${taskVarName} = DummyOperator(
    task_id='${node.id}',
    dag=dag,
)
`;
          break;
        
        case 'sql':
          tasks += `
# ${node.label}
${taskVarName} = SQLExecuteQueryOperator(
    task_id='${node.id}',
    sql="""${node.params.sql || ''}""",
    conn_id='${node.params.conn_id || ''}',
    parameters=${node.params.parameters || '{}'},
    dag=dag,
)
`;
          break;
        
        case 'branch':
          const branchFunc = node.params.branches || 'def branch_func(**kwargs):\n    return None';
          tasks += `
# ${node.label}
${branchFunc}

${taskVarName} = BranchPythonOperator(
    task_id='${node.id}',
    python_callable=${branchFunc.split('(')[0].split('def ')[1].trim()},
    dag=dag,
)
`;
          break;
        
        default:
          tasks += `
# ${node.label} (未识别类型: ${node.type})
${taskVarName} = DummyOperator(
    task_id='${node.id}',
    dag=dag,
)
`;
          break;
      }
    });
    
    // 生成任务依赖
    let dependencies = '';
    
    if (dagData.edges.length > 0) {
      dependencies += `
# 任务依赖
`;
      
      dagData.edges.forEach(edge => {
        const sourceVar = taskMap[edge.source];
        const targetVar = taskMap[edge.target];
        if (sourceVar && targetVar) {
          dependencies += `${sourceVar} >> ${targetVar}
`;
        }
      });
    }
    
    // 组合所有部分
    const fullCode = imports + dagDef + tasks + dependencies;
    setGeneratedCode(fullCode);
  };
  
  // 下载代码
  const downloadCode = () => {
    if (!generatedCode) return;
    
    const element = document.createElement('a');
    const file = new Blob([generatedCode], { type: 'text/plain' });
    element.href = URL.createObjectURL(file);
    element.download = `${dagData.params.dagId || 'new_dag'}.py`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };
  
  // 语法校验（简单版本）
  const validateSyntax = () => {
    // 这里可以添加更复杂的语法校验逻辑
    const errors: string[] = [];
    
    // 检查基本语法结构
    if (!generatedCode.includes('DAG(')) {
      errors.push('缺少 DAG 定义');
    }
    
    if (!generatedCode.includes('Operator(')) {
      errors.push('缺少任务操作符');
    }
    
    setErrors(errors);
    setIsValid(errors.length === 0);
  };

  return (
    <Box>
      <VStack spacing={4} align="stretch">
        <Box>
          <Text fontSize="xl" fontWeight="bold">代码生成器</Text>
          <Text fontSize="sm" color="gray.500">生成 Airflow DAG 代码</Text>
        </Box>

        <Box h="1px" bg="gray.200" w="full" />
        
        {/* 错误提示 */}
        {errors.length > 0 && (
          <Box bg="red.50" borderLeft="4px" borderColor="red.500" p={3} borderRadius="md">
            <Text fontWeight="semibold" color="red.800">代码生成错误：</Text>
            <VStack align="start" spacing={1} ml={2} mt={2}>
              {errors.map((error, index) => (
                <Text key={index} fontSize="sm" color="red.700">• {error}</Text>
              ))}
            </VStack>
          </Box>
        )}
        
        {/* 语法校验结果 */}
        {generatedCode && (
          <Box 
            bg={isValid ? "green.50" : "yellow.50"} 
            borderLeft="4px" 
            borderColor={isValid ? "green.500" : "yellow.500"} 
            p={3} 
            borderRadius="md"
          >
            <Text color={isValid ? "green.800" : "yellow.800"}>
              {isValid ? "语法校验通过" : "存在语法问题"}
            </Text>
          </Box>
        )}

        <HStack spacing={2}>
          <Button
            colorScheme="blue"
            flex={1}
            onClick={generateCode}
            leftIcon={<CheckIcon />}
          >
            生成代码
          </Button>
          <Button
            colorScheme="green"
            onClick={downloadCode}
            disabled={!generatedCode}
            leftIcon={<DownloadIcon />}
          >
            下载
          </Button>
          <Button
            colorScheme="purple"
            onClick={validateSyntax}
            disabled={!generatedCode}
            leftIcon={<WarningIcon />}
          >
            校验
          </Button>
        </HStack>

        <Box h="1px" bg="gray.200" w="full" />

        <Box>
          <Text fontWeight="semibold" fontSize="md" mb={2}>代码预览</Text>
          <Textarea
            value={generatedCode}
            readOnly
            rows={25}
            fontFamily="monospace"
            fontSize="sm"
            bg="gray.50"
            borderRadius="md"
            overflowX="auto"
          />
        </Box>
      </VStack>
    </Box>
  );
};

export default CodeGenerator;
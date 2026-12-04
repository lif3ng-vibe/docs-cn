#!/usr/bin/env node
// spec-core-concepts.mjs — core-concepts 锚点页翻译（人工精译，作为子代理的范式参照）
import fs from 'node:fs';

const spec = {
  'sandcastle/core-concepts': {
    strict: {
      // 页面标题/meta
      'Core concepts | Sandcastle docs | AI Hero': '核心概念 | Sandcastle 文档 | AI Hero',
      'Sandcastle runs on the host, creates a sandbox, and invokes an agent inside it.':
        'Sandcastle 运行在宿主机（host）上，创建沙箱，并在其中调用智能体。',
      // 文档地图段落（DOM 片段，词汇表链接词保留英文）
      'Map of the docs': '文档地图',
      'Sandcastle runs on the': 'Sandcastle 运行在',
      ', creates a': '上，创建',
      ', and invokes an': '，并在其中调用一个',
      'inside it. One': '。一次',
      'call does all three:': '调用即可做到这三件事：',
      'You choose the agent by passing an': '传入一个',
      ': a function, such as': '（智能体提供商）来选择智能体：它是一个函数，比如',
      ', that knows how to start that one kind of agent and read what it prints. The sandbox works the same way, through the':
        '，知道如何启动这一类智能体并读取它的输出。沙箱也是同样的机制，通过',
      'you pass as': '来指定：',
      'The agent works from a': '智能体依照一个',
      ': the instructions it gets each time it starts. Here': '工作——即它每次启动时得到的指令。这里',
      'reads them from a file in your repo, but a plain string works too.':
        '会从你仓库里的一个文件读取指令，直接给字符串也可以。',
      'One pass of the agent, from start to exit, is an': '智能体从启动到退出的一次完整执行就是一个',
      ': Sandcastle starts it, lets it work on one piece of work, and collects the commits it made. A run takes one iteration unless you raise':
        '：Sandcastle 启动它，让它完成一块工作，并收集它做出的提交。一次运行默认只含一次迭代，除非你调大',
      'holds one entry for each.': '，result.iterations 中每次迭代各有一条记录。',
      'Where those commits land is up to the': '这些提交落在哪儿由',
      '. Some strategies give the agent a': '决定。有些策略会给智能体一个',
      ': a second checkout of your repo, on its own branch, so the agent never touches the files you have open.':
        '——即你仓库的另一份检出，位于独立的分支上，智能体绝不会碰你正打开的文件。',
      'Each page below covers one term from the glossary, with the terms around it folded in.':
        '下面每页讲一个术语表词条，并把周边相关术语一并纳入。',
      ': prerequisites and a quick start.': '：前置条件与快速开始。',
      ': which kind of sandbox to use (a container, your OS':
        '：用哪种沙箱（容器、你的 OS 自带的进程沙箱、云端虚拟机，或者',
      ', which runs the agent straight on your host with no sandbox at all), building and removing images, and writing your own provider.':
        '——完全不设沙箱、让智能体直接跑在宿主机上）、镜像的构建与删除，以及编写你自己的提供商。',
      ": where the agent's commits land,": '：智能体提交的落点，',
      ', and which branch Sandcastle merges into.': '，以及 Sandcastle 最终合并进哪个分支。',
      ': which agent runs, its options, and its': '：运行哪个智能体、它的选项，以及它的',
      ': capturing, resuming and forking the agent': '：捕获、恢复与分叉智能体的对话记录。',
      ': the loop, how the agent says it is done, and what happens when its process won':
        '：迭代循环、智能体如何表示"已完成"，以及进程不肯退出时怎么办。',
      ': getting a typed answer back from the agent, checked against a schema.':
        '：从智能体拿回经 schema 校验的带类型答案。',
      ': a prompt as a string or a file, filling in placeholders, and running shell commands inside it.':
        '：把提示词写成字符串或文件、填充占位符，以及在提示词里执行 shell 命令。',
      ': commands that run on the host or in the sandbox while it starts.':
        '：在宿主机或沙箱启动期间执行的命令。',
      ', the files it scaffolds, where the agent finds its work, and the Dockerfile.':
        '会生成哪些文件、智能体从哪儿找到自己的工作内容，以及 Dockerfile。',
      ': showing progress in the terminal or writing it to a log file, and receiving the agent':
        '：在终端展示进度或写入日志文件，并在智能体运行时实时接收它的输出。',
      ', every option and result field, and the': '的全部选项与结果字段，以及',
    },
    soft: {
      'sandbox provider': '沙箱提供商',
      'agent provider': '智能体提供商',
      'branch strategy': '分支策略',
      'no-sandbox provider': 'no-sandbox 提供商',
      'noSandbox()': 'noSandbox()',
      'promptFile': 'promptFile',
      'maxIterations': 'maxIterations',
      'result.iterations': 'result.iterations',
      'createWorktree()': 'createWorktree()',
      'createSandbox()': 'createSandbox()',
      'sandcastle init': 'sandcastle init',
      'env': 'env',
    },
  },
};
fs.writeFileSync('/tmp/spec-cc.json', JSON.stringify(spec, null, 1));
console.log('spec-cc written');
